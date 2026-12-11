import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { bornholmEdition } from "./bornholm-pool-hours.mjs";
import { isReykjavikPool } from "./finnish-icelandic-pool-hours.mjs";
import { normalized, pageTables } from "./iceland-pool-hours-shared.mjs";

export const reykjavikAdmissionUrl = "https://reykjavik.is/sundlaugar/gjaldskra";
export const reykjavikTariffNotice = "https://www.reykjavik.is/frettir/2026/breytt-gjaldskra-sundlauga-ylstrandar-og-menningarkorts-fyrir-eldri-borgara";

const scope = "Stakt gjald í sund frá 8. desember 2026";
const effective = "Gjaldskrá var samþykkt í borgarstjórn 1. desember 2026 og tók gildi þann 8. desember 2026.";
const notices = {
  tariff: {
    canonical: reykjavikAdmissionUrl, heading: "Gjaldskrá sundlauga",
    edition: "e3c9fdf6a05082992f7b2d4063c4587265c4035316408c2d49e6632c4ac05dda",
    styles: "df355dc018126f507b40d968e7988b2afef8f462f3630f8859beb12fe54fbdd0",
    body: "node-gjaldskra-sundlauga node-page",
  },
  decision: {
    canonical: reykjavikTariffNotice.replace("://www.", "://"),
    heading: "Breytt gjaldskrá sundlauga, Ylstrandar og Menningarkorts fyrir eldri borgara",
    edition: "9cfd76e1c3e91282c1c438c47e449c7ce19e1bcef85f3bba15364a99f6680625",
    styles: "8c03dfd3ffb23641524b97422cdd6934265d400f2da4133bcfb3cb55c35cab21",
    body: "node-breytt-gjaldskra-sundlauga-ylstrandar-og-menningarkorts-fyrir-eldri-borgara node-news",
  },
};
function visible($, element) {
  return [element, ...$(element).parents().toArray()].every(node => {
    const attrs = node.attribs ?? {};
    return !$(node).is("template,noscript,[hidden],[inert],[aria-hidden=true i]") &&
      !/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?)(?:\s*!important)?\s*(?:;|$)/iu.test(attrs.style ?? "");
  });
}
function reviewedPage(html, witness) {
  const edition = bornholmEdition(html);
  const $ = load(html);
  const article = $('body #block-reykjavik-content > article.ContentReadSpeakerPlayer');
  const styles = $("head link[rel~=stylesheet i],head link[as=style i]").toArray().map(node =>
    ["rel", "href", "as", "media", "disabled", "integrity"].map(key => node.attribs[key] ?? ""));
  const css = createHash("sha256").update(JSON.stringify(styles)).digest("hex");
  // The edition binds the whole page, not just the matching table: a
  // newer banner or competing image elsewhere can supersede an old price.
  if (edition.malformed || edition.canonical !== witness.canonical || edition.title !== witness.heading + " | Reykjavik" ||
      edition.digest !== witness.edition || css !== witness.styles || $("body").attr("class") !== witness.body ||
      $("html").attr("class") || article.length !== 1 || !visible($, article[0]) ||
      article.find("h1").length !== 1 || normalized(article.find("h1").text()) !== witness.heading ||
      !visible($, article.find("h1")[0])) {
    throw new Error("Changed Reykjavík tariff evidence: " + witness.canonical);
  }
  return { $, article };
}

export function parseReykjavikAdmission(html, notice, checkedAt) {
  const timestamp = Date.parse(checkedAt);
  if (!Number.isFinite(timestamp) || timestamp < Date.parse("2026-12-08T00:00:00Z")) {
    throw new Error("Reykjavík single-entry tariff not yet effective");
  }
  const main = reviewedPage(html, notices.tariff);
  const decision = reviewedPage(notice, notices.decision);
  const date = main.article.find("p").filter((_, node) =>
    visible(main.$, node) && normalized(main.$(node).text()) === effective);
  const decisionLine = decision.article.find("p").filter((_, node) => {
    const line = normalized(decision.$(node).text());
    return visible(decision.$, node) && line.includes("hækkar úr 1.500 kr. í 2.100 kr.") &&
      line.includes("Breytingarnar taka gildi 8. desember");
  });
  const expected = [["Stakt gjald", "Verð kr."], ["Fullorðnir", "2.100"],
    ["Börn 0-9 ára í fylgd með fylgdarmanni", "0"], ["Börn 10-17 ára", "400"]];
  const tariffTables = main.article.find("table").toArray().filter(node =>
    normalized(main.$(node).find("tr").first().children().first().text()) === "Stakt gjald");
  const table = tariffTables[0];
  if (date.length !== 1 || decisionLine.length !== 1 || tariffTables.length !== 1 || !visible(main.$, table) ||
      !same(pageTables(load(main.$.html(table)))[0]?.slice(0, expected.length), expected)) {
    throw new Error("Changed Reykjavík single-entry tariff");
  }
  return {
    url: reykjavikAdmissionUrl, checkedAt, title: "Gjaldskrá sundlauga", scope,
    prices: ["Fullorðnir 2.100 ISK", "Börn 0–9 ára í fylgd fá frítt", "Börn 10–17 ára 400 ISK"],
    terms: ["Ókeypis aðgangur fyrir börn og ungmenni með lögheimili í Reykjavík gegn framvísun aðgangskorts þar sem við á."],
  };
}

function exactDestination(facility, reviewed) {
  const section = facility.sections[0], old = reviewed?.sections[0];
  return reviewed?.sections.length === 1 && facility.sections.length === 1 && section.id === facility.id && old.id === section.id &&
    isReykjavikPool(facility.id) && facility.operator === "Reykjavíkurborg" && facility.municipality === "Reykjavík" &&
    facility.name === reviewed.name && facility.municipalityCode === reviewed.municipalityCode && !facility.hotel && !facility.upcoming &&
    section.name === old.name && section.address === old.address && same(section.location, old.location) &&
    section.environment === old.environment && !section.memberSwimming && !section.reservationOnly &&
    section.website === old.website && section.website === "https://reykjavik.is/" + facility.id.slice(3);
}

export async function refreshReykjavikAdmission(candidate, seed, checkedAt, download) {
  if (candidate.market !== "is") return false;
  const reviewedPools = new Map((seed?.facilities ?? []).filter(facility =>
    facility.sections.some(section => section.admission?.some(item => item.url === reykjavikAdmissionUrl && item.scope === scope)))
    .map(facility => [facility.id, facility]));
  const pools = candidate.facilities.filter(facility => exactDestination(facility, reviewedPools.get(facility.id)));
  if (!pools.length) return false;
  const [html, notice] = await Promise.all([reykjavikAdmissionUrl, reykjavikTariffNotice].map(download));
  const tariff = parseReykjavikAdmission(html, notice, checkedAt);
  let changed = false;
  for (const { sections: [section] } of pools) {
    const previous = section.admission ?? [];
    const matching = previous.flatMap((item, index) => item.url === tariff.url && item.scope === tariff.scope ? [index] : []);
    if (matching.length > 1) continue;
    if (matching.length === 1 && !(Date.parse(previous[matching[0]].checkedAt) < Date.parse(tariff.checkedAt))) continue;
    section.admission = matching.length ? previous.map((item, index) => index === matching[0] ? tariff : item) : [...previous, tariff];
    changed = true;
  }
  return changed;
}
