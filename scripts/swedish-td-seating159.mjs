import {createHash} from "node:crypto";
import {reviewedFilterArticles} from "./reviewed-filter-articles.mjs";
import {readTdAccessibilityPanels} from "./td-accessibility-source.mjs";

const records=[
 // Official Melleruds kommun, published 28 January 2026, record 2012/1628.
 // Native shell raw e02678601dd9baf871393509d32109c9badf2f0f83c09fcec64e4679dcb77bb5.
 // Exact active Rådahallen hall https://radahallen.se/simhall/ normalized
 // 1c8f4316800a50754e7fc3c56a2a003993ac0b2aa0a9a7ab4529fe11f0a5bb06,
 // independent tourism https://www.vastsverige.com/mellerud/produkter/radahallen/
 // normalized 98f526b78018f42b9d8f61c1c26c0f912d5c6bc425d17e64e284b36496bdb4e0.
 {review:{"market":"se","facilityId":"radahallen","sectionId":"radahallen","key":"relaxArea","available":true,"validTo":"2027-03-31","destination":["Rådahallen","Melleruds kommun","1461","Rådahallen","Bergsgatan 28","indoor",false],"website":"https://www.radahallen.se/","url":"https://www.t-d.se/sv/TD4/Avtal/Melleruds-kommun/Radahallen-Simhall/","checkedAt":"2027-01-02T13:20:48.799Z","digest":"116d4e16147d72c8e4216b77b4a14ec9438ed2fe3a69f13cfed13412776ab393","proof":"Sittplats Sitthöjd: 54 cm Armstöd på båda sidor: saknas Rehabbassäng","guidance":"Melleruds kommuns publicerade tillgänglighetsinventering (28 januari 2026) dokumenterar sittplatser i bassängrummet och bord och sittplatser i serveringen inne i simhallen. Uppgiften avser vanlig möblerad sittyta vid inomhusbadet, inte en separat spaavdelning."},paths:[["Bassängrum"],["Servering - i simhallen"]],proofs:[
  "Sittplats Sitthöjd: 54 cm Armstöd på båda sidor: saknas Rehabbassäng",
  "Sittplats Sitthöjd: 46 cm Armstöd på båda sidor: saknas Bord Bordshöjd: 75 cm"
 ]}
];
export const swedishTdSeatingReviews159=records.map(x=>x.review);
const byUrl=new Map(records.map(x=>[x.review.url,x]));
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
export async function readSwedishTdSeating159(url,html,read=readTdAccessibilityPanels){
 const record=byUrl.get(url);
 if(!record)throw Error("Unknown exact aquatic seating inventory");
 const panels=await read(url,html,record.paths);
 if(!Array.isArray(panels)||panels.length!==record.paths.length||panels.some(x=>typeof x!=="string"||!x.trim()||x.length>18000))throw Error("Unexpected seating inventory");
 const normalized=panels.map(norm);
 if(!record.proofs.every((proof,i)=>normalized[i].includes(proof)))throw Error("Changed exact wet-room seating inventory");
 const text=normalized.join(" | "),digest=createHash("sha256").update(text).digest("hex");
 if(digest!==record.review.digest||!text.includes(record.review.proof))throw Error("Changed exact wet-room seating article");
 return {digest,text};
}
const adapter=reviewedFilterArticles(swedishTdSeatingReviews159,(article,url)=>{
 const r=byUrl.get(url)?.review;
 if(!r||article?.digest!==r.digest||typeof article.text!=="string"||!article.text.includes(r.proof))throw Error("Unverified exact wet-room seating");
 return article;
},"swedishAmenities");
export const swedishTdSeatingPages159=(...args)=>adapter.pages(...args);
export async function refreshSwedishTdSeating159(facilities,previousSections,fetchOfficial,trySource,stamp,today){
 return adapter.refreshSweden(facilities,previousSections,async url=>readSwedishTdSeating159(url,await fetchOfficial(url)),trySource,stamp,today);
}

