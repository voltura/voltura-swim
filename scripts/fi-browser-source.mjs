import { readNordicHtml } from "./nordic-html-source.mjs";
import { sourceChecks } from "./source-response.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { vesihiisiUrl, vesihiisiEventUrl } from "./rovaniemi-vesihiisi-pool-hours.mjs";

export const petrelius = "https://www.turku.fi/petreliuksen-uimahalli";

const turkuPages = new Set([
  "https://www.turku.fi/en/samppalinna-outdoor-swimming-stadium/pools-facilities-and-services-samppalinna",
  "https://www.turku.fi/en/impivaara-swimming-centre/pools-water-games-and-diving-times-impivaara",
  "https://www.turku.fi/impivaaran-uimahalli",
  "https://www.turku.fi/impivaaran-uimahalli/impivaaran-uimahallin-muut-palvelut",
  "https://www.turku.fi/impivaaran-uimahalli/uimakoulut-ja-vauvauinti-impivaarassa",
  "https://www.turku.fi/impivaaran-uimahalli/vesijumppa-ja-vesijuoksu-impivaaran-uimahallissa",
  "https://www.turku.fi/liikunta/liikuntapalveluiden-hinnasto",
  "https://www.turku.fi/kupittaan-maauimala",
  "https://www.turku.fi/kupittaan-maauimala/kupittaan-maauimalan-altaat-tilat-ja-palvelut",
  petrelius,
  "https://www.turku.fi/samppalinnan-maauimala",
  "https://www.turku.fi/toimipaikat/impivaaran-uimahallin-kuntosali",
  "https://www.turku.fi/vesijumpat-turun-maauimaloissa",
]);

// Lenovo, 30 Dec 2026. Node cannot complete the issuer chain on these
// three Kotka URLs. Chromium verifies TLS and returns each exact document.
const kotkaPages = new Set([
  "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/karhulan-uimahalli/",
  "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/",
]);
const vesihiisiTariff = "https://www.rovaniemi.fi/Vapaa-aika/Liikuntapalvelut/Uimahalli-Vesihiiden-Hinnasto--price-list";
const kotkaTariff = "https://www.kotka.fi/wp-content/uploads/2026/09/Liikuntapalveluiden-harjoitusvuoromaksut-tilavuokrat-ja-palvelumaksut-1.9.2026.pdf";

export function finnishTariffFallback(url, error, read = readPoolPage) {
  if (url === kotkaTariff && error.cause?.code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE") return read(url);
}

// Lenovo, 30 Dec 2026. These two public spa articles return HTTP 429
// without a cooldown to Node, but HTTP 200 on the exact URL in Chromium.
// A Retry-After response always defers the check to a future run.
const laplandSpaPages = new Set([
  "https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/kylpyla",
  "https://www.laplandhotels.com/fi/hotellit-ja-kohteet/yllas/lapland-hotels-saaga/kylpyla",
]);

// Lenovo, 12 Dec 2026. These Turku pages time out. Both Vesihiisi documents
// need Chromium's certificate chain handling and a Swedish browser profile.
export function finnishBrowserFallback(url, error, read = readPoolPage) {
  if (laplandSpaPages.has(url) && error.status === 429 && error.retryAfter === undefined) return read(url);
  if ((kotkaPages.has(url) || url === vesihiisiTariff) && error.cause?.code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE") return read(url);
  if (turkuPages.has(url) && error.name === "TimeoutError") return read(url);
  if ((url === vesihiisiUrl || url === vesihiisiEventUrl) &&
      (error.status === 403 || error.cause?.code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE")) return read(url);
}

// These three spa pages reject the default request with HTTP 403. The
// publisher verified ordinary HTTPS requests with Finnish HTML headers on
// 30 December 2026. Other status codes and destinations must stay failures.
const scandicPages = new Set([
  "https://www.scandichotels.com/fi/hotellit/scandic-aulanko/kylpyla",
  "https://www.scandichotels.com/fi/hotellit/scandic-eden-nokia/kylpyla",
  "https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla",
]);

// Only these municipal pages returned HTTP 500 for an ordinary request
// and HTTP 200 on the same HTTPS URL with Finnish HTML headers on Lenovo.
const municipalPages = new Set([
  "https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/uimahalli-solina/hinnasto/",
  "https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/uimahalli-solina/aukioloajat-ja-yhteystiedot/",
  "https://www.kuusamo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntakeskus/liikuntakeskuksen-aukioloajat/",
  "https://www.valkeakoski.fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/uimahalli/",
  "https://www.kuusamo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntakeskus/liikuntakeskuksen-hinnasto/",
  "https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/ulkoliikunta/uimarannat/maauimalan-sauna/",
  "https://www.riihimaki.fi/ela-ja-voi-hyvin/liikunta/ulkoliikuntapaikat/maauimala/",
  "https://www.riihimaki.fi/ela-ja-voi-hyvin/liikunta/sisaliikuntapaikat/uimahalli/",
  "https://www.riihimaki.fi/asukaslehti/10-saunaa-ja-yhdeksan-muuta-faktaa-riihimaen-uimahallista/",
  "https://www.valkeakoski.fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/uimahalli/",
]);

// Recovery is a small direct-request budget, not a second chance to launch
// Chromium or make fallback network attempts before the ordinary pass.
export function finnishPlainAdmissionSource(url) {
  return !turkuPages.has(url) && !kotkaPages.has(url) && !laplandSpaPages.has(url) &&
    !scandicPages.has(url) && !municipalPages.has(url) &&
    ![vesihiisiTariff, vesihiisiUrl, vesihiisiEventUrl].includes(url);
}

// These exact municipal pages already have a reviewed ordinary Finnish
// HTML response. Recovery can use that representation directly, once;
// never probe the failing default request or invoke browser/403 fallbacks.
// Both Turku tariff pages have returned the exact reviewed digest using
// an ordinary Finnish HTML request, but the upstream is intermittent.
// Give recovery one short direct attempt; keep the normal schedule and
// its original timeout/browser policy unchanged.
const directTurkuTariffs=new Set([
  "https://www.turku.fi/liikunta/liikuntapalveluiden-hinnasto",
  "https://www.turku.fi/liikunta/liikuntarannekkeet-ja-kausituotteet/liikuntaranneke",
]);
export function finnishDirectMunicipalAdmissionSource(url) {
  return municipalPages.has(url)||directTurkuTariffs.has(url);
}

export function fetchFinnishAdmissionRecoveryPage(url, options) {
  return finnishDirectMunicipalAdmissionSource(url)
    ? readNordicHtml(url, { ...(directTurkuTariffs.has(url)?{timeoutMs:3000}:{}), ...options, retries: 0 }, "municipal pool")
    : fetchNordicSource(url, { ...options, retries: 0 });
}

export async function fetchFinnishPage(url, options, {read=readPoolPage, direct=fetchNordicSource, onTurkuFallback=()=>{}, onTurkuDirect=()=>{}}={}) {
  // Exact English public Aulanko hotel page returns the reviewed edition
  // using an ordinary English HTML request. One direct fetch; no trial
  // request, browser fallback, or alternate representation on failure.
  if (url === "https://www.scandichotels.com/en/hotels/scandic-aulanko")
    return readNordicHtml(url, options, "Scandic public hotel", "en-GB,en;q=0.9");
  try {
    const timeoutMs = turkuPages.has(url) ? 3000 : undefined;
    const result = await direct(url, { timeoutMs, ...options });
    if (turkuPages.has(url)) onTurkuDirect();
    return result;
  } catch (error) {
    if (error.status === 403 && scandicPages.has(url)) return readNordicHtml(url, options, "Scandic spa");
    if (error.status === 500 && municipalPages.has(url)) return readNordicHtml(url, options, "municipal pool");
    if (options.fetchImpl === globalThis.fetch) {
      const fallback = finnishBrowserFallback(url, error, read);
      if (fallback) {
        const result = await fallback;
        // Only a successful already-approved normal browser read after
        // a real direct timeout is evidence of a working transport.
        if (turkuPages.has(url) && error.name === "TimeoutError") onTurkuFallback();
        return result;
      }
    }
    throw error;
  }
}

// Prefer the existing normal browser path only after two exact Turku
// pages needed it successfully in this collection. The last run measured
// 13 direct timeouts at three seconds each. No persistent host block,
// no wider destination, no changed parser or response validation.
export function createFinnishPageReader({page=fetchFinnishPage,read=readPoolPage}={}) {
  const timedOutUrls = new Set();
  const stats={successfulOrdinaryFallbacks:0,preferredReads:0,preferredFailures:0};
  const reader = async (url,options) => {
    const eligible = turkuPages.has(url) && options.fetchImpl === globalThis.fetch;
    const hooks = {read,onTurkuFallback:()=>{if(eligible){timedOutUrls.add(url);stats.successfulOrdinaryFallbacks++;}},
      onTurkuDirect:()=>{if(eligible)timedOutUrls.clear();}};
    if (eligible && timedOutUrls.size >= 2) {
      stats.preferredReads++;
      try { return await read(url); }
      catch {
        // The browser is transiently unavailable or this exact page differs.
        // Restore ordinary transport and its current verified fallback policy.
        stats.preferredFailures++;
        timedOutUrls.clear();
      }
    }
    return page(url, options, hooks);
  };
  reader.stats=()=>({...stats});
  return reader;
}

async function readPoolPage(url) {
  const {chromium} = await import("playwright");
  const browser = await chromium.launch({timeout:15000});
  try {
    const page = await browser.newPage({
      serviceWorkers: "block", locale: "sv-SE", acceptDownloads: url === kotkaTariff,
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
      extraHTTPHeaders: { "Accept-Language": "sv-SE,sv;q=0.9,en;q=0.8" },
    });
    await page.route("**/*",route => {
      const req = route.request();
      return req.method() === "GET" && req.isNavigationRequest() && req.frame() === page.mainFrame() &&
        req.url() === url ? route.continue() : route.abort();
    });
    if (url === kotkaTariff) return await readKotkaTariff(page);
    const res = await page.goto(url,{waitUntil:"domcontentloaded",timeout:16000});
    if (res?.status() !== 200 || res.url() !== url || page.url() !== url ||
        res.request().redirectedFrom() || !/^text\/html\b/iu.test(res.headers()["content-type"] ?? "") ||
        res.headers().refresh !== undefined || Number(res.headers()["content-length"]) > 12000000)
      throw Error("Unexpected Finnish pool page response");
    const html = await page.content();
    if (Buffer.byteLength(html) > 12000000) throw Error("Unexpected Finnish pool document size");
    sourceChecks.publish({key:url,status:200,ok:true});
    return html;
  } finally { await browser.close(); }
}

// A PDF navigation emits a download instead of a rendered page in the
// publisher's headless Chromium. Its exact edition is verified by the caller.
async function readKotkaTariff(page) {
  const [file, response] = await Promise.all([
    page.waitForEvent("download", { timeout: 16000 }),
    page.waitForResponse(r => r.url() === kotkaTariff, { timeout: 16000 }),
    page.goto(kotkaTariff, { timeout: 16000, waitUntil: "domcontentloaded" }).catch(error => {
      if (!error.message.includes("Download is starting")) throw error;
    }),
  ]);
  if (file.url() !== kotkaTariff || response.url() !== kotkaTariff || response.status() !== 200 ||
      response.request().redirectedFrom() || response.headers().refresh !== undefined ||
      !/^application\/pdf\b/iu.test(response.headers()["content-type"] ?? "") ||
      Number(response.headers()["content-length"]) > 10_000_000) {
    throw new Error("Unexpected Kotka tariff response");
  }
  const timer = setTimeout(() => { void file.cancel().catch(() => {}); }, 16000);
  try {
    const stream = await file.createReadStream();
    const chunks = [];
    let size = 0;
    for await (const chunk of stream) {
      size += chunk.length;
      if (size > 10_000_000) throw new Error("Kotka tariff exceeded its size limit");
      chunks.push(chunk);
    }
    if (!size || await file.failure()) throw new Error("Incomplete Kotka tariff");
    sourceChecks.publish({ key: kotkaTariff, status: 200, ok: true });
    return Buffer.concat(chunks, size);
  } finally { clearTimeout(timer); }
}
