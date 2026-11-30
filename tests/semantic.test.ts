import test from "node:test";
import assert from "node:assert/strict";
import {
  queryCities,
  semanticCandidates,
  rankPlaces,
  searchDocument,
} from "../src/semantic.ts";
import { coastalPlaces } from "../src/data/coastal-places.ts";
test("semantic queries honor explicit cities and aliases without interpreting recommendations as facts", () => {
  assert.deepEqual(queryCities("museus em Caraguá"), ["Caraguatatuba"]);
  assert.deepEqual(queryCities("historia em sao sebastiao"), ["São Sebastião"]);
  assert.deepEqual(queryCities("Ubatuba ou Ilhabela"), ["Ubatuba", "Ilhabela"]);
  assert.deepEqual(queryCities("praias brasileiras"), []);
  assert.ok(
    semanticCandidates(coastalPlaces, "história em Caraguá").every(
      (p) => p.city === "Caraguatatuba",
    ),
  );
});
test("AI result IDs cannot inject unknown records, duplicate a place or bypass active filters", () => {
  const subset = coastalPlaces.filter((p) => p.city === "Ilhabela");
  const ids = [
    subset[1].id,
    "fabricated",
    subset[0].id,
    subset[1].id,
    coastalPlaces[0].id,
  ];
  assert.deepEqual(
    rankPlaces(subset, ids).map((p) => p.id),
    [subset[1].id, subset[0].id],
  );
  assert.ok(searchDocument(subset[0]).includes("Ilhabela"));
  assert.ok(searchDocument(subset[0]).length <= 1500);
});
