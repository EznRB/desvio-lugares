import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const handler = require("../api/places.js");
function request(url: string, method = "GET") {
  const headers: Record<string, string> = {};
  let body = "";
  const res = {
    statusCode: 0,
    setHeader: (k: string, v: string) => (headers[k] = v),
    end: (value?: string) => {
      body = value ?? "";
    },
  };
  handler({ url, method }, res);
  return { status: res.statusCode, headers, body };
}
test("public API supplies attributed snapshots, filters city and normalizes text", () => {
  const all = request("/api/places");
  assert.equal(all.status, 200);
  const data = JSON.parse(all.body);
  assert.ok(data.places.length > 0);
  assert.ok(data.license.url.includes("odbl"));
  assert.ok(data.attribution.text.includes("OpenStreetMap"));
  const filtered = JSON.parse(
    request("/api/places?city=Ubatuba&q=praia&limit=2").body,
  );
  assert.ok(filtered.places.length <= 2);
  assert.ok(
    filtered.places.every((p: { city: string }) => p.city === "Ubatuba"),
  );
  assert.equal(all.headers["Access-Control-Allow-Origin"], "*");
  assert.equal(request("/api/places", "HEAD").body, "");
});
test("public API rejects writes, unsupported cities and malformed parameters", () => {
  assert.equal(request("/api/places", "POST").status, 405);
  for (const query of [
    "city=Paris",
    "limit=-1",
    "limit=1.5",
    "limit=301",
    "limit=",
    "city=Ubatuba&city=Ilhabela",
    "url=https://example.com",
    "q=" + "x".repeat(129),
  ])
    assert.equal(request("/api/places?" + query).status, 400, query);
});
