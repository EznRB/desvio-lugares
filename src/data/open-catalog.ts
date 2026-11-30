import type { Category, City, Place } from "../domain.ts";

type OpenPlace = {
  id: string;
  name: string;
  city: City;
  category: Category;
  latitude: number;
  longitude: number;
  address?: string;
  tags: string[];
  source: string;
};
export type CatalogMeta = {
  generatedAt: string;
  count: number;
  source: { name: string; endpoint: string; query: string };
  license: { name: string; url: string };
  attribution: { text: string; url: string };
};
export type OpenSnapshot = Omit<CatalogMeta, "count"> & { places: OpenPlace[] };
export type ParsedCatalog = {
  raw: OpenSnapshot;
  places: Place[];
  meta: CatalogMeta;
};
const cities = ["Caraguatatuba", "São Sebastião", "Ubatuba", "Ilhabela"];
const categories = ["praia", "natureza", "cultura", "arquitetura"];
const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
function text(value: unknown, max = 400): string {
  if (typeof value !== "string" || !value.trim() || value.length > max)
    throw new Error("Texto inválido no catálogo aberto.");
  return value.trim();
}
function url(value: unknown): string {
  const result = text(value, 2000);
  if (!result.startsWith("https://"))
    throw new Error("Fonte inválida no catálogo aberto.");
  try {
    new URL(result);
  } catch {
    throw new Error("Fonte inválida no catálogo aberto.");
  }
  return result;
}
/** Validate the whole response before accepting any records; never infer price, photos or access. */
export function parseOpenCatalog(input: unknown, limit = 300): ParsedCatalog {
  if (
    !object(input) ||
    !Array.isArray(input.places) ||
    input.places.length > limit ||
    !object(input.source) ||
    !object(input.license) ||
    !object(input.attribution)
  )
    throw new Error("Formato inválido do catálogo aberto.");
  const generatedAt = text(input.generatedAt, 40);
  if (!Number.isFinite(Date.parse(generatedAt)))
    throw new Error("Data inválida no catálogo aberto.");
  const source = {
    name: text(input.source.name),
    endpoint: url(input.source.endpoint),
    query: text(input.source.query, 100_000),
  };
  const license = {
    name: text(input.license.name),
    url: url(input.license.url),
  };
  const attribution = {
    text: text(input.attribution.text, 2000),
    url: url(input.attribution.url),
  };
  const ids = new Set<string>();
  const records: OpenPlace[] = input.places.map((value) => {
    if (!object(value)) throw new Error("Lugar inválido no catálogo aberto.");
    const id = text(value.id, 128);
    if (!/^osm-(node|way|relation)-\d+$/.test(id) || ids.has(id))
      throw new Error("Identificador inválido ou repetido no catálogo aberto.");
    ids.add(id);
    if (
      !cities.includes(String(value.city)) ||
      !categories.includes(String(value.category)) ||
      typeof value.latitude !== "number" ||
      typeof value.longitude !== "number" ||
      !Number.isFinite(value.latitude) ||
      !Number.isFinite(value.longitude) ||
      value.latitude < -24.2 ||
      value.latitude > -23.2 ||
      value.longitude < -46 ||
      value.longitude > -44.4
    )
      throw new Error("Localização inválida no catálogo aberto.");
    if (
      !Array.isArray(value.tags) ||
      value.tags.length > 30 ||
      value.tags.some((tag) => typeof tag !== "string" || tag.length > 120)
    )
      throw new Error("Etiquetas inválidas no catálogo aberto.");
    const canonical = url(value.source);
    const [, type, osmId] = id.split("-");
    if (canonical !== `https://www.openstreetmap.org/${type}/${osmId}`)
      throw new Error("Fonte OpenStreetMap incompatível com o identificador.");
    return {
      id,
      name: text(value.name, 300),
      city: value.city as City,
      category: value.category as Category,
      latitude: value.latitude,
      longitude: value.longitude,
      ...(value.address === undefined || value.address === ""
        ? {}
        : { address: text(value.address, 500) }),
      tags: [...value.tags] as string[],
      source: canonical,
    };
  });
  const raw: OpenSnapshot = {
    generatedAt,
    source,
    license,
    attribution,
    places: records,
  };
  const places: Place[] = records.map((place) => ({
    ...place,
    neighborhood: "",
    address: place.address ?? "Endereço não informado no OpenStreetMap.",
    duration: 0,
    free: false,
    priceLabel: "Preço não informado",
    cover: "",
    dataOrigin: "openstreetmap",
    description:
      "Lugar cadastrado pela comunidade no OpenStreetMap. Informações ainda não revisadas pelo Desvio.",
    story:
      "Este registro vem de dados comunitários abertos e não passou pela curadoria editorial do Desvio. O cadastro não confirma condições atuais de acesso, estrutura ou segurança.",
    tip: "Confirme acesso, horários, preços e condições com o responsável pelo local. Em praias e rios, confira a balneabilidade e alertas oficiais antes de entrar na água.",
  }));
  return {
    raw,
    places,
    meta: { generatedAt, source, license, attribution, count: places.length },
  };
}

/** Newest snapshot wins conflicts and metadata; older-only IDs remain available for saved data. */
export function mergeOpenCatalog(
  previous: OpenSnapshot,
  next: OpenSnapshot,
): OpenSnapshot {
  const [older, newer] = Date.parse(previous.generatedAt) > Date.parse(next.generatedAt)
    ? [next, previous]
    : [previous, next];
  const merged = new Map(older.places.map((place) => [place.id, place]));
  for (const place of newer.places) merged.set(place.id, place);
  if (merged.size > 2000)
    throw new Error(
      "O catálogo local atingiu seu limite. Seus dados foram preservados.",
    );
  return { ...newer, places: [...merged.values()] };
}
