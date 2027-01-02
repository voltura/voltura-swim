import {load} from "cheerio";
import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
const id="clarion-grand-ostersund-relax";
const sv="https://www.strawberry.se/spa/sverige/ostersund/relax-clarion-hotel-grand-ostersund/";
const en="https://www.strawberryhotels.com/spa/sweden/ostersund/relax-clarion-hotel-grand-ostersund/";
const norm=s=>String(s??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i]';
const visible=(n,$)=>n.length===1&&!n.add(n.parents()).toArray().some(x=>$(x).is(hidden));
export const clarionGrandRule158={url:sv,title:"Relaxentré – ingår för hotellgäster",format:"clarionGrandGuest158",
 heading:"Tillgång för boende på Clarion Hotel Grand Östersund",prices:true,requiredPriceRows:1,requiredTermRows:2,validFrom:"2027-01-02",validTo:"2027-05-31"};
export function isClarionGrandRule158(f,s,r){return f===id&&s===id&&Object.entries(clarionGrandRule158).every(([k,v])=>r?.[k]===v);}
export function verifyClarionGrand158(html,lang){
 if(!["sv","en"].includes(lang))throw Error("Unexpected Clarion guest source");
 // Live native normalized SHA256 Swedish 655fa38b33d38f64c94a03ae5800b90a34b930a746c2a124152ddc75a491b1fe;
 // English 546e45939ee42bcb925edb61e43f0ea7590b6c616ebf5326d4b4d138cf7ba9e6.
 const url=lang==="sv"?sv:en,a=swedishAmenityArticle(html,url),$=load(html);
 const title=lang==="sv"?"Relaxavdelning på Clarion Hotel Grand Östersund | Strawberry":"Wellness area at Clarion Hotel Grand Östersund | Strawberry";
 const heading=lang==="sv"?"Relax och bad på Clarion Hotel® Grand Östersund":"Relax & swim at Clarion Hotel® Grand Östersund";
 const proof=lang==="sv"?"Alla hotellgäster har kostnadsfri tillgång till relaxen":"All hotel guests are welcome to use the wellness area free of charge during their stay.";
 const h=$("h1").filter((_,e)=>norm($(e).text())===heading&&visible($(e),$));
 const p=$("p").filter((_,e)=>norm($(e).text()).includes(proof)&&visible($(e),$));
 if(a.title!==title||a.canonical!==url||h.length!==1||p.length!==1||!a.text.includes(proof)||
  !(lang==="sv"?/pool och bastu/u:/pool and sauna/u).test(norm(p.text())))throw Error("Changed Clarion named guest relaxation offer");
 // The 26–27 degrees in this paragraph refers to air, not pool water.
}
export async function collectClarionGrand158(rule,fetchOfficial,today){
 if(!isClarionGrandRule158(id,id,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Clarion guest offer period");
 const [a,b]=await Promise.all([fetchOfficial(sv),fetchOfficial(en)]);
 verifyClarionGrand158(a,"sv");verifyClarionGrand158(b,"en");
 return {prices:["Hotellgäster: kostnadsfri tillgång till relaxavdelningen under vistelsen"],terms:[
   "Strawberry anger att relaxavdelningen med pool och bastu ingår för hotellets boendegäster. Detta avser inte gratis inträde för externa besökare eller att boendepriset är gratis.",
   "Ordinarie dagsentrépris och aktuell tillgänglighet för externa gäster behöver kontrolleras med hotellet. Uppgiften avser relaxavdelningen på Clarion Hotel Grand Östersund."
 ]};
}
