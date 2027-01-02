import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
const id="tjornbro-arena-pool", expected={"url":"https://tjornbroarena.se/aktiviteter/pool-och-bastu/","title":"Senast publicerade badentré – säsongsbad","format":"tjornbroStanding143","heading":"Badbiljett och motionssimkort","prices":true,"requiredPriceRows":3,"requiredTermRows":3,"validFrom":"2027-01-02","validTo":"2027-05-31"};
export function isTjornbroStandingRule(facility,section,rule){
 return facility===id&&section===id&&Object.entries(expected).every(([key,v])=>rule[key]===v);
}
export function parseTjornbroStandingArticle(page,rule,today){
 if(!isTjornbroStandingRule(id,id,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Tjörnbro standing tariff period");
 // Exact native current public pool article 2027-01-02T06:16:03.700Z and
 // matching named booking landing https://tjornbroarena.understory.io/sv
 // (06:16:10.650Z SHA cff373c91db1d9901cc2bb49eb6f3f5f5c6d9e2330dee82eda9e7de8624d65b7).
 // No pool ticket is listed yet for this summer; retain only non-conflicting
 // ordinary published fees, do not claim new season dates/guarantee.
 if(page.canonical!==expected.url||page.title!=="Pool och bastu - Njut av bad och bastu hos oss"||page.digest!=="b968eb5e838efac1523622119f6d9a2ee89939147378c7f5f9e6adae86f5bd90"||!["Betalande gäster = de som badar. Övriga är välkomna in i poolområdet utan kostnad.","100 kr per person. Barn under 2 år är gratis. Ungdomar under 15 år får endast vistas vid poolen med målsmans närvaro, 75 kr per person för motionsimning. 10-kort för motionssimning 500 kr.","Medföljande vuxna/barn som inte badar har fri entré. Barn under 2 år badar gratis. Ungdomar under 15 år får endast vistas vid poolen med målsmans närvaro. 65 kr per person för motionsimning. 10-kort för motionssimning 500 kr."].every(proof=>page.text.includes(proof)))throw Error("Changed Tjörnbro published rates or conflict scope");
 return {prices:["Badbiljett – 100 kr/person","Barn under 2 år – gratis","10-kort för motionssimning – 500 kr"],terms:["Senast publicerade priser på den ordinarie badsidan. Säsongsbad; årets poolbiljett är ännu inte synlig i bokningsutbudet. Kontrollera aktuella badavgifter och öppettider inför sommaren 2027; inga priser eller platser garanteras.","Medföljande vuxna och barn som inte badar har fri entré. Barn under 15 år endast i målsmans sällskap. Motionssimkortet är personligt och säljs i receptionen.","Motiv: två olika belopp anges för enstaka motionssimning på samma sida (65 respektive 75 kr). Kontrollera vilket belopp som gäller; det är inte ett verifierat engångspris för motionssimning."]};
}
export function parseTjornbroStanding(html,rule,today){
 return parseTjornbroStandingArticle(swedishAmenityArticle(html,rule.url),rule,today);
}
