import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { sourceChecks } from "./source-response.mjs";

const origin = "https://uunisauna.fi";
const collection = origin + "/collections/varaa-yleinen-saunavuoro";
const pass = origin + "/products/10-kerran-sarjakortti-yleiseen-saunaan";
const reviewedAt = "2026-12-30T14:01:47.524Z";
const address = "Valurinkatu 2C, 03600 Karkkila";
const sessionPrefix = collection + "/products/";
const browserPages = new Set([
  origin + "/", origin + "/pages/yleinen-sauna", collection, pass,
  sessionPrefix + "2-1-lauantai-sekasauna-klo-14-16",
  sessionPrefix + "10-1-sunnuntai-sekasauna-klo-14-16",
  sessionPrefix + "17-1-sunnuntai-sekasauna-klo-14-30-16-30",
]);
const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" });
const weekday = new Intl.DateTimeFormat("fi-FI", { timeZone: "UTC", weekday: "long" });
const dayMs = 86_400_000;
const plain = value => value.replace(/\s+/gu, " ").trim();
const text = node => node.length === 1 ? plain(node.text()) : "";
const amount = price => "€" + price + ",00";
const fail = reason => { throw Error("Uunisauna " + reason); };

async function ordinaryPage(url, fetchImpl) {
  return fetchNordicSource(url, { retries: 0, fetchImpl: async (target, options) => {
    if (target !== url) fail("unexpected redirect from " + url);
    const response = await fetchImpl(target, options);
    if (response.url === url && !response.redirected && !response.headers.has("refresh") &&
        (response.status === 429 || (response.status === 200 && /^text\/html\b/iu.test(response.headers.get("content-type") ?? "")))) {
      return response;
    }
    await response.body?.cancel();
    fail("unexpected response from " + url + " (HTTP " + response.status + ")");
  } });
}

// The six reviewed pages on Lenovo loaded server-rendered HTML with JavaScript
// disabled. Never follow product links or send any transaction from Chromium.
async function browserPage(url) {
  if (!browserPages.has(url)) fail("unreviewed browser page");
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15000 });
  try {
    const page = await browser.newPage({ javaScriptEnabled: false, serviceWorkers: "block", acceptDownloads: false, locale: "fi-FI" });
    await page.route("**/*", route => {
      const request = route.request();
      return request.isNavigationRequest() && request.frame() === page.mainFrame() && request.url() === url &&
        request.method() === "GET" ? route.continue() : route.abort();
    });
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
    if (response?.status() !== 200 || page.url() !== url || response.url() !== url || response.request().redirectedFrom() ||
        !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "") || response.headers().refresh !== undefined ||
        Number(response.headers()["content-length"]) > 1_000_000) {
      fail("browser refused " + url + " (HTTP " + response?.status() + ")");
    }
    const body = await response.body();
    if (body.length > 1_000_000 || page.url() !== url) fail("unexpected browser document at " + url);
    sourceChecks.publish({ key: url, status: 200, ok: true });
    return body.toString("utf8");
  } finally { await browser.close(); }
}

function handles(url) {
  return browserPages.has(url) || (url.startsWith(sessionPrefix) &&
    /^\d{1,2}-\d{1,2}-[a-z]+-sekasauna-klo-\d{1,2}(?:-\d{2})?-\d{1,2}(?:-\d{2})?$/u.test(url.slice(sessionPrefix.length)));
}

// One queue per catalogue refresh, shared by the amenities, hours and ticket
// readers. The shop requested a 60-second pause on Lenovo on 30 December.
// Respect it once in the ticket slot. In all other runs defer the whole host.
export function createUunisaunaReader({ fetchImpl, canStartSource, ticketDue }, {
  browser = fetchImpl === globalThis.fetch ? browserPage : undefined, wait = delay,
} = {}) {
  let deferred = false, recovering = false, queue = Promise.resolve();
  async function get(url) {
    if (deferred || !handles(url) || !canStartSource()) fail("check deferred for " + url);
    if (!recovering) {
      try { return await ordinaryPage(url, fetchImpl); }
      catch (error) {
        if (error.status !== 429) throw error;
        deferred = true;
        if (!ticketDue || !browser || error.retryAfter !== "60" || !browserPages.has(url)) throw error;
        await wait(60_000);
        recovering = true;
        deferred = false;
      }
    }
    if (!browserPages.has(url) || !canStartSource()) fail("browser check deferred for " + url);
    try { return await browser(url); }
    catch (error) { deferred = true; throw error; }
  }
  return { handles, read(url) {
    const result = queue.then(() => get(url));
    queue = result.catch(() => {});
    return result;
  } };
}

function shopPage(html, canonical, title) {
  if (typeof html !== "string" || html.length > 1_000_000) fail("unexpected shop document");
  const $ = load(html);
  $("noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /(?:display\s*:\s*none|visibility\s*:\s*(?:collapse|hidden))/iu.test($(node).attr("style"))).remove();
  const matches = (selector, attribute, value) => $(selector).length === 1 && $(selector).attr(attribute) === value;
  if (!matches('link[rel~="canonical" i]', "href", canonical) || !matches('meta[property="og:url"]', "content", canonical) ||
      !matches('meta[property="og:site_name"]', "content", "Uunisauna") || $('base,meta[http-equiv="refresh" i]').length ||
      text($("head title")) !== title + " – Uunisauna" || $('[role="main"]').length !== 1 || text($('[role="main"] h1')) !== title ||
      !text($("footer")).includes(address)) fail("unconfirmed shop identity at " + canonical);
  return $;
}

// Shopify omits the year. Accept only the named Finnish weekday in the next
// 60 days and leave a complete 24-hour price window before that session.
function sessionDate(title, checkedAt) {
  const match = /^(\d{1,2})\.(\d{1,2})\. ([A-Z]+) SEKASAUNA KLO (\d{1,2})(?::([0-5]\d))?-(\d{1,2})(?::([0-5]\d))?$/u.exec(title);
  if (!match || +match[4] > 23 || +match[6] > 23 ||
      (+match[6] - +match[4]) !== 2 || +(match[7] ?? 0) !== +(match[5] ?? 0)) fail("unexpected public sauna session");
  const instant = Date.parse(checkedAt);
  const local = new Date(date.format(instant));
  const month = +match[2] - 1;
  const day = new Date(Date.UTC(local.getUTCFullYear() + Number(month < local.getUTCMonth()), month, +match[1]));
  if (day.getUTCMonth() !== month || day.getUTCDate() !== +match[1] ||
      weekday.format(day).toUpperCase() !== match[3] || day - local > 60 * dayMs) fail("unconfirmed session date");
  const iso = day.toISOString().slice(0, 10);
  return iso > date.format(instant + dayMs) ? iso : undefined;
}

function availableSession(html, checkedAt) {
  const $ = shopPage(html, collection, "Varaa yleinen saunavuoro");
  const main = $('[role="main"]');
  const cards = main.find("product-card");
  const count = text(main.find(".thb-filter-count"));
  if (!cards.length || cards.length > 48 || ![cards.length + " tuotetta", "1 tuote"].includes(count) ||
      (count === "1 tuote" && cards.length !== 1) ||
      text(main.find('a[href="' + new URL(pass).pathname + '"]')) !== "SARJAKORTTI") fail("incomplete product collection");
  const sessions = new Map();
  for (const card of cards.toArray()) {
    const row = $(card);
    const button = row.find(".product-card--add-to-cart-button");
    if (button.length === 1 && button.is("[disabled]") && text(button) === "Loppuunmyyty" &&
        text(row.find(".out-of-stock")) === "Loppuunmyyty") continue;
    const link = row.find("a.product-card-title");
    const title = text(link);
    const day = sessionDate(title, checkedAt);
    const handle = title.toLowerCase().replace(/\. |[.: ]/gu, "-");
    const url = sessionPrefix + handle;
    const variant = button.attr("data-product-id");
    if (!handles(url) || text(row.find(".product-card-vendor")) !== "Uunisauna" ||
        link.attr("href") !== new URL(url).pathname || button.attr("data-product-handle") !== handle ||
        text(row.find(".price .amount")) !== amount(19) || !/^\d{10,18}$/u.test(variant ?? "") ||
        row.find(".out-of-stock,[disabled],[aria-disabled=true i],del").length || text(button) !== "Lisää koriin" ||
        sessions.has(url)) fail("inconsistent product card");
    if (day) sessions.set(url, { day, title, url, variant });
  }
  const next = [...sessions.values()].sort((a, b) => a.day.localeCompare(b.day))[0];
  if (!next) fail("no eligible upcoming public session");
  return next;
}

function productDigest(html, { title, url, variant, price }) {
  const canonical = url.replace(sessionPrefix, origin + "/products/");
  const $ = shopPage(html, canonical, title);
  const products = $('script[type="application/ld+json"]').toArray()
    .map(node => JSON.parse($(node).text())).filter(obj => obj?.["@type"] === "Product");
  const product = products[0];
  const offer = product?.offers;
  const detail = $('[role="main"] .product-information--inner');
  const button = detail.find('button[name="add"][type="submit"]');
  const variants = detail.find('input[name="id"]').toArray();
  const description = text(detail.find(".product-short-description"));
  if (products.length !== 1 || product.name !== title || product.url !== canonical || product.brand?.name !== "Uunisauna" ||
      offer?.["@type"] !== "Offer" || offer.priceCurrency !== "EUR" || offer.price !== price + ".00" ||
      offer.url !== canonical + "?variant=" + variant || offer.availability !== "http://schema.org/InStock" ||
      detail.length !== 1 || text(detail.find(".product-price-container .price .amount")) !== amount(price) ||
      text(button) !== "Lisää koriin" || button.is("[disabled],[aria-disabled=true i]") || detail.find("del").length ||
      !variants.length || !variants.every(node => $(node).attr("value") === variant) ||
      !description || plain(product.description).replaceAll("&amp;", "&") !== description ||
      (url !== pass && !/^[1-9]\d* varastossa$/u.test(text(detail.find(".product-inventory-notice--text"))))) {
    fail("unconfirmed product or conditions at " + url);
  }
  return createHash("sha256").update(description).digest("hex");
}

async function read({ url, html, checkedAt, canStartSource, readPage }) {
  if (url !== collection || !(Date.parse(checkedAt) >= Date.parse(reviewedAt))) fail("unexpected ticket request");
  const session = availableSession(html, checkedAt);
  if (!canStartSource()) fail("session check deferred");
  const single = productDigest(await readPage(session.url), { ...session, price: 19 });
  if (!canStartSource()) fail("pass check deferred");
  const card = productDigest(await readPage(pass), {
    title: "10 kerran sarjakortti yleiseen saunaan", url: pass, variant: "60875435475278", price: 160,
  });
  return { single, card, checkedAt };
}

export const uunisaunaTickets = [{
  code: "224", section: "fi-uunisauna-karkkila", owner: "Uunisauna", operator: "", name: "Uunisauna", address,
  environment: "indoor", website: origin + "/", url: collection, checkedAt: reviewedAt,
  read,
  // Whole descriptions include wash time, advance booking, the pass's 12-month
  // validity and one use per reservation. A stock change alone is harmless.
  verify: (proof, checkedAt) => proof?.checkedAt === checkedAt &&
    proof.single === "c7b84cd53ee6a7a1e63f75714fbd7988954c9143855f56519d8fc9d46c378690" &&
    proof.card === "87f478fac7fba58068f4913d7ac8868495d3165f918db1d6bff7a5ca787f9af7",
  offers: [{
    title: "Yleinen saunavuoro (2 h)",
    prices: ["Yleinen saunavuoro 19,00 €/hlö", "10 kerran sarjakortti yleisiin saunavuoroihin 160,00 €"],
    terms: ["Vuoron kesto 2 tuntia sisältäen peseytymisajan; ennakkovaraus suositeltava verkkokaupasta.",
      "Sarjakortti voimassa 12 kuukautta ostopäivästä, yksi varaus kuluttaa yhden käyttökerran."],
  }],
}];
