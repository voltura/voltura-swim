import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { bornholmEdition } from "./bornholm-pool-hours.mjs";
import { isReykjavikPool } from "./finnish-icelandic-pool-hours.mjs";
import { normalized, pageTables } from "./iceland-pool-hours-shared.mjs";

export const reykjavikAdmissionUrl = "https://reykjavik.is/sundlaugar/gjaldskra";
export const reykjavikTariffNotice = "https://www.reykjavik.is/frettir/2026/breytt-gjaldskra-sundlauga-ylstrandar-og-menningarkorts-fyrir-eldri-borgara";

const scope = "Stakt gjald í sund frá 8. desember 2026";
const scope2027 = "Stakt gjald í sund frá 1. janúar 2027";
const newYear = Date.parse("2027-01-01T00:00:00Z"); // Iceland observes UTC year-round.
const ownsScope = item => item.url === reykjavikAdmissionUrl && [scope, scope2027].includes(item.scope);
const effective = "Gjaldskrá var samþykkt í borgarstjórn 1. desember 2026 og tók gildi þann 8. desember 2026.";
const notices = {
  tariff: {
    canonical: reykjavikAdmissionUrl, heading: "Gjaldskrá sundlauga",
    edition: "1936b370413ffded563c28233c550ee4cc8fdadbc04f5138ed95df8d89c0f99e",
    edition2027: "2c2459223b3ab5d29709608b18ff92e9499aa9715d8ad985bca435f15fe4ded7",
    styles: "df355dc018126f507b40d968e7988b2afef8f462f3630f8859beb12fe54fbdd0",
    body: "node-gjaldskra-sundlauga node-page",
  },
  decision: {
    canonical: reykjavikTariffNotice.replace("://www.", "://"),
    heading: "Breytt gjaldskrá sundlauga, Ylstrandar og Menningarkorts fyrir eldri borgara",
    edition: "5433592b69de9a3a9c280d8a5566f0214a002f923a0f1c56b0c2c69cb2bb5c17",
    edition2027: "56ca537ee36f8721faec439b74a0d4c10d37483c9ca1181612a20c8c19dc58e7",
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
function reviewedPage(html, witness, year2027 = false) {
  // The decision page's empty Drupal view has a generated instance ID.
  // Normalize only this exact empty wrapper, leaving all visible content,
  // links, element structure, inline styles and other DOM attributes pinned.
  const emptyView = /(<div class="views-element-container">\s*<div class=")js-view-dom-id-[a-f0-9]{64}(">\s*<\/div>\s*<\/div>)/gu;
  const normalizedDecision = witness === notices.decision && [...html.matchAll(emptyView)].length === 1
    ? html.replace(emptyView, "$1js-view-dom-id-bca5462d896fa1b2c9344286826a3b89412e8484cd3d0aa690c1825d6b2184db$2")
    : html;
  const edition = bornholmEdition(normalizedDecision);
  const $ = load(html);
  const article = $('body #block-reykjavik-content > article.ContentReadSpeakerPlayer');
  const styles = $("head link[rel~=stylesheet i],head link[as=style i]").toArray().map(node =>
    ["rel", "href", "as", "media", "disabled", "integrity"].map(key => node.attribs[key] ?? ""));
  const css = createHash("sha256").update(JSON.stringify(styles)).digest("hex");
  // The edition binds the whole page, not just the matching table: a
  // newer banner or competing image elsewhere can supersede an old price.
  if (edition.malformed || edition.canonical !== witness.canonical || edition.title !== witness.heading + " | Reykjavik" ||
      !(witness === notices.decision ? [witness.edition, witness.edition2027] : [year2027 ? witness.edition2027 : witness.edition]).includes(edition.digest) || css !== witness.styles || $("body").attr("class") !== witness.body ||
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
  // The city published the 2027 table ahead of midnight. The November 3
  // council decision and its approved schedule identify January 1 as the
  // effective date for the youth increase. The December 1 DCB-16 decision
  // supersedes the November adult figure; the exact public table confirms 2,100.
  // https://reykjavik.is/fundargerdir/borgarstjorn-borgarstjorn-03112026
  // https://reykjavik.is/fundargerdir/borgarstjorn-borgarstjorn-01122026
  const year2027 = timestamp >= newYear;
  const main = reviewedPage(html, notices.tariff, year2027);
  const decision = reviewedPage(notice, notices.decision);
  const date = main.article.find("p").filter((_, node) =>
    visible(main.$, node) && normalized(main.$(node).text()) === effective);
  const decisionLine = decision.article.find("p").filter((_, node) => {
    const line = normalized(decision.$(node).text());
    return visible(decision.$, node) && line.includes("hækkar úr 1.500 kr. í 2.100 kr.") &&
      line.includes("Breytingarnar taka gildi 8. desember");
  });
  const expected = [["Stakt gjald", "Verð kr."], ["Fullorðnir", "2.100"],
    ["Börn 0-9 ára í fylgd með fylgdarmanni", "0"], ["Börn 10-17 ára", year2027 ? "410" : "400"]];
  const tariffTables = main.article.find("table").toArray().filter(node =>
    normalized(main.$(node).find("tr").first().children().first().text()) === "Stakt gjald");
  const table = tariffTables[0];
  if (date.length !== (year2027 ? 0 : 1) || decisionLine.length !== 1 || tariffTables.length !== 1 || !visible(main.$, table) ||
      !same(pageTables(load(main.$.html(table)))[0]?.slice(0, expected.length), expected)) {
    throw new Error("Changed Reykjavík single-entry tariff");
  }
  return {
    url: reykjavikAdmissionUrl, checkedAt, title: "Gjaldskrá sundlauga", scope: year2027 ? scope2027 : scope,
    prices: ["Fullorðnir 2.100 ISK", "Börn 0–9 ára í fylgd fá frítt", year2027 ? "Börn 10–17 ára 410 ISK" : "Börn 10–17 ára 400 ISK"],
    terms: ["Ókeypis aðgangur fyrir börn og ungmenni með lögheimili í Reykjavík gegn framvísun aðgangskorts þar sem við á."],
  };
}

// Dry planning has no reviewed seed. Pin the same eight venues for planning
// and collection so a moved or renamed pool cannot inherit this price list.
const destinations = new Map([
  ["is-arbaejarlaug", ["Árbæjarlaug", "Fylkisvegi 9, 110 Reykjavík", [64.112203, -21.7948271], "mixed"]],
  ["is-breidholtslaug", ["Breiðholtslaug", "Austurbergi 3, 111 Reykjavík", [64.1047911, -21.8188147], "mixed"]],
  ["is-dalslaug", ["Dalslaug", "Úlfarsbraut 128, 113 Reykjavík", [64.1322451, -21.7368917], "mixed"]],
  ["is-grafarvogslaug", ["Grafarvogslaug", "Dalhúsum 2, 112 Reykjavík", [64.1380828, -21.7864836], "mixed"]],
  ["is-klebergslaug", ["Klébergslaug", "Kollagrund 4, 116 Reykjavík", [64.2375729, -21.8274951], "outdoor"]],
  ["is-laugardalslaug", ["Laugardalslaug", "Sundlaugavegi 30, 105 Reykjavík", [64.1461121, -21.8800558], "mixed"]],
  ["is-sundholl-reykjavikur", ["Sundhöll Reykjavíkur", "Barónsstígur 45a, Reykjavík", [64.141664, -21.920344], "mixed"]],
  ["is-vesturbaejarlaug", ["Vesturbæjarlaug", "Hofsvallagötu 54 Vesturbæjarlaug, 107 Reykjavík", [64.1445796, -21.9625328], "outdoor"]],
]);

function exactDestination(facility, reviewed) {
  const section = facility.sections[0], old = reviewed?.sections[0];
  return reviewed?.sections.length === 1 && facility.sections.length === 1 && section.id === facility.id && old.id === section.id &&
    isReykjavikPool(facility.id) && facility.municipalityCode === "0000" && facility.name === section.name &&
    same(destinations.get(facility.id), [facility.name, section.address, section.location, section.environment]) &&
    facility.operator === "Reykjavíkurborg" && facility.municipality === "Reykjavík" &&
    facility.name === reviewed.name && facility.municipalityCode === reviewed.municipalityCode && !facility.hotel && !facility.upcoming &&
    section.name === old.name && section.address === old.address && same(section.location, old.location) &&
    section.environment === old.environment && !section.memberSwimming && !section.reservationOnly &&
    section.website === old.website && section.website === "https://reykjavik.is/" + facility.id.slice(3);
}

function participatingPools(candidate, seed) {
  if (candidate.market !== "is") return [];
  const reviewedPools = new Map((seed?.facilities ?? []).filter(facility =>
    facility.sections.some(section => section.admission?.some(ownsScope)))
    .map(facility => [facility.id, facility]));
  return candidate.facilities.filter(facility => exactDestination(facility, reviewedPools.get(facility.id)));
}

export function planReykjavikAdmission(candidate, seed, checkedAt, plan) {
  if (!(Date.parse(checkedAt) >= Date.parse("2026-12-08T00:00:00Z"))) return;
  for (const facility of participatingPools(candidate, seed ?? candidate)) {
    plan(facility.id, "admission", "reykjavikAdmission", reykjavikAdmissionUrl);
    plan(facility.id, "admissionSupplement", "reykjavikAdmission", reykjavikTariffNotice);
  }
}

// The Icelandic reviewed-seed admission merge is keyed by URL + scope. At
// the January boundary it can restore the historical 8 December scope
// beside the already verified Jan 1 successor. Retire only that exact
// pair, never a conflicting, independently scoped or future-dated offer.
function exactOwnedEdition(item, successor, checkedAt) {
  const stamp=Date.parse(item.checkedAt);
  if(!Number.isFinite(stamp)||stamp>Date.parse(checkedAt)||
      (successor ? stamp<newYear : stamp<Date.parse("2026-12-08T00:00:00Z")||stamp>=newYear))return false;
  return same(item,{
    url:reykjavikAdmissionUrl,checkedAt:item.checkedAt,title:"Gjaldskrá sundlauga",
    scope:successor?scope2027:scope,
    prices:["Fullorðnir 2.100 ISK","Börn 0–9 ára í fylgd fá frítt",successor?"Börn 10–17 ára 410 ISK":"Börn 10–17 ára 400 ISK"],
    terms:["Ókeypis aðgangur fyrir börn og ungmenni með lögheimili í Reykjavík gegn framvísun aðgangskorts þar sem við á."],
  });
}
function ownedEditionPair(items,checkedAt) {
  if(!(Date.parse(checkedAt)>=newYear))return null;
  const owned=items.flatMap((item,index)=>ownsScope(item)?[index]:[]);
  if(owned.length!==2)return null;
  const predecessor=owned.find(i=>exactOwnedEdition(items[i],false,checkedAt));
  const successor=owned.find(i=>exactOwnedEdition(items[i],true,checkedAt));
  return predecessor!==undefined&&successor!==undefined?{predecessor,successor}:null;
}
export function retireReykjavikPredecessor(candidate,seed,checkedAt) {
  let changed=false;
  for(const {sections:[section]} of participatingPools(candidate,seed)){
    const items=section.admission??[],pair=ownedEditionPair(items,checkedAt);
    if(!pair)continue;
    // The verified successor already exists. No new proof or timestamp
    // is manufactured during a transport failure or seed-only refresh.
    section.admission=items.filter((_,index)=>index!==pair.predecessor);
    changed=true;
  }
  return changed;
}

export async function refreshReykjavikAdmission(candidate, seed, checkedAt, download) {
  const pools = participatingPools(candidate, seed);
  if (!pools.length) return false;
  const [html, notice] = await Promise.all([reykjavikAdmissionUrl, reykjavikTariffNotice].map(download));
  const tariff = parseReykjavikAdmission(html, notice, checkedAt);
  let changed = false;
  for (const { sections: [section] } of pools) {
    const previous = section.admission ?? [];
    const matching = previous.flatMap((item, index) => ownsScope(item) ? [index] : []);
    if (matching.length > 1) {
      const pair=ownedEditionPair(previous,checkedAt);
      if(!pair||!(Date.parse(previous[pair.successor].checkedAt)<Date.parse(tariff.checkedAt)))continue;
      section.admission=previous.map((item,index)=>index===pair.successor?tariff:item).filter((_,index)=>index!==pair.predecessor);
      changed=true;
      continue;
    }
    if (matching.length === 1 && !(Date.parse(previous[matching[0]].checkedAt) < Date.parse(tariff.checkedAt))) continue;
    section.admission = matching.length ? previous.map((item, index) => index === matching[0] ? tariff : item) : [...previous, tariff];
    changed = true;
  }
  return changed;
}
