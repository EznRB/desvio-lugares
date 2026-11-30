export const CITIES = [
  { name: "Caraguatatuba", ibgeId: 3510500 },
  { name: "São Sebastião", ibgeId: 3550704 },
  { name: "Ubatuba", ibgeId: 3555406 },
  { name: "Ilhabela", ibgeId: 3520400 },
];
const obj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const coord = (p) =>
  Array.isArray(p) &&
  p.length >= 2 &&
  Number.isFinite(p[0]) &&
  Number.isFinite(p[1]) &&
  Math.abs(p[0]) <= 180 &&
  Math.abs(p[1]) <= 90;
export function parseGeometry(value) {
  if (
    !obj(value) ||
    value.type !== "FeatureCollection" ||
    !Array.isArray(value.features) ||
    value.features.length !== 1
  )
    throw new Error("Invalid IBGE feature collection");
  const g = value.features[0]?.geometry;
  if (!g || !["Polygon", "MultiPolygon"].includes(g.type))
    throw new Error("Invalid IBGE geometry");
  const polygons = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  if (
    !Array.isArray(polygons) ||
    !polygons.length ||
    !polygons.every(
      (p) =>
        Array.isArray(p) &&
        p.length &&
        p.every(
          (r) =>
            Array.isArray(r) &&
            r.length >= 4 &&
            r.every(coord) &&
            r[0][0] === r.at(-1)[0] &&
            r[0][1] === r.at(-1)[1],
        ),
    )
  )
    throw new Error("Invalid IBGE polygon rings");
  return polygons;
}
function ringPosition(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j];
    if (
      Math.abs((x - a) * (d - b) - (y - b) * (c - a)) < 1e-12 &&
      x >= Math.min(a, c) &&
      x <= Math.max(a, c) &&
      y >= Math.min(b, d) &&
      y <= Math.max(b, d)
    )
      return -1;
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a)
      inside = !inside;
  }
  return inside ? 1 : 0;
}
export function insideGeometry(longitude, latitude, polygons) {
  if (!coord([longitude, latitude])) return false;
  return polygons.some(
    (p) =>
      ringPosition(longitude, latitude, p[0]) === 1 &&
      p.slice(1).every((h) => ringPosition(longitude, latitude, h) === 0),
  );
}
export function buildQuery() {
  const refs = CITIES.map((c) => c.ibgeId).join("|");
  return `[out:json][timeout:45][maxsize:16777216];area["ISO3166-2"="BR-SP"]["admin_level"="4"]->.sp;area(area.sp)["admin_level"="8"]["IBGE:GEOCODIGO"~"^(${refs})$"]->.cities;(nwr(area.cities)["natural"="beach"]["name"];nwr(area.cities)["tourism"="museum"]["name"];nwr(area.cities)["historic"~"^(fort|castle|ruins|archaeological_site|building|church|monastery|city_gate)$"]["name"];);out center tags;`;
}
export function parseOverpass(payload, cities) {
  if (
    !obj(payload) ||
    !Array.isArray(payload.elements) ||
    payload.remark ||
    payload.elements.length > 20000 ||
    typeof payload.generator !== "string" ||
    !payload.generator.includes("Overpass")
  )
    throw new Error("Invalid or incomplete Overpass response");
  const found = [],
    seenIds = new Set();
  for (const e of payload.elements) {
    if (
      !obj(e) ||
      !["node", "way", "relation"].includes(e.type) ||
      !Number.isSafeInteger(e.id) ||
      e.id <= 0 ||
      !obj(e.tags)
    )
      continue;
    const t = e.tags,
      name = t.name;
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 180 ||
      /[\x00-\x1f]/.test(name) ||
      [
        "private",
        "no",
        "permit",
        "customers",
        "agricultural",
        "forestry",
      ].includes(t.access) ||
      t.shop ||
      t.office ||
      t.healthcare ||
      t.military ||
      t.landuse === "cemetery" ||
      t.amenity === "grave_yard" ||
      ["house", "residential", "apartments"].includes(t.building)
    )
      continue;
    const category =
      t.natural === "beach"
        ? "praia"
        : t.tourism === "museum"
          ? "cultura"
          : /^(fort|castle|ruins|archaeological_site|building|church|monastery|city_gate)$/.test(
                t.historic ?? "",
              )
            ? "arquitetura"
            : null;
    if (!category) continue;
    const latitude = e.type === "node" ? e.lat : e.center?.lat,
      longitude = e.type === "node" ? e.lon : e.center?.lon;
    if (!coord([longitude, latitude])) continue;
    const matches = cities.filter((c) =>
      insideGeometry(longitude, latitude, c.geometry),
    );
    if (matches.length !== 1) continue;
    const city = matches[0].name,
      id = `osm-${e.type}-${e.id}`;
    if (seenIds.has(id)) continue;
    // Different OSM representations are merged only with same name/category and within ~35m.
    const key = name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
    if (
      found.some(
        (p) =>
          p.city === city &&
          p.category === category &&
          p.key === key &&
          Math.hypot(
            p.latitude - latitude,
            (p.longitude - longitude) * Math.cos((latitude * Math.PI) / 180),
          ) < 0.000315,
      )
    )
      continue;
    seenIds.add(id);
    const address = [t["addr:street"], t["addr:housenumber"], t["addr:suburb"]]
      .filter((v) => typeof v === "string" && v.length <= 180)
      .join(", ");
    found.push({
      id,
      name: name.trim(),
      city,
      category,
      latitude,
      longitude,
      ...(address ? { address } : {}),
      tags: [
        ...(t.natural === "beach" ? ["praia"] : []),
        ...(t.tourism === "museum" ? ["museu"] : []),
        ...(typeof t.historic === "string" &&
        /^(fort|castle|ruins|archaeological_site|building|church|monastery|city_gate)$/.test(
          t.historic,
        )
          ? [t.historic]
          : []),
      ],
      source: `https://www.openstreetmap.org/${e.type}/${e.id}`,
      key,
    });
  }
  return CITIES.flatMap((c) =>
    found
      .filter((p) => p.city === c.name)
      .sort(
        (a, b) =>
          a.name.localeCompare(b.name, "pt-BR") || a.id.localeCompare(b.id),
      )
      .slice(0, 50),
  ).map(({ key, ...p }) => p);
}
