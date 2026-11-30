import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { places } from "../src/data/places.ts";
import { searchDocument } from "../src/semantic.ts";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");
const documents = places
  .filter((place) => place.city !== "São Paulo")
  .map((place) => ({ id: place.id, text: searchDocument(place) }));
const fingerprint = crypto
  .createHash("sha256")
  .update(JSON.stringify(documents))
  .digest("hex");
const root = path.resolve("public");
const server = http.createServer((req, res) => {
  const file = path.resolve(
    root,
    "." + new URL(req.url, "http://localhost").pathname,
  );
  if (file === root) {
    res.setHeader("content-type", "text/html");
    res.end("<!doctype html><title>Desvio — indexação local</title>");
    return;
  }
  if (
    !file.startsWith(root + path.sep) ||
    !fs.existsSync(file) ||
    fs.statSync(file).isDirectory()
  ) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader(
    "content-type",
    file.endsWith(".js") ? "application/javascript" : "application/json",
  );
  fs.createReadStream(file).pipe(res);
});
let context;
try {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  context = await chromium.launchPersistentContext("tmp/ai-chrome", {
    executablePath:
      process.env.CHROME_PATH ||
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  const page = await context.newPage();
  page.on("console", (message) => console.log(message.text()));
  page.on("pageerror", (error) => console.error(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  const index = await page.evaluate(
    (documents) =>
      new Promise((resolve, reject) => {
        const worker = new Worker("/ai/worker.js", { type: "module" });
        const timer = setTimeout(() => {
          worker.terminate();
          reject(new Error("Tempo de indexação excedido."));
        }, 600000);
        worker.onerror = (event) => {
          clearTimeout(timer);
          reject(new Error(event.message));
        };
        worker.onmessage = ({ data }) => {
          if (
            data.type === "indexed" &&
            (data.completed % 10 === 0 || data.completed === data.total)
          )
            console.log(`Indexados ${data.completed}/${data.total}`);
          if (data.type === "error") {
            clearTimeout(timer);
            worker.terminate();
            reject(new Error(data.message));
          }
          if (data.type === "result") {
            clearTimeout(timer);
            worker.terminate();
            resolve(data.index);
          }
        };
        worker.postMessage({ id: 1, kind: "index", documents });
      }),
    documents,
  );
  if (
    index.dimension !== 384 ||
    index.documents.length !== documents.length ||
    index.documents.some(
      (item, i) =>
        item.id !== documents[i].id ||
        item.vector.length !== 384 ||
        item.vector.some((value) => !Number.isFinite(value)),
    )
  )
    throw new Error("Índice gerado inválido.");
  const result = {
    ...index,
    fingerprint,
    generatedAt: new Date().toISOString(),
  };
  fs.writeFileSync("public/ai/index.json.tmp", JSON.stringify(result));
  fs.renameSync("public/ai/index.json.tmp", "public/ai/index.json");
  console.log(
    JSON.stringify({
      status: "ok",
      count: documents.length,
      dimension: index.dimension,
      fingerprint,
      bytes: fs.statSync("public/ai/index.json").size,
    }),
  );
} finally {
  if (context) await context.close();
  await new Promise((resolve) => server.close(resolve));
}
