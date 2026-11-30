const snapshot = require("../src/data/open-places.json");
const cities = new Set([
  "Caraguatatuba",
  "São Sebastião",
  "Ubatuba",
  "Ilhabela",
]);
const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
module.exports = function places(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400",
  );
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.statusCode = 405;
    res.end(
      JSON.stringify({ error: "Use GET para consultar a base pública." }),
    );
    return;
  }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const parameters = new URL(req.url, "https://desvio-lugares.vercel.app")
    .searchParams;
  for (const key of parameters.keys()) {
    if (
      !["city", "q", "limit"].includes(key) ||
      parameters.getAll(key).length !== 1
    ) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: "Parâmetro inválido ou repetido." }));
      return;
    }
  }
  const city = parameters.get("city"),
    query = parameters.get("q") ?? "",
    rawLimit = parameters.get("limit");
  const limit = rawLimit === null ? 300 : Number(rawLimit);
  if (
    (city !== null && !cities.has(city)) ||
    query.length > 128 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 300 ||
    (rawLimit !== null && !/^\d+$/.test(rawLimit))
  ) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        error:
          "Use uma das quatro cidades, q de até128 caracteres e limit entre1 e300.",
      }),
    );
    return;
  }
  const matches = snapshot.places.filter(
    (place) =>
      (!city || place.city === city) &&
      (!query.trim() ||
        normalize([place.name, place.city, ...place.tags].join(" ")).includes(
          normalize(query.trim()),
        )),
  );
  const body = JSON.stringify({
    ...snapshot,
    total: matches.length,
    places: matches.slice(0, limit),
  });
  res.statusCode = 200;
  res.end(req.method === "HEAD" ? undefined : body);
};
