import { load } from "cheerio";
import { isReykjavikPool } from "./finnish-icelandic-pool-hours.mjs";
import { assertCapturedLines, pageLines, pageTables } from "./iceland-pool-hours-shared.mjs";

export const reykjavikAdmissionUrl = "https://reykjavik.is/sundlaugar/gjaldskra";
export const reykjavikTariffNotice = "https://www.reykjavik.is/frettir/2026/breytt-gjaldskra-sundlauga-ylstrandar-og-menningarkorts-fyrir-eldri-borgara";

export function parseReykjavikAdmission(html, notice, checkedAt) {
  const $ = load(html);
  assertCapturedLines(pageLines($), [
    "Gjaldskrá sundlauga",
    "Gjaldskrá var samþykkt í borgarstjórn 1. desember 2026 og tók gildi þann 8. desember 2026.",
  ]);
  if (!pageLines(load(notice)).some(line => line.includes("hækkar úr 1.500 kr. í 2.100 kr.") &&
      line.includes("Breytingarnar taka gildi 8. desember"))) {
    throw new Error("Missing Reykjavík tariff decision for 8 December: " + reykjavikTariffNotice);
  }
  const tables = pageTables($).filter(rows => rows[0]?.[0] === "Stakt gjald");
  const expected = [["Stakt gjald", "Verð kr."], ["Fullorðnir", "2.100"],
    ["Börn 0-9 ára í fylgd með fylgdarmanni", "0"], ["Börn 10-17 ára", "400"]];
  if (tables.length !== 1 || JSON.stringify(tables[0].slice(0, expected.length)) !== JSON.stringify(expected)) {
    throw new Error("Changed Reykjavík single-entry tariff");
  }
  return {
    url: reykjavikAdmissionUrl, checkedAt, title: "Gjaldskrá sundlauga",
    scope: "Stakt gjald í sund frá 8. desember 2026",
    prices: ["Fullorðnir 2.100 ISK", "Börn 0–9 ára í fylgd fá frítt", "Börn 10–17 ára 400 ISK"],
    terms: ["Ókeypis aðgangur fyrir börn og ungmenni með lögheimili í Reykjavík gegn framvísun aðgangskorts þar sem við á."],
  };
}

export async function refreshReykjavikAdmission(candidate, seed, checkedAt, download) {
  const reviewedIds = new Set((seed?.facilities ?? []).filter(facility =>
    facility.sections.some(section => section.admission?.some(item => item.url === reykjavikAdmissionUrl)))
    .map(facility => facility.id));
  const pools = candidate.facilities.filter(facility => reviewedIds.has(facility.id) && isReykjavikPool(facility.id) &&
    facility.sections.length === 1 && facility.sections[0].id === facility.id &&
    facility.sections[0].website === "https://reykjavik.is/" + facility.id.slice(3));
  if (!pools.length) return false;
  const [html, notice] = await Promise.all([reykjavikAdmissionUrl, reykjavikTariffNotice].map(download));
  const tariff = parseReykjavikAdmission(html, notice, checkedAt);
  for (const { sections: [section] } of pools) {
    section.admission = [...(section.admission ?? []).filter(item => item.url !== reykjavikAdmissionUrl), tariff];
  }
  return true;
}
