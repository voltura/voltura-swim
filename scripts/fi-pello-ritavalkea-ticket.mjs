import {load} from "cheerio";
import {finnishTicketArticle} from "./fi-ticket-articles.mjs";

const website="https://www.suomi.fi/palvelut/uimarannat-ja-talviuinti-pellon-kunta/310c9c74-3d55-48f2-b7bf-d848038fbf1a";
const url="https://www.pello.fi/kulttuuri-ja-vapaa-aika/liikuntapaikat/talviuinti.html";
const sitemap="https://www.pello.fi/MAP-1.xml";
const revised="2026-09-16T13:43:48+03:00";
const newerDigest="0a6993837f950fa903db9b7c5e634df70ec645dd6fdab002a5fe72b3361ea742";
const olderDigest="adb378992c2bbdee31021895f99ffa05b8cedb4dc8bb571bbaaa5c137d0baed7";
const evidence=[
 "Ritavalkean uimarannalla on avanto, jota ylläpidetään Pellon kunnan ja Pellon Latu ja Polun toimesta.",
 "Uimapaikalla on sauna, jonka voi lämmittää omilla puilla, kunhan varaa sen vähintään 1 vrk etukäteen.",
 "Saunomisaika enintään 1 tunti",
 "Saunan ja lämpimien pukutilojen käytön kausimaksu on 20 € latuyhdistysten jäsenille ja 50 € ei-jäsenille.",
 "Oven avainkoodin saa maksamalla kausimaksun.",
];

// The municipality's own specific page disagrees with its older general
// service-directory entry. Retain the explicit source-age comparison on
// every verification; never silently choose one of two conflicting prices.
export function pelloRitavalkeaProof({municipal,old,xml}={}){
 if (![municipal,old,xml].every(s=>typeof s==="string")||/<!DOCTYPE|<!ENTITY/iu.test(xml))return false;
 const a=finnishTicketArticle(municipal,url),b=finnishTicketArticle(old,website);
 const $=load(xml,{xmlMode:true});
 const records=$("urlset > url").filter((_,el)=>$(el).children("loc").toArray().some(n=>$(n).text()===url));
 return $("urlset").length===1&&records.length===1&&records.children("loc").length===1&&
  records.children("lastmod").length===1&&records.children("lastmod").text()===revised&&
  a.canonical===url&&a.title==="Talviuinti - Pellon kunta"&&a.digest===newerDigest&&
  evidence.every(s=>a.text.includes(s))&&
  b.canonical===website&&b.title==="Uimarannat ja talviuinti - Pellon kunta - Suomi.fi"&&b.digest===olderDigest&&
  b.text.includes("Päivitetty: 23.5.2025")&&b.text.includes("Pellon latu ja polku jäsenille 25 € ei-jäsenille 50 €");
}
export const pelloRitavalkeaTicket={
 section:"fi-ritavalkean-talviuintipaikka-pello",owner:"Ritavalkean talviuintipaikka",operator:"Pellon kunta",
 code:"854",name:"Ritavalkean talviuintipaikka",website,address:"Ritavalkea, 95700 Pello",environment:"mixed",
 url,previousUrl:website,checkedAt:"2027-01-01T01:07:09.370Z",
 offers:[{title:"Talviuinti",prices:["Kausimaksu jäsenet 25 €, ei-jäsenet 50 €"],terms:[]}],
 updated:[{title:"Ritavalkean talviuinti – kausimaksu",scope:"Sauna ja lämpimät pukutilat",
  prices:["Latuyhdistysten jäsenet 20 € / kausi","Muut 50 € / kausi"],
  terms:["Sauna varattava vähintään vuorokautta etukäteen ja lämmitettävä omilla puilla; saunomisaika enintään tunti.",
   "Oven avainkoodi kausimaksun maksamisen jälkeen."]}],
 async read({url:address,html,readPage,canStartSource}){
  if(address!==url||typeof html!=="string"||!canStartSource())throw Error("Ritavalkea municipal source unavailable");
  const old=await readPage(website);
  if(!canStartSource())throw Error("Ritavalkea source chronology unavailable");
  return {municipal:html,old,xml:await readPage(sitemap)};
 },
 verify:pelloRitavalkeaProof,
};
