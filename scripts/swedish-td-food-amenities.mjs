import { createHash } from "node:crypto";
import { reviewedFilterArticles } from "./reviewed-filter-articles.mjs";
import { readTdAccessibilityPanels } from "./td-accessibility-source.mjs";

const records = [
  // Official Borås Stad published 3 June 2024 record 1014/8057. Reopened
  // current public inventory on 2 Jan 2027, normalized rendered panels
  // below. Native HTML shell SHA e02678601dd9baf871393509d32109c9badf2f0f83c09fcec64e4679dcb77bb5
  // and public inventory response SHA be088640f3d44a76e0eceb0fbe758927575c678dc55508f84e169977b2682982;
  // current independently named swimming facility: https://www.boras.com/upplevelser/boras-simarena/
  { review: {market:"se",facilityId:"boras-simarena",sectionId:"boras-simarena",key:"cafe",available:true,
      destination:["Borås Simarena","Borås Stad","1490","Borås Simarena","Alidelundsgatan 12","indoor",false],
      website:"https://www.boras.se/upplevaochgora/simhallarochbadplatser/simhallar/borassimarena.4.3cc917c815870110c12a29d1.html",
      url:"https://www.t-d.se/sv/TD3/Avtal/Boras-Stad/Boras-Simarena/",checkedAt:"2027-01-02T10:17:57.876Z",validTo:"2027-03-31",
      digest:"c6a4a3510f2e2f4b11d89eeacbbc46e2a6d18e8a04cf81ea076c2f75905c99ca",
      proof:"Personlig service: ja Möjlighet att möblera om: ja Meny Bild eller utställning av mat: nej Innehållsförteckning mat: av personal",
      guidance:"Borås Stads publicerade tillgänglighetsinventering för inomhusbadet, daterad 3 juni 2024 och tillgänglig 2 januari 2027, dokumenterar en servering med personlig service, matinformation från personal samt betalningsmöjlighet. Kontrollera serveringens aktuella öppettider med simhallen. Alidebergsbadets sommarkiosk omfattas inte."},
    paths:[["Servering","Personlig service och meny"],["Servering","Betalning"]]},
  // Official Borås Stad published 6 March 2025 record 1014/14091. Native
  // HTML shell SHA e02678601dd9baf871393509d32109c9badf2f0f83c09fcec64e4679dcb77bb5
  // and public inventory response SHA dc1b4c0a37cb9f4eea9c37937aa8699e679e8219ca022a117b0617d832df074b.
  // Active user/club confirms the exact swimming facility https://www.sk70.se/start/?ID=519158.
  { review: {market:"se",facilityId:"sandaredsbadet",sectionId:"sandaredsbadet",key:"cafe",available:true,
      destination:["Sandaredsbadet","Borås Stad","1490","Sandaredsbadet","Alingsåsvägen 9","indoor",false],
      website:"https://www.boras.se/upplevaochgora/simhallarochbadplatser/simhallar/sandaredsbadet.4.3cc917c815870110c12a29e3.html",
      url:"https://www.t-d.se/sv/TD3/Avtal/Boras-Stad/Sandaredsbadet-Boras-Stad/",checkedAt:"2027-01-02T10:17:57.775Z",validTo:"2027-03-31",
      digest:"336cf6cdde13137f1aaf6839ae665f0832bfba225e9611cd46f48b52f21bec77",
      proof:"Personlig service: ja Möjlighet att möblera om: ja Meny Bild eller utställning av mat: ja Innehållsförteckning mat: av personal",
      guidance:"Borås Stads publicerade tillgänglighetsinventering för Sandaredsbadet, daterad 6 mars 2025 och tillgänglig 2 januari 2027, dokumenterar en servering med personlig service, matinformation från personal och självserveringsdisk. Kontrollera serveringens aktuella öppettider med simhallen. Den separata ungdomsverksamhetens café omfattas inte."},
    paths:[["Servering","Personlig service och meny"],["Servering","Självservering"]]}
];
export const swedishTdFoodReviews=records.map(record=>record.review);
const byUrl=new Map(records.map(record=>[record.review.url,record]));
const normal=value=>value.normalize("NFC").replace(/\s+/gu," ").trim();

export async function readSwedishTdFoodArticle(url,html,read=readTdAccessibilityPanels) {
  const record=byUrl.get(url);
  if (!record) throw Error("Unreviewed food service inventory URL");
  const values=await read(url,html,record.paths);
  if (!Array.isArray(values)||values.length!==record.paths.length||
      values.some(value=>typeof value!=="string"||!value.trim()||value.length>12_000)) throw Error("Unexpected food service inventory panels");
  const text=values.map(normal).join(" | ");
  const digest=createHash("sha256").update(text).digest("hex");
  if (digest!==record.review.digest||!text.includes(record.review.proof))throw Error("Changed food service inventory; review availability");
  return {digest,text};
}
const adapter=reviewedFilterArticles(swedishTdFoodReviews,(article,url)=>{
  const record=byUrl.get(url);
  if (!record||article?.digest!==record.review.digest||typeof article.text!=="string"||!article.text.includes(record.review.proof))throw Error("Unverified food service inventory");
  return article;
},"swedishAmenities");
export const swedishTdFoodPages=(...args)=>adapter.pages(...args);
export async function refreshSwedishTdFood(facilities,previousSections,fetchOfficial,trySource,stamp,today) {
  return adapter.refreshSweden(facilities,previousSections,async url=>readSwedishTdFoodArticle(url,await fetchOfficial(url)),trySource,stamp,today);
}
