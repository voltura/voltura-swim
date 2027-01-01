import {load} from "cheerio";
import {normal} from "./stockholm.mjs";
const venue="https://www.skara.se/vilansfritidsomrade/vilanbadet.1397.html";
const details="https://www.skara.se/vilansfritidsomrade/vilanbadet/ombadhusetochutomhusbadet.1404.html";
const prices="https://www.skara.se/vilansfritidsomrade/vilanbadet/priser.1401.html";
const named=($,sel,name)=>$(sel).filter((_,e)=>normal($(e).text())===name);
const canonicalAt=($,url)=>$("link[rel=canonical]").length===1&&new URL($("link[rel=canonical]").attr("href"),url).href===url;

export async function collectVilanOutdoorDay(rule,read,today){
  if(rule.url!==prices||rule.format!=="vilanOutdoorDay"||rule.requiredPriceRows!==5)throw Error("Unexpected Vilanbadet outdoor tariff rule");
  const [a,b,c]=await Promise.all([prices,venue,details].map(async u=>load(await read(u))));
  if(!canonicalAt(a,prices)||!canonicalAt(b,venue)||!canonicalAt(c,details)||named(b,"h1","Vilanbadet").length!==1||named(c,"h1","Om Vilanbadet i Skara").length!==1||
    named(c,"h3","Utomhusbad").length+named(c,"h2","Utomhusbad").length!==1||
    !normal(c("body").text()).includes("Skåpen låses och öppnas med armbandet som du får i samband med entrén.")||
    !normal(c("body").text()).includes("både inomhus- och utomhusbad")||
    !normal(b("body").text()).includes("Här möts du av vår trevliga personal som hjälper dig med både entré")||
    !normal(b("body").text()).includes("Här hittar du öppettiderna för badhuset, motionsrum och utomhusbadet."))throw Error("Missing Vilanbadet common public bath scope");
  if(![prices,details].every(url=>b("a[href]").toArray().some(e=>{try{return new URL(b(e).attr("href"),venue).href===url}catch{return false}})))throw Error("Missing linked Vilanbadet admission and venue details");
  const year=today.slice(0,4),heading="Engångsentré "+year;
  const cap=named(a,"caption",heading),table=cap.closest("table");
  if(cap.length!==1||table.length!==1||named(a,"h3",heading).length!==1||
    !normal(a("body").text()).includes("Entré för familj/grupp avser 1 vuxen + 4 barn eller 2 vuxna + 3 barn."))throw Error("Missing current Vilanbadet public tariff");
  const rows=table.find("tr").toArray().map(r=>a(r).children("th,td").toArray().map(e=>normal(a(e).text())));
  const labels=["3-15 år","16-17 år","Vuxen","Pensionär/studerande","Familj/grupp"];
  const amounts=labels.map(label=>{
    const row=rows.filter(r=>r[0]===label);
    if(row.length!==1||row[0].length!==2||!/^\d+ kronor$/u.test(row[0][1]))throw Error("Missing exact Vilanbadet day price");
    return label+" – "+row[0][1];
  });
  return {prices:amounts,terms:["Vilanbadets ordinarie entré för hela badanläggningen. Utomhusbadet är tillgängligt under sommarsäsongen; ingen separat utebadstaxa anges i den länkade prislistan. Kontrollera öppettider och aktuella priser före besöket.","Entré för familj/grupp avser 1 vuxen + 4 barn eller 2 vuxna + 3 barn."]};
}
