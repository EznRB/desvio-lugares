import type { City, Place } from "./domain.ts";
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
/** Explicit cities constrain a semantic query; vectors must never move it to a different municipality. */
export function queryCities(query: string): City[] {
  const text = normalize(query);
  return (
    ["Caraguatatuba", "São Sebastião", "Ubatuba", "Ilhabela"] as City[]
  ).filter((city) =>
    city === "Caraguatatuba"
      ? /\bcaragua(?:tatuba)?\b/.test(text)
      : text.includes(normalize(city)),
  );
}
export function searchDocument(place: Place): string {
  return [
    place.name,
    place.city,
    place.category,
    place.category === "arquitetura"
      ? "patrimônio histórico arquitetura"
      : place.category === "cultura"
        ? "cultura museu história"
        : place.category === "praia"
          ? "praia mar litoral"
          : "natureza trilha paisagem",
    place.neighborhood,
    place.description,
    ...place.tags,
  ]
    .join(". ")
    .slice(0, 1500);
}
export function semanticCandidates(
  places: readonly Place[],
  query: string,
): Place[] {
  const cities = queryCities(query);
  return places.filter(
    (place) => !cities.length || cities.includes(place.city as City),
  );
}
export function rankPlaces(
  places: readonly Place[],
  ids: readonly string[],
): Place[] {
  const allowed = new Map(places.map((place) => [place.id, place]));
  return [...new Set(ids)].flatMap((id) => {
    const place = allowed.get(id);
    return place ? [place] : [];
  });
}
