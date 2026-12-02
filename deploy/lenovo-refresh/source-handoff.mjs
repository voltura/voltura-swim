import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { brotliCompressSync, brotliDecompressSync, constants } from "node:zlib";

const landskrona = "https://www.landskrona.se/uppleva-och-gora/idrott-motion-och-friluftsliv/badhus-och-friluftsbad/";
const sourceUrls = [
  "https://pitehavsbad.se/oppettider/",
  "https://pitehavsbad.se/se-gora/aventyrsbadet/",
  "https://pitehavsbad.se/aktiviteter/utomhuspool/",
  "https://storhogna.se/att-gora/spa-och-pool/",
  "https://overtornea.se/oppettider/",
  "https://overtornea.se/?s=Heden%C3%A4set+simhall",
  "https://atransturist.se/gora/bad/",
  "https://www.pajala.se/fritid-och-kultur/idrott-och-motion/pajala-badhus/",
  landskrona + "tillfallig-simhall-2/oppettider-i-tillfalliga-simhallen/",
  landskrona + "tillfallig-simhall-2/",
  landskrona + "citadellbadet/",
  landskrona + "harslovsbadet/",
];
const approvedUrls = new Set(sourceUrls);
const maxEncoded = 64_000;
const maxDecoded = 2_000_000;
const maxAge = 45 * 60_000;

export function compactSourceHtml(html) {
  const structured = html.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script\s*>/giu) ?? [];
  const metadata = html.match(/<meta\b[^>]*(?:article:modified_time|article:published_time)[^>]*>/giu) ?? [];
  const main = html.match(/<main\b[^>]*>[\s\S]*?<\/main\s*>/iu)?.[0] ?? html;
  return main.replace(/<(script|style|svg|noscript|nav)\b[^>]*>[\s\S]*?<\/\1\s*>/giu, "")
    .replace(/<!--[\s\S]*?-->/gu, "").replace(/\s+style="[^"]*"/giu, "").replace(/>\s+</gu, "> <")
    + metadata.join("") + structured.join("");
}

async function downloadSource(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": "VolturaSwim/1.0 (+https://swim.voltura.se)" },
    redirect: "error", signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
    await response.body?.cancel();
    throw new Error("HTTP " + response.status);
  }
  let size = 0;
  const limited = response.body.pipeThrough(new TransformStream({
    transform(chunk, controller) {
      size += chunk.length;
      if (size > maxDecoded) throw new Error("Response exceeded size limit");
      controller.enqueue(chunk);
    },
  }));
  return compactSourceHtml(await new Response(limited).text());
}

async function buildDispatch() {
  const sources = await Promise.all(sourceUrls.map(async url => {
    try { return [url, await downloadSource(url)]; }
    catch (error) {
      console.error("Lenovo source unavailable:", url, error.message);
      return undefined;
    }
  }));
  const pages = sources.filter(Boolean);
  const collectedAt = Date.now();
  let encoded;
  while (pages.length) {
    const data = JSON.stringify({ collectedAt, pages });
    if (Buffer.byteLength(data) <= maxDecoded) {
      encoded = brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } }).toString("base64");
      if (encoded.length <= maxEncoded) break;
    }
    encoded = undefined;
    pages.pop();
  }
  console.error("Lenovo sources included:", pages.length);
  return { ref: "main", inputs: { lenovo_timer: true, ...(encoded && { source_handoff: encoded }) } };
}

export async function readSourceHandoff(eventPath, now = Date.now()) {
  if (!eventPath) return new Map();
  try {
    const { inputs } = JSON.parse(await readFile(eventPath, "utf8"));
    const encoded = inputs?.source_handoff;
    if (![true, "true"].includes(inputs?.lenovo_timer) || !encoded) return new Map();
    if (typeof encoded !== "string" || encoded.length > maxEncoded || !/^[\w+/=]+$/u.test(encoded)) {
      throw new Error("Invalid source payload");
    }
    const { collectedAt, pages } = JSON.parse(brotliDecompressSync(Buffer.from(encoded, "base64"), { maxOutputLength: maxDecoded }));
    if (!Number.isFinite(collectedAt) || collectedAt > now + 60_000 || collectedAt < now - maxAge ||
        !Array.isArray(pages) || pages.length > approvedUrls.size || pages.some(page =>
          !Array.isArray(page) || !approvedUrls.has(page[0]) || typeof page[1] !== "string")) {
      throw new Error("Expired or unrecognized source payload");
    }
    return new Map(pages);
  } catch (error) {
    console.warn("Lenovo source handoff unavailable:", error.message);
    return new Map();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(await buildDispatch()));
}
