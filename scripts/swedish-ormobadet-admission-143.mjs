import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
const id="ormobadet";
const rows=[
 {url:"https://www.visittingsryd.se/utomhusbassang-ormobadet-konga",title:"Senast publicerade badentré – Örmobadet",heading:"Publicerad ordinarie badavgift; stängt för säsongen",pageTitle:"Utomhusbassäng Örmobadet - Konga | Visit Tingsryd",digest:"d89cd14d4fe572f5e9877d18693388bd2cc0ceccb39d4e48d550bc9042bb7b6e",proof:"Prisinformation Barn 0-15 år - Gratis entré Personer 16+ - 25kr säsomgskort- 300kr",prices:["Barn 0–15 år – gratis entré","Personer från 16 år – 25 kr","Säsongskort – 300 kr"],terms:["Senast publicerade ordinarie badavgifter hos Visit Tingsryd, samma belopp på Konga SK:s sida med öppettider för 2026. Stängt för säsongen; kontrollera 2027 års aktuella avgifter och öppettider före besök. Ingen öppningsdag eller prisgaranti."]},
 {url:"https://tingsryd.se/badplatser/ormobadet/",title:"Separat hyra av Örmobadet",heading:"Privat uthyrning utanför ordinarie badtid",pageTitle:"Utomhusbassäng Örmobadet - Konga - Tingsryds kommun",digest:"a615e11862f870309b07cffce0f267198a40cfb0e8199c732b0d4847bb18ccc6",proof:"Företag och privatpersoner kan hyra badet utanför ordinarie öppettider för 200 kronor i timmen. Bokning görs i kiosken på Örmobadet eller till telefonnummer 073-676 27 79. Bokning kan endast göras då badet är öppet.",prices:["Hyra hela badet utanför ordinarie öppettider – 200 kr/timme"],terms:["Separat hyra för företag och privatpersoner; bokning kan endast göras då badet är öppet. Senast publicerat pris, ingen öppningsdag eller prisgaranti för 2027."]},
];
const select=rule=>rows.find(r=>r.url===rule.url&&r.title===rule.title&&r.heading===rule.heading&&r.prices.length===rule.requiredPriceRows&&rule.requiredTermRows===1);
export function isOrmobadetStandingRule(facility,section,rule){
 return facility===id&&section===id&&rule.format==="ormobadetStanding143"&&rule.validFrom==="2027-01-02"&&rule.validTo==="2027-05-31"&&!!select(rule);
}
export function parseOrmobadetStandingArticle(page,rule,today){
 if(!isOrmobadetStandingRule(id,id,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Örmobadet tariff period");
 const row=select(rule);
 // Native current undated visitor bureau and municipal sources 2027-01-02
 // 06:02:40.031Z / 06:02:39.590Z, corroborated by actual operator Konga SK
 // (06:02:40.612Z; SHA 151c7df52b5659f1c76a8e876622cf1089ba1f2c0da4dae21f0365922ac33fac).
 // Club 2026 hours are explicitly not transferred. Rates on both independent
 // current public pages are undated; no confirmation of 2027 opening or till price.
 if(page.canonical!==row.url||page.title!==row.pageTitle||page.digest!==row.digest||!page.text.includes(row.proof))throw Error("Changed Örmobadet published tariff or product scope");
 return {prices:[...row.prices],terms:[...row.terms]};
}
export function parseOrmobadetStanding(html,rule,today){
 return parseOrmobadetStandingArticle(swedishAmenityArticle(html,rule.url),rule,today);
}
