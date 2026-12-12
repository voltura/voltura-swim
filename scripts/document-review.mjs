// Standalone, review-only. Never import these guesses into a catalogue.
import { createHash, randomUUID } from "node:crypto";
import { mkdir, open, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";
import { download, publicUrl } from "./source-link-check.mjs";

const maxBytes = 12 * 1024 * 1024;
const maxPages = 4;
const date = /\b(?:20\d\d-\d\d-\d\d|\d{1,2}[./]\d{1,2}(?:[./](?:20)?\d\d)?|\d{1,2}\.?\s+(?:jan|feb|mar|apr|maj|mai|jun|jul|aug|sep|okt|nov|dec|des|janúar|febrúar|mars|apríl|maí|júní|júlí|ágúst|sept|október|nóv|desember|tammi|helmi|maalis|huhti|touko|kesä|heinä|elo|syys|loka|marras|joulu)\p{L}*)\b/iu;
const hours = /\b(?:[01]?\d|2[0-4])[:.][0-5]\d\b|\b(?:[01]?\d|2[0-4])\s*[-–—]\s*(?:[01]?\d|2[0-4])\b/u;
const terms = /öppet|stängt|öppettid|lukket|stengt|åpent|åbent|åpningstid|åbningstid|opið|lokað|auki|avoinna|suljettu|closed|opening hours|mandag|måndag|mánudag|maanantai|sauna|bastu|badstue|adgang|entré|hinnasto|(?:NOK|SEK|DKK|kr)\b|€/iu;

export function candidateLines(text) {
  const result = [];
  for (const line of text.split(/\r?\n/u)) {
    const snippet = line.trim().replace(/\s+/gu," ").slice(0,320);
    if (date.test(snippet) || hours.test(snippet) || terms.test(snippet)) result.push(snippet);
    if (result.length === 60) break;
  }
  return result;
}

export function format(bytes) {
  if (!bytes.length || bytes.length > maxBytes) throw Error("Document must be 1 byte to 12 MiB");
  if (bytes.subarray(0,5).toString() === "%PDF-") return "pdf";
  if (bytes.subarray(0,8).toString("hex") === "89504e470d0a1a0a") return "png";
  if (bytes.subarray(0,3).toString("hex") === "ffd8ff") return "jpeg";
  throw Error("Expected a PDF, PNG or JPEG");
}

function run(binary, args, input) {
  // Limit native decoders independently of the size of the compressed image.
  const limit = process.platform === "linux" && binary !== process.execPath;
  const proc = spawnSync(limit ? "/usr/bin/prlimit" : binary,
    limit ? ["--as=1073741824", "--", binary, ...args] : args,
    { input, timeout:15_000, killSignal:"SIGKILL", maxBuffer:maxBytes, windowsHide:true,
      env:{ ...process.env, OMP_THREAD_LIMIT:"1" } });
  if (proc.error || proc.status !== 0)
    throw Error(binary + " failed: " + (proc.error?.code || proc.stderr.toString().slice(-300) || proc.signal));
  return proc.stdout;
}

// PDF parsing runs in a separate process with its own deadline and V8 heap cap.
async function pdfText() {
  const { getDocumentProxy } = await import("unpdf");
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const pdf = await getDocumentProxy(new Uint8Array(Buffer.concat(chunks)), { verbosity:0, isEvalSupported:false });
  try {
    const pages = [];
    for (let i=1; i<=Math.min(maxPages, pdf.numPages); i++) {
      const page = await pdf.getPage(i);
      const { items } = await page.getTextContent();
      const text = items.map(item => (item.str ?? "") + (item.hasEOL ? "\n" : " ")).join("");
      pages.push(text.slice(0,100_000));
    }
    process.stdout.write(JSON.stringify({ total:pdf.numPages, pages }));
  } finally { await pdf.loadingTask.destroy(); }
}

function extract(bytes, type, lang, ocr) {
  const pdf = type === "pdf";
  const { total, pages } = pdf ? JSON.parse(run(process.execPath,
    ["--max-old-space-size=192", import.meta.filename, "--pdf-text-internal"], bytes)) : { total:1, pages:[""] };
  const reviewed = pages.map((text, index) => {
    const page = index+1;
    const native = candidateLines(text);
    if (pdf && !ocr && native.length) return { page, method:"pdf-text", lines:native };
    const number = String(page);
    const image = pdf ? run("pdftoppm", ["-f", number, "-l", number, "-scale-to", "1800", "-png", "-singlefile", "-"], bytes) : bytes;
    const recognized = run("tesseract", ["stdin", "stdout", "-l", lang, "--psm", "6"], image);
    return { page, method:pdf ? "pdf+ocr" : "ocr",
      lines:[...new Set([...native, ...candidateLines(recognized.toString())])] };
  });
  return { totalPages:total, truncated:total>maxPages, pages:reviewed };
}

async function fromFile(file) {
  const handle = await open(file, "r");
  try {
    const info = await handle.stat();
    if (!info.isFile() || info.size > maxBytes) throw Error("Expected regular file up to 12 MiB");
    const bytes = Buffer.alloc(info.size);
    const { bytesRead } = await handle.read(bytes);
    if (bytesRead !== info.size) throw Error("Incomplete local read");
    return bytes;
  } finally { await handle.close(); }
}

export async function fetchDocument(source, request = download) {
  let url = publicUrl(source);
  for (let i=0; i<=3; i++) {
    const result = await request(url.href, maxBytes);
    if (result.status === 200) return { bytes:result.bytes, resolved:url.href };
    if (![301,302,303,307,308].includes(result.status) || !result.location) throw Error("HTTP " + result.status);
    url = publicUrl(new URL(result.location, url));
  }
  throw Error("Too many redirects");
}

async function save(path, data) {
  const tmp = path + "." + randomUUID();
  try {
    await writeFile(tmp, JSON.stringify(data,null,2) + "\n", { mode:0o600, flag:"wx" });
    await rename(tmp, path);
  } finally { await rm(tmp,{ force:true }); }
}

export async function review({ url, file, source, out="reports", lang="eng", ocr=false }, engine=extract) {
  if (!(url && !file && !source || !url && file && source)) throw Error("Supply --url or --file plus --source");
  if (!/^[a-z]{3}(?:\+[a-z]{3}){0,3}$/u.test(lang)) throw Error("Invalid language selection");
  const original = publicUrl(url ?? source).href;
  const { bytes, resolved } = file ? { bytes:await fromFile(file) } : await fetchDocument(original);
  const type = format(bytes);
  const digest = createHash("sha256").update(bytes).digest("hex");
  const key = digest + "." + lang + (ocr ? ".ocr" : "") + ".v1.json";
  const dir = join(out,"documents");
  await mkdir(dir,{ recursive:true, mode:0o700 });
  const path = join(dir,key);
  let cached = false;
  let analysis;
  try {
    analysis = JSON.parse(await readFile(path,"utf8"));
    cached = true;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    analysis = engine(bytes,type,lang,ocr);
    await save(path,analysis);
  }
  const result = { reviewOnly:true, source:original, resolved, local:Boolean(file), digest, type, lang, cached,
    processedAt:new Date().toISOString(), ...analysis };
  await save(join(out,"document-review.json"),result);
  return result;
}

// Remember attempts separately from successful extraction. A failed retry must
// not renew a stale digest or replace the last usable lines with guesses.
export async function reviewQueue({ queue, out="reports", lang="eng", ocr=false }, processOne=review, now=Date.now()) {
  await mkdir(out,{ recursive:true, mode:0o700 });
  const path = join(out,"document-queue.json");
  const lock = path + ".lock";
  const guard = await open(lock,"wx",0o600);
  try {
    const { leads } = JSON.parse(await readFile(queue,"utf8"));
    if (!Array.isArray(leads)) throw Error("Expected discovery JSON with leads");
    const targets = new Set();
    for (const lead of leads) {
      if (!["documents","photos"].includes(lead?.kind)) continue;
      try {
        const { href, pathname, hostname } = publicUrl(lead.url);
        if (/\.(?:pdf|png|jpe?g)$/iu.test(pathname) && !/(^|\.)(?:fbcdn\.net|cdninstagram\.com)$/iu.test(hostname))
          targets.add(href);
      } catch { /* not a durable public source */ }
    }
    const records = new Map();
    try {
      const prior = JSON.parse(await readFile(path,"utf8"));
      for (const entry of prior.records) if (targets.has(entry.source)) records.set(entry.source,entry);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    const processedAt = new Date(now).toISOString();
    const priority = url => /\.(pdf)$/iu.test(url) || /tider|opnun|aika|timer|time|jul|schedule/iu.test(url) ? 0 : 1;
    const age = url => Date.parse(records.get(url)?.attemptedAt) || 0;
    const due = [...targets].filter(url => {
      const entry = records.get(url);
      return !entry || now-age(url) >= (entry.error ? 1 : 7)*86400000;
    }).sort((a,b) => age(a)-age(b) || priority(a)-priority(b)).slice(0,2);
    let errors = 0, changed = 0;
    for (const source of due) {
      const previous = records.get(source);
      try {
        const result = await processOne({ url:source, out, lang, ocr });
        const different = Boolean(previous?.digest && previous.digest !== result.digest);
        if (different) changed++;
        // Keep a short preview. The full extraction is in the digest cache.
        const pages = result.pages.map(page => ({ ...page, lines:page.lines.slice(0,4) }));
        records.set(source,{ ...result, pages, attemptedAt:processedAt, changed:different,
          changedAt:different ? processedAt : previous?.changedAt });
      } catch (error) {
        errors++;
        records.set(source,{ ...previous, source, attemptedAt:processedAt, error:error.message.slice(0,240) });
      }
    }
    const summary = { candidates:targets.size, attempted:due.length, errors, changed };
    await save(path,{ reviewOnly:true, processedAt, ...summary, records:[...records.values()] });
    return summary;
  } finally {
    await guard.close();
    await rm(lock,{ force:true });
  }
}

if (import.meta.main) {
  if (process.argv[2] === "--pdf-text-internal") await pdfText();
  else {
    const { values } = parseArgs({ options:{
      queue:{ type:"string" }, url:{ type:"string" }, file:{ type:"string" }, source:{ type:"string" },
      out:{ type:"string" }, lang:{ type:"string" }, ocr:{ type:"boolean" }
    } });
    if (values.queue && (values.url || values.file || values.source)) throw Error("Use --queue alone");
    console.log(JSON.stringify(values.queue ? await reviewQueue(values) : await review(values),null,2));
  }
}
