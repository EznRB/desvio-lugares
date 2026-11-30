const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.BASE_URL || 'http://127.0.0.1:4175';
const logs = path.resolve(__dirname, '../logs');
fs.mkdirSync(logs, { recursive: true });
const results = [], pageErrors = [], evidence = {};
let browser, context, page, snapshot;
async function check(name, work) {
  try { await work(); results.push({ name, status: 'PASS' }); console.log(`PASS ${name}`); }
  catch (error) { results.push({ name, status: 'FAIL', error: error.stack }); console.error(`FAIL ${name}: ${error.message}`); }
}
const visibleText = text => page.getByText(text, { exact: false }).filter({ visible: true }).first().waitFor({ timeout: 12000 });
const button = name => page.getByRole('button', { name, exact: true });
const gotoCatalog = async () => { await page.goto(`${base}/catalog`, { waitUntil: 'networkidle' }); await visibleText('104 lugares na base ampliada'); };
const mountedCards = () => page.getByRole('button', { name: /(?:Salvar nos|Remover dos) favoritos:/ }).count();
(async () => {
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
    context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    page = await context.newPage(); page.on('pageerror', error => pageErrors.push(error.message));
    await check('API: 92 canonical records and exact four-city coverage', async () => {
      const response = await context.request.get(`${base}/api/places`); assert.equal(response.status(), 200);
      snapshot = await response.json(); assert.equal(snapshot.places.length, 92); assert.equal(snapshot.total, 92);
      assert.equal(new Set(snapshot.places.map(p => p.id)).size, 92);
      const expected = { Caraguatatuba: 11, 'São Sebastião': 18, Ubatuba: 41, Ilhabela: 22 };
      for (const [city, count] of Object.entries(expected)) {
        assert.equal(snapshot.places.filter(p => p.city === city).length, count);
        const filtered = await context.request.get(`${base}/api/places?city=${encodeURIComponent(city)}`);
        assert.equal(filtered.status(), 200); const body = await filtered.json(); assert.equal(body.total, count); assert.ok(body.places.every(p => p.city === city));
      }
      // Vercel consumes s-maxage at the CDN and removes it from the browser response.
      // https://vercel.com/docs/caching/cache-control-headers
      if (response.headers()['x-vercel-cache']) {
        assert.match(response.headers()['x-vercel-cache'], /^(HIT|MISS|STALE|BYPASS)$/);
        assert.ok(response.headers()['cache-control'].includes('public'));
      } else assert.ok(response.headers()['cache-control'].includes('s-maxage=3600'));
      evidence.api = { count: snapshot.total, coverage: expected, generatedAt: snapshot.generatedAt, cache: response.headers()['cache-control'] };
    });
    await check('API: invalid, duplicate and excessive queries; writes rejected', async () => {
      for (const query of ['city=Paris', 'city=Ubatuba&city=Ilhabela', 'limit=0', 'limit=301', 'limit=1.5', 'limit=1e2', 'unknown=value', `q=${'x'.repeat(129)}`]) assert.equal((await context.request.get(`${base}/api/places?${query}`)).status(), 400, query);
      const write = await context.request.post(`${base}/api/places`, { data: { places: [] } }); assert.equal(write.status(), 405); assert.equal(write.headers().allow, 'GET, HEAD');
      const filtered = await context.request.get(`${base}/api/places?q=${encodeURIComponent('museu')}&limit=2`); const body = await filtered.json(); assert.equal(body.places.length, 2); assert.ok(body.total >= 2);
    });
    await check('UI: 104 combined places, 92 imported and 44 in Ubatuba', async () => {
      await gotoCatalog(); await visibleText('92 registros abertos'); await button('Cidade: Ubatuba').click(); await visibleText('44 lugares na base ampliada');
    });
    await check('UI: text and category filters reach an imported record', async () => {
      await gotoCatalog(); await page.getByLabel('Buscar na base aberta', { exact: true }).fill('museu filhos da ilha'); await visibleText('1 lugares na base ampliada'); await visibleText('Museu Filhos da Ilha');
      await button('Praias').click(); await visibleText('0 lugares na base ampliada'); await visibleText('Nenhum lugar com essa combinação'); await button('Museus e cultura').click(); await visibleText('1 lugares na base ampliada');
    });
    const imported = () => snapshot.places.find(p => p.name === 'Museu Filhos da Ilha');
    await check('Imported detail: unknown photography/conditions and canonical OSM source', async () => {
      const place = imported(); assert.ok(place); await page.goto(`${base}/place/${encodeURIComponent(place.id)}`, { waitUntil: 'networkidle' });
      await visibleText('Museu Filhos da Ilha'); await visibleText('Sem fotografia disponível'); await visibleText('OpenStreetMap · não revisado'); await visibleText('Duração não informada');
      let requestedSource = ''; await context.route('https://www.openstreetmap.org/**', async route => { requestedSource = route.request().url(); await route.fulfill({ contentType: 'text/html', body: '<title>Local OSM source check</title>' }); });
      await button('Ver cadastro no OpenStreetMap ↗').click(); await page.waitForTimeout(400); assert.equal(requestedSource, place.source); await context.unroute('https://www.openstreetmap.org/**');
      for (const tab of context.pages()) if (tab !== page) await tab.close();
    });
    await check('API refresh: successful response cached locally and survives reload', async () => {
      await gotoCatalog(); const response = page.waitForResponse(r => r.url() === `${base}/api/places` && r.request().method() === 'GET'); await button('Atualizar catálogo pela API').click(); assert.equal((await response).status(), 200);
      await page.waitForFunction(() => { const raw = localStorage.getItem('desvio:catalog:v1'); return raw && JSON.parse(raw).places.length === 92; });
      await page.reload({ waitUntil: 'networkidle' }); await visibleText('104 lugares na base ampliada'); evidence.cachedPlaces = await page.evaluate(() => JSON.parse(localStorage.getItem('desvio:catalog:v1')).places.length);
    });
    await check('Imported favorite persists after reopening with saved browser state', async () => {
      await gotoCatalog(); await page.getByLabel('Buscar na base aberta', { exact: true }).fill('museu filhos da ilha'); await visibleText('1 lugares na base ampliada'); await button('Salvar nos favoritos: Museu Filhos da Ilha').click();
      const id = imported().id; await page.waitForFunction(id => JSON.parse(localStorage.getItem('desvio:v1') || '{}').favorites?.includes(id), id);
      const state = await context.storageState(); await context.close(); context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, storageState: state }); page = await context.newPage(); page.on('pageerror', error => pageErrors.push(error.message));
      await page.goto(`${base}/saved`, { waitUntil: 'networkidle' }); await visibleText('Museu Filhos da Ilha'); await visibleText('OpenStreetMap · não revisado');
      await gotoCatalog(); await page.getByLabel('Buscar na base aberta', { exact: true }).fill('museu filhos da ilha'); await button('Remover dos favoritos: Museu Filhos da Ilha').waitFor();
    });
    await check('API failure preserves cached catalogue and imported favorite', async () => {
      await gotoCatalog(); await page.route('**/api/places', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'simulated QA outage' }) }));
      await button('Atualizar catálogo pela API').click(); await visibleText('O catálogo remoto está indisponível'); await visibleText('104 lugares na base ampliada');
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('desvio:catalog:v1')).places.length), 92); assert.ok(await page.evaluate(id => JSON.parse(localStorage.getItem('desvio:v1')).favorites.includes(id), imported().id));
      await page.unroute('**/api/places');
    });
    await check('Malformed successful API response is rejected without discarding cache', async () => {
      await gotoCatalog(); await page.route('**/api/places', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ places: [] }) }));
      await button('Atualizar catálogo pela API').click(); await page.getByRole('alert').first().waitFor(); await visibleText('104 lugares na base ampliada'); assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('desvio:catalog:v1')).places.length), 92); await page.unroute('**/api/places');
    });
    await check('FlatList mounts a bounded window and changes rendered items on scrolling', async () => {
      await gotoCatalog(); await page.waitForTimeout(350); const initial = await mountedCards(); assert.ok(initial > 0 && initial < 60, `initial mounted cards ${initial}`);
      const firstNames = await page.getByRole('button', { name: /(?:Salvar nos|Remover dos) favoritos:/ }).evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-label')));
      const scroll = await page.evaluate(() => { const nodes = [...document.querySelectorAll('*')].filter(n => n.scrollHeight > n.clientHeight + 400 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)); const target = nodes.sort((a,b) => b.scrollHeight-a.scrollHeight)[0]; if (!target) return null; target.setAttribute('data-qa-scroll','catalog'); target.scrollTop=target.scrollHeight; target.dispatchEvent(new Event('scroll')); return {height:target.scrollHeight,viewport:target.clientHeight}; });
      assert.ok(scroll, 'scrollable FlatList element not found'); await page.waitForTimeout(900); const after = await mountedCards(); const afterNames = await page.getByRole('button', { name: /(?:Salvar nos|Remover dos) favoritos:/ }).evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-label')));
      assert.ok(after > 0 && after < 60, `after mounted cards ${after}`); assert.notDeepEqual(afterNames,firstNames); evidence.virtualization={initial,after,scroll,firstNames,afterNames};
    });
    await check('390px mobile: catalogue/filter/detail have no horizontal overflow', async () => {
      await page.setViewportSize({ width: 390, height: 844 }); await gotoCatalog();
      const overflow = () => page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
      let size=await overflow();assert.ok(size.scrollWidth<=size.width,JSON.stringify(size)); await button('Cidade: Ubatuba').click(); await visibleText('44 lugares na base ampliada');size=await overflow();assert.ok(size.scrollWidth<=size.width,JSON.stringify(size));
      await page.screenshot({path:path.join(logs,'catalog-mobile.png'),fullPage:false}); await page.goto(`${base}/place/${imported().id}`,{waitUntil:'networkidle'});await visibleText('Sem fotografia disponível');size=await overflow();assert.ok(size.scrollWidth<=size.width,JSON.stringify(size));
    });
    await check('No uncaught browser exceptions',async()=>assert.deepEqual(pageErrors,[]));
  } catch(error) { results.push({name:'QA harness',status:'FAIL',error:error.stack});console.error(error.stack); }
  finally { if(browser)await browser.close(); const report={base,generatedAt:new Date().toISOString(),passed:results.filter(r=>r.status==='PASS').length,failed:results.filter(r=>r.status==='FAIL').length,results,evidence,pageErrors};fs.writeFileSync(path.join(logs,'catalog-e2e.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({passed:report.passed,failed:report.failed,report:'logs/catalog-e2e.json'}));process.exitCode=report.failed?1:0; }
})();
