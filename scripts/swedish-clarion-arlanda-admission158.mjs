import {load} from "cheerio";
import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
const id="clarion-arlanda-takpool";
const sv="https://www.strawberry.se/spa/sverige/stockholm/relax-clarion-hotel-arlanda-airport/";
const en="https://www.strawberryhotels.com/spa/sweden/stockholm/relax-clarion-hotel-arlanda-airport/";
const norm=s=>String(s??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
export const clarionArlandaRule158={url:sv,title:"Takpool och relax – ingår för hotellgäster",format:"clarionArlandaGuest158",heading:"Tillgång för boende på Clarion Hotel Arlanda Airport Terminal",prices:true,requiredPriceRows:1,requiredTermRows:2,validFrom:"2027-01-02",validTo:"2027-05-31"};
export function isClarionArlandaRule158(f,s,r){return f===id&&s===id&&Object.entries(clarionArlandaRule158).every(([k,v])=>r?.[k]===v);}
export function verifyClarionArlanda158(html,lang){
 if(!["sv","en"].includes(lang))throw Error("Unexpected Arlanda hotel source");
 // Current normalized source SHA256 Swedish 26cc2c92cdb26b2925bf77f83a997790a985b897cfc27a7b2e7f6e6c2c96a330;
 // English 2ac538ca25e76a0c89e0945bb67b867f72237bcc01e4ff4488e0b0f2f08d9dc7.
 const url=lang==="sv"?sv:en,a=swedishAmenityArticle(html,url),$=load(html);
 const title=lang==="sv"?"Pool och takterrass på Arlanda | Strawberry":"Pool and roof terrace at Arlanda Airport | Strawberry";
 const heading=lang==="sv"?"Takpool och relax – Clarion Hotel® Arlanda Airport Terminal":"Rooftop pool – Clarion Hotel® Arlanda Airport Terminal";
 const proof=lang==="sv"?"Det ingår entré till gymmet, utomhuspoolen och relaxen för alla hotellgäster, men du kan även köpa ett träningskort för en dag, en månad eller ett år.":"Access to the gym, outdoor pool, and relaxation centre is included for all hotel guests; alternatively, one can purchase a fitness pass for a day, month, or year";
 const h=$("h1").filter((_,e)=>norm($(e).text())===heading&&!$(e).closest(hidden).length);
 const p=$("p").filter((_,e)=>norm($(e).text()).includes(proof)&&!$(e).closest(hidden).length);
 if(a.title!==title||a.canonical!==url||h.length!==1||p.length!==1||!a.text.includes(proof))throw Error("Changed Clarion Arlanda included guest access");
}
export async function collectClarionArlanda158(rule,fetchOfficial,today){
 if(!isClarionArlandaRule158(id,id,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Clarion Arlanda guest offer period");
 const [o,e]=await Promise.all([fetchOfficial(sv),fetchOfficial(en)]);
 verifyClarionArlanda158(o,"sv");verifyClarionArlanda158(e,"en");
 return {prices:["Hotellgäster: entré till utomhuspool, relax och gym ingår i vistelsen"],terms:[
   "Strawberry anger att takpoolen, relax och gym ingår för hotellets boendegäster. Det betyder inte gratis inträde för externa besökare eller att boendepriset är gratis.",
   "Träningskort säljs för dag, månad eller år. Kontrollera aktuellt pris och exakt pool-/relaxtillgång för externa gäster direkt med hotellet."
 ]};
}
