import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const halfDay = 12 * 60 * 60_000;
// With a 24-hour display life, the last allowable check is before the
// start of 31 December in Copenhagen, one full day before each year ends.
const end2026 = Date.parse("2026-12-30T23:00:00Z");
const start2027 = Date.parse("2026-12-31T23:00:00Z");
const end2027 = Date.parse("2027-12-30T23:00:00Z");
const dragor = "dk-dragoer-svoemmehal";
const holbaek = "dk-holbaek-svoemmecenter";
const kalundborg = "dk-kalundborg-svoemmehal";
const kal = "https://www.kalundborg.dk/service-and-selvbetjening/kultur-and-fritid/kalundborg-svoemmhal";
const terms = "https://holbaeksportsby.dk/handelsbetingelser-gdpr/";
const dayTicket = { title: "Offentlig svømning – priser 2026", scope: "Dagsbillet; priser for 2027 er ikke bekræftet" };
const tariffs = new Map([
  [dragor, {
    website: "https://www.dragoer.dk/hollaenderhallen/dragoer-svoemmehal",
    destination: ["Dragør Svømmehal", "", "155", "Dragør Svømmehal", "Halvejen 3, 2791 Dragør", "indoor", false],
    reviewed: "2026-12-30T13:11:37.949Z",
    digest: "3843cbbdc13e338737eff4236ee7a09c4cd763faea785552677a7e8fc7e71acf",
    offer: {
      ...dayTicket, url: "https://www.dragoer.dk/hollaenderhallen/priser",
      prices: ["Voksen 16–66 år 50 DKK.", "Barn 3–15 år og pensionist 30 DKK. 0–2 år gratis. Familie 2 voksne og 2 børn 105 DKK."],
      terms: ["Priser gælder svømmehallen, ikke Dragør Søbad."],
    },
  }],
  [holbaek, {
    website: "https://holbaeksportsby.dk/faciliteter/svoemmecenter/",
    destination: ["Holbæk Svømmecenter", "Holbæk Sportsby", "316", "Holbæk Svømmecenter", "Sports Alle 1, 4300 Holbæk", "indoor", false],
    reviewed: "2026-12-30T13:52:23.305Z",
    digest: "563c43443d5606f2075b280f53dca9b7bcc187289cf4ffaf1d80532a0bcafaf3",
    offer: {
      title: "Entré til svømmecentret", scope: "Offentlig svømning",
      url: "https://holbaeksportsby.dk/wp-content/uploads/2025/12/Priser_2026-til-www.jpg",
      prices: ["Voksen 18–64 år: 57 DKK på hverdage; 72 DKK i weekender og på helligdage.",
        "Barn 3–17 år: 47 DKK på hverdage; 57 DKK i weekender og på helligdage."],
      terms: ["Armbånd kræver 50 DKK i depositum pr. person; beløbet refunderes ved returnering af armbåndet."],
    },
  }],
  [kalundborg, {
    website: kal,
    destination: ["Kalundborg Svømmehal", "", "326", "Kalundborg Svømmehal", "J Hagemann-Petersens Alle 11, 4400 Kalundborg", "indoor", false],
    reviewed: "2026-12-30T13:11:33.301Z",
    digest: "327661d8da4748eed37b004b8dc8e2cbd23e85dca6c8cf1bbc9b19d29d50b4a8",
    offer: {
      title: dayTicket.title, scope: "Dagsbillet", url: kal,
      prices: ["Voksen fra 16 år 55 DKK.", "Barn 0–15 år og pensionist med dokumentation 30 DKK."],
      terms: ["Enkeltbillet gælder ikke morgensvømning. Billetsalg er ikke en bekræftet sidste indgang."],
    },
  }],
]);

// Kalundborg 2027–2030 budget, PDF page 111 (printed 109). No 2027
// age bands or concession prices are given for individual admissions.
const budget = {
  ...tariffs.get(kalundborg),
  digest: "f218d717866682f751546311fa8348a2f8d4e919fda891a93e48f9fb524e51bc",
  offer: {
    url: "https://cdn.kalundborg.dk/kalundborgkommune/Media/639331799014795531/budget-2027-2030.pdf",
    title: "Offentlig svømning – priser 2027", scope: "Enkeltbillet",
    prices: ["Voksen 55 DKK.", "Barn 30 DKK."], terms: tariffs.get(kalundborg).offer.terms,
  },
};


const dragorTariffPage = "https://www.dragoer.dk/om-kommunen/oekonomi/takster";
// Official municipal 2027 tariff, pages 1–2. The Søbadeanstalten
// preceding the Dragør Svømmehal table is a different facility. The
// PDF gives no age bands: do not carry the 2026 age boundaries forward.
const dragorBudget = {
  ...tariffs.get(dragor),
  digest: "39481162f8a020a5240b1f56dbb0aa4d0f02f3cfb399ee5d7f9609f62c36bb4c",
  offer: {
    url: "https://www.dragoer.dk/media/rzlj22se/dragoer-kommune-takstblad-2027-1.pdf",
    title: "Offentlig svømning – priser 2027", scope: "Billetter og periodekort",
    prices: ["Voksen 50 DKK.", "Barn og pensionist 30 DKK.", "Familie 2 voksne og 2 børn 110 DKK.",
      "Voksen 10-turskort 425 kr., halvårskort 2.335 kr., helårskort 2.980 kr.",
      "Barn eller pensionist 10-turskort 215 kr., halvårskort 770 kr., helårskort 1.130 kr.", "Familie 2 voksne og 2 børn 10-turskort 915 kr."],
    terms: ["Priser gælder svømmehallen, ikke Dragør Søbad."],
  },
};

function eligible(section, rule, time, planning = false) {
  if (!rule || section.website !== rule.website || section.reservationOnly || section.memberSwimming ||
      section.closure || section.admission?.length > 1) return false;
  const prior = section.admission?.[0];
  if (!prior) return true;
  const same = offer => isDeepStrictEqual(prior, { ...offer, checkedAt: prior.checkedAt });
  const age = time - Date.parse(prior.checkedAt);
  if (!(age >= 0)) return false;
  if (same(rule.offer)) {
    if (planning) return true;
    if (rule !== budget) return age >= halfDay;
    // Ignore small differences in the scheduler’s start seconds.
    return Math.floor((time - start2027) / halfDay) > Math.floor((Date.parse(prior.checkedAt) - start2027) / halfDay);
  }
  if (rule === dragorBudget) return same(tariffs.get(dragor).offer) ||
    same({ ...dragorBudget.offer, scope: "Enkeltbillet", prices: dragorBudget.offer.prices.slice(0, 3) });
  // The earlier scope said no prices had been confirmed for 2027.
  const priorKalundborg = tariffs.get(kalundborg).offer;
  return section.id === kalundborg && (same({ ...priorKalundborg, scope: dayTicket.scope }) ||
    rule === budget && same(priorKalundborg));
}

// The older timetable collectors obtain their own exact HTML and file
// proofs. Share the offer check and the cutoff even when the hours run later.
export function needsDanishAdmission2026(section, checkedAt) {
  const time = Date.parse(checkedAt);
  return time >= Date.parse("2026-12-11T00:00:00Z") && time < end2026 && eligible(section, tariffs.get(section.id), time);
}

export function recordDanishAdmission2026(section, checkedAt) {
  if (!needsDanishAdmission2026(section, checkedAt)) return false;
  const rule = tariffs.get(section.id);
  const time = Date.parse(checkedAt);
  const offer = structuredClone(rule.offer);
  if (section.id === kalundborg && time < Date.parse(rule.reviewed)) offer.scope = dayTicket.scope;
  section.admission = [{ ...offer, checkedAt }];
  return true;
}

async function exactResponse(url, mime, fetchImpl) {
  const response = await fetchSourceResponse(url, {
    headers: { accept: mime }, signal: AbortSignal.timeout(16000),
  }, (destination, options) => {
    if (destination.href !== url) throw Error("Redirected Danish ticket source: " + url);
    return fetchImpl(url, options);
  });
  if (response.status !== 200 || response.url !== url || response.redirected || response.headers.has("refresh") ||
      response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== mime) {
    await response.body?.cancel();
    throw Error("Unexpected Danish ticket source: " + url);
  }
  return response;
}

const article = async (url, fetchImpl) => readSourceResponse(await exactResponse(url, "text/html", fetchImpl), "html");
function requireBudget(canStartSource) {
  if (!canStartSource()) throw Error("Danish tariff source budget reached");
}

// Important notices can appear above or below the ordinary pool article.
// Keep the holiday calendar and the public swim page independently pinned.
export function holbaekPage(html, url, calendar = false) {
  const $ = load(html);
  if ($("base, [role=alert]").length || $("main").length !== 1) throw Error("Unexpected Holbæk page: " + url);
  $("script,style,noscript,svg,template,nav,footer").remove();
  const outside = $("body").clone();
  outside.find("main").remove();
  const digest = createHash("sha256").update(outside.text().replace(/\s+/gu, " ").trim()).digest("hex");
  const frame = calendar ? "f053dc7c666674aca615bae5724cfc8ec3a235547abac774174b3f82e4d068d2"
    : "6a605c2ac98fa35bc62bf2a927856b29573bd8c847971a04c745d089d5c38f2c";
  const article = nordicPageFingerprint(html, url);
  if (digest !== frame || !calendar && article.digest !== "5e3275efff0b733933681e6231c4f96018722f64fa54e792d66f5783dbb18a89")
    throw Error("Holbæk public notices or pool details changed: " + url);
  return { $, article };
}

async function holbaekPoster(rule, fetchImpl, canStartSource) {
  const html = await article(rule.website, fetchImpl);
  const { $ } = holbaekPage(html, rule.website);
  const link = $('main a[href]').filter((_, el) => $(el).text().trim() === "se priser her");
  if (link.length !== 1 || link.attr("href") !== rule.offer.url)
    throw Error("Holbæk price link changed: " + rule.website);
  requireBudget(canStartSource);
  const termsPage = await article(terms, fetchImpl);
  if (nordicPageFingerprint(termsPage, terms).digest !== "455678deb6abf224469a5450fb28156f0a44a2deb6094bd3b5a89c2e9db1e391")
    throw Error("Holbæk wristband terms changed: " + terms);
  requireBudget(canStartSource);
  const image = await exactResponse(rule.offer.url, "image/jpeg", fetchImpl);
  return createHash("sha256").update(await readSourceResponse(image, "bytes")).digest("hex");
}

// Stream this one large document. Keep the ordinary source response limits
// for all other PDFs and never accept a partial download or a replacement.
async function budgetDigest(fetchImpl, canStartSource) {
  // The 2027 budget gives amounts, not the morning ticket restriction.
  // Check that statement and the entire local tariff panel independently
  // of the rotating hours. A new local price notice requires review.
  const { text, canonical, title } = nordicPageFingerprint(await article(kal, fetchImpl), kal);
  const start = text.indexOf("OBS! Billetsalget holder");
  const end = text.indexOf(" Bassinerne", start);
  const surrounding = (text.slice(0, start) + text.slice(end)).replace("om priser, regler og aktiviteter", "");
  if (canonical !== kal || title !== "Kalundborg Svømmehal" || start < 0 || end < start ||
      /\bpris\w*|enkeltbillet|\bkr\b|\bDKK\b|\d+,-/iu.test(surrounding) ||
      createHash("sha256").update(text.slice(start, end)).digest("hex") !==
        "a87feb4eea4fa852522e199941d27ae1e63730b2ad4f8526f9212b03a164a842")
    throw Error("Kalundborg local ticket conditions changed: " + kal);
  requireBudget(canStartSource);
  const response = await exactResponse(budget.offer.url, "application/pdf", fetchImpl);
  const hash = createHash("sha256");
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.byteLength;
    if (bytes > 35_606_472) throw Error("Kalundborg budget exceeded reviewed size");
    hash.update(chunk);
  }
  if (bytes !== 35_606_472) throw Error("Incomplete Kalundborg budget");
  return hash.digest("hex");
}


async function dragorBudgetDigest(fetchImpl, canStartSource) {
  const html = await article(dragorTariffPage, fetchImpl);
  const proof = nordicPageFingerprint(html, dragorTariffPage);
  const $ = load(html);
  const matches = $("main a[href]").filter((_, node) => {
    const link = $(node);
    return new URL(link.attr("href"), dragorTariffPage).href === dragorBudget.offer.url &&
      link.text().replace(/\s+/gu, " ").trim() === "Dragør Kommune takstblad 2027-1 902,8 KB PDF" &&
      !link.closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length &&
      !link.parents().addBack().filter("[style]").toArray().some(e => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style")));
  });
  if (proof.title !== "Takster i Dragør Kommune" || proof.canonical !== dragorTariffPage ||
      proof.digest !== "75395a495f3beef6cdafc650f4af0c758737803488837c0a726e565f5cde8baa" ||
      matches.length !== 1 || $("[role=alert],meta[http-equiv=refresh i]").length)
    throw Error("Dragør 2027 municipal tariff page changed");
  requireBudget(canStartSource);
  const response = await exactResponse(dragorBudget.offer.url, "application/pdf", fetchImpl);
  const bytes = await readSourceResponse(response, "bytes");
  if (bytes.length !== 924446) throw Error("Dragør 2027 tariff PDF changed");
  return createHash("sha256").update(bytes).digest("hex");
}

function currentRule(section, checkedAt) {
  const time = Date.parse(checkedAt);
  if (section.id === kalundborg && time >= start2027 && time < end2027) return budget;
  if (section.id === dragor && time >= start2027 && time < end2027) return dragorBudget;
  const rule = tariffs.get(section.id);
  if (rule && time >= Date.parse(rule.reviewed) && time < end2026) return rule;
}

export function danishAdmissionPage(market, facility, checkedAt, planning, canStartSource = () => true) {
  if (market !== "dk" || !tariffs.has(facility.id) || facility.sections.length !== 1) return;
  const section = facility.sections[0];
  const rule = currentRule(section, checkedAt);
  // Give this large annual document one scheduled half-hour per 12 h.
  // If a server rejects it, do not retry on every timetable refresh.
  if (!planning && rule === budget && (Date.parse(checkedAt) - start2027) % halfDay >= 30 * 60_000) return;
  if (facility.id !== section.id || !eligible(section, rule, Date.parse(checkedAt), planning) ||
      !matchesNordicReviewPin(facility, section, rule.destination)) return;
  return {
    sectionId: section.id, url: rule.offer.url, keys: ["admission"],
    async readDocument(url, fetchImpl) {
      if (url !== rule.offer.url) throw Error("Unexpected Danish ticket URL");
      if (section.id === holbaek) return holbaekPoster(rule, fetchImpl, canStartSource);
      if (rule === budget) return budgetDigest(fetchImpl, canStartSource);
      if (rule === dragorBudget) return dragorBudgetDigest(fetchImpl, canStartSource);
      return article(url, fetchImpl);
    },
  };
}

export function applyDanishAdmissionPage(page, section, data, checkedAt) {
  const rule = currentRule(section, checkedAt);
  if (!eligible(section, rule, Date.parse(checkedAt)) || page.sectionId !== section.id || page.url !== rule.offer.url)
    throw Error("Changed Danish tariff destination or validity");
  const digest = rule === budget || rule === dragorBudget || section.id === holbaek ? data : nordicPageFingerprint(data, page.url).digest;
  if (digest !== rule.digest) throw Error("Changed Danish ticket or conditions: " + page.url);
  section.admission = [{ ...structuredClone(rule.offer), checkedAt }];
}
