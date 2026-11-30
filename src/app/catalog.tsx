import React, { useMemo, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Page, Heading, Button, colors, s } from "../components/ui";
import { filterPlaces, type City, type Category } from "../domain";
import { useData } from "../store";
import { rankPlaces } from "../semantic";
import SemanticSearch from "../components/semantic-search";
import PlaceCard from "../components/place-card";
import CityPicker from "../components/city-picker";
export default function Catalog() {
  const params = useLocalSearchParams<{ city?: string }>();
  const initialCity =
    (["Caraguatatuba", "São Sebastião", "Ubatuba", "Ilhabela"] as City[]).find(
      (city) => city === params.city,
    ) ?? "todos";
  const [city, setCity] = useState<City | "todos">(initialCity);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "todos">("todos");
  const [ids, setIds] = useState<string[] | null>(null);
  const {
    catalog,
    catalogMeta,
    error,
    catalogError,
    refreshing,
    refreshCatalog,
  } = useData();
  const regional = useMemo(
    () => catalog.filter((place) => place.city !== "São Paulo"),
    [catalog],
  );
  const candidates = useMemo(
    () => filterPlaces(regional, { city, category }),
    [regional, city, category],
  );
  const filtered = useMemo(
    () =>
      ids === null
        ? filterPlaces(candidates, { query })
        : rankPlaces(candidates, ids),
    [candidates, query, ids],
  );
  const updated = catalogMeta
    ? new Date(catalogMeta.generatedAt).toLocaleDateString("pt-BR")
    : null;
  return (
    <Page scroll={false}>
      <FlatList
        data={filtered}
        keyExtractor={(place) => place.id}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 110, gap: 30 }}
        ListHeaderComponent={
          <View style={{ gap: 18 }}>
            <Heading
              eyebrow="DADOS ABERTOS · LITORAL NORTE"
              title="Há mais para descobrir."
              subtitle="Explore praias e patrimônio mapeados pela comunidade, além da nossa seleção editorial."
            />
            <Text style={s.body}>
              Base OpenStreetMap ·{" "}
              {regional.filter((p) => p.dataOrigin === "openstreetmap").length}{" "}
              registros abertos.{" "}
              {updated
                ? `Importação de ${updated}.`
                : "Usando a base incluída no aplicativo."}{" "}
              A base não informa condições de banho, horário ou preço em tempo
              real.
            </Text>
            <View style={{ alignItems: "flex-start" }}>
              <Button
                secondary
                label={
                  refreshing
                    ? "Atualizando catálogo…"
                    : "Atualizar catálogo pela API"
                }
                disabled={refreshing}
                onPress={() => void refreshCatalog().catch(() => {})}
              />
            </View>
            {error && (
              <Text accessibilityRole="alert" style={s.body}>
                {error}
              </Text>
            )}
            {error && (
              <Text accessibilityRole="alert" style={s.body}>
                {error}
              </Text>
            )}
            {catalogError && (
              <Text accessibilityRole="alert" style={s.body}>
                {catalogError}
              </Text>
            )}
            <CityPicker
              editorial={false}
              city={city}
              onChange={(value) => {
                setCity(value);
                setIds(null);
              }}
            />
            <SemanticSearch
              key={`${city}-${category}-${query}`}
              places={candidates}
              onResults={setIds}
            />
            <TextInput
              accessibilityLabel="Buscar na base aberta"
              placeholder="Ou busque por nome, cidade e palavras-chave…"
              value={query}
              onChangeText={(value) => {
                setQuery(value);
                setIds(null);
              }}
              style={{
                fontFamily: "DM",
                fontSize: 14,
                color: colors.green,
                padding: 17,
                borderWidth: 1,
                borderColor: colors.line,
                borderRadius: 30,
                minHeight: 52,
              }}
            />
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 9 }}>
              {(
                [
                  ["todos", "Todos"],
                  ["praia", "Praias"],
                  ["arquitetura", "Patrimônio histórico"],
                  ["cultura", "Museus e cultura"],
                  ["natureza", "Natureza"],
                ] as const
              ).map(([value, label]) => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  aria-pressed={category === value}
                  accessibilityState={{ selected: category === value }}
                  onPress={() => {
                    setCategory(value);
                    setIds(null);
                  }}
                  style={{
                    paddingHorizontal: 18,
                    paddingVertical: 12,
                    borderRadius: 25,
                    backgroundColor:
                      category === value ? colors.green : "#ECEEE1",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "DM",
                      fontSize: 12,
                      color: category === value ? "white" : colors.green,
                    }}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text
              accessibilityLiveRegion="polite"
              aria-live="polite"
              style={s.fine}
            >
              {filtered.length} lugares na base ampliada
              {ids !== null ? " · ordenados pela IA" : ""}
            </Text>
            <Text style={s.fine}>
              © OpenStreetMap contributors · ODbL1.0. Registros comunitários
              precisam de confirmação de acesso e não equivalem à curadoria
              editorial.
            </Text>
          </View>
        }
        renderItem={({ item }) => <PlaceCard place={item} />}
        ListEmptyComponent={
          <View style={{ gap: 15, paddingVertical: 30 }}>
            <Text style={s.body}>
              Nenhum lugar com essa combinação. Tente outra cidade ou outros
              termos.
            </Text>
            <Button
              secondary
              label="Limpar filtros da base"
              onPress={() => {
                setCity("todos");
                setCategory("todos");
                setQuery("");
                setIds(null);
              }}
            />
          </View>
        }
        ListFooterComponent={
          <View style={{ gap: 15, marginTop: 35 }}>
            <Button
              secondary
              label="Créditos e fontes ↗"
              onPress={() => router.push("/credits")}
            />
            <Button
              label="Voltar à seleção editorial"
              onPress={() => router.push("/")}
            />
          </View>
        }
      />
    </Page>
  );
}
