import test from "node:test";
import assert from "node:assert/strict";
import {
  mergeOpenCatalog,
  parseOpenCatalog,
} from "../src/data/open-catalog.ts";

const response = () => ({
  generatedAt: "2026-11-29T12:00:00Z",
  source: {
    name: "OpenStreetMap / Overpass",
    endpoint: "https://overpass-api.de/api/interpreter",
    query: "[out:json];node;out;",
  },
  license: {
    name: "ODbL 1.0",
    url: "https://opendatacommons.org/licenses/odbl/1-0/",
  },
  attribution: {
    text: "© OpenStreetMap contributors",
    url: "https://www.openstreetmap.org/copyright",
  },
  places: [
    {
      id: "osm-node-123",
      name: "Praia cadastrada",
      city: "Ubatuba",
      category: "praia",
      latitude: -23.4,
      longitude: -45.1,
      tags: ["natural=beach"],
      source: "https://www.openstreetmap.org/node/123",
    },
  ],
});
test("community records never acquire invented photos, prices or visit durations", () => {
  const { places } = parseOpenCatalog(response());
  assert.equal(places[0].duration, 0);
  assert.equal(places[0].free, false);
  assert.equal(places[0].cover, "");
  assert.equal(places[0].priceLabel, "Preço não informado");
  assert.equal(places[0].dataOrigin, "openstreetmap");
});
test("rejects an entire response with invalid coordinates, duplicate IDs or mismatched source", () => {
  const invalid = response();
  invalid.places[0].latitude = 0;
  assert.throws(() => parseOpenCatalog(invalid));
  const duplicate = response();
  duplicate.places.push(duplicate.places[0]);
  assert.throws(() => parseOpenCatalog(duplicate));
  const mismatched = response();
  mismatched.places[0].source = "https://www.openstreetmap.org/node/456";
  assert.throws(() => parseOpenCatalog(mismatched));
});
test("retains old identifiers while updating changed upstream entries", () => {
  const previous = parseOpenCatalog(response()).raw;
  const newResponse = response();
  newResponse.places[0].name = "Nome atualizado";
  newResponse.places.push({
    ...newResponse.places[0],
    id: "osm-way-456",
    source: "https://www.openstreetmap.org/way/456",
  });
  const merged = mergeOpenCatalog(previous, parseOpenCatalog(newResponse).raw);
  assert.equal(merged.places.length, 2);
  assert.equal(merged.places[0].name, "Nome atualizado");
  const removedUpstream = { ...merged, places: [merged.places[1]] };
  assert.equal(mergeOpenCatalog(merged, removedUpstream).places.length, 2);
});
test("enforces 300 active records and 2000 retained cache records", () => {
  const many = response();
  many.places = Array.from({ length: 301 }, (_, i) => ({
    ...many.places[0],
    id: `osm-node-${i}`,
    source: `https://www.openstreetmap.org/node/${i}`,
  }));
  assert.throws(() => parseOpenCatalog(many));
  assert.equal(parseOpenCatalog(many, 2000).places.length, 301);
  const full = parseOpenCatalog(
    {
      ...many,
      places: Array.from({ length: 2000 }, (_, i) => ({
        ...many.places[0],
        id: `osm-node-${i}`,
        source: `https://www.openstreetmap.org/node/${i}`,
      })),
    },
    2000,
  ).raw;
  const extra = parseOpenCatalog({
    ...response(),
    places: [
      {
        ...response().places[0],
        id: "osm-way-9999",
        source: "https://www.openstreetmap.org/way/9999",
      },
    ],
  }).raw;
  assert.throws(() => mergeOpenCatalog(full, extra));
});

test('a stale cache or server cannot overwrite a newer bundle, while old saved IDs survive', () => {
  const cached = response();
  cached.generatedAt = '2026-11-28T12:00:00Z';
  cached.source.name = 'Older source';
  cached.places[0].name = 'Older name';
  cached.places.push({ ...cached.places[0], id: 'osm-way-456', source: 'https://www.openstreetmap.org/way/456' });
  const bundled = response();
  bundled.places[0].name = 'Current name';
  for (const [first, second] of [[bundled, cached], [cached, bundled]]) {
    const merged = parseOpenCatalog(mergeOpenCatalog(parseOpenCatalog(first).raw, parseOpenCatalog(second).raw), 2000);
    assert.equal(merged.places.find(place => place.id === 'osm-node-123')?.name, 'Current name');
    assert.ok(merged.places.some(place => place.id === 'osm-way-456'));
    assert.equal(merged.meta.generatedAt, bundled.generatedAt);
    assert.equal(merged.meta.source.name, bundled.source.name);
    assert.equal(merged.meta.count, merged.places.length);
    const rehydrated = parseOpenCatalog(JSON.parse(JSON.stringify(merged.raw)), 2000);
    assert.deepEqual(rehydrated.meta, merged.meta);
    assert.deepEqual(rehydrated.places, merged.places);
  }
});
