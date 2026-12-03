import { load } from "cheerio";
import { extractText } from "unpdf";

const municipalPage = "https://norrkoping.se/se-och-gora/uthyrning/idrottsanlaggningar";

async function municipalPool(fetchOfficial, checkedAt) {
  const $ = load(await fetchOfficial(municipalPage));
  const links = $("a[href]").toArray().filter(node => /Avgifter och hyror för idrottsanläggningar/iu.test($(node).text()));
  const pdf = links.map(node => new URL($(node).attr("href"), municipalPage))
    .find(url => url.origin === new URL(municipalPage).origin && /^\/download\/.*\.pdf$/iu.test(url.pathname));
  if (!pdf) throw new Error("Missing Norrköping sports facility fees PDF");
  const { text } = await extractText(await fetchOfficial(pdf.href, "bytes"));
  for (const [page, content] of text.entries()) {
    const row = /Skärblackabadet\s+Avgift per timme och bana\s+(\d{1,2})-metersbassäng inomhus/iu.exec(content);
    if (row && Number(row[1]) > 0) return { length: Number(row[1]), source: { url: pdf.href + "#page=" + (page + 1), checkedAt } };
  }
  return null;
}

function poolInventory(section, $, measurement) {
  const features = new Set($(".header-v2-facility-hero .feature-list li span[title]").map((_, node) => $(node).attr("title")).get());
  const description = $("article.post-footer").filter((_, node) => /^Skärblackabadet driftas av Medley/iu.test($(node).find("h3").text())).find("p").text();
  const count = /Här finns (två|tre|fyra|\d+) bassänger/iu.exec(description)?.[1];
  if (count) section.poolCount = ({ två: 2, tre: 3, fyra: 4 })[count] ?? Number(count);
  if (measurement) {
    section.pools = section.pools.filter(pool => pool.kind !== "lap" || pool.length !== measurement.length);
    section.pools.unshift({ name: measurement.length + "-metersbassäng", kind: "lap", length: measurement.length });
    section.sources.details = measurement.source;
  }
  if (features.has("Barnplask") && !section.pools.some(pool => pool.name === "Barnplask")) section.pools.push({ name: "Barnplask", kind: "leisure" });
  if (features.size || count) section.sources.facts = { url: section.website, checkedAt: section.sources.hours.checkedAt };
}

export async function collectSkarblacka(section, previous, home, fetchOfficial, trySource, checkedAt) {
  const $ = load(home);
  if ($("link[rel=canonical]").attr("href") !== section.website) return;
  const current = await trySource(municipalPage, () => municipalPool(fetchOfficial, checkedAt));
  let measurement = current;
  if (measurement === undefined && previous?.sources.details?.url.startsWith("https://norrkoping.se/download/")) {
    const pool = previous.pools.find(item => item.kind === "lap" && item.length);
    if (pool) measurement = { length: pool.length, source: previous.sources.details };
  }
  poolInventory(section, $, measurement);
}
