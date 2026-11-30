import { mkdir, writeFile, rename, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import {
  CITIES,
  buildQuery,
  parseGeometry,
  parseOverpass,
} from "./lib/open-data.mjs";

const endpoints = [
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
async function json(url, timeout = 30000) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(timeout),
    headers: {
      "User-Agent": "DesvioOpenData/1.0 (manual public tourism snapshot)",
      Accept: "application/json",
    },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const text = await response.text();
  if (text.length > 20_000_000) throw new Error("Provider response too large");
  return JSON.parse(text);
}
async function main() {
  const cities = [];
  // Exact official IDs plus UF=SP prevent same-name municipalities being assigned.
  for (const c of CITIES) {
    const identity = await json(
      `https://servicodados.ibge.gov.br/api/v1/localidades/municipios/${c.ibgeId}`,
    );
    if (
      identity.id !== c.ibgeId ||
      identity.nome !== c.name ||
      identity.microrregiao?.mesorregiao?.UF?.sigla !== "SP"
    )
      throw new Error(`Invalid IBGE identity: ${c.name}`);
    const boundaryUrl = `https://servicodados.ibge.gov.br/api/v3/malhas/municipios/${c.ibgeId}?formato=application/vnd.geo+json&qualidade=maxima`;
    cities.push({
      ...c,
      boundaryUrl,
      geometry: parseGeometry(await json(boundaryUrl)),
    });
  }
  let places, endpoint, lastError;
  for (const candidate of endpoints) {
    try {
      const payload = await json(
        `${candidate}?data=${encodeURIComponent(buildQuery())}`,
        60000,
      );
      const parsed = parseOverpass(payload, cities);
      if (CITIES.some((c) => !parsed.some((p) => p.city === c.name)))
        throw new Error("Incomplete four-city coverage");
      places = parsed;
      endpoint = candidate;
      break;
    } catch (error) {
      lastError = error;
      console.error(
        `Overpass attempt failed (${new URL(candidate).host}): ${error.message}`,
      );
    }
  }
  if (!places) throw lastError ?? new Error("No Overpass data");
  const snapshot = {
    generatedAt: new Date().toISOString(),
    source: {
      name: "OpenStreetMap via Overpass API",
      endpoint,
      query: buildQuery(),
    },
    license: {
      name: "ODbL 1.0",
      url: "https://opendatacommons.org/licenses/odbl/1-0/",
    },
    attribution: {
      text: "© OpenStreetMap contributors",
      url: "https://www.openstreetmap.org/copyright",
    },
    cities: cities.map(({ geometry, ...c }) => ({
      ...c,
      count: places.filter((p) => p.city === c.name).length,
    })),
    places,
  };
  const destination = fileURLToPath(
    new URL("../src/data/open-places.json", import.meta.url),
  );
  const temp = `${destination}.${process.pid}.tmp`;
  await mkdir(fileURLToPath(new URL("../src/data/", import.meta.url)), {
    recursive: true,
  });
  try {
    await writeFile(temp, JSON.stringify(snapshot, null, 2) + "\n", {
      flag: "wx",
    });
    await rename(temp, destination);
  } finally {
    await rm(temp, { force: true });
  }
  console.log(
    JSON.stringify({
      count: places.length,
      cities: snapshot.cities.map((c) => ({ city: c.name, count: c.count })),
      generatedAt: snapshot.generatedAt,
      endpoint,
    }),
  );
}
main().catch((error) => {
  console.error(`Sync failed; existing snapshot preserved: ${error.message}`);
  process.exitCode = 1;
});
