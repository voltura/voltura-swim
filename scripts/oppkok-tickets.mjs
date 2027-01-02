import { createHash } from "node:crypto";
import { load } from "cheerio";
import { setTimeout as delay } from "node:timers/promises";
import { isDeepStrictEqual } from "node:util";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { reviewSlot, ticketReviewSlots } from "./nordic-review-slots.mjs";

// These are public, read-only ticket checks. Each Periode URL and the
// exact prior offer identify one service, including two at Nausta.
const reviews = [
  // New offers require a live matching operator booking link and an exact blank or renewed destination.
  {"section":"no-oppkok-goma","name":"OPPKOK Goma","website":"https://www.oppkokbadstue.no/badstuer/goma","url":"https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/9EvD2HpDg8zC5HRC08sw","checkedAt":"2026-12-31T05:47:00.000Z","title":"OPPKOK AS","digest":"2377af01541b63c1cd9d9ddf375299feab4caf48f5b50bf8f60118b8d777aeb1","operatorPage":"https://oppkokbadstue.no/badstuer/goma","operatorName":"Goma","mode":"Fellesbadstue","access":"bookingRequired","destination":["OPPKOK Goma","OPPKOK","1505","OPPKOK Goma",null,"indoor",true],"offer":{"title":"Priser og billetter","scope":"Goma · fellesbadstue","prices":["Drop-in 200 kr","Barn under 16 år 90 kr"],"terms":["Medlemsvilkår vises ved innlogging.","Maks åtte personer i fellesøkten."]}},
  {"section":"no-oppkok-andalsnes","name":"OPPKOK Åndalsnes","website":"https://www.oppkokbadstue.no/badstuer/andalsnes","url":"https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/9xNBW5gjGGk4HvPv24Or","checkedAt":"2026-12-31T05:47:00.000Z","title":"OPPKOK AS","digest":"ebd57b94b757cd757c5c3a48d062fce36e7882eebb3f1d77d0f6e3b8c449a08b","operatorPage":"https://oppkokbadstue.no/badstuer/andalsnes","operatorName":"Åndalsnes","mode":"Book her","access":"privateHire","destination":["OPPKOK Åndalsnes","OPPKOK","1539","OPPKOK Åndalsnes",null,"indoor",true],"offer":{"title":"Priser og billetter","scope":"Åndalsnes · privat booking","prices":["Per person 250 kr","Medlem 150 kr"],"terms":["Kontroller gruppestørrelsen i bestillingen."]}},
  {"section":"no-oppkok-elnesvagen","name":"OPPKOK Elnesvågen","website":"https://www.oppkokbadstue.no/badstuer/elnesvagen","url":"https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/NBDL5Rc7T67436LUMnTd","checkedAt":"2026-12-31T05:47:00.000Z","title":"OPPKOK AS","digest":"8a1d7a278fde9972f092e8edbfe85c07a040a570a9d25e30ff8de085e0a4ca1f","operatorPage":"https://oppkokbadstue.no/badstuer/elnesvagen","operatorName":"Elnesvågen","mode":"Book her","access":"privateHire","destination":["OPPKOK Elnesvågen","OPPKOK Elnesvågen","1579","OPPKOK Elnesvågen","6440 Elnesvågen","indoor",true],"offer":{"title":"Priser og billetter","scope":"Elnesvågen · privat booking for 1–8 personer","prices":["Voksen 200 kr","Barn under 16 år 90 kr","Medlem 150 kr"],"terms":[]},"alternativeDigest":"f8dc0880855e7c70ff482dcdce963c34c1ce2b0515bc28bd098b6b48461f86ff"},
  {"section":"no-oppkok-geiranger","name":"OPPKOK Geiranger","website":"https://www.oppkokbadstue.no/badstuer/geiranger","url":"https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/mAy2ScgpWVWZCHhofluh","checkedAt":"2026-12-31T05:47:00.000Z","title":"OPPKOK AS","digest":"64d7488c4cb06b6eb742f6efb7b8d06ed612db9bc92cbc676e2cc7ce1514cc72","operatorPage":"https://oppkokbadstue.no/badstuer/geiranger","operatorName":"Geiranger","mode":"Book her","access":"privateHire","destination":["OPPKOK Geiranger","OPPKOK","1525","OPPKOK Geiranger",null,"indoor",true],"offer":{"title":"Priser og billetter","scope":"Geiranger · privat booking for 2–8 personer","prices":["Per person 250 kr"],"terms":["Bestilling for minst to personer.","Kun utedusjen er oppgitt å være åpen for nedkjøling/bading for øyeblikket."]}},
  {"section":"no-oppkok-nordlandet","name":"OPPKOK Nordlandet","website":"https://www.oppkokbadstue.no/badstuer/nordlandet","url":"https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/PvjD2ax9aERTgdxRF02Q","checkedAt":"2026-12-31T05:47:00.000Z","title":"OPPKOK AS","digest":"585aa1f5e6692ae26411d700efafc1825df4f72ae7edcbbe4f8f7e39f23702d9","operatorPage":"https://oppkokbadstue.no/badstuer/nordlandet","operatorName":"Nordlandet","mode":"Book her","access":"privateHire","destination":["OPPKOK Nordlandet","OPPKOK","1505","OPPKOK Nordlandet",null,"indoor",true],"offer":{"title":"Priser og billetter","scope":"Nordlandet · privat booking for 1–8 personer","prices":["Voksen 200 kr","Barn under 16 år 90 kr","Medlem 150 kr"],"terms":[]}},
  {"section":"no-oppkok-sagafjord","name":"OPPKOK Sagafjord","website":"https://www.oppkokbadstue.no/badstuer/sagafjord","url":"https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/t842VNwrkuuFqtcE0gUt","checkedAt":"2026-12-31T05:47:00.000Z","title":"OPPKOK AS","digest":"8d9b70ba3490d4b996010959c017424d9d7185bf9e9a40d66a75689295583494","operatorPage":"https://oppkokbadstue.no/badstuer/sagafjord","operatorName":"Sagafjord","mode":"Book her","access":"privateHire","destination":["OPPKOK Sagafjord","OPPKOK","1520","OPPKOK Sagafjord",null,"indoor",true],"offer":{"title":"Priser og billetter","scope":"Sagafjord · privat booking for 2–8 personer","prices":["Per person 250 kr","Medlem 150 kr"],"terms":["Bestilling for minst to personer.","Ingen dusj på bygget."]}},
  {"section":"no-oppkok-villsaugarden","name":"OPPKOK Villsaugården","website":"https://www.oppkokbadstue.no/badstuer/villsaugarden","url":"https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/AXqS3Jz88sTkN9Fs3iMj","checkedAt":"2026-12-31T05:47:00.000Z","title":"OPPKOK AS","digest":"6c984c1fd554e41fb7911fd16e424d554e37b95380cd73675d6b324723a432c0","operatorPage":"https://oppkokbadstue.no/badstuer/villsaugarden","operatorName":"Villsaugården","mode":"Book her","access":"privateHire","destination":["OPPKOK Villsaugården","OPPKOK","1573","OPPKOK Villsaugården",null,"indoor",true],"offer":{"title":"Priser og billetter","scope":"Villsaugården · privat booking for 1–8 personer","prices":["Voksen 200 kr","Barn under 16 år 90 kr","Medlem 150 kr"],"terms":["Andre medlemsvilkår vises ved innlogging."]}},
  {"section":"no-oppkok-valldal","name":"OPPKOK Valldal","website":"https://valldalfjordhotell.no/tilbud_og_pakker/oppkok-badstue/","url":"https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/u0dUrgNMelcu8lTs1RZ5","checkedAt":"2026-12-31T05:47:00.000Z","title":"OPPKOK AS","digest":"6f1372963e0cd3b65c3f5a7cb68ca4ca7da4c97a49842a75a633fd08fabf322a","operatorPage":"https://oppkokbadstue.no/badstuer/valldal","operatorName":"Valldal","mode":"Book her","access":"privateHire","destination":["OPPKOK Valldal","OPPKOK","1578","OPPKOK Valldal","Valldal Fjordhotell, 6210 Valldal","indoor",true],"offer":{"title":"Priser og billetter","scope":"Valldal Fjordhotell · privat booking via OPPKOK","prices":["Per person 250 kr","Medlem 150 kr"],"terms":["Bestill for minst to personer på denne bestillingssiden."]}},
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
// Periode rolled out an updated 884-byte public application shell on
// 2 Jan 2027. Native HTTPS and normal Chromium returned the same digest
// at Elnesvågen 07:12:36.763Z / 07:12:27.188Z, Villsaugården
// 07:13:08.337Z, Goma 07:13:11.017Z and Kviltorp camping
// 07:13:13.385Z. All four visible, venue-specific tariff digests matched
// their existing independently reviewed articles; the existing named
// operator link guards also matched where required. No new trusted host,
// resource, redirect, tariff, or booking interaction is introduced.
const reviewedShellDigests = new Set([
  "7d8447482216fbe24a601ce67fd34a88e1a502c9497d26b73f32e099f0418c6b",
  "e0b3d20784df140932893ccc7fdd460d145fc1de86d08b77743ec0ed9c813d62"
]);
export const isReviewedOppkokShellDigest = digest => reviewedShellDigests.has(digest);
const calendar = / (?:Januar|Februar|Mars|April|Mai|Juni|Juli|August|September|Oktober|November|Desember) man tir ons tor fre lør søn /u;
const time = /^(?:[01]\d|2[0-3]):[0-5]\d - (?:[01]\d|2[0-3]):[0-5]\d(?: (?:\(\d{1,2}\)|\d{1,2} (?:Drop-in plass(?:er)?|privat booking|Ledige bookinger)|1 Ledig booking))?(?: |$)/u;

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
  if (item.operatorPage && (section.spaSource !== item.website || section.memberSwimming || section.closure ||
      section.booking?.length !== 1 || section.booking[0].url !== item.website ||
      section.nonPublicAccess && section.nonPublicAccess !== item.access)) return;
  if (item.operatorPage && !section.admission?.length) return true;
  const matches = section.admission?.filter(entry => entry.url === item.url);
  if (matches?.length !== 1) return;
  const [ticket] = matches;
  if (Date.parse(ticket.checkedAt) <= Date.parse(checkedAt) &&
      isDeepStrictEqual(ticket, { ...item.offer, url: item.url, checkedAt: ticket.checkedAt })) return ticket;
}

const matchesDigest = (item, article) => [item.digest, item.alternativeDigest].includes(sha256(article));

// A currently linked operator page must name the same venue and both exact
// visible calls-to-action. A stale but reachable booking page is insufficient.
export function oppkokTicketLinkMatches(item, html) {
  const $ = load(html);
  const title = $("head title"), canonical = $("head link[rel~=canonical i]");
  const text = node => $(node).text().replace(/\s+/gu," ").trim();
  if (title.length !== 1 || text(title) !== item.operatorName + " — OPPKOK Badstue" ||
      canonical.length > 1 || canonical.length && canonical.attr("href") !== item.operatorPage ||
      $("meta[http-equiv=refresh i],base[href]").length) return false;
  $("script,style,svg,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,el)=>/(?:display\s*:\s*none|visibility\s*:\s*hidden)/iu.test(el.attribs.style)).remove();
  const main=$("main"),heading=main.find("h1"),links=main.find("a[href]").filter((_,el)=>text(el)===item.mode);
  return main.length===1 && heading.length===1 && text(heading)==="Book tid i "+item.operatorName+" her" &&
    links.length===2 && links.toArray().every(el=>el.attribs.href===item.url);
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
        !isReviewedOppkokShellDigest(sha256(await response.body()))) throw Error("Unexpected OPPKOK booking response");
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
      if (previous === text && matchesDigest(item,oppkokPriceArticle(text))) return text;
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
  if (!isReviewedOppkokShellDigest(sha256(html)) || fetchImpl !== globalThis.fetch || !canStartSource()) {
    throw Error("OPPKOK ticket page needs review");
  }
  if (item.operatorPage) {
    const linkPage=await fetchNordicSource(item.operatorPage,{retries:0,fetchImpl:async(target,options)=>{
      if(target!==item.operatorPage)throw Error("Unexpected OPPKOK operator redirect");
      const response=await fetchImpl(target,options);
      if(response.status===200&&response.url===target&&!response.redirected&&!response.headers.has("refresh")&&
        /^text\/html\b/iu.test(response.headers.get("content-type")??""))return response;
      await response.body?.cancel();
      throw Error("Unexpected OPPKOK operator page response");
    }});
    if(!oppkokTicketLinkMatches(item,linkPage)||!canStartSource())throw Error("OPPKOK operator booking link changed");
  }
  return renderTicket(item);
}

export function oppkokTicketPages(market, facility, checkedAt, planning, canStartSource) {
  if (market !== "no" || !facility.id.startsWith("no-oppkok-") || facility.sections.length !== 1) return [];
  const [section] = facility.sections;
  const result = [];
  for (const item of reviews) {
    if (facility.id !== item.section || !matchingTicket(item, section, checkedAt) ||
        !matchesNordicReviewPin(facility, section, item.destination ?? [item.name, "OPPKOK", "1506", item.name, null, "indoor", true]) ||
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
      !matchesDigest(item,oppkokPriceArticle(body))) throw Error("OPPKOK ticket or conditions changed");
  if(ticket===true)section.admission=[{...structuredClone(item.offer),url:item.url,checkedAt}];
  else ticket.checkedAt = checkedAt;
}
