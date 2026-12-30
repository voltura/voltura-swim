import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { isDeepStrictEqual } from "node:util";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { reviewSlot, ticketReviewSlots } from "./nordic-review-slots.mjs";

// These are public, read-only ticket checks. Each Periode URL and the
// exact prior offer identify one service, including two at Nausta.
const reviews = [
  {
    section: "no-oppkok-molde-fjordhotell", name: "OPPKOK Molde fjordhotell",
    website: "https://www.oppkokbadstue.no/badstuer/molde-fjordhotell",
    url: "https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/nr4EHE5WE8GmsG1XB7IG",
    checkedAt: "2026-12-30T10:10:59.214Z", title: "OPPKOK AS",
    digest: "df5a83e18fd4ab67817ef5245f8cc9b940296ea76c709aba64197f68fcb1b36a",
    offer: {
      title: "Priser og billetter", scope: "Molde Fjordhotell · privat booking",
      prices: ["Per person 200 kr · medlem 150 kr · barn 100 kr"],
      terms: ["Bestill for minst to personer. Sjekk gruppestørrelsen i bestillingen."],
    },
  },
  {
    section: "no-oppkok-lubbenes", name: "OPPKOK Lubbenes",
    website: "https://www.oppkokbadstue.no/badstuer/lubbenes",
    url: "https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/xZoF7cTVpBImFAOKtMVV",
    checkedAt: "2026-12-30T10:11:01.989Z", title: "OPPKOK AS",
    digest: "808ef97b90cac9cf42a11faf2c1b60bf8705575ba7e81fc94ed8b8ecd3fa17c8",
    offer: {
      title: "Priser og billetter", scope: "Lubbenes · privat booking for 2–8 personer",
      prices: ["Per person 200 kr · medlem 150 kr"],
      terms: [],
    },
  },
  {
    section: "no-oppkok-nausta", name: "OPPKOK Nausta",
    website: "https://www.oppkokbadstue.no/badstuer/nausta",
    url: "https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/RQOopvVT0fskxF4AhW1l",
    checkedAt: "2026-12-30T10:11:04.838Z", title: "OPPKOK AS",
    digest: "b2eccd001b537d21cc70bbb66bbb606803c6b4af77f47f425fe7f928eda9101d",
    offer: {
      title: "Priser og billetter", scope: "Nausta · fellesbadstue",
      prices: ["Drop-in 200 kr · barn under 18 år 90 kr"],
      terms: ["Maks ti personer i fellesøkten."],
    },
  },
  {
    section: "no-oppkok-nausta", name: "OPPKOK Nausta",
    website: "https://www.oppkokbadstue.no/badstuer/nausta",
    url: "https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/AovBeu9R1kdp6lLth2OU",
    checkedAt: "2026-12-30T10:11:07.591Z", title: "OPPKOK AS",
    digest: "21f6431282d0c6b73ca8ce2bde3322bc4e993378d303c5de65c3a827d037c389",
    offer: {
      title: "Privat booking", scope: "Nausta · hele badstuen for opptil ti personer",
      prices: ["1 800 kr for hele badstuen"],
      terms: [],
    },
  },
  {
    section: "no-oppkok-padelsenteret", name: "OPPKOK Padelsenteret",
    website: "https://www.oppkokbadstue.no/badstuer/padelsenteret",
    url: "https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/hWC1fX7p2M5aijnbh1ch",
    checkedAt: "2026-12-30T10:11:10.374Z", title: "OPPKOK AS",
    digest: "610719c50e72c026eb8863f02ed41b148541c84269a8bc32b8d04079ae821027",
    offer: {
      title: "Priser og billetter", scope: "Padelsenteret · fellesbadstue",
      prices: ["Voksen 200 kr · barn under 16 år 90 kr · medlem 150 kr"],
      terms: [],
    },
  },
  {
    section: "no-oppkok-kviltorp-camping", name: "OPPKOK Kviltorp camping",
    website: "https://www.oppkokbadstue.no/badstuer/kviltorp-camping",
    url: "https://minside.periode.no/booking/xff2bCXFIkislt5NIgiA/Jsm75lWNPWkJbOpZIkWh",
    checkedAt: "2026-12-30T10:11:13.198Z", title: "Kviltorp camping",
    digest: "2b09d3a67aa54709574140770eece4e829626be2e0b5f24812d247c95b5282a5",
    offer: {
      title: "Priser og billetter", scope: "Kviltorp camping · privat booking",
      prices: ["250 kr per person"],
      terms: ["Bestill for minst to personer. Parker ved resepsjonen eller kiosken ved innkjørselen."],
    },
  },
];

const slots = ticketReviewSlots(reviews.map(item => item.url));
const sha256 = value => createHash("sha256").update(value).digest("hex");
// Lenovo, 30 Dec 2026. All six normal HTTPS downloads returned this
// identical empty Periode shell. Chromium rendered the individual tariffs.
const shell = "7d8447482216fbe24a601ce67fd34a88e1a502c9497d26b73f32e099f0418c6b";
const calendar = / (?:Januar|Februar|Mars|April|Mai|Juni|Juli|August|September|Oktober|November|Desember) man tir ons tor fre lør søn /u;
const time = /^(?:[01]\d|2[0-3]):[0-5]\d - (?:[01]\d|2[0-3]):[0-5]\d(?: (?:\(\d{1,2}\)|\d{1,2} (?:Drop-in plass(?:er)?|privat booking|Ledige bookinger)))?(?: |$)/u;

// The venue, service description, conditions and all prices precede the
// date picker. Ignore only its calendar days, times and remaining capacity.
export function oppkokPriceArticle(body) {
  if (typeof body !== "string" || body.length > 20000) throw Error("Missing OPPKOK booking page");
  const parts = body.normalize("NFC").replace(/\s+/gu, " ").trim().split(calendar);
  if (parts.length !== 2 || !parts[0]) throw Error("Unexpected OPPKOK tariff layout");
  const dates = /^(?:(?:0[1-9]|[12]\d|3[01]) ){27,41}(?:0[1-9]|[12]\d|3[01])(?: |$)/u.exec(parts[1]);
  if (!dates || ![28, 35, 42].includes(dates[0].trim().split(" ").length)) throw Error("Unexpected OPPKOK date picker");
  let rest = parts[1].slice(dates[0].length);
  while (rest) {
    const next = time.exec(rest);
    if (!next) throw Error("Unexpected OPPKOK ticket condition or price after calendar");
    rest = rest.slice(next[0].length);
  }
  return parts[0];
}

function matchingTicket(item, section, checkedAt) {
  if (section?.id !== item.section || section.website !== item.website || section.name !== item.name ||
      !section.reservationOnly || !(Date.parse(checkedAt) >= Date.parse(item.checkedAt))) return;
  const matches = section.admission?.filter(entry => entry.url === item.url);
  if (matches?.length !== 1) return;
  const [ticket] = matches;
  if (Date.parse(ticket.checkedAt) <= Date.parse(checkedAt) &&
      isDeepStrictEqual(ticket, { ...item.offer, url: item.url, checkedAt: ticket.checkedAt })) return ticket;
}

function allowed(request, page, url) {
  if (request.frame() !== page.mainFrame() || request.redirectedFrom()) return false;
  const target = new URL(request.url());
  if (target.username || target.password) return false;
  if (request.isNavigationRequest()) return request.method() === "GET" && request.url() === url;
  if (target.origin === "https://minside.periode.no") {
    return request.method() === "GET" && ["stylesheet", "script"].includes(request.resourceType());
  }
  // The page's public Firestore subscription uses both POST and GET.
  // Allow the listen channel only, without payments, login or writes.
  return target.origin === "https://firestore.googleapis.com" &&
    target.pathname === "/google.firestore.v1.Firestore/Listen/channel" &&
    request.resourceType() === "xhr" && ["GET", "POST"].includes(request.method());
}

async function renderTicket(item) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15000 });
  try {
    const page = await browser.newPage({ locale: "nb-NO", timezoneId: "Europe/Oslo", serviceWorkers: "block" });
    await page.route("**/*", route => allowed(route.request(), page, item.url) ? route.continue() : route.abort());
    const response = await page.goto(item.url, { waitUntil: "domcontentloaded", timeout: 16000 });
    if (response?.status() !== 200 || response.url() !== item.url || response.request().redirectedFrom() ||
        response.headers().refresh !== undefined || !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "") ||
        sha256(await response.body()) !== shell) throw Error("Unexpected OPPKOK booking response");
    // Wait for the booking application's visible prices, calendar and any
    // extra booking conditions that arrive after the initial render.
    await page.waitForFunction(() => {
      const body = document.body.innerText;
      return /\d\s*kr\b/iu.test(body) && /man\s+tir\s+ons\s+tor\s+fre\s+lør\s+søn/u.test(body);
    }, null, { timeout: 10000 });
    const body = page.locator("body");
    let previous;
    for (let attempt = 0; attempt < 6; attempt++) {
      if (attempt) await delay(350);
      const text = await body.innerText({ timeout: 1500 });
      if (page.url() !== item.url || await page.title() !== item.title) throw Error("Unexpected OPPKOK venue");
      if (previous === text && sha256(oppkokPriceArticle(text)) === item.digest) return text;
      previous = text;
    }
    throw Error("Unconfirmed OPPKOK ticket price or terms");
  } finally { await browser.close(); }
}

async function readTicket(item, url, fetchImpl, canStartSource) {
  if (url !== item.url) throw Error("Unexpected OPPKOK ticket URL");
  const html = await fetchNordicSource(url, { retries: 0, fetchImpl: async (target, options) => {
    if (target !== url) throw Error("Unexpected OPPKOK redirect");
    const result = await fetchImpl(target, options);
    if (result.status === 200 && result.url === url && !result.redirected && !result.headers.has("refresh") &&
        /^text\/html\b/iu.test(result.headers.get("content-type") ?? "")) return result;
    await result.body?.cancel();
    throw Error("Unexpected OPPKOK page response (HTTP " + result.status + ")");
  } });
  if (sha256(html) !== shell || fetchImpl !== globalThis.fetch || !canStartSource()) {
    throw Error("OPPKOK ticket page needs review");
  }
  return renderTicket(item);
}

export function oppkokTicketPages(market, facility, checkedAt, planning, canStartSource) {
  if (market !== "no" || !facility.id.startsWith("no-oppkok-") || facility.sections.length !== 1) return [];
  const [section] = facility.sections;
  const result = [];
  for (const item of reviews) {
    if (facility.id !== item.section || !matchingTicket(item, section, checkedAt) ||
        !matchesNordicReviewPin(facility, section, [item.name, "OPPKOK", "1506", item.name, null, "indoor", true]) ||
        (!planning && reviewSlot(checkedAt) % 24 !== slots.get(item.url))) continue;
    result.push({ sectionId: section.id, url: item.url, keys: ["admission"], item,
      readDocument: (url, fetchImpl) => readTicket(item, url, fetchImpl, canStartSource) });
  }
  return result;
}

export function applyOppkokTicket(page, section, body, checkedAt) {
  const { item } = page;
  const ticket = matchingTicket(item, section, checkedAt);
  if (!ticket || page.url !== item.url || page.sectionId !== item.section ||
      sha256(oppkokPriceArticle(body)) !== item.digest) throw Error("OPPKOK ticket or conditions changed");
  ticket.checkedAt = checkedAt;
}
