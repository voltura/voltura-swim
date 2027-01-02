import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { shownBookVisitNode } from "./swedish-day-pass-hours.mjs";

export const ansia2027Admission = "https://www.ansiabadpark.se/priser.html";

// The two explicitly dated season blocks are ordinary one-visit admission,
// not the adjacent prepaid season passes or member discounts.
export function parseAnsia2027Admission(html, rule) {
  if (rule.url !== ansia2027Admission || rule.heading !== "Priser 2027" ||
      rule.validFrom !== "2027-01-01" || rule.validTo !== "2027-12-31") throw Error("Unexpected Ansia season admission source");
  const $ = load(html);
  if (normal($("title").text()) !== "Priser") throw Error("Missing Ansia price page identity");
  const heading = $(".wsite-section-elements > h2.wsite-content-title").filter((_, node) => normal($(node).text()) === rule.heading);
  const paragraph = heading.next("div.paragraph");
  if (heading.length !== 1 || paragraph.length !== 1) throw Error("Expected unique Ansia 2027 tariff");
  const lines = paragraph.clone().find("br").replaceWith("\n").end().text().split("\n").map(normal).filter(Boolean);
  if (lines.length !== 9 || lines[0] !== "Alla som besöker Ansia Badpark betalar entréavgift." ||
      lines[1] !== "Högsäsong 21 juni - 8 augusti" || lines[5] !== "Lågsäsong 9 augusti - 15 augusti" ||
      lines[2] !== "Barn 0-3 år gratis" || lines[6] !== "Barn 0-3 år gratis") throw Error("Unexpected Ansia season admission scope");
  const amount = (line, pattern) => {
    const m = line.match(pattern);
    if (!m || !Number.isSafeInteger(Number(m[1])) || Number(m[1]) < 1) throw Error("Missing Ansia day admission price");
    return m[1];
  };
  const adult = /^Vuxen från 18 år ([1-9]\d*) kr$/;
  const youth = /^Ungdom 4-17 år ([1-9]\d*) kr$/;
  return { prices: [
    "Högsäsong (21 juni–8 augusti): barn 0–3 år – gratis",
    "Högsäsong (21 juni–8 augusti): ungdom 4–17 år – " + amount(lines[3], youth) + " kr",
    "Högsäsong (21 juni–8 augusti): vuxen från 18 år – " + amount(lines[4], adult) + " kr",
    "Lågsäsong (9–15 augusti): barn 0–3 år – gratis",
    "Lågsäsong (9–15 augusti): ungdom 4–17 år – " + amount(lines[7], youth) + " kr",
    "Lågsäsong (9–15 augusti): vuxen från 18 år – " + amount(lines[8], adult) + " kr",
  ], terms: ["Publicerade entrépriser för sommaren 2027."] };
}

export const saby2027Admission = "https://salem.se/nyhetsarkiv/nyhetsarkiv/beslutikommunfullmaktigeden11juni.5.5e484f4b19ed4844be342d.html";
export function parseSaby2027Admission(html, rule) {
  if (rule.url !== saby2027Admission || rule.heading !== "Nya avgifter för Säby sim- och sporthall" ||
      rule.validFrom !== "2027-01-01" || rule.validTo !== "2027-12-31") throw Error("Unexpected Säby tariff source");
  const $ = load(html);
  if (!normal($("title").text()).startsWith("Beslut i kommunfullmäktige den 11 juni")) throw Error("Unexpected Säby council decision");
  const heading = $("h2").filter((_, node) => normal($(node).text()) === rule.heading);
  const passage = $("p").filter((_, node) => normal($(node).text()).startsWith("Kommunfullmäktige beslutade också om nya avgifter för Säby sim- och sporthall."));
  const caption = $("caption").filter((_, node) => normal($(node).text()) === "Avgifter Säby sim- och sporthall");
  if (heading.length !== 1 || passage.length !== 1 || caption.length !== 1) throw Error("Unexpected Säby decision scope");
  const rows = caption.closest("table").find("tr").toArray().map(row => $(row).children("th,td").toArray().map(cell=>normal($(cell).text())));
  if (rows.length !== 6 || JSON.stringify(rows[0]) !== JSON.stringify(["Avgift", "år 2023", "år 2027"]) ||
      rows.slice(1).some(row=>row.length !== 3)) throw Error("Unexpected Säby year columns");
  const labels = ["Vuxen engångsentré","Barn/ungdom 4-14 år","Studerande/pensionär"];
  const values = rows.slice(1,4).map((row, i) => {
    if (row[0] !== labels[i] || !/^[1-9]\d* kr$/.test(row[2])) throw Error("Missing Säby single-visit tariff");
    return row[0]+" – "+row[2];
  });
  return {prices:values, terms:["Beslutade avgifter för 2027; gäller när Säby sim- och sporthall åter öppnar efter renoveringen."]};
}

export const orkelljungaHolidayOffer = "https://simmotionbowling.se/%C3%B6ppettider-jul-och-ny%C3%A5r-.html";
export const skepparholmenBreakfastOffer = "https://boka.skepparholmen.se/sv/extras/02eacdbc-2e07-4060-a7c5-cfa7b0b11f3b";
const skepparholmenOffers = "https://boka.skepparholmen.se/sv/extras";
export function parseOrkelljungaHolidayOffer(html, rule) {
  if (rule.url!==orkelljungaHolidayOffer || rule.heading!=="Lovbiljetten" ||
      rule.validFrom!=="2026-12-28" || rule.validTo!=="2027-01-10") throw Error("Unexpected Örkelljunga holiday product");
  const $=load(html);
  if (normal($("title").text())!=="Öppettider jul och nyår | simmotionbowling.se" ||
      $('link[rel="canonical"]').attr("href")!==rule.url ||
      $("h1").filter((_,node)=>normal($(node).text())==="Öppettider Jul & Nyår 2026/2027").length!==1) throw Error("Missing Örkelljunga holiday edition");
  const label=$("p").filter((_,node)=>normal($(node).text())===rule.heading);
  const text=normal(label.next("p").text());
  const price=text.match(/^Köp vår lovbiljett där det ingår entré bad barn, 1 serie bowling och en valfri smoothie\/milkshake eller mjukglass från ordinarie meny\. Du kan göra allt samma dag eller dela upp det på olika dagar under lovet\. Gäller 28 december - 10 januari\. Pris ([1-9]\d*) kr\.$/);
  if (label.length!==1 || label.next("p").length!==1 || !price) throw Error("Missing exact Örkelljunga child holiday product");
  return {prices:["Lovbiljett barn (bad, en serie bowling och valfri smoothie/milkshake eller mjukglass) – "+price[1]+" kr"],
    terms:["Gäller 28 december 2026–10 januari 2027; aktiviteterna kan delas upp på olika dagar under lovet. Inte ordinarie badentré."]};
}

export async function collectSkepparholmenBreakfastOffer(rule, read, today) {
  if (rule.url!==skepparholmenBreakfastOffer || rule.heading!=="Breakfast & spa" ||
      rule.validFrom!=="2027-01-01" || rule.validTo!=="2027-12-31" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(today) || today<rule.validFrom || today>rule.validTo) throw Error("Unexpected Skepparholmen public package");
  const listing=load(await read(skepparholmenOffers));
  // The public category renders the same exact product through a Next.js
  // insertion fragment on some responses. Accept only the reviewed reveal
  // instruction, never a hidden or orphaned product card.
  const usable=($,node)=>shownBookVisitNode($,node,true)&&!node.closest("[inert],[disabled],s,del,strike,[style*='visibility:hidden' i]").length;
  const links=listing("a[href]").filter((_,node)=>{
    try {const link=listing(node);return new URL(link.attr("href"),skepparholmenOffers).href===rule.url && link.find("h2").length===1 && normal(link.find("h2").text())===rule.heading && usable(listing,link)&&usable(listing,link.find("h2"));}
    catch{return false;}
  });
  if(normal(listing("title").text())!=="Dag- & Kvällsspa – Skepparholmen Nacka"||links.length!==1)throw Error("Missing currently listed Skepparholmen bookable package");
  const $=load(await read(rule.url));
  const heading=$("h1").filter((_,node)=>normal($(node).text())===rule.heading);
  if(heading.length!==1||!usable($,heading))throw Error("Missing currently listed Skepparholmen bookable package");
  $("script,style,noscript").remove();
  if (normal($("title").text())!=="Breakfast & spa – Skepparholmen Nacka" ||
      $('link[rel="canonical"]').attr("href")!==rule.url || heading.length!==1 ||
      !$("p").toArray().some(node=>/^(?:januari|februari|mars|april|maj|juni|juli|augusti|september|oktober|november|december) 2027$/i.test(normal($(node).text()))) ||
      !normal($("body").text()).includes("Välj datum")) throw Error("Missing currently listed Skepparholmen bookable package");
  const content=normal(heading.parent().text());
  const price=content.match(/Pris: från ([1-9]\d*)\s*kr per person\./);
  if (!price || !content.includes("tre timmars ljuvlig avkoppling i vårt spa mellan kl. 09:00 och 12:00") ||
      !content.includes("Generös frukostbuffé. Vardagar kl. 07:00-10:00. Helger eller röda dagar kl. 08:00-11:00") ||
      !content.includes("Badrock, tofflor och handduk? Självklart ingår det.")) throw Error("Unexpected Skepparholmen breakfast or spa price scope");
  return {prices:["Breakfast & spa (frukostbuffé och spa 09.00–12.00) – från "+price[1]+" kr/person"],
    terms:["Bokningsbart dagpaket; välj datum för aktuell prisuppgift och tillgänglighet. Badrock, tofflor och handduk ingår. Inte pris för enbart spaentré."]};
}
