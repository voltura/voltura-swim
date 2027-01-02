import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
const id="landbadet-uddevalla";
const expected={url:"https://www.uddevalla.se/uppleva-och-gora/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/landbadet.html",title:"Senast publicerade badentré – Landbadet",format:"landbadetStanding144",heading:"Publicerade entréavgifter för säsongsbad",prices:true,requiredPriceRows:6,requiredTermRows:1,validFrom:"2027-01-02",validTo:"2027-05-31"};
export const landbadetOperatorUrl="https://www.uddevallasim.se/sida/?ID=498060";
export function isLandbadetStandingRule(facility,section,rule){
 return facility===id&&section===id&&Object.entries(expected).every(([key,v])=>rule[key]===v);
}
export function parseLandbadetStandingArticles(municipality,operator,rule,today){
 if(!isLandbadetStandingRule(id,id,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Landbadet tariff period");
 // Current native municipality and independently published contracted operator
 // 2027-01-02T06:35:56.268Z / 06:35:56.381Z. Both current exact pages
 // publish the same six standing fees in their own undated entry sections,
 // separately from the explicitly historical 2026 opening dates.
 // A changed source, conflict, failed read or expiration is never restamped.
 if(municipality.canonical!==expected.url||municipality.title!=="Landbadet - Uddevalla kommun"||
    municipality.digest!=="f4f6b5f378b3d4b9f53c5e430675f0a9813e117683afa0829624ba84a70c10ac"||
    !municipality.text.includes("Entré Dagsentré vuxen: 25 kronor Dagsentré barn, 2-17 år: 15 kronor Klippkort vuxen, 10 stycken entréer: 200 kronor Klippkort barn, 10 stycken entréer: 120 kronor Klippkort vuxen, 20 stycken entréer: 350 kronor Klippkort barn, 20 stycken entréer: 225 kronor")||
    !municipality.text.includes("Sedan sommaren 2024 har föreningen Uddevalla Sim driftansvaret för Landbadet.")||
    operator.canonical!==landbadetOperatorUrl||operator.title!=="Landbadet — Föreningen Uddevalla Sim"||
    operator.digest!=="030ecdf36cb03f819fd32e480956a60aa41890bbb86a6456ced09b1f7045986a"||
    !operator.text.includes("Entréavgifter Dagsentré för vuxen, 25 kr Dagsentré för barn, 2-17 år, 15 kr Klippkort vuxen, 10 st entréer, 200 kr (20% rabatt) Klippkort barn, 10 st entréer, 120 kr (20% rabatt) Klippkort vuxen, 20 st entréer, 350 kr (25% rabatt) Klippkort barn, 20 st entréer, 225 kr (25% rabatt)")||
    !operator.text.includes("Sedan sommaren 2024 har Uddevalla sim driftansvaret för Landbadet"))
    throw Error("Changed Landbadet published tariff or operator scope");
 return {prices:["Dagsentré vuxen – 25 kr","Dagsentré barn 2–17 år – 15 kr","10-kort vuxen – 200 kr","10-kort barn – 120 kr","20-kort vuxen – 350 kr","20-kort barn – 225 kr"],terms:["Senast publicerade ordinarie badavgifter hos Uddevalla kommun och Uddevalla Sim. Säsongsbad; publicerade öppettider avser 2026. Kontrollera 2027 års aktuella avgifter, säsong och kortvillkor före besök. Ingen pris- eller öppningsgaranti."]};
}
export async function collectLandbadetStanding(rule,fetchOfficial,today){
 const municipality=swedishAmenityArticle(await fetchOfficial(expected.url),expected.url);
 const operator=swedishAmenityArticle(await fetchOfficial(landbadetOperatorUrl),landbadetOperatorUrl);
 return parseLandbadetStandingArticles(municipality,operator,rule,today);
}
