import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { arcticForestSpaTicket } from "./fi-arctic-forest-spa-ticket.mjs";

const lake = "https://www.appara.fi/ahveniston-rantasauna";
const appara = "https://verkkokauppa.appara.fi/tuotteet/saunavuoro-kertavaraus";
const product = "https://verkkokauppa.appara.fi/api/Pages/appara/tuotteet/saunavuoro-kertavaraus";
const harriniva = "https://harriniva.fi/en/arctic-sauna-world/";
const channel = "8e257c5b-fc54-4242-a659-5a51941d9ba8";
const arctic = "https://widgets.bokun.io/online-sales/" + channel + "/experience/240249";
const widget = "/widgets/" + channel;
const activity = widget + "/activity/240249";
const through = "2027-04-11";
const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" });
const english = options => new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" });
const longDate = english({ dateStyle: "long" });
const weekday = english({ weekday: "short" });
const month = english({ month: "long", year: "numeric" });
const sha256 = value => createHash("sha256").update(value).digest("hex");
const normalize = text => text.normalize("NFC").replace(/\s+/gu, " ").trim();

function exactSource(url, type, fetchImpl) {
  return fetchNordicSource(url, { retries: 0, timeoutMs: 8000, fetchImpl: async (target, options) => {
    if (target !== url) throw Error("Unexpected Finnish booking redirect");
    const result = await fetchImpl(target, options);
    if (result.url === url && !result.redirected && result.status === 200 && !result.headers.has("refresh") &&
        result.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === type) return result;
    await result.body?.cancel();
    throw Error("Unexpected response from " + url + " (HTTP " + result.status + ")");
  } });
}

// Appara's public shop downloads this same-site product as JSON. It contains
// both the visible age and reservation terms and the actual EUR price variants.
async function readAppara({ url, html, checkedAt, canStartSource, fetchImpl, ordinaryDownload, readPage }) {
  if (url !== appara || !ordinaryDownload || typeof fetchImpl !== "function" ||
      !(Date.parse(checkedAt) >= Date.parse(apparaChecked)) || typeof html !== "string" || html.length > 300000)
    throw Error("Unexpected Appara ticket request");
  const $ = load(html);
  $("script,style").remove();
  if ($("title").text() !== "Liikuttajat" || $("body > app-root").length !== 1 || $("body").text().trim() ||
      $('link[rel~="canonical" i],meta[http-equiv="refresh" i]').length || !canStartSource())
    throw Error("Unconfirmed Appara booking page");
  const official = readPage ? await readPage(lake) : await exactSource(lake, "text/html", fetchImpl);
  const operator = nordicPageFingerprint(official, lake).digest;
  const links = load(official);
  links("nav,header,footer,[hidden],[inert],[aria-hidden=true i]").remove();
  if (operator !== lakeArticle || !links('a[href="' + appara + '"]').length || !canStartSource())
    throw Error("Appara sauna timetable or product link changed");
  const text = await exactSource(product, "application/json", fetchImpl);
  if (text.length > 100000) throw Error("Oversized Appara product");
  const { product: ticket, isAvailable } = JSON.parse(text);
  if (!isAvailable || ticket?.productId !== "40a77b44-2b5b-4090-8603-0dbdf54f14e0" ||
      ticket.productName !== "Rantasauna - kertavaraus" || ticket.outOfStock !== false ||
      ticket.productReservable?.timeSlot !== 60) throw Error("Unexpected Appara sauna product");
  return { checkedAt, operator, digest: sha256(text), variants: ticket.productVariants };
}

const lakeArticle = "fe1daf061c54e6bd79b1121f964e3f33a5faa57edf40f1f7b71a1c0abc47571f";
const apparaChecked = "2026-12-30T13:54:06.207Z";
function verifyAppara(proof, checkedAt) {
  // Pin the complete response, including the HTML and text descriptions, fees,
  // purchase limits and availability. Never use the loyalty-credit or hire rows.
  if (proof?.checkedAt !== checkedAt || proof?.operator !== lakeArticle || !(Date.parse(checkedAt) >= Date.parse(apparaChecked)) ||
      proof?.digest !== "d480327a8c6a8c2f8812ab580a34f49b5c4cbece86e85ab7a79c7127bec9d159" ||
      !Array.isArray(proof.variants)) return false;
  return [["aikuinen", 990], ["lapsi", 690]].every(([kind, cents]) => {
    const rows = proof.variants.filter(v => v?.name === "Kertalippu " + kind + " (yleinen vuoro)");
    const [row] = rows;
    return rows.length === 1 && row.currency === "EUR" && row.forSale === true && row.isAvailable === true &&
      row.unitCost === cents && row.startingPrice === cents && row.showStartingPrice === false &&
      row.reservableResourceLimit?.simultaneouslyReservationAmount === 12;
  });
}

// Sample the next two weeks in Helsinki civil time. Keep the example
// strictly ahead of the entire 24-hour publication window and in season.
const resortArticle = "731a04b88e296ccd83091ab3b33e149f76a0b6b71210f23a10e51a42e9de0e14";
const arcticChecked = "2026-12-30T13:59:44.477Z";
function sampleDays(checkedAt) {
  const ms = Date.parse(checkedAt);
  if (!(ms >= Date.parse(arcticChecked)) || day.format(ms + 86400000) > through) return [];
  const today = Date.parse(day.format(ms));
  const result = [];
  for (let i = 2; i <= 14; i++) {
    const date = new Date(today + i * 86400000);
    if (date.toISOString().slice(0, 10) > through) break;
    result.push(date);
  }
  return result;
}

function verifyArctic(proof, checkedAt) {
  if (proof?.checkedAt !== checkedAt || proof?.operator !== resortArticle ||
      proof.intro !== "a9661b30c161c53db5ea8acf87e2f752b97f58735a9fac753df32a3329d1e738" ||
      typeof proof.quote !== "string" || proof.quote.length > 3000) return false;
  const [detail, calendar, extra] = proof.quote.split(" Back to calendar Choose a date ");
  const participants = "Adults Age 12+ 1 Children Age 4 - 11 1 ";
  const date = sampleDays(checkedAt).find(d => detail.startsWith(participants + longDate.format(d) + " Choose a time "));
  if (!date || !calendar || extra !== undefined) return false;
  const times = detail.slice((participants + longDate.format(date) + " Choose a time ").length).split(" ");
  if (!times.every(time => /^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(time))) return false;
  let rest = calendar;
  const header = month.format(date) + " Mon Tue Wed Thu Fri Sat Sun ";
  if (!rest.startsWith(header)) return false;
  rest = rest.slice(header.length);
  const count = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  for (let i = 1; i <= count; i++) {
    if (!rest.startsWith(i + " ")) return false;
    rest = rest.slice(String(i).length + 1);
    if (rest.startsWith("€ 72.00 ")) rest = rest.slice("€ 72.00 ".length);
    else if (i === date.getUTCDate()) return false;
  }
  // Match the itemised ticket, its date and the full total. A different
  // currency, a surcharge or a price from a neighbouring day is insufficient.
  const before = "Showing prices in EUR (Euro) Booking Summary TEAR HERE Arctic Sauna World Adults:1 x €45.00 Children:1 x €27.00 ";
  const after = " " + weekday.format(date) + ", " + longDate.format(date) + " Total: €72.00 Add to cart Powered by";
  return times.some(time => rest === before + time + after);
}

// The widget requests public availability by month, using a count of guests.
// Never forward its separate shopping-cart request, analytics or any booking.
const oneAdult = '{"pricingCategories":[{"id":176639,"quantity":1}]}';
const pair = '{"pricingCategories":[{"id":176639,"quantity":1},{"id":15981,"quantity":1}]}';
const calendarPath = date => activity + "/" + date.getUTCFullYear() + "/" + (date.getUTCMonth() + 1);

export function arcticPriceRequest(request, paths) {
  const target = new URL(request.url());
  if (target.protocol !== "https:" || target.port || target.username || target.password || request.redirectedFrom()) return false;
  const get = request.method() === "GET";
  if (request.isNavigationRequest()) return get && target.href === arctic;
  const type = request.resourceType();
  if (target.hostname === "static.bokun.io") return get && type === "script" && !target.search &&
    /^\/(?:[0-9]+|OnlineSalesAvo|OnlineSalesRenderer|OnlineSalesContent|WidgetProductPageChunk)\.[0-9a-f]{20}\.js$/u.test(target.pathname);
  if (target.hostname !== "widgets.bokun.io" || !["xhr", "fetch"].includes(type) ||
      ![...target.searchParams.keys()].every(k => ["availabilityRequired", "currency", "sessionId", "lang"].includes(k))) return false;
  const path = target.pathname;
  if (get) return ["/locales/en-GB/frontend.json", widget + "/mainConfig/false", widget + "/config/conversionRate",
    activity, activity + "/options"].includes(path);
  if (request.method() !== "POST" || type !== "xhr") return false;
  return path === activity + "/-1/-1" ? request.postData() === '{"pricingCategories":[]}' :
    paths.has(path) && [oneAdult, pair].includes(request.postData());
}

async function quoteArctic(checkedAt, dates) {
  const today = new Date(day.format(Date.parse(checkedAt)));
  const paths = new Set([today, ...dates].map(calendarPath));
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 8000 });
  const timer = setTimeout(() => browser.close().catch(() => {}), 20000);
  try {
    const page = await browser.newPage({ serviceWorkers: "block", acceptDownloads: false,
      locale: "en-GB", timezoneId: "Europe/Helsinki" });
    page.setDefaultTimeout(6000);
    let requests = 0, bytes = 0;
    await page.context().routeWebSocket("**/*", socket => socket.close());
    await page.context().route("**/*", async route => {
      try {
        const request = route.request();
        if (request.frame() !== page.mainFrame() || !arcticPriceRequest(request, paths) || ++requests > 75)
          return await route.abort();
        const response = await route.fetch({ maxRedirects: 0, timeout: 6500 });
        try {
          if (response.status() !== 200 || response.url() !== request.url() ||
              response.headers().refresh !== undefined || Number(response.headers()["content-length"]) > 6000000)
            return await route.abort();
          bytes += (await response.body()).length;
          if (bytes > 9000000) return await route.abort();
          await route.fulfill({ response });
        } finally { await response.dispose(); }
      } catch { await route.abort().catch(() => {}); }
    });
    const res = await page.goto(arctic, { waitUntil: "domcontentloaded", timeout: 10000 });
    if (res?.status() !== 200 || res.url() !== arctic || !/^text\/html\b/iu.test(res.headers()["content-type"] ?? ""))
      throw Error("Unexpected Arctic Sauna World response");
    // Selecting a date and time displays an itemised price before checkout.
    // Wait for the calendar for *both* participants before reading any dates.
    const priced = async (control, date) => {
      await Promise.all([
        page.waitForResponse(r => r.status() === 200 && new URL(r.url()).pathname === calendarPath(date) &&
          r.request().postData() === pair),
        control.click(),
      ]);
      await page.getByTestId("Children-selector").getByTestId("total-selected").filter({ hasText: /^1$/u }).waitFor();
      await page.locator(".CalendarHeader").getByText(month.format(date), { exact: true }).waitFor();
    };
    await priced(page.getByTestId("Children-selector").getByTestId("plus-button"), today);
    const available = page.locator('button[data-testid="Available"]:enabled, button[data-testid="SellingOut"]:enabled');
    let current = today;
    for (const date of dates) {
      if (calendarPath(date) !== calendarPath(current)) {
        await priced(page.getByRole("button", { name: "Go forward 1 month" }), date);
        current = date;
      }
      const cell = available.filter({ has: page.getByTestId("day-of-month-" + date.getUTCDate()) });
      if (await cell.count() !== 1) continue;
      await cell.click();
      await page.locator('button[data-testid="start-time-button"]:enabled').first().click();
      await page.getByTestId("summary-date").waitFor();
      const text = await page.locator("body").innerText();
      if (page.url() !== arctic || (await page.title()).trim() !== "Arctic Sauna World" ||
          text.length > 20000 || bytes > 9000000 || requests > 75) break;
      const [intro, quote, extra] = normalize(text).split(" Participants ");
      if (!quote || extra !== undefined) break;
      return { intro: sha256(intro), quote };
    }
    throw Error("Missing Arctic Sauna World public price for a nearby date");
  } finally {
    clearTimeout(timer);
    await browser.close();
  }
}

async function readArctic({ url, html, checkedAt, canStartSource, fetchImpl, ordinaryDownload, readPage }) {
  const dates = sampleDays(checkedAt);
  if (url !== arctic || !ordinaryDownload || fetchImpl !== globalThis.fetch || !dates.length ||
      typeof html !== "string" || html.length > 200000 ||
      nordicPageFingerprint(html, url).digest !== "ff51fc828805dc061b607078729b9549dbff8a1926663669f8b8f6c5de0a0250" ||
      !canStartSource()) throw Error("Unexpected Arctic Sauna World ticket page");
  // The operator, not the widget, gives the winter dates and free ages.
  const official = readPage ? await readPage(harriniva) : await exactSource(harriniva, "text/html", fetchImpl);
  const operator = nordicPageFingerprint(official, harriniva).digest;
  if (!load(official)('a[href="' + arctic + '"]').length ||
      operator !== resortArticle ||
      !canStartSource()) throw Error("Arctic Sauna World terms or booking link changed");
  return { checkedAt, operator, ...await quoteArctic(checkedAt, dates) };
}

const originalAppara = { title: "Kertalippu", prices: ["Kertalippu 8,90 €/hlö (1 h, sama aikuisille ja lapsille, max 12 hlö/vuoro; etusivulla alk. 8,90 €)"], terms: ["Sauna lämpimänä keskiviikosta sunnuntaihin; yleiset sekasaunavuorot kaikille halukkaille, paikka varataan etukäteen varauskalenterista.", "Varauskalenterista saa koodin sähkölukkoon ja alakerran pukuhuoneisiin; saunalla ei ole henkilökuntaa.", "Tarkat vuoroajat ja hinnat varauskalenterissa.", "5 ja 10 kerran sarjaliput edullisemmin (hintoja ei julkaistu sivulla).", "Vuoroajat vain varauskalenterissa — aukioloajat tuntemattomat, tarkista 20.–22.12."] };

export const finnishBookingTickets = [
  {
    section: "fi-apparan-rantasauna-hameenlinna",
    owner: "Apparan rantasauna",
    operator: "Appara",
    code: "109",
    name: "Apparan rantasauna",
    website: lake,
    address: "Olympiakatu 18-20, 13130 Hämeenlinna",
    environment: "mixed",
    reservationOnly: true,
    previousUrl: lake,
    previousBooking: { title: "Varaa yleinen saunavuoro", url: "https://verkkokauppa.appara.fi/tuotteet/yleinen-saunavuoro" },
    url: appara,
    checkedAt: apparaChecked,
    read: readAppara,
    recoveryRead: "direct",
    verify: verifyAppara,
    offers: [originalAppara],
    seedOffers: [{ ...originalAppara, terms: [...originalAppara.terms,
      "Sarjalipun etupisteet voimassa 12 kuukautta ostohetkestä (verkkokaupan ehdot); sarjalipputilaus sitova, ei palautusta."] }],
    updated: [{
      title: "Kertalippu",
      prices: ["Aikuinen 9,90 €", "Alle 16-vuotias 6,90 €"],
      terms: ["Sauna lämpenee keskiviikosta sunnuntaihin. Yleinen vuoro kestää tunnin, ja mukaan mahtuu 12 henkilöä.",
        "Varaa paikka etukäteen. Saat pukuhuoneiden PIN-koodin sähköpostitse maksun jälkeen."],
    }],
  },
  {
    section: "fi-arctic-sauna-world",
    owner: "Arctic Sauna World",
    operator: "Harriniva Hotels & Safaris",
    code: "498",
    name: "Arctic Sauna World",
    website: harriniva,
    address: "Jerisjärventie 91, 99300 Muonio",
    environment: "indoor",
    previousUrl: "https://harriniva.fi/en/package/best-of-northern-lights-muonio/",
    url: arctic,
    checkedAt: arcticChecked,
    from: "2026-11-28",
    through,
    read: readArctic,
    verify: verifyArctic,
    offers: [{ title: "Liput", prices: ["Aikuiset ja yli 12-vuotiaat 45 €", "Alle 4-vuotiaat maksutta"], terms: ["Lippu voimassa 2 tuntia; ennakkovaraus suositeltu.", "Lasten 4–11 v. ja perhelipun hinta vain varausjärjestelmässä, ei julkaistu sivulla.", "Talvikausi 28.11.2026–11.4.2027."] }],
    updated: [{
      title: "Esimerkkihinnat (2 h)",
      prices: ["12 vuotta täyttänyt 45 €", "4–11-vuotias 27 €", "Alle 4-vuotiaat maksutta"],
      terms: ["Hinnat on tarkistettu yhdelle aikuiselle ja yhdelle lapselle. Tarkista oman vuorosi hinta ja saatavuus varauskalenterista.",
        "Uima-asu on pakollinen. Pyyhe sisältyy hintaan.", "Talvikausi 28.11.2026–11.4.2027."],
    }],
  },
  arcticForestSpaTicket,
];
