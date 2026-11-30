import React, { useState } from "react";
import { Linking, Text, View } from "react-native";
import { Button, s, colors } from "./ui";
import type { Place } from "../domain";
export interface SemanticProps {
  places: Place[];
  onResults: (ids: string[] | null) => void;
}
export default function SemanticSearch(_props: SemanticProps) {
  const [error, setError] = useState("");
  return (
    <View
      style={{
        gap: 12,
        padding: 22,
        borderRadius: 12,
        backgroundColor: "#ECEEE1",
      }}
    >
      <Text style={{ fontFamily: "Serif", fontSize: 29, color: colors.green }}>
        Busque pelo que você tem em mente.
      </Text>
      <Text style={s.body}>
        No celular, a busca textual e o catálogo funcionam offline. A busca com
        IA local está disponível no navegador, sem chave paga.
      </Text>
      <Button
        secondary
        label="Abrir busca com IA no navegador ↗"
        onPress={() =>
          void Linking.openURL(
            "https://desvio-lugares.vercel.app/catalog",
          ).catch(() => setError("Não foi possível abrir o navegador."))
        }
      />
      {error && (
        <Text accessibilityRole="alert" style={s.body}>
          {error}
        </Text>
      )}
    </View>
  );
}
