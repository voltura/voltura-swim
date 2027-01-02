import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
const venue="siljansnas-hotell-pool",url="https://siljansnashotell.se/om-oss/";
export function isSiljansnasCombinedRule(facility,section,rule){
 return facility===venue&&section===venue&&rule.url===url&&rule.format==="siljansnasCombined137"&&rule.title==="Dagspass för pool och gym"&&rule.heading==="Publicerat dagspass för pool/gym – poolen säsongsstängd"&&rule.validFrom==="2027-01-02"&&rule.validTo==="2027-03-31"&&rule.requiredPriceRows===1&&rule.requiredTermRows===2;
}
export function parseSiljansnasCombinedArticle(page,rule,today){
 if(!isSiljansnasCombinedRule(venue,venue,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Siljansnäs combined tariff period");
 // Native exact /om-oss/ 2027-01-02T03:31:26.958Z, same owner homepage
 // 03:31:37.403Z article digest 3315a1c01718717f8440ef8add34bda2bd59d16a790b473f111de87c73dd33ec.
 // The advertised combined pass is not evidence that the seasonal pool reopened.
 if(page.canonical!==url||page.title!=="Om oss - Siljansnäs Hotell"||page.digest!=="8644a3de2b2e80777600bd26f5f2c76e7454cb6692381fd271713b98460f9fad"||
 !page.text.includes("Buffils Annas väg 18")||!page.text.includes("Dagspass pool / gym 80:- Poolen är nu stängd för säsongen."))throw Error("Changed Siljansnäs advertised day pass or seasonal status");
 return {prices:["Dagspass pool/gym – 80 kr"],terms:["Operatörens publicerade dagspass gäller pool/gym; utomhuspoolen är stängd för säsongen.","Ingen ny datumuppgift för poolens öppning eller garanterad sommartaxa 2027; kontrollera aktuell tillgång och pris med hotellet."]};
}
export function parseSiljansnasCombined(html,rule,today){
 return parseSiljansnasCombinedArticle(swedishAmenityArticle(html,url),rule,today);
}
