import { load } from "cheerio";

const base = "https://www.gavle.se/kultur-och-fritid/natur-och-friluftsliv/bad-i-gavle/fjarran-hojderbadet/";
const tariff = base + "vara-priser/";
const booking = base + "bada-och-simma/babysim/";
const normalize = text => text.replace(/\s+/gu, " ").trim();

function verifiedPage(html, url, title) {
  const page = load(html);
  if (page("link[rel=canonical]").length !== 1 || page("link[rel=canonical]").attr("href") !== url ||
      page("main h1").length !== 1 || normalize(page("main h1").text()) !== title) throw Error("Wrong Gävle course page");
  page("[hidden],[aria-hidden=true i],[inert],template,script,style").remove();
  return page;
}

export async function collectGavleBabysimAdmission(rule, fetchOfficial) {
  const round = rule.gavleRound;
  if (![1, 2].includes(round) || rule.url !== tariff || rule.advertisedAt !== booking) throw Error("Unknown Gävle course offer");
  const source = verifiedPage(await fetchOfficial(booking), booking, "Babysim");
  const lines = source("main p").toArray().map(node => normalize(source(node).text()));
  const title = "Våren 2027, omgång " + round + ": vecka " + (round === 1 ? "2–10" : "11–19");
  if (!lines.some(line => line.includes("Vi har babysim på Fjärran Höjderbadet och Valbobadet.")) ||
      !lines.some(line => line.startsWith("Kursen har åtta tillfällen, ett per vecka under åtta veckor")) ||
      !lines.some(line => line.startsWith(title) && line.includes(round === 1 ? "till och med 17 januari." : "till och med 21 mars.")) ||
      !source("main a[href]").toArray().some(node => source(node).attr("href") === tariff && normalize(source(node).text()) === "Våra priser")) {
    throw Error("Missing shared Gävle babysim scope");
  }
  const $ = verifiedPage(await fetchOfficial(tariff), tariff, "Våra priser");
  const header = "För omgång " + round + ", startar vecka " + (round === 1 ? 2 : 11) + " 2027";
  const tables = $("main table").filter((_, node) => {
    const cells = $(node).find("tr").first().children("th,td").toArray().map(cell => normalize($(cell).text()));
    return cells.length === 2 && cells[0] === header && cells[1] === "Pris";
  });
  const rows = tables.find("tr").toArray().slice(1).map(node => $(node).children("th,td").toArray().map(cell => normalize($(cell).text())));
  const labels = ["Nybörjarkurs", "Fortsättningskurs 1 och 2"];
  if (tables.length !== 1 || rows.length !== 2 || !rows.every((row, i) => row.length === 2 && row[0] === labels[i] &&
      /^\d{1,2}(?: \d{3})? kronor$/u.test(row[1]))) throw Error("Missing Gävle course rates");
  return { prices: rows.map(([label, amount]) => label + " – " + amount),
    terms: ["Kursavgift för åtta tillfällen hos Gävle kommun, inte badentré. Nybörjar- och fortsättningsgrupper på Fjärran Höjderbadet och Valbobadet; grupputbudet kan skilja sig. Kontrollera kursplats vid anmälan."] };
}
