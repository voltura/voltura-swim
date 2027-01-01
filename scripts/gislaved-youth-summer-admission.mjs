import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const gislavedYouthPage = "https://www.gislaved.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-badhus/oppettider-och-priser-gislebadet-och-horsjobadet";
export const gislavedYouthUrl = gislavedYouthPage + "#svid12_6c7bb61c1851412f92b30a7a";
const names = {gislebadet:["Gislebadet","måndagar och onsdagar"," fri entré"],horsjobadet:["Hörsjöbadet","tisdagar och torsdagar",""]};
const hidden = "[hidden],[aria-hidden=true i],[inert],s,strike,del,script,noscript,template,[style*='display:none' i],[style*='display: none' i]";

export function parseGislavedYouthSummer(html, rule, today) {
  const name = Object.hasOwn(names, rule.gislavedVenue) && names[rule.gislavedVenue];
  if (!name || rule.url !== gislavedYouthUrl || rule.validFrom !== "2027-01-01" || rule.validTo !== "2027-08-17" ||
      today < rule.validFrom || today > rule.validTo) throw Error("Unexpected Gislaved youth summer rule");
  const $ = load(html);
  const canonical = $("link[rel=canonical]").attr("href");
  if ($("link[rel=canonical]").length !== 1 || !canonical || !URL.canParse(canonical, gislavedYouthPage) ||
      new URL(canonical,gislavedYouthPage).href !== gislavedYouthPage ||
      $("base,meta[http-equiv=refresh i]").length) throw Error("Unexpected Gislaved price page");
  $(hidden).remove();
  if ($("main h1").length !== 1 || normal($("main h1").text()) !== "Öppettider och priser Gislebadet och Hörsjöbadet") throw Error("Missing Gislaved operator title");
  const heading = $("main h2").filter((_,node)=>normal($(node).text())==="Pris och avgifter från 1 januari 2027");
  const container = heading.closest(".sv-text-portlet").next();
  const table = container.find("#svid12_6c7bb61c1851412f92b30a7a table");
  if (heading.length !== 1 || table.length !== 1 || normal(table.children("caption").text())!=="Priser/inträde") throw Error("Missing current 2027 Gislaved admission table");
  const lines = row => $(row).children("th,td").toArray().map(node=>normal($(node).text()));
  const allRows = table.find("tr").toArray();
  if (allRows.length !== 8 || lines(allRows[0]).join("|")!=="Dagsbad|Pris" ||
      lines(allRows[2])[0] !== "Ungdom (7-19 år)" || !/^\d+ kronor$/u.test(lines(allRows[2])[1] ?? "") ||
      lines(allRows[7]).join("|") !== "Barn/ungdom under 10 år i badande vuxens sällskap. Icke simkunniga barn/ungdom oavsett ålder i badande vuxens sällskp.|") throw Error("Missing current Gislaved day tariff conditions");
  // The two rows have independent named weekday scopes under the same
  // explicitly 2027 tariff. Do not copy one venue's days into the other.
  for(const [venue,[facility,days,suffix]] of Object.entries(names)) {
    const matches=allRows.filter(row=>normal($(row).text()).includes("Sommarlovsbad") && normal($(row).text()).includes(facility));
    const row=matches[0];
    const parts=$(row).children("th,td").first().find("p");
    const cells=parts.contents().toArray().filter(node=>node.type==="text").map(node=>normal($(node).text())).filter(Boolean);
    if(matches.length!==1 || parts.length!==1 || $(row).children("th,td").length!==2 ||
        parts.children().toArray().some(node=>node.tagName!=="br") || normal($(row).children().last().text())!=="Fri entré" ||
        JSON.stringify(cells)!==JSON.stringify(["Sommarlovsbad 12 juni - 17 august - Ungdom (7-19 år)",facility+" "+days+suffix,"Övriga dagar vanlig badentré"])) {
      throw Error("Missing exact Gislaved youth summer offer for "+venue);
    }
  }
  return { prices: ["Ungdom 7–19 år – Fri entré "+name[1]+" den 12 juni–17 augusti 2027"],
    terms: ["Publicerad sommarlovstaxa för "+name[0]+". Övriga dagar gäller vanlig badentré. Kontrollera badets faktiska säsongsdatum och öppettider.",
      "Barn under 10 år och icke simkunniga barn/ungdomar behöver sällskap av en badande vuxen."] };
}
