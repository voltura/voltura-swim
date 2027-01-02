import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
const venue="falsterbo-utomhuspool",url="https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/falsterbo-utomhuspool";
export function isFalsterboStandingRule(facility,section,rule){
 return facility===venue&&section===venue&&rule.url===url&&rule.format==="falsterboStanding142"&&rule.title==="Senast publicerade badentré – Falsterbo utomhuspool"&&rule.heading==="Publicerad prislista; badet är stängt för säsongen"&&rule.validFrom==="2027-01-02"&&rule.validTo==="2027-05-31"&&rule.requiredPriceRows===5&&rule.requiredTermRows===2;
}
export function parseFalsterboStandingArticle(page,rule,today){
 if(!isFalsterboStandingRule(venue,venue,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Falsterbo seasonal tariff period");
 // Exact native current public owner 2027-01-02T05:48:07.743Z. Undated
 // ordinary outdoor table after the season, not a confirmed 2027 schedule.
 if(page.canonical!==url||page.title!=="Falsterbo utomhuspool | Vellinge kommun"||page.digest!=="2be23559d6fa8848a7b4e3692221dac705d33694b819ea169bbb4e5bd33e405f"||
 !page.text.includes("Badet drivs av Vellinge-Näsets simklubb. Här hittar du information om öppettider, priser och kontaktuppgifter. Öppettider Badet är stängt. Priser Tabellen visar entrépriser för Falsterbo utomhuspool. Entré 5-kort 0-3 år Gratis 4-17 år 25 kr 100 kr Vuxen (18+) 35 kr 150 kr Badet är kontantfritt – betala med kort eller Swish. Badregler Barn under 12 år får endast bada i vuxet sällskap. Alla som går in på området betalar entré.")||
 !page.text.includes("Adress: Bävervägen 2, 239 41 Skanör Senast uppdaterad: 21 oktober 2026"))throw Error("Changed Falsterbo seasonal scope or published prices");
 return {prices:["Entré barn 0–3 år – gratis","Entré barn och ungdom 4–17 år – 25 kr","Entré vuxen (18+) – 35 kr","5-kort barn och ungdom 4–17 år – 100 kr","5-kort vuxen (18+) – 150 kr"],terms:["Senast publicerade ordinarie entrépriser på kommunens sida, uppdaterad 21 oktober 2026. Badet är stängt för säsongen. Ingen öppningsdag, giltighet vid öppning 2027 eller plats är garanterad; kontrollera aktuell avgift före besök.","Alla som går in på området ska betala entré enligt angivna kategorier. Barn under 12 år badar i vuxet sällskap. Kontantfritt; kort eller Swish."]};
}
export function parseFalsterboStanding(html,rule,today){
 return parseFalsterboStandingArticle(swedishAmenityArticle(html,url),rule,today);
}
