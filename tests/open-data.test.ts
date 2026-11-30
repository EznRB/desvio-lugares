import test from "node:test";
import assert from "node:assert/strict";
import {
  CITIES,
  parseGeometry,
  insideGeometry,
  parseOverpass,
  buildQuery,
} from "../scripts/lib/open-data.mjs";

const ring = [
  [0, 0],
  [10, 0],
  [10, 10],
  [0, 10],
  [0, 0],
];
const geometry = parseGeometry({
  type: "FeatureCollection",
  features: [
    {
      geometry: {
        type: "Polygon",
        coordinates: [
          ring,
          [
            [4, 4],
            [6, 4],
            [6, 6],
            [4, 6],
            [4, 4],
          ],
        ],
      },
    },
  ],
});
const cities = [{ name: CITIES[0].name, geometry }];
const node = (id: number, name = "Praia Teste", lat = 2, lon = 2) => ({
  type: "node",
  id,
  lat,
  lon,
  tags: { name, natural: "beach" },
});
const response = (elements: unknown[]) => ({
  generator: "Overpass API test",
  elements,
});

test("strict geography excludes holes, boundaries, invalid and outside coordinates", () => {
  assert.equal(insideGeometry(2, 2, geometry), true);
  for (const [x, y] of [
    [0, 2],
    [5, 5],
    [4, 5],
    [-1, 1],
    [Infinity, 2],
  ])
    assert.equal(insideGeometry(x, y, geometry), false);
  assert.throws(() =>
    parseGeometry({ type: "FeatureCollection", features: [] }),
  );
  assert.throws(() =>
    parseGeometry({
      type: "FeatureCollection",
      features: [
        {
          geometry: {
            type: "Polygon",
            coordinates: [
              [
                [0, 0],
                [1, 1],
              ],
            ],
          },
        },
      ],
    }),
  );
});
test("provider payload must be complete and recognizable", () => {
  for (const payload of [
    null,
    {},
    [],
    { elements: [] },
    { generator: "Overpass API", elements: [], remark: "runtime timeout" },
  ])
    assert.throws(() => parseOverpass(payload, cities));
});
test("records require names, valid positions and relevant public features", () => {
  const p = parseOverpass(
    response([
      node(1),
      node(2, "", 2, 2),
      node(3, "Outside", 20, 20),
      { ...node(4), lat: undefined },
      {
        ...node(5),
        tags: { name: "Private", natural: "beach", access: "private" },
      },
      { ...node(6), tags: { name: "Memorial", historic: "memorial" } },
      {
        ...node(7),
        tags: { name: "Clinic", tourism: "museum", healthcare: "clinic" },
      },
    ]),
    cities,
  );
  assert.equal(p.length, 1);
  assert.equal(p[0].id, "osm-node-1");
  assert.equal(p[0].city, CITIES[0].name);
  assert.equal(p[0].source, "https://www.openstreetmap.org/node/1");
});
test("OSM namespaces stay distinct and duplicate representations merge only nearby", () => {
  const way = {
    type: "way",
    id: 1,
    center: { lat: 2.00001, lon: 2.00001 },
    tags: { name: "Praia Teste", natural: "beach" },
  };
  const other = {
    ...way,
    center: { lat: 3, lon: 3 },
    tags: { name: "Museu", tourism: "museum" },
  };
  const result = parseOverpass(
    response([node(1), node(1), way, other, node(8, "Praia Teste", 8, 8)]),
    cities,
  );
  assert.equal(result.length, 3);
  assert.ok(result.some((p) => p.id === "osm-node-1"));
  assert.ok(result.some((p) => p.id === "osm-way-1"));
});
test("ambiguous city polygons never produce an assigned city", () => {
  assert.equal(
    parseOverpass(response([node(1)]), [
      ...cities,
      { name: "Ubatuba", geometry },
    ]).length,
    0,
  );
});
test("per-city cap is deterministic and malformed optional tags are not copied", () => {
  const values = Array.from({ length: 60 }, (_, i) =>
    node(i + 1, `Praia ${String(i).padStart(2, "0")}`),
  );
  const result = parseOverpass(response([...values].reverse()), cities);
  assert.equal(result.length, 50);
  assert.equal(result[0].name, "Praia 00");
  assert.equal(result.at(-1)?.name, "Praia 49");
  const optional = parseOverpass(
    response([
      {
        ...node(88),
        tags: {
          name: "Beach",
          natural: "beach",
          historic: { unexpected: true },
        },
      },
    ]),
    cities,
  );
  assert.deepEqual(optional[0].tags, ["praia"]);
});
test("query is scoped to São Paulo and exact official municipality identifiers", () => {
  const q = buildQuery();
  assert.ok(q.includes("BR-SP"));
  for (const city of CITIES) assert.ok(q.includes(String(city.ibgeId)));
  assert.ok(!q.includes("memorial"));
});
