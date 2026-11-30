import React, { useEffect, useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { Button, s, colors } from "./ui";
import type { SemanticProps } from "./semantic-search";
import { semanticCandidates } from "../semantic";
export default function SemanticSearch({ places, onResults }: SemanticProps) {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const worker = useRef<Worker | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const request = useRef(0);
  const callback = useRef(onResults);
  useEffect(() => {
    callback.current = onResults;
  }, [onResults]);
  const cancel = () => {
    request.current++;
    worker.current?.terminate();
    worker.current = null;
    if (timer.current) clearTimeout(timer.current);
    setBusy(false);
    setMessage("");
  };
  useEffect(
    () => () => {
      request.current++;
      worker.current?.terminate();
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  function search() {
    const text = query.trim();
    if (!text || busy) return;
    const candidates = semanticCandidates(places, text);
    if (!candidates.length) {
      onResults([]);
      setMessage("A cidade da pergunta não corresponde aos filtros atuais.");
      return;
    }
    const id = ++request.current;
    setBusy(true);
    setMessage("Preparando a IA local. No primeiro uso, aguarde o download.");
    try {
      if (!worker.current)
        worker.current = new Worker("/ai/worker.js", { type: "module" });
      const fail = () => {
        if (request.current !== id) return;
        cancel();
        setMessage(
          "A IA não carregou. Confira a conexão ou use a busca textual.",
        );
      };
      worker.current.onerror = fail;
      worker.current.onmessage = ({ data }) => {
        if (data.id !== id || request.current !== id) return;
        if (data.type === "progress") {
          setMessage(
            typeof data.progress === "number"
              ? `Preparando modelo local: ${data.progress}%`
              : "Preparando a IA local…",
          );
          return;
        }
        if (data.type === "result") {
          if (timer.current) clearTimeout(timer.current);
          setBusy(false);
          const allowed = new Set(candidates.map((p) => p.id));
          const ids = Array.isArray(data.ids)
            ? data.ids.filter(
                (value: unknown): value is string =>
                  typeof value === "string" && allowed.has(value),
              )
            : [];
          callback.current(ids);
          setMessage(
            ids.length
              ? "Resultados aproximados por significado. Confira as fontes e condições de visita."
              : "Nenhuma correspondência confiável. Tente outros termos ou filtros.",
          );
        }
        if (data.type === "error") fail();
      };
      timer.current = setTimeout(fail, 180000);
      worker.current.postMessage({
        id,
        kind: "query",
        query: text,
        allowedIds: candidates.map((p) => p.id),
      });
    } catch {
      cancel();
      setMessage(
        "Este navegador não conseguiu iniciar a IA. Use a busca textual.",
      );
    }
  }
  return (
    <View
      style={{
        gap: 13,
        padding: 24,
        borderRadius: 14,
        backgroundColor: "#ECEEE1",
      }}
    >
      <Text style={s.eyebrow}>BUSCA COM IA DE CÓDIGO ABERTO</Text>
      <Text style={{ fontFamily: "Serif", fontSize: 31, color: colors.green }}>
        O que você quer descobrir?
      </Text>
      <Text style={s.body}>
        Descreva sua ideia, como “patrimônio histórico em Caraguá”. A IA
        encontra lugares do catálogo por significado; ela não inventa respostas.
      </Text>
      <TextInput
        accessibilityLabel="Pergunta para a busca com IA"
        value={query}
        onChangeText={setQuery}
        maxLength={240}
        editable={!busy}
        placeholder="Quero conhecer lugares históricos em Caraguá"
        placeholderTextColor={colors.muted}
        style={{
          backgroundColor: colors.paper,
          borderRadius: 12,
          padding: 16,
          fontFamily: "DM",
          fontSize: 14,
          color: colors.green,
          minHeight: 52,
        }}
      />
      <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
        <Button
          label={busy ? "Consultando IA…" : "Buscar com IA"}
          disabled={busy || !query.trim()}
          onPress={search}
        />
        {busy ? (
          <Button secondary label="Cancelar IA" onPress={cancel} />
        ) : (
          <Button
            secondary
            label="Limpar busca com IA"
            onPress={() => {
              onResults(null);
              setMessage("");
              setQuery("");
            }}
          />
        )}
      </View>
      {message && (
        <Text
          accessibilityLiveRegion="polite"
          aria-live="polite"
          style={s.body}
        >
          {message}
        </Text>
      )}
      <Text style={s.fine}>
        MiniLM multilíngue · Apache2. Consulta processada neste navegador. O
        primeiro uso baixa cerca de 150 MB do modelo; pode ser mantido em cache
        pelo navegador. Não consulta condições de banho ou horários em tempo
        real.
      </Text>
    </View>
  );
}
