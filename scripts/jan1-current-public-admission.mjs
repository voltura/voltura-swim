import { createHash } from "node:crypto";
import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const skurupHome = "https://vattnetshusskurup.se/";
const skurupMunicipality = "https://www.skurup.se/uppleva-och-gora/idrott-motion-och-friluftsliv/friluftsbadet";
const varnamoHome = "https://varnamobadet.se/";
const varnamoOpening = "https://varnamobadet.se/oppettider/";
const varnamoClub = "https://varnamoss.web.sportadmin.se/sida/?ID=209494";
const markMunicipality = "https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/badplatser-och-utomhusbassanger";
const markTariffIndex = "https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/taxor-och-avgifter-for-idrottsanlaggningar";
const markTariff = "https://www.mark.se/download/18.cf923d919b86322bd5f38aa/1767777278137/Taxor%20och%20avgifter%20inom%20kultur-%20och%20fritidsomr%C3%A5det%202026.pdf#page=13";
const owned = new Map([
  ["skurups-friluftsbad", {url:skurupHome+"services/priser", title:"Publicerade dagsentrépriser", scope:"Entrépriser", count:3}],
  ["varnamobadet", {url:varnamoHome+"priser/", title:"Publicerade dagsentrépriser", scope:"Entrépriser", count:3}],
  ["backagardsbadet", {url:"https://www.vastsverige.com/mark/produkter/backagardsbadet/",title:"Publicerad fri entré",scope:"Backagårdsbadet",district:"Kinna",count:1}],
  ["kungabergsbadet", {url:"https://www.vastsverige.com/mark/produkter/kungabergsbadet/",title:"Publicerad fri entré",scope:"Kungabergsbadet",district:"Fritsla",count:1}],
]);
const linked = ($, selector, target, base) => $(selector).toArray().some(node=>{
  try {return new URL($(node).attr("href"),base).href===target;}catch{return false;}
});
const unique = ($, selector, txt) => $(selector).filter((_, node)=>normal($(node).text())===txt);
function amount(text) {
  const match=normal(text).match(/^([1-9]\d*)\s*kr$/);
  if (!match || !Number.isSafeInteger(Number(match[1]))) throw Error("Unexpected current day-ticket amount");
  return match[1]+" kr";
}
const seasonCheck="Publicerat pris; kontrollera aktuella priser och öppettider inför sommarsäsongen 2027.";

// These current operator/municipal destination pages are undated tariff
// listings, not adopted annual schedules. Verify ownership and exact public
// product scope every time; no promise of future opening or price stability.
export async function collectJan1CurrentPublicAdmission(rule, read, today, fingerprint=bytes=>createHash("sha256").update(bytes).digest("hex")) {
  const item=owned.get(rule.currentPublicVenue);
  if (!item || rule.url!==item.url || rule.heading!==item.scope || rule.title!==item.title ||
      rule.requiredPriceRows!==item.count || rule.validFrom!=="2027-01-01" || rule.validTo!=="2027-12-31") throw Error("Unexpected current public admission owner");
  if (today<rule.validFrom || today>rule.validTo) return {prices:[],terms:[]};
  const page=await read(rule.url), $=load(page);
  if (rule.currentPublicVenue==="skurups-friluftsbad") {
    const town=load(await read(skurupMunicipality)), home=load(await read(skurupHome));
    if (normal($("title").text())!=="Priser | Vattnets Hus Skurup" ||
        unique($,"h1","Våra priser och säsongskort").length!==1 || unique($,"h1","Entrépriser").length!==1 ||
        !linked(town,"p a[href]","https://www.vattnetshusskurup.se/",skurupMunicipality) ||
        !town("p").toArray().some(node=>normal(town(node).text()).startsWith("Med start sommaren 2026 kommer Kunskapsporten driva Friluftsbadet.")) ||
        !normal(home("body").text()).includes("Badet öppnar åter våren 2027") ||
        !linked(home,"a[href]",rule.url,skurupHome)) throw Error("Missing Skurup operator or current seasonal scope");
    const labels=["Dagsentré barn 0-2år","Dagsentré barn 3-17år","Dagsentré vuxen"];
    const prices=labels.map((label,i)=>{
      const h=unique($,"h3",label);
      if (h.length!==1 || h.parent().children().length!==2 || h.next("h3").length!==1) throw Error("Missing Skurup single-visit row");
      return ["Barn 0–2 år","Barn 3–17 år","Vuxen"][i]+" – "+amount(h.next("h3").text());
    });
    return {prices, terms:[seasonCheck]};
  }
  if (rule.currentPublicVenue==="varnamobadet") {
    const club=load(await read(varnamoClub)), home=load(await read(varnamoHome)), opening=load(await read(varnamoOpening));
    const h=unique($,"main h2","Entrépriser");
    if (normal($("title").text())!=="Priser – Värnamobadet" || h.length!==1 ||
        normal($('link[rel="canonical"]').attr("href")??"")!==rule.url ||
        !linked(club,"p a[href]",varnamoOpening,varnamoClub) ||
        !opening("p").toArray().some(node=>normal(opening(node).text()).startsWith("Värnamobadet drivs av Vidösternsimmets Ideella Förening och Värnamo Simsällskap.")) ||
        !home("p").toArray().some(node=>normal(home(node).text())==="Här hittar du aktuella öppettider, entrépriser och driftinformation.") ||
        !linked(home,"a[href]",rule.url,varnamoHome)) throw Error("Missing Värnamobadet operator or current price scope");
    const headings=h.parent().find("h3").toArray().map(node=>normal($(node).text()));
    if (headings.length!==6 || headings[1]!=="Barn/ungdom 6-17 år" || headings[3]!=="Vuxen" || headings[5]!=="Pensionär" ||
        unique($,"main p","Vi går på ålder +65 år gäller").length!==1 ||
        unique($,"main p","Gratis för barn upp till 6 år.").length!==1) throw Error("Unexpected Värnamobadet public day-ticket rows");
    return { prices:[ "Barn/ungdom 6–17 år – "+amount(headings[0]), "Vuxen – "+amount(headings[2]), "Pensionär – "+amount(headings[4]) ],
      terms:[seasonCheck,"Operatören anger fri entré för barn upp till 6 år och pensionärspris vid +65 år."] };
  }
  const town=load(await read(markMunicipality)), index=load(await read(markTariffIndex));
  if (normal($("title").text())!==item.scope || unique($,"h1",item.scope+" "+item.district).length!==1 ||
      $(".html-editor p").filter((_,node)=>/\bFri entré\.$/u.test(normal($(node).text()))).length!==1 ||
      !linked($,"a[href]","https://www.mark.se/",rule.url) ||
      !town("p").toArray().some(node=>normal(town(node).text()).includes("Backagårdsbadet i Kinna och Kungabergsbadet i Fritsla. Baden är alltid obemannade")) ||
      unique(town,"h2,h3",item.scope).length!==1 ||
      !linked(index,"a[href]",markTariff.split("#")[0],markTariffIndex)) throw Error("Missing exact Mark municipal public pool or free entry");
  // The regional destination publishes the ordinary free-entry policy. The
  // separate approved 2026 tariff corroborates history, not future rates.
  if (fingerprint(await read(markTariff,"bytes"))!=="b31b175600c54e0e8e5a7639bc5925380412ef636e9c28496cdbba638a009d4f") throw Error("Municipal historically corroborating tariff changed");
  return {prices:["Fri entré"],terms:["Publicerad fri entré vid öppen bassäng. Badet är obemannat; kontrollera säsongens öppettider."]};
}
