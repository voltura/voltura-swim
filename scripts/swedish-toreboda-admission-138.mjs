import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
const venue="toreboda-simhall",url="https://toreboda.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bada-i-toreboda-kommun/simhallen/oppettider-och-priser-simhallen";
export function isTorebodaAnnualRule(facility,section,rule){
 return facility===venue&&section===venue&&rule.url===url&&rule.format==="torebodaAnnual138"&&rule.title==="Senast publicerade badpriser – augustitaxan 2026"&&rule.heading==="Töreboda simhall – publicerad taxa hösten 2026, årlig uppdatering i augusti"&&rule.validFrom==="2027-01-02"&&rule.validTo==="2027-03-31"&&rule.requiredPriceRows===11&&rule.requiredTermRows===3;
}
export function parseTorebodaAnnualArticle(page,rule,today){
 if(!isTorebodaAnnualRule(venue,venue,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Töreboda latest published tariff period");
 // Exact native current public source 2027-01-02T04:02:17.535Z. Its own
 // date/price-cycle wording, current winter notices and complete tariff
 // bind this explicitly as the latest published edition, not a new schedule.
 if(page.canonical!==url||page.title!=="Öppettider och priser simhallen - Töreboda"||page.digest!=="f99bb2fa86c0984a3fee3b73685757ff4af1a3e14a64f732f54bfd562dcfe3fb"||
 !page.text.includes("Uppdaterad: 11 december 2026 Besöksadress Töreboda simhall Kilsgatan 17")||
 !page.text.includes("Avvikande öppettider vecka 51-1 16/12-13/1 inget pensionärsbad 23/12-28/12 stängt 29/12 öppet 09.00-13.00 lek och motion 30/12-6/1 stängt")||
 !page.text.includes("Priser bad höstterminen 2026 Barn 0-5 år: 0 kronor. Barn 6-17 år: 40 kronor. Vuxen: 55 kronor. Pensionär: 40 kronor. 10-kort barn 6-17 år: 300 kronor. 10-kort vuxen: 510 kronor. 10-kort pensionär: 300 kronor. Årskort barn 6-17 år: 685 kronor. Årskort vuxen: 1190 kronor. Årskort pensionär: 685 kronor. Årskort familjekort:* 1505 kronor. *Familj = 2 vuxna och 3 barn, för extra barn, plus 100 kronor per barn. Priserna uppdateras varje år i augusti.")||
 !page.text.includes("Kontantfri verksamhet. Betala med kort eller Swish. Entrébiljett gäller vid ett badtillfälle á 2 timmar per öppningsdag, (detta gäller även besökare som löst årskort eller klippkort). Öppet köp samt bytesrätt tillämpas inte på löst entréavgift eller 10-kort."))throw Error("Changed Töreboda published tariff or annual revision context");
 return {prices:["Barn 0–5 år – gratis","Barn 6–17 år – 40 kr","Vuxen – 55 kr","Pensionär – 40 kr","10-kort barn 6–17 år – 300 kr","10-kort vuxen – 510 kr","10-kort pensionär – 300 kr","Årskort barn 6–17 år – 685 kr","Årskort vuxen – 1 190 kr","Årskort pensionär – 685 kr","Årskort familj – 1 505 kr"],terms:["Senast publicerade badpriser är höstterminens 2026, och kommunen anger att prisuppdateringen sker årligen i augusti. Samma sida har aktuella avvikelser in i januari 2027. Kontrollera faktisk avgift före besök; detta är inte en ny 2027 års taxa eller garanterad framtida avgift.","Familjekort gäller två vuxna och tre barn; ytterligare barn 100 kr/barn. Entrébiljett gäller ett badtillfälle à två timmar per öppningsdag, även årskort och klippkort.","Kontantfri verksamhet, betala med kort eller Swish. Inget öppet köp eller bytesrätt för entréavgift eller 10-kort."]};
}
export function parseTorebodaAnnual(html,rule,today){
 return parseTorebodaAnnualArticle(swedishAmenityArticle(html,url),rule,today);
}
