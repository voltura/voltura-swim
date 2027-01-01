import { createHash } from "node:crypto";
import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

// Exact adopted municipal documents, read in full with the normal bounded
// official-source PDF reader. Page numbers are visitor-facing source anchors;
// the reviewed digests bind the complete source including decision and scope.
export const mariestad2027Protocol = "https://mariestad.se/download/18.5d8526151a2985eccc41b8c/1798008594000/Protokoll%20kommunfullm%C3%A4ktige%202026-12-14.pdf";
export const mariestad2027Tariff = "https://mariestad.se/download/18.5d8526151a2985eccc41c03/1798011780893/Regler%20f%C3%B6r%20uthyrning%20av%20lokaler%20till%20f%C3%B6reningsverksamhet%202027.pdf";
export const hultsfred2027Tariff = "https://www.hultsfred.se/files/2026/12/Antagna-taxor-2027.pdf";
export const arjeplog2027Tariff = "https://arjeplog.se/wp-content/uploads/se/2026/12/taxor-2027-sammanstallning-ver1.pdf";
const arjeplogTariffList = "https://arjeplog.se/kommun-och-politik/ekonomi-och-budget/taxor-och-avgifter/";
const mariestadDocs = [
  [mariestad2027Protocol, "87cef2cea738eccff7ff2c38e922a5bc0683e6c7c6685a11a7abe657f50842a5"],
  [mariestad2027Tariff, "7ab13d05b5b34c5247b02bae27bcd1831be4031286a28343b292fb7a5fb1bd2b"],
];
const mariestadPrices = ["Vuxen – 70 kr", "Barn (6–17 år) – 35 kr", "Barn (3–5 år) – 20 kr"];
// Mariestad §213, 14 Dec, pp15–18 adopted the reviewed proposal
// effective 1 Jan. Attachment p6 explicitly names indoor badhus (gym and sauna
// included) and Ekuddens outdoor full-day ticket; the same approved rows apply.
const laholm2027Tariff = "https://laholm.se/download/18.b6011261a29863017c3d4cc/1798558019199/LFS%202.17%20Hyror%20och%20avgifter%20inom%20kultur-%20och%20folkh%C3%A4lson%C3%A4mnden%202027%20-%20KF%20%C2%A7%20119,%202026-11-24.pdf";
const laholmOutdoorPrice = {
  url: laholm2027Tariff + "#page=7", scope: "Flammabadet och Veingebadet",
  docs: [[laholm2027Tariff, "67813e4e8eed309400274a685fc97679d440441513c3c5d4ea2dcc2ae436dba2"]],
  prices: ["Barn och ungdom (2–19 år) – 30 kr", "Vuxen – 55 kr", "Pensionär – 45 kr", "Familj (max 2 vuxna och 3 barn) – 130 kr"],
  terms: ["Entré under öppet säsong. Med pensionär avses 65+ eller person med sjuk- eller aktivitetsersättning."],
};
const owned = new Map([
  ["flammabadet", laholmOutdoorPrice],
  ["veingebadet", laholmOutdoorPrice],
  ["asele-simhall", {
    url: "https://www.asele.se/media/3lobnnc0/taxor-och-avgifter-2027-1.pdf#page=19",
    scope: "4.4 Simhallen", docs: [
      ["https://www.asele.se/media/3lobnnc0/taxor-och-avgifter-2027-1.pdf", "223ede7d8cc940284ed17068a148d1a21e43cd557877a14ffae520298c257be4"],
    ], prices: ["Vuxna – 70 kr", "Ungdomar – 45 kr", "Barn 0–5 år – gratis"], terms: [],
  }],
  ["vislandabadet", {
    url: "https://www.alvesta.se/wp-content/uploads/2026/10/Avgifter-och-priser-inom-kultur-och-fritidsforvaltningen-2027.pdf#page=13",
    scope: "Vislandabadet", docs: [
      ["https://www.alvesta.se/wp-content/uploads/2026/10/Avgifter-och-priser-inom-kultur-och-fritidsforvaltningen-2027.pdf", "6cf8a8f8b512726964b1f81dd976ffe6834088b533fab07255a8909c485be793"],
    ], prices: ["Vuxen (18+) – 50 kr", "Barn och ungdom (4–17 år) – 35 kr", "Familj (två vuxna och två barn) – 140 kr", "Senior (65+), student, person med aktivitets- eller sjukersättning – 35 kr", "Barn under 4 år med vuxen – gratis"],
    terms: ["Rabatt för personer med aktivitets- eller sjukersättning mot intyg från Försäkringskassan."],
  }],

  ["arjeplogs-simhall", { url: arjeplog2027Tariff + "#page=11", scope: "Simhall", catalogue: arjeplogTariffList, docs: [
    [arjeplog2027Tariff, "509ecde89af687f92b1000df03ee42ebd9c1e4b3736d4791f690f3d93a957465"],
  ], prices: ["Vuxna, per gång – 56 kr", "Barn, per gång – 19 kr", "Pensionärer, studerande - per gång – 35 kr"], terms: [] }],

  ["mariestads-badhus", { url: mariestad2027Tariff + "#page=6", scope: "Engångsentré inomhusbadet", docs: mariestadDocs,
    prices: mariestadPrices, terms: ["Ordinarie engångsentré inklusive gym och bastu."] }],
  ["ekuddens-utebassanger", { url: mariestad2027Tariff + "#page=6", scope: "Utomhusbadet Ekudden", docs: mariestadDocs,
    prices: mariestadPrices, terms: ["Heldagsbiljett för Ekuddens utomhusbad under öppet säsong."] }],
  // Hultsfred adopted council fee document 16 Nov, pp1 and 8. The 2027
  // column supplies these ordinary single visits; Hagadal has a separate table.
  ["virserums-badhus", { url: hultsfred2027Tariff + "#page=8", scope: "Virserums Badhus", docs: [
    [hultsfred2027Tariff, "4e985e409d968865c541d1ee9f3de3a1c109adb0a2a0e533506645b810389968"],
  ], prices: ["Vuxen – 64 kr", "Ungdom – 33 kr", "Familjebad (1 vuxen + 2 barn) – 105 kr", "Familjebad (2 vuxna + 2 barn) – 159 kr"], terms: [] }],
]);
const period = today => today >= "2027-01-01" && today <= "2027-12-31";
function exact(rule) {
  const product = owned.get(rule.approvedMunicipalVenue);
  if (!product || rule.format !== "jan1ApprovedMunicipal2027" || rule.url !== product.url ||
      rule.title !== "Beslutad entrétaxa 2027" || rule.heading !== product.scope ||
      rule.validFrom !== "2027-01-01" || rule.validTo !== "2027-12-31" ||
      rule.requiredPriceRows !== product.prices.length) throw Error("Unexpected municipal 2027 admission owner");
  return product;
}
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
export function cachedJan1ApprovedMunicipalAdmission(id, rule, previous, stamp, today) {
  const product = exact(rule);
  const age = Date.parse(stamp) - Date.parse(previous?.checkedAt);
  if (id !== rule.approvedMunicipalVenue || !period(today) || !(age >= 0 && age < 23*60*60_000) ||
      Date.parse(previous?.checkedAt) < Date.parse("2026-12-31T23:00:00Z") ||
      previous?.title !== rule.title || previous.url !== rule.url || previous.scope !== rule.heading ||
      JSON.stringify(previous.prices) !== JSON.stringify(product.prices) ||
      JSON.stringify(previous.terms) !== JSON.stringify(product.terms)) return;
  return previous;
}
export async function collectJan1ApprovedMunicipalAdmission(rule, fetchOfficial, today, fingerprint = digest) {
  const product = exact(rule);
  if (!period(today)) return { prices: [], terms: [] };
  if (product.catalogue) {
    const $ = load(await fetchOfficial(product.catalogue));
    if ($("a[href]").filter((_, node) => {
      try { return normal($(node).text()) === "Taxor och avgifter 2027" &&
        new URL($(node).attr("href"), product.catalogue).href === product.docs[0][0]; }
      catch { return false; }
    }).length !== 1) throw Error("Current Arjeplog tariff link was withdrawn or changed");
  }
  // Only the exact reviewed PDFs, at most daily after verified success. The
  // 7.52 MB Hultsfred attachment stays below the existing normal 10 MB cap.
  for (const [url, expected] of product.docs) {
    if (fingerprint(await fetchOfficial(url, "bytes")) !== expected) throw Error("Adopted municipal admission document changed");
  }
  return { prices: [...product.prices], terms: [...product.terms] };
}
