import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createEmptyData, parseData, type AppData, type Place } from "./domain";
import { bundledOpenCatalog, places } from "./data/places";
import {
  mergeOpenCatalog,
  parseOpenCatalog,
  type CatalogMeta,
} from "./data/open-catalog";
const key = "desvio:v1";
const catalogKey = "desvio:catalog:v1";
const Context = createContext<{
  data: AppData;
  ready: boolean;
  error: string;
  update: (fn: (data: AppData) => AppData) => Promise<void>;
  catalog: Place[];
  catalogMeta: CatalogMeta;
  catalogError: string;
  refreshing: boolean;
  refreshCatalog: () => Promise<void>;
} | null>(null);
const combine = (open: Place[]) => [
  ...new Map([...places, ...open].map((place) => [place.id, place])).values(),
];
export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState(createEmptyData);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [catalog, setCatalog] = useState(places);
  const [catalogMeta, setCatalogMeta] = useState(bundledOpenCatalog.meta);
  const [catalogError, setCatalogError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const current = useRef(data);
  const catalogCurrent = useRef(places);
  const snapshot = useRef(bundledOpenCatalog.raw);
  const writable = useRef(false);
  const active = useRef(true);
  const loaded = useRef(Promise.resolve());
  const queue = useRef(Promise.resolve());
  const refreshingTask = useRef<Promise<void> | null>(null);
  useEffect(() => {
    active.current = true;
    loaded.current = (async () => {
      try {
        const [rawCatalog, rawData] = await Promise.all([
          AsyncStorage.getItem(catalogKey),
          AsyncStorage.getItem(key),
        ]);
        let cached = bundledOpenCatalog;
        if (rawCatalog !== null) {
          if (rawCatalog.length > 12_000_000)
            throw new Error("Catálogo local excede o limite.");
          cached = parseOpenCatalog(JSON.parse(rawCatalog), 2000);
        }
        const merged = parseOpenCatalog(
          mergeOpenCatalog(bundledOpenCatalog.raw, cached.raw),
          2000,
        );
        const nextCatalog = combine(merged.places);
        const saved = parseData(
          rawData,
          nextCatalog.map((place) => place.id),
        );
        if (!active.current) return;
        snapshot.current = merged.raw;
        catalogCurrent.current = nextCatalog;
        setCatalog(nextCatalog);
        setCatalogMeta(merged.meta);
        current.current = saved;
        setData(saved);
        writable.current = true;
        setReady(true);
      } catch {
        if (active.current)
          setError(
            "Não foi possível ler seus dados ou catálogo locais. Eles foram preservados. Reabra o aplicativo para tentar novamente.",
          );
      }
    })();
    return () => {
      active.current = false;
      writable.current = false;
    };
  }, []);
  const update = (fn: (value: AppData) => AppData) => {
    const operation = queue.current.then(async () => {
      if (!writable.current)
        throw new Error("Aguarde o carregamento dos dados locais.");
      try {
        const next = parseData(
          JSON.stringify(fn(current.current)),
          catalogCurrent.current.map((place) => place.id),
        );
        await AsyncStorage.setItem(key, JSON.stringify(next));
        current.current = next;
        if (active.current) {
          setData(next);
          setError("");
        }
      } catch (cause) {
        if (active.current)
          setError(
            cause instanceof Error
              ? cause.message
              : "Não foi possível salvar seus dados.",
          );
        throw cause;
      }
    });
    queue.current = operation.catch(() => {});
    return operation;
  };
  const refreshCatalog = () => {
    if (refreshingTask.current) return refreshingTask.current;
    const operation = (async () => {
      if (active.current) {
        setRefreshing(true);
        setCatalogError("");
      }
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(
          Platform.OS === "web"
            ? "/api/places"
            : "https://desvio-lugares.vercel.app/api/places",
          { signal: controller.signal },
        );
        if (!response.ok)
          throw new Error(
            "O catálogo remoto está indisponível. Tente novamente.",
          );
        const body = await response.text();
        if (body.length > 2_000_000)
          throw new Error("Resposta do catálogo excede o limite.");
        const next = parseOpenCatalog(JSON.parse(body));
        await loaded.current;
        if (!active.current) return;
        if (!writable.current)
          throw new Error(
            "O catálogo local não pôde ser carregado com segurança. Seus dados foram preservados; reabra o aplicativo antes de atualizar.",
          );
        const merged = parseOpenCatalog(
          mergeOpenCatalog(snapshot.current, next.raw),
          2000,
        );
        await AsyncStorage.setItem(catalogKey, JSON.stringify(merged.raw));
        if (!active.current) return;
        snapshot.current = merged.raw;
        catalogCurrent.current = combine(merged.places);
        setCatalog(catalogCurrent.current);
        setCatalogMeta(merged.meta);
      } catch (cause) {
        if (active.current)
          setCatalogError(
            cause instanceof Error && cause.name !== "AbortError"
              ? cause.message
              : "A atualização demorou demais. Seu catálogo local continua disponível.",
          );
        throw cause;
      } finally {
        clearTimeout(timeout);
        refreshingTask.current = null;
        if (active.current) setRefreshing(false);
      }
    })();
    refreshingTask.current = operation;
    return operation;
  };
  return (
    <Context.Provider
      value={{
        data,
        ready,
        error,
        update,
        catalog,
        catalogMeta,
        catalogError,
        refreshing,
        refreshCatalog,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useData() {
  const value = useContext(Context);
  if (!value) throw new Error("Dados indisponíveis.");
  return value;
}
