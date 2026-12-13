import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const base = "https://www.medley.se/munktellbadet/";
const relaxUrl = base + "relax/";
const barnUrl = base + "bad/";
const kidsUrl = base + "infor-besoket/";
const spaName = "Varma källan i River Relax";
const visitNote = "Barn 0–3 år behöver godkända tättslutande badblöjbyxor. Engångsblöja är inte tillåten.";

function scopedParagraphs(html, url, title, heading) {
  const page = load(html);
  if (page('link[rel="canonical"]').attr("href") !== url || normal(page("main h1").text()) !== title) {
    throw new Error("Unrecognized Munktellbadet facility page");
  }
  let parent = page("main");
  if (heading) {
    const found = parent.find("h3").filter((_, node) => normal(page(node).text()) === heading);
    if (found.length !== 1) return [];
    parent = found.closest(".content-teaser-content");
  }
  return parent.find("p, li").toArray().map(node => normal(page(node).text()));
}

export async function collectMunktellScopedFacts(section, previous, fetchOfficial, trySource, stamp) {
  const [spa, barn, kids] = await Promise.all([
    trySource(relaxUrl, async () => scopedParagraphs(await fetchOfficial(relaxUrl), relaxUrl, "Relax på Munktellbadet", "Varma källan")
      .flatMap(row => /River Relax som sedan leder dig ner i vår (\d{2}) grader varma källa[.]/iu.exec(row)?.slice(1) ?? [])),
    trySource(barnUrl, async () => scopedParagraphs(await fetchOfficial(barnUrl), barnUrl, "Bad & upplevelser i Eskilstuna", "Barnplask")
      .flatMap(row => /Bassängen har med sin sluttande botten ett djup på 0[–-](0[,.]\d+) meter/iu.exec(row)?.slice(1) ?? [])),
    trySource(kidsUrl, async () => scopedParagraphs(await fetchOfficial(kidsUrl), kidsUrl, "Inför besöket på Munktellbadet")
      .some(row => /^Barn \(0[-–]3 år\) måste ha godkända badblöjbyxor på sig som slute[rt] tätt vid midja och ben \(engångsblöja är inte tillåtet\)[.]/iu.test(row))),
  ]);
  const oldSpa = previous?.pools?.find(pool => pool.name === spaName && pool.temperatureSource?.url === relaxUrl);
  const oldBarn = previous?.pools?.find(pool => pool.name === "Barnplask");
  const values = [...new Set(spa?.map(Number) ?? [])];
  let newPool = spa === undefined ? oldSpa : null;
  if (values.length === 1 && values[0] >= 24 && values[0] <= 45) {
    newPool = { name: spaName, kind: "leisure", restricted: true, temperature: [values[0], values[0]], temperatureSource: { url: relaxUrl, checkedAt: stamp } };
  }
  section.pools = section.pools.filter(pool => pool.name !== spaName);
  if (newPool) section.pools.push(newPool);

  const named = section.pools.filter(pool => pool.name === "Barnplask");
  const depths = [...new Set(barn?.map(x => Number(x.replace(",", "."))) ?? [])];
  const verifiedDepth = depths.length === 1 && depths[0] > 0 && depths[0] <= 0.6;
  const oldDepth = barn === undefined && oldBarn?.depth && previous?.visit?.links?.some(link => link.url === barnUrl && link.title === "Barnplaskets bassängdjup");
  if (named.length === 1 && verifiedDepth) {
    named[0].depth = [0, depths[0]];
  } else if (named.length === 1 && oldDepth) {
    named[0].depth ??= oldBarn.depth;
  }

  section.visit ??= { notes: [], links: [] };
  const notes = section.visit.notes.filter(note => note !== visitNote);
  const links = section.visit.links;
  if (newPool && !links.some(x => x.url === relaxUrl)) links.push({ url: relaxUrl, title: "Varma källan i River Relax" });
  if (named.length === 1 && (verifiedDepth || oldDepth) &&
      !links.some(x => x.url === barnUrl && x.title === "Barnplaskets bassängdjup")) {
    links.push({ url: barnUrl, title: "Barnplaskets bassängdjup" });
  }
  if (kids === true || kids === undefined && previous?.visit?.notes.includes(visitNote)) {
    notes.push(visitNote);
    if (!links.some(x => x.url === kidsUrl)) links.push({ url: kidsUrl, title: "Inför besöket på Munktellbadet" });
  }
  section.visit.notes = notes;
}
