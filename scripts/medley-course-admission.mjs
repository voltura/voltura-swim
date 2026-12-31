import { load } from "cheerio";

const endpoint="https://api-brp.medley.se/Products/ExtendedEventProducts?";
const query="*babysimskola steg 1*";
const normal=v=>v.replace(/\s+/gu," ").trim();
const productName="Babysimskola steg 1, 8 ggr";
function day(value){
  if(typeof value!=="string"||!/^\d{4}-\d\d-\d\dT00:00:00$/u.test(value))return null;
  const s=value.slice(0,10);
  return Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s?s:null;
}
function visible($,n){return !$(n).closest("[hidden],[aria-hidden=true],template,script,style").length;}

export async function collectMedleyCourseAdmission(rule,fetchOfficial,stamp,today){
  const spec=rule.medleyFacility;
  if(new URL(rule.url).origin!=="https://www.medley.se"||!Number.isSafeInteger(spec?.number)||spec.number<1||
     ![spec.title,spec.businessName].every(v=>typeof v==="string"&&v.length))throw Error("Invalid Medley course rule");
  const html=await fetchOfficial(rule.url),$=load(html);
  const content=$("main").clone();
  content.find("[hidden],[aria-hidden=true],template,script,style").remove();
  if($("link[rel=canonical]").attr("href")!==rule.url||normal($("main h1").text())!=="Simskola för baby "+spec.title||
     !normal(content.text()).includes("Babysimskola - steg 1Ålder: Från ca 3-11 månader, med läkt navel.Förkunskaper: Inga förkunskaper krävs")||
     $("medley-product-search").toArray().filter(n=>visible($,n)&&$(n).attr("event-search-name")===query&&$(n).attr("enable-event-search")==="true").length!==1)
    throw Error("Missing Medley venue, beginner age or public course search");
  const found=[...html.matchAll(/const facility = (\{[^\r\n]{1,20000}?\});/gu)];
  if(found.length!==1)throw Error("Missing unique Medley facility identity");
  const identity=JSON.parse(found[0][1]);
  if(identity.key!==spec.number||identity.title!==spec.title)throw Error("Medley page identity changed");
  const data=await fetchOfficial(endpoint+new URLSearchParams({businessUnitIds:String(spec.number),nameWildcard:query}),"json");
  if(!Array.isArray(data)||data.flat().length>1000||data.flat().some(g=>!Array.isArray(g?.events)))throw Error("Unexpected Medley event payload");
  const now=Date.parse(stamp);
  if(!Number.isFinite(now))throw Error("Invalid course check timestamp");
  const offers=new Set(),ids=new Set();
  for(const g of data.flat()){
    if(g.name!==productName||g.businessUnit?.id!==spec.number||g.businessUnit?.name!==spec.businessName)continue;
    for(const e of g.events){
      if(e.name!==productName||e.businessUnit?.id!==spec.number||e.businessUnit?.name!==spec.businessName||
         e.eventProduct?.id!==g.id||e.eventProduct?.name!==productName)continue;
      if(!Number.isSafeInteger(e.id)||e.id<=0||ids.has(e.id))throw Error("Ambiguous Medley course identifier");
      ids.add(e.id);
      if(e.cancelled||/cancelled|canceled|inställt/iu.test(e.status??""))continue;
      const start=day(e.duration?.start),end=day(e.duration?.end),saleFrom=Date.parse(e.bookingPeriod?.start),saleTo=Date.parse(e.bookingPeriod?.end);
      if(!start||!end||start>end||!Number.isFinite(saleFrom)||!Number.isFinite(saleTo)||saleFrom>=saleTo)throw Error("Invalid Medley event dates");
      if(start<today||saleFrom>now||saleTo<=now)continue;
      if(!Number.isSafeInteger(e.slots?.leftToBook)||!Number.isSafeInteger(e.slots?.totalBookable)||
         e.slots.leftToBook<0||e.slots.leftToBook>e.slots.totalBookable)throw Error("Invalid Medley event capacity");
      if(e.slots.leftToBook===0)continue;
      const amount=e.price?.amount;
      // The public booking UI renders its event minAmount/maxAmount and
      // price.amount in minor SEK units (amount / 100), not whole kronor.
      if(e.price?.currency!=="SEK"||!Number.isSafeInteger(amount)||amount<100||amount>1_000_000||
         !Number.isSafeInteger(g.minAmount)||!Number.isSafeInteger(g.maxAmount)||amount<g.minAmount||amount>g.maxAmount)
        throw Error("Invalid Medley event price");
      const price=Number.isInteger(amount/100)?String(amount/100):(amount/100).toFixed(2).replace(".",",");
      offers.add(start+" – "+end+" – "+price+" kr per kurs");
    }
  }
  return {prices:[...offers].sort().map(v=>productName+" – "+v),terms:offers.size?
    ["Från cirka 3–11 månader, med läkt navel. Förbokad Medley-kurs, inte ordinarie badentré. Se bokningen för exakt tid och aktuell platsstatus."]:[]};
}
