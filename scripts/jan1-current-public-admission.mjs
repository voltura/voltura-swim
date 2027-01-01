import { createHash } from "node:crypto";
import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { bullsjonsRates, collectBullsjonsAdmission } from "./bullsjons-public-admission.mjs";
import { badholmarnaHome, collectBadholmarnaPublicAccess } from "./badholmarna-public-access.mjs";

const skurupHome = "https://vattnetshusskurup.se/";
const skurupMunicipality = "https://www.skurup.se/uppleva-och-gora/idrott-motion-och-friluftsliv/friluftsbadet";
const varnamoHome = "https://varnamobadet.se/";
const varnamoOpening = "https://varnamobadet.se/oppettider/";
const varnamoClub = "https://varnamoss.web.sportadmin.se/sida/?ID=209494";
const markMunicipality = "https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/badplatser-och-utomhusbassanger";
const markTariffIndex = "https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/taxor-och-avgifter-for-idrottsanlaggningar";
const markTariff = "https://www.mark.se/download/18.cf923d919b86322bd5f38aa/1767777278137/Taxor%20och%20avgifter%20inom%20kultur-%20och%20fritidsomr%C3%A5det%202026.pdf#page=13";
const risobadetUrl = "https://www.solleftea.se/uppleva--gora/fritid/bad#h-Entreavgifter";
const kalixTariff="https://www.kalix.se/Uppleva/Friluftsliv-motion-och-idrott/Idrottsanlaggningar-och-bad/Avgifter/";
const ingmarsoPrice="https://www.bokadirekt.se/places/ingmarso-bastubad-38090";
const ingmarsoOperator="https://ingmarsogasthamn.se/bastu/";
const nattaroHarbour="https://nattaro.se/gasthamn/";
const nattaroSauna="https://nattaro.se/aktiviteter/basta-pa-var-o/";
const svartsoOperator="https://www.svartsonorra.se/boka-var-bastu/";
const svartsoBooking="https://evarto.se/activities/svartso-skargaardshotell-vandrarhem-bastu-vid-norra-svartsos-strand";
const owned = new Map([
  ["bullsjons-bassang",{url:bullsjonsRates,title:"Publicerade badentrépriser – Bullsjöns bassäng",scope:"Tempererad utomhusbassäng (ej sjöbad)",count:2}],
  ["badholmarna-bovallstrand",{url:badholmarnaHome,title:"Fri entré – havsbadet",scope:"Havsbadet (ej bastu)",count:1}],
  ["nattaro-servicehus-bastu",{url:nattaroHarbour,title:"Bokningspris – bastun vid servicehuset",scope:"Privat bastubokning – servicehuset",count:1}],
  ["norra-svartso-bastu",{url:svartsoBooking,title:"Gruppbokning av bastu via Evarto",scope:"Privat bastubokning via Evarto",count:4}],
  ["ingmarso-bastubad",{url:ingmarsoPrice,title:"Bokningspris för privat bastusällskap",scope:"Privat bastubokning",count:4}],
  ["skultunabadet",{url:"https://www.vasteras.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bad-badhus-och-simning/badanlaggningar/skultunabadet.html",title:"Publicerade engångsavgifter – Skultunabadet",scope:"Entréavgifter",count:2}],
  ["strandangsbadet",{url:kalixTariff,title:"Publicerad kommunal dagkortstaxa",scope:"Strandängsbadet",count:3}],
  ["risobadet", {url:risobadetUrl,title:"Publicerade engångsavgifter – Risöbadet",scope:"Engångsavgifter",count:7}],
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
  if(rule.currentPublicVenue==="bullsjons-bassang")return collectBullsjonsAdmission(rule,read);
  if(rule.currentPublicVenue==="badholmarna-bovallstrand")return collectBadholmarnaPublicAccess(rule,read);
  const page=await read(rule.url), $=load(page);
  if (rule.currentPublicVenue==="nattaro-servicehus-bastu") {
    const operator=load(await read(nattaroSauna));
    const rate=$("p").filter((_,e)=>normal($(e).text()).startsWith("Bastu bokas separat á "));
    const match=normal(rate.text()).match(/^Bastu bokas separat á ([1-9]\d*) kr \/ 1,5 timme\. Bokas via expeditionen\.$/u);
    if(normal($("title").text())!=="Gästhamn - Nåttarö - Det enkla livet"||
      $("link[rel=canonical]").attr("href")!==nattaroHarbour||
      normal(operator("title").text())!=="Basta på Nåttarö - Nåttarö - Det enkla livet"||
      operator("link[rel=canonical]").attr("href")!==nattaroSauna||
      unique($,"p","Anmäl ankomsten till vårt hamnkontor, beläget precis vid hamnen. I anslutning till hamnen ligger servicebyggnaden (till vänster om Krogen och Sixtens bodega). Här finner ni toaletter, duschar och bastu.").length!==1||
      unique(operator,"p","Vår ena bastu ligger i servicehuset med närhet till gästhamnen och Sixtens Bodega och möjlighet för bad i havet. Här ryms 10-15 personer.").length!==1||
      unique(operator,"p","Bastun vid servicehuset bokas via expeditionen:").length!==1||
      unique(operator,"p","Bastun i stugbyn kan bokas direkt via hemsidan.").length!==1||
      rate.length!==1||rate.closest("[hidden],[aria-hidden=true]").length||!match)throw Error("Missing current Nåttarö servicehus booking scope");
    const terms=["Pris för separat privat bastubokning vid servicehuset (inte stugbyn eller badentré); bastun rymmer 10–15 personer. Bokas via expeditionen.",seasonCheck];
    if(unique($,"h5","Gästhamnen med el och servicehus är stängt för säsongen").length===1)terms.push("Gästhamnen med servicehus är enligt operatören stängd för säsongen.");
    return {prices:["Bastu 1,5 timme – "+amount(match[1]+" kr")],terms};
  }
  if (rule.currentPublicVenue==="norra-svartso-bastu") {
    const operator=load(await read(svartsoOperator));
    const owner=operator("h3").filter((_,e)=>normal(operator(e).text()).includes("Du behöver inte vara gäst hos oss för att boka bastun."));
    const rate=$("p").filter((_,e)=>normal($(e).text()).startsWith("Bastun bokas per timme. Grupppriserna är "));
    const match=normal(rate.text()).match(/^Bastun bokas per timme\. Grupppriserna är ([1-9][\d ]*) kr för 1–4 personer, ([1-9][\d ]*) kr för 5–6 personer, ([1-9][\d ]*) kr för 7–8 personer och ([1-9][\d ]*) kr för 9–10 personer\. För en längre vistelse bokas fler timmar\.$/u);
    if(normal($("title").text())!=="Bastu vid Norra Svartsös strand"||
      $("link[rel=canonical]").attr("href")!==svartsoBooking||unique($,"h1","Bastu vid Norra Svartsös strand").length!==1||
      normal(operator("title").text())!=="BOKA VÅR BASTU – SVARTSÖ"||operator("link[rel=canonical]").attr("href")!==svartsoOperator||
      unique(operator,"h1","Boka bastu").length!==1||owner.length!==1||
      !normal(owner.text()).includes("Bastun är eluppvärmd och rymmer max 10 personer.")||
      !normal(owner.text()).includes("Bastun ligger vid Norra Svartsö ångbåtsbrygga.")||
      unique(operator,"p","Vi samarbetar med Evarto för smidig bokning av fest och konferens. Läs mer hos Evarto").length!==1||
      !linked(operator,"a[href]","https://evarto.se/",svartsoOperator)||
      unique($,"p","Vid Norra Svartsös strand kan ni varva bastuvärme med ett uppfriskande dopp i skärgården. Den eluppvärmda bastun ligger cirka 100 meter från Svartsö Skärgårdshotell & Vandrarhem och bara 10 meter från stranden, med utsikt över fjärden och solnedgången.").length!==1||
      unique($,"p","Bastun rymmer upp till 10 personer. I förrummet finns en sitthörna, omklädningsdel, dusch och wc. Närheten till vattnet gör det enkelt att kombinera bastubadet med ett dopp året runt. Aktiviteten kan bokas även av er som inte övernattar på anläggningen.").length!==1||
      unique($,"p","Mötesplats: Bastun vid Norra Svartsö ångbåtsbrygga, cirka 100 meter från anläggningen och 10 meter från stranden.").length!==1||
      rate.length!==1||rate.closest("[hidden],[aria-hidden=true]").length||!match)throw Error("Missing current Norra Svartsö group booking scope");
    const labels=["1–4","5–6","7–8","9–10"];
    const prices=labels.map((x,i)=>{
      const value=match[i+1];
      if(!/^(?:[1-9]\d{0,2}(?: \d{3})*|[1-9]\d*)$/u.test(value))throw Error("Unexpected Svartsö group fare");
      amount(value.replaceAll(" ","")+" kr");
      return x+" personer, 1 timme – "+value+" kr";
    });
    return {prices,terms:["Publicerade grupppriser per timme via operatörens samarbetspartner Evarto, inte per person eller allmän drop-in-entré. Kan bokas utan övernattning; kontrollera aktuell tillgänglighet och pris hos bokningspartnern."]};
  }
  if (rule.currentPublicVenue==="ingmarso-bastubad") {
    const operator=load(await read(ingmarsoOperator));
    if(normal($("title").text())!=="Ingmarsö Bastubad, Ingmarsö - Bokadirekt"||
      $("link[rel=canonical]").attr("href")!==ingmarsoPrice||unique($,"h1","Ingmarsö Bastubad").length!==1||
      operator("link[rel=canonical]").attr("href")!==ingmarsoOperator||
      !linked(operator,"a[href]",ingmarsoPrice,ingmarsoOperator)||
      !normal(operator("body").text()).includes("Bastun är öppen och bokningsbar i stort sett året om!")||
      !normal(operator("body").text()).includes("en 2 timmars lång bastubad")||
      !normal($("body").text()).includes("Öppen för alla, båtgäst som öbo, som förbipasserande."))throw Error("Missing current Ingmarsö private sauna booking scope");
    const rows=[["Bastu 1 tim max 4 pers.",60,"Privat bastu 1 timme, max 4 personer"],["Bastu 1 tim grupp (5 pers och uppåt)",60,"Privat bastu 1 timme, 5 personer eller fler"],["Bastu 2 tim max 4 pers.",120,"Privat bastu 2 timmar, max 4 personer"],["Bastu 2 tim grupp (5 pers och uppåt)",120,"Privat bastu 2 timmar, 5 personer eller fler"]];
    const prices=rows.map(([label,mins,name])=>{
      const h=unique($,"h3",label), card=h.closest("div.group.relative"), amounts=card.find("span").filter((_,e)=>/^\d+ kr$/u.test(normal($(e).text())));
      if(h.length!==1||card.length!==1||card.find("h3").length!==1||amounts.length!==1||
        !card.find("span").toArray().some(e=>normal($(e).text())===mins+" min")||
        card.find("span").toArray().some(e=>/^\d+ min$/u.test(normal($(e).text()))&&normal($(e).text())!==mins+" min")||
        card.closest("[hidden],[aria-hidden=true]").length)throw Error("Missing named sauna product duration or fare");
      return name+" – "+amount(amounts.text());
    });
    return {prices,terms:["Priser för privat bastubokning, inte per person eller allmän drop-in-entré. Bastun är bokningsbar större delen av året; bekräfta uppvärmning vid kort framförhållning och lågsäsong."]};
  }
  if (rule.currentPublicVenue==="skultunabadet") {
    const heading=unique($,"h3#h-Entreavgifter","Entréavgifter"), list=heading.next("ul");
    if (normal($("title").text())!=="Skultunabadet - Västerås" ||
      new URL($('link[rel="canonical"]').attr("href")??"",rule.url).href!==rule.url ||
      unique($,"h1","Skultunabadet").length!==1 ||
      unique($,"p","Skultunabadet är ett sommaröppet utomhusbad i Skultuna. Vi har nu stängt för säsongen. Välkommen tillbaka sommaren 2027!").length!==1 ||
      heading.length!==1 || list.length!==1 ||
      !unique($,"p","Åldersgräns för badet är 12 år utan sällskap av vuxen.").length ||
      !$( "p").toArray().some(node=>normal($(node).text()).startsWith("Badet drivs av Skultuna kommundelsförvaltning."))) throw Error("Missing current Skultuna summer-scope admission");
    const rows=list.children("li").toArray().map(node=>normal($(node).text()));
    const day=rows[1]?.match(/^5 år och uppåt: ([1-9]\d*) kronor \(10-kort kostar [1-9]\d* kr\)$/u);
    if (rows.length!==3 || rows[0]!=="0 - 4 år: gratis" || !day || rows[2]!=="Vi tar Swish och kort men inte kontanter") throw Error("Unexpected Skultuna single-visit rows");
    return {prices:["0–4 år – gratis","5 år och uppåt – "+day[1]+" kr"],terms:[seasonCheck,"Åldersgräns för badet är 12 år utan sällskap av vuxen. Swish eller kort, inte kontanter."]};
  }
  if (rule.currentPublicVenue==="strandangsbadet") {
    const panel=$('[id="coll-SÄB"]'), body=panel.find("p");
    if (normal($("title").text())!=="Avgifter, anläggningar | Kalix Kommun" ||
      unique($,"h1","Avgifter, anläggningar").length!==1 ||
      unique($,"p","På den här sidan hittar du aktuella hyror och avgifter från fritids- och kulturnämnden.").length!==1 ||
      unique($,"p","Gäller från och med 2026-01-01. Senast reviderade 2024-09-19 §66.").length!==1 ||
      panel.length!==1 || unique($,"h3","Strandängsbadet").length!==1 ||
      panel.parent().find("h3").text().trim()!=="Strandängsbadet" || body.length!==1) throw Error("Missing current Strandäng municipal tariff scope");
    const labels=["Barn/ungdom 7-19 år:","Vuxna:","Pensionärer:"];
    if (body.find("strong").toArray().map(node=>normal($(node).text())).join("|")!==labels.join("|")) throw Error("Unexpected Strandäng audience labels");
    const lines=body.clone();lines.find("br").replaceWith("\n");
    const rows=lines.text().split("\n").map(normal).filter(Boolean);
    const prices=labels.map((label,i)=>{
      const group=rows.indexOf(label);
      const nextLabel=i===labels.length-1?rows.length:rows.indexOf(labels[i+1]);
      const tariff=rows.slice(group+1,nextLabel).filter(row=>/^Dagkort – [1-9]\d* kronor\.$/u.test(row));
      if(group<0 || nextLabel<=group || tariff.length!==1) throw Error("Unexpected Strandäng public day rate");
      return label.slice(0,-1)+" – "+tariff[0].match(/([1-9]\d*) kronor\.$/u)[1]+" kr";
    });
    return {prices,terms:["Kommunens publicerade aktuella taxa, gäller från 1 januari 2026 utan angivet slutdatum.",seasonCheck]};
  }
  if (rule.currentPublicVenue==="risobadet") {
    const venue=unique($,"#h-TempereratbadiSollefteaRisobadet","Tempererat bad i Sollefteå - Risöbadet").closest(".lp-expandable-content");
    const fees=unique($,"#h-Entreavgifter","Entréavgifter").closest(".lp-expandable-content");
    const singles=unique($,"#h-Engangsavgifter","Engångsavgifter");
    const scopeBound=venue.length===1 && fees.length===1 && venue.find(fees).length===1 && fees.find(singles).length===1;
    if (!scopeBound || singles.length!==1 || normal($('link[rel="canonical"]').attr("href")??"")!=="https://www.solleftea.se/Uppleva--gora/fritid/bad" ||
      unique($,"main h1","Bad").length!==1 || !venue.find("p").toArray().some(node=>normal($(node).text())==="Vi har stängt för säsongen! Välkommen åter 2027.")) {
      throw Error("Missing current Risöbadet seasonal scope");
    }
    const tableRows=table=>table.find("tr").toArray().map(row=>$(row).find("th,td").toArray().map(cell=>normal($(cell).text())));
    const ordinary=singles.next("table"), family=ordinary.next("table");
    if (ordinary.length!==1 || family.length!==1 || normal(family.next("h2").text())!=="Månadskort") throw Error("Missing Risöbadet ordinary admission tables");
    const a=tableRows(ordinary),g=tableRows(family);
    if (a.length!==2 || a[0].join("|")!=="2-18 år|19-64 år|65+" || a[1].length!==3 ||
      g.length!==3 || g[0].join("|")!=="A-grupp|B-grupp|C-grupp|D-grupp" ||
      g[1].join("|")!=="1 vuxen +2 barn|2 vuxna +1 barn|2 vuxna + 2 barn|2 vuxna + 4 barn" || g[2].length!==4) throw Error("Unexpected Risöbadet single-visit admission rows");
    return {prices:["2–18 år","19–64 år","65+","1 vuxen + 2 barn","2 vuxna + 1 barn","2 vuxna + 2 barn","2 vuxna + 4 barn"].map((label,i)=>label+" – "+amount([...a[1],...g[2]][i])),
      terms:[seasonCheck,"Anläggningen är kontantfri: kort eller Swish."]};
  }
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
