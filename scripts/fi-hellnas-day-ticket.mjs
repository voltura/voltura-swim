import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
const url="https://hellnasmarina.com/fi/sauna",website="https://www.vora.fi/";
const booking="https://www.campcation.com/fi/campsite/hellnas-marina-bastu/";
const origin="https://www.campcation.com";
const api="https://booking-api.campcation.com";
const slug="hellnas-marina-bastu";
const checkedAt="2026-12-31T15:43:00Z";
const venueProof="40c92665eb40922b2d4d8e21a212da986f396613a8ee63a367615a8f026a92b6";
const adult={id:"88c9c376174048e084b3abde334159d2",name:"Sauna - 1 day - price per person",fi:"Sauna – 1 päivä – hinta henkilöä kohden",price:5,max:10,guests:{"0":0,"8":0,"10":1}};
const family={id:"282f0afba7a74f7ca37a981e04bcd68a",name:"Sauna - 1 day - Family (2 adults, 2 children)",fi:"Sauna – 1 päivä – perhe (2 aikuista, 2 lasta)",price:12,max:4,guests:{"0":0,"8":2,"10":2}};
const products=[adult,family];

function quoteDay(at){
  const [year,month,day]=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Helsinki",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(at)).split("-").map(Number);
  return Date.UTC(year,month-1,day+1)/1000;
}
export function hellnasBookingProof(html){
  const p=nordicPageFingerprint(html,booking);
  return p.canonical===booking&&p.title==="Hellnäs Marina - Bastu | Campcation"&&p.headings.length===1&&p.headings[0]==="Hellnäs Marina - Bastu"&&
    p.text.includes("Hellnäs Marina - Bastu Muut Hamnvägen 15 66710 Kaitsor")&&
    p.text.includes("Vaihtoehtoina ovat yksi päivä, 7 päivää, 14 päivää, 30 päivää ja 1 vuosi sekä perheen päiväpaketti.")&&
    p.text.includes("1 päivän, 7 päivän ja 14 päivän käyttöoikeuden sekä vuosikortin (365 päivää) voi ostaa enintään 1+1 henkilölle (1 tai 2 henkilöä) kerrallaan.");
}
function venue(html){
  const p=nordicPageFingerprint(html,url);
  return p.digest===venueProof&&p.canonical===url&&load(html)("a[href]").toArray().some(a=>{
    const href=a.attribs.href;
    try{const u=new URL(href,url);return u.origin+u.pathname===booking;}catch{return false;}
  });
}
export function hellnasQuoteProof(proof,at){
  if(proof?.checkedAt!==at||proof.venue!==venueProof||proof.booking!==true||proof.day!==quoteDay(at)||
      !Array.isArray(proof.list?.data)||!Array.isArray(proof.quotes)||proof.quotes.length!==products.length)return false;
  return products.every((product,index)=>{
    const matches=proof.list.data.filter(x=>x.id===product.id);
    const q=proof.quotes[index],p=matches[0];
    return matches.length===1&&p.name?.en===product.name&&p.name?.fi===product.fi&&p.maxPersons===product.max&&p.min_days===0&&
      p.defaultPrice===product.price&&q?.currency==="EUR"&&q.basePrice===product.price&&q.price===product.price&&
      q.lowPrice===product.price&&q.highPrice===product.price&&q.discount===null&&q.paidAmount===0&&q.lodgingSelectionFee===0;
  });
}
async function post(path,payload,fetchImpl){
  // Both POST endpoints are the anonymous site's read-only availability
  // listing and price quotation. No checkout, booking creation, account,
  // customer data, card, cart, booking ID or credential is sent.
  const endpoint=api+path;
  const r=await fetchSourceResponse(endpoint,{method:"POST",signal:AbortSignal.timeout(6000),
    headers:{"content-type":"application/json","origin":origin,"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},body:JSON.stringify(payload)},(target,init)=>{
      if(target.href!==endpoint)throw Error("Unexpected Hellnäs API redirect");
      return fetchImpl(target.href,init);
    });
  if(r.status!==200||r.url!==endpoint||r.headers.has("refresh")||r.headers.get("content-type")?.split(";")[0].trim()!=="application/json"){
    await r.body?.cancel();throw Error("Unexpected Hellnäs quotation response");
  }
  return JSON.parse(await readSourceResponse(r,"text"));
}
async function read({url:requested,html,checkedAt:at,ordinaryDownload,canStartSource,readPage,fetchImpl}){
  if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||Date.parse(at)<Date.parse(checkedAt)||!canStartSource()||!venue(html))
    throw Error("Unexpected Hellnäs sauna evidence");
  const bookingHtml=await readPage(booking);
  if(!hellnasBookingProof(bookingHtml)||!canStartSource())throw Error("Hellnäs booking destination changed");
  const day=quoteDay(at), list=await post("/getAvailsForCampsite",{campsiteSlug:slug,checkIn:day,checkOut:day},fetchImpl);
  if(!canStartSource())throw Error("Hellnäs quote deadline reached");
  const quotes=await post("/bookingPrice",products.map(p=>({campsiteSlug:slug,lodgingGroupId:p.id,checkIn:day,checkOut:day,
    paidAmount:0,commissionOnly:false,numGuests:p.guests,includeMandatoryExtrasAt:"OTA",liveExternalChecks:true})),fetchImpl);
  return {checkedAt:at,venue:venueProof,booking:true,day,list,quotes};
}
export const hellnasDayTicket={
  section:"fi-hellnas-marina-sauna-voyri",owner:"Hellnäs Marina sauna",operator:"Vöyrin kunta",code:"946",name:"Hellnäs Marina sauna",
  website,address:"Hamnvägen 15, 66710 Kaitsor",environment:"mixed",
  url,checkedAt,read,verify:hellnasQuoteProof,initialAdmission:[],initialAdmissionMayBeAbsent:true,offers:[],
  updated:[{title:"Päiväsauna – lähiajan esimerkkihinnat",scope:"Henkilökohtainen päiväkäyttö, ei yksityinen saunailta",
    prices:["1 henkilö 5 €","Perheen päiväpaketti (2 aikuista, 2 lasta) 12 €"],
    terms:["Tarkistettu Campcationin lähiajan päivävarauksen hinta. Tarkista oman käyntisi hinta ja saatavuus varatessasi.",
      "Henkilökohtaisia päivälippuja voi ostaa 1–2 henkilölle kerrallaan. Hinta ei koske Boathousen erillistä saunaosastoa."]}],
};
