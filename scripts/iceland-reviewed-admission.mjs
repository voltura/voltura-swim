import {forestBookingTariff,applyForestBookingTariff} from "./forest-lagoon-booking-ticket.mjs";
import { applyIcelandTicketEdition, icelandTicketEdition } from "./iceland-ticket-editions.mjs";
import { load } from "cheerio";
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";

// Bind the full visible edition, including the order of audience, time and amount.
// Hidden rows, moved text and new conditions must not renew old prices.
export function icelandTariffDigest(html) {
  const $ = load(html);
  if ($("meta[http-equiv=refresh i]").length) throw Error("Redirected tariff page");
  $("script,style,noscript,svg,template,[hidden],[inert],[aria-hidden=true i],del,s,strike").remove();
  $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test(node.attribs.style)).remove();
  if ($("title").length !== 1) throw Error("Missing tariff identity");
  const parts = [$("title").text()];
  function visit(node) {
    for (const child of node.children) {
      if (child.type === "text" && child.data.trim()) parts.push([node.name, child.data.trim().replace(/\s+/gu, " ")]);
      if (child.type === "tag") visit(child);
    }
  }
  visit($("body")[0]);
  return createHash("sha256").update(JSON.stringify(parts)).digest("hex");
}

const tariffs = new Map([
  ["is-hraunborgir", {
    name: "Hraunborgir", municipality: "Grímsnes- og Grafningshreppur",
    url: "https://hraunborgircamping.is/sundlaug/",
    digest: "4e2c6f31ad3bd7c194b649a73468af7fc019d35613082fa70de6c6b2db828a13",
    title: "Dagsmiði", scope: "Sundlaug",
    prices: ["Fullorðnir 1.800 ISK", "Börn 7–14 ára 900 ISK", "Börn 6 ára og yngri ókeypis"],
    terms: ["Miðinn gildir á völdum degi innan opnunartíma."],
  }],
  ["is-hraunsnef-natturubod", {
    name: "Hraunsnef Náttúruböð", municipality: "Borgarbyggð",
    url: "https://www.hraunsnef.is/nature-baths",
    digest: "1dae33c8e8a4f242bbaa2e7d889be0a1b2ce9d10709132e0cb8d199fd4202c4f",
    title: "Aðgangsverð", scope: "Náttúruböð",
    prices: ["Fullorðnir 4.900 ISK", "Börn 3–12 ára 3.500 ISK", "Börn 0–2 ára ókeypis"],
    terms: ["Hótelgestir fá 20% afslátt."],
  }],
  ["is-hrunalaug", {
    name: "Hrunalaug", municipality: "Hrunamannahreppur",
    url: "https://hrunalaug.is/",
    digest: "d8533a499fda6e0406bc5404ed145f716cfae3a60f2190a5f352728b62fb29e6",
    title: "Admission", scope: "90 minutes maximum",
    prices: ["Adult 3,000 ISK before 14:00, 3,500 ISK after 14:00",
      "Ages 11–15 2,000 ISK before 14:00, 2,500 ISK after 14:00",
      "Seniors and guests with disabilities 2,500 ISK before 14:00, 3,000 ISK after 14:00",
      "Ages 10 and under free with an adult"],
    terms: ["No advance booking. There may be a wait when the baths are full."],
  }],
  ["is-fjorubodin", {
    name: "Fjöruböðin á Hauganesi", municipality: "Dalvíkurbyggð",
    url: "https://www.fjorubodin.is/hauganes-beach",
    digest: "d628ee84715bdae639b51c987072885ac1b28503322dd6f5a6877b2ca921b77e",
    title: "Day pass", scope: "Hauganes Beach Baths",
    prices: ["Ages 13 and older 2,800 ISK", "Ages 6–12 1,000 ISK", "Under 6 free"],
    terms: ["Valid on the day of your visit."],
  }],
  ["is-secret-lagoon", {
    name: "Secret Lagoon", municipality: "Hrunamannahreppur",
    url: "https://secretlagoon.is/",
    digest: "6647c35fec1a7fbf56e5a896b70601e7a004b73e26b20440c513b6f4a737fea1",
    title: "Admission", scope: "Secret Lagoon",
    prices: ["Ages 15 and older 4,500 ISK", "Ages 14 and younger 260 ISK",
      "Seniors 67+ and people with disabilities 3,300 ISK with current ID"],
    terms: ["Maximum three children per parent. Advance booking recommended."],
  }],
]);

// Retire only the reviewed price sentences once their replacements are verified.
const legacyNotes = new Map([
  ["is-fjorubodin", ["https://www.fjorubodin.is/", "2026-12-11T10:21:58.350Z",
    "Dagsmiði: fullorðnir 13+ 2.800 kr, börn 6-12 ára 1.000 kr, 0-5 ára frítt."]],
  ["is-hraunborgir", ["https://hraunborgircamping.is/sundlaug/", "2026-12-11T10:26:07.140Z",
    "Day ticket online, no time limit, no guest cap in the booking system: adults 1,800 kr, children 7-14 900 kr, 6 and under free.",
    "Day ticket online, no time limit, no guest cap in the booking system."]],
  ["is-hraunsnef-natturubod", ["https://www.hraunsnef.is/nature-baths", "2026-12-11T10:21:58.350Z",
    "Stakur aðgangur kostar 4.900 kr. fyrir fullorðna, 3.500 kr. fyrir 3–12 ára og er ókeypis fyrir 0–2 ára. Hótelgestir fá 20% afslátt."]],
  ["is-hrunalaug", ["https://hrunalaug.is/pricelist.html", "2026-12-11T09:59:42.359Z",
    "Adult walk-in admission is 3,000 ISK before 14:00 and 3,500 ISK after 14:00. Ages 11–15 pay 2,000 or 2,500 ISK respectively. Children aged 10 and under enter free with an adult."]],
  ["is-secret-lagoon", ["https://secretlagoon.is/contact-us/", "2026-12-11T09:33:04.737Z",
    "Fullorðinsgjald frá 15 ára aldri er 4.500 ISK samkvæmt verðlista á forsíðu. Aðgangur innifelur sturtu, skáp og bað í lóninu. Handklæði, sundföt og veitingar eru greidd sérstaklega.",
    "Aðgangur innifelur sturtu, skáp og bað í lóninu. Handklæði, sundföt og veitingar eru greidd sérstaklega."]],
]);

export function applyIcelandTariff(section, offer) {
  if(section.id==="is-skogarbod")return applyForestBookingTariff(section,offer);
  if (!tariffs.has(section.id)) return applyIcelandTicketEdition(section, offer);
  section.admission = [offer];
  const [url, stamp, original, replacement] = legacyNotes.get(section.id);
  const notes = section.visit?.notes;
  if (section.sources.visit?.url !== url || section.sources.visit.checkedAt !== stamp || !notes?.includes(original)) return;
  section.visit.notes = notes.flatMap(note => note === original ? (replacement ? [replacement] : []) : [note]);
}

export function icelandTariff(facility, now, plan, allowBrowser = false) {
  if(facility.id==="is-skogarbod")return forestBookingTariff(facility,now,plan,allowBrowser);
  const rule = tariffs.get(facility.id);
  if (!rule) return icelandTicketEdition(facility, now, plan, allowBrowser);
  if (facility.sections.length !== 1) return;
  const [section] = facility.sections;
  const { name, municipality, digest, ...offer } = rule;
  if (facility.name !== name || facility.municipality !== municipality || section.id !== facility.id ||
      section.name !== name || section.website !== offer.url) return;
  const prior = section.admission ?? [];
  if (prior.length && !isDeepStrictEqual(prior, [{ ...offer, checkedAt: prior[0].checkedAt }])) return;
  // The directory shows prices for 24 hours after verification. Stop a day before New Year.
  const through = "2026-12-30";
  if (now.toISOString().slice(0, 10) > through || now < new Date("2026-12-12T23:00:00Z")) return;
  if (plan) {
    plan(section.id, "admission", "icelandReviewedTariff", offer.url, undefined, through);
    return;
  }
  if (prior.length && !(now - Date.parse(prior[0].checkedAt) >= 12 * 3600000)) return;
  return { url: offer.url, verify(html) {
    if (icelandTariffDigest(html) !== digest) throw Error("Iceland admission prices or conditions changed");
    return { ...structuredClone(offer), checkedAt: now.toISOString() };
  } };
}
