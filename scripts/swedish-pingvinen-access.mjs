import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { bookingHidden } from "./swedish-timetable.mjs";

const base = "https://www.medley.se/pingvinen/";
const hoursUrl = base + "oppettider/";
const guideUrl = base + "bad/";
const aufgussUrl = base + "relax/boka-aufguss/";
const poolName = "Multibassäng 2";
const poolTitle = "Villkor för Multibassäng 2";
const poolNote = "Multibassäng 2 är bara tillgänglig för skolor, simskola, föreningar, bokade aktiviteter och gruppträning.";
const ausTitle = "Boka Aufguss på Pingvinen";
const ausNote = "Aufguss kan bokas separat. Det är inte ett krav för ordinarie bad.";

function scoped($, url, title) {
  return $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === url &&
    $("main h1").length === 1 && normal($("main h1").text()) === title;
}

function restrictedPool(html) {
  const page = load(html);
  if (!scoped(page, hoursUrl, "Öppettider på Pingvinen")) return false;
  const rows = page("main p").toArray().flatMap(node => {
    const row = page(node);
    if (row.closest(bookingHidden).length || normal(row.prevAll("h4").first().text()) !== "Motionssim") return [];
    const copy = row.clone();
    copy.find("br").replaceWith("\n");
    const lines = copy.text().split("\n").map(normal).filter(Boolean);
    return lines[0] === "Multi 2 stora" ? [lines] : [];
  });
  return rows.length === 1 && rows[0].length === 2 &&
    rows[0][1] === "Endast tillgänglig för skolor, simskola, föreningar, bokade aktiviteter och gruppträning.";
}

function proof(section, url, title, note) {
  return section?.visit?.links.some(link => link.url === url && link.title === title) &&
    section.visit.notes.includes(note);
}

function add(section, url, title, note) {
  section.visit ??= { notes: [], links: [] };
  if (!section.visit.notes.includes(note)) section.visit.notes.push(note);
  if (!section.visit.links.some(link => link.url === url && link.title === title)) section.visit.links.push({ title, url });
}

export async function collectPingvinenAccess(section, prior, hoursHtml, factsHtml, fetchOfficial, trySource) {
  if (section.id !== "medley-pingvinen" || section.website !== base) return;
  const target = section.pools.filter(pool => pool.kind === "teaching" && pool.name === poolName);
  const old = prior?.pools.filter(pool => pool.kind === "teaching" && pool.name === poolName) ?? [];
  if (target.length === 1 && (restrictedPool(hoursHtml) ||
      old.length === 1 && old[0].restricted === true && proof(prior, hoursUrl, poolTitle, poolNote))) {
    target[0].restricted = true;
    add(section, hoursUrl, poolTitle, poolNote);
  }
  const offered = await trySource(aufgussUrl, async () => {
    const available = load(factsHtml ?? "");
    const guide = scoped(available, guideUrl, "Bad & upplevelser i Varberg") ? available : load(await fetchOfficial(guideUrl));
    const links = guide("main a[href]").filter((_, node) => {
      const link = guide(node), href = link.attr("href");
      return !link.closest(bookingHidden).length && URL.canParse(href, guideUrl) && new URL(href, guideUrl).href === aufgussUrl;
    });
    if (!scoped(guide, guideUrl, "Bad & upplevelser i Varberg") || !links.length) {
      throw new Error("Missing Pingvinen link to Aufguss");
    }
    const page = load(await fetchOfficial(aufgussUrl));
    return scoped(page, aufgussUrl, "Aufguss på Pingvinen i Varberg") &&
      page("main medley-product-search[enable-service-search=true][service-search-name=aufguss]").length === 1;
  });
  if (offered || offered === undefined && proof(prior, aufgussUrl, ausTitle, ausNote)) {
    add(section, aufgussUrl, ausTitle, ausNote);
  }
}
