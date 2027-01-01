import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
const isNamed=(page,selector,text)=>page(selector).filter((_,e)=>normal(page(e).text())===text);

// Same official Hallsberg facility page lists the outdoor pool under the
// bath's basins and expressly requires all bath visitors to pay admission.
// The linked common price page is the operator's current price, not a
// distinct outdoor product or a guaranteed future summer price.
const allePrice="https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym/oppettider-och-priser.html";
const alleBath="https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym/badet.html";
const canonicalAt=($,url)=>$("link[rel=canonical]").length===1&&new URL($("link[rel=canonical]").attr("href"),url).href===url;
export async function collectAllehallenOutdoorDay(rule,read) {
  if(rule.url!==allePrice||rule.format!=="allehallenOutdoorDay"||rule.requiredPriceRows!==6)throw Error("Wrong Alléhallen outdoor admission rule");
  const bath=load(await read(alleBath)),price=load(await read(allePrice));
  if(!canonicalAt(bath,alleBath)||!canonicalAt(price,allePrice)||isNamed(bath,"h1","Badet").length!==1||
    isNamed(price,"h1","Öppettider och priser").length!==1||
    isNamed(bath,"h2","Badets bassänger").length!==1||
    isNamed(bath,"h3","Utomhuspoolen").length!==1||
    !normal(bath("body").text()).includes("Vår utomhuspool är öppen under sommaren.")||
    !normal(bath("body").text()).includes("Alla som besöker badet, oavsett om du ska bada eller inte, ska betala inträde samt vara omklädd till badkläder."))throw Error("Missing Alléhallen common bath public admission scope");
  if(bath("a[href]").toArray().filter(node=>{
    try{return normal(bath(node).text())==="Se öppettider och priser"&&new URL(bath(node).attr("href"),alleBath).href===allePrice}catch{return false}
  }).length!==1)throw Error("Missing exact Alléhallen linked bath price");
  if(!normal(price("body").text()).includes("Barn 0-6 år badar gratis."))throw Error("Missing Alléhallen child admission policy");
  const cap=isNamed(price,"caption","Priser, badet"),table=cap.closest("table");
  if(cap.length!==1||table.length!==1)throw Error("Missing Alléhallen public price table");
  const rows=table.find("tr").toArray().map(row=>price(row).children("th,td").toArray().map(node=>normal(price(node).text())));
  if(JSON.stringify(rows[0])!==JSON.stringify(["Typ","Vuxen","Barn 7 - 17 år","Pensionär"])) throw Error("Unexpected Alléhallen price columns");
  const named=(name,n)=>{
    const selected=rows.filter(row=>row[0]===name);
    if(selected.length!==1||selected[0].length!==4||selected[0].slice(1,n+1).some(s=>!/^\d+ kr$/u.test(s)))throw Error("Missing Alléhallen common price row");
    return selected[0].slice(1,n+1);
  };
  const adult=named("Bad",3),one=named("Bad för 1 vuxen och högst 3 barn",1),two=named("Bad för 2 vuxna och högst 3 barn",1);
  return {prices:["Vuxen – "+adult[0],"Barn 7–17 år – "+adult[1],"Pensionär – "+adult[2],"Barn 0–6 år – gratis","1 vuxen och högst 3 barn – "+one[0],"2 vuxna och högst 3 barn – "+two[0]],terms:["Alléhallens publicerade ordinarie badentré. Utomhuspoolen tillhör badanläggningen och är öppen under sommaren; ingen separat utebadstaxa har publicerats. Kontrollera aktuellt säsongspris och öppettider."]};
}
