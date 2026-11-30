const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const base=process.env.BASE_URL||'http://127.0.0.1:4175';
 const context=await chromium.launchPersistentContext('tmp/ai-chrome',{executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,viewport:{width:1440,height:1000}});
 try{
  const page=await context.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'/catalog');
  await page.getByText('104 lugares na base ampliada',{exact:true}).waitFor();
  await page.getByLabel('Pergunta para a busca com IA').fill('patrimônio histórico em Caraguá');
  await page.getByRole('button',{name:'Buscar com IA',exact:true}).click();
  await page.getByText('Resultados aproximados por significado.',{exact:false}).waitFor({timeout:240000});
  const result=await page.getByText(/lugares na base ampliada.*ordenados pela IA/).innerText();
  assert.match(result,/^[1-9]/);
  const query=await page.evaluate(async()=>{
   const snapshot=await fetch('/api/places').then(r=>r.json());
   const allowed=snapshot.places.filter(p=>p.city==='Ubatuba').map(p=>p.id);
   return new Promise((resolve,reject)=>{
    const worker=new Worker('/ai/worker.js',{type:'module'});const timeout=setTimeout(()=>{worker.terminate();reject(Error('Model timeout'));},180000);
    worker.onerror=e=>reject(Error(e.message));
    worker.onmessage=({data})=>{if(data.type==='error'){clearTimeout(timeout);worker.terminate();reject(Error(data.message));}if(data.type==='result'){clearTimeout(timeout);worker.terminate();resolve({ids:data.ids,valid:data.ids.every(id=>allowed.includes(id))});}};
    worker.postMessage({id:1,kind:'query',query:'praias de Ubatuba',allowedIds:allowed});
   });
  });
  assert.ok(query.ids.length>0);assert.equal(query.valid,true);
  await page.screenshot({path:'logs/ai-real-browser.png',fullPage:false});
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({status:'passed',uiQuery:'patrimônio histórico em Caraguá',uiResult:result,realModel:true,filteredQuery:query}));
 }finally{await context.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
