import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const venue="voco-stockholm-kista-spa";
const products={
 child:{url:"https://stockholmkistahotel.com/spa-etiquette",title:"Spaentré – barn 0–3 år",heading:"Åldersregler för spaentré",document:"Text | Voco Stockholm",digest:"289b5d7698c19ce284331854e368078c4f07910dd39cf7a621a4b564e1324e4f",rows:1,terms:2},
 hotel:{url:"https://www.stockholmkista.com/sv/spas/spa-visit",title:"Spaentré – hotellgästens tillägg",heading:"Hotellgäster – tilläggsentré och helgdag",document:"Spa & Gym | Voco Stockholm",digest:"186adc2c25600a67d05993b149f5646612c99e202994f8e6b5d6f0a01cb5f727",rows:2,terms:2}
};
export function isVocoPartialRule(facility,section,rule){
 const p=products[rule.vocoProduct];
 return !!p&&facility===venue&&section===venue&&rule.format==="vocoPartialSpa131"&&rule.url===p.url&&rule.title===p.title&&rule.heading===p.heading&&rule.requiredPriceRows===p.rows&&rule.requiredTermRows===p.terms;
}
export function parseVocoPartialSpa(html,rule){
 const p=products[rule.vocoProduct];
 if(!p||!isVocoPartialRule(venue,venue,rule))throw Error("Unexpected Voco spa admission product");
 return parseVocoReviewedArticle(nordicPageFingerprint(html,p.url),rule);
}
export function parseVocoReviewedArticle(page,rule){
 const p=products[rule.vocoProduct];
 if(!p||!isVocoPartialRule(venue,venue,rule))throw Error("Unexpected Voco spa admission product");
 const canonical=page.canonical;
 const exactCanonical=rule.vocoProduct==="child"?["https://stockholmkistahotel.com/spa-etiquette","https://www.stockholmkistahotel.com/spa-etiquette"]:
 ["https://www.stockholmkista.com/sv/spas/spa-visit","https://stockholmkistahotel.com/sv/spas/spa-visit","https://www.stockholmkistahotel.com/sv/spas/spa-visit"];
 if(page.title!==p.document||page.digest!==p.digest||canonical&&!exactCanonical.includes(canonical))throw Error("Unexpected Voco spa source identity");
 const required=rule.vocoProduct==="child"?
 ["Children aged 4–15 are charged the child admission rate; guests aged 16+ are charged the adult rate.","Children under 16 may visit the spa only until 18:00.","Children aged 15 and under must be supervised by an accompanying adult aged 18+ throughout their visit.","Children aged 0–3 are admitted free of charge.","External visitors have an allocated visit of 2 hours.","Advance booking is recommended; walk-ins are welcome subject to availability."]:
 ["Spa & Wellness ADD ON for Hotel Guests","As our valued hotel guest, you can enjoy a special discounted spa rate starting from just 195 SEK per visit.","Please note that hotel guest discounts do not apply on public holidays, when the standard rate of 495 SEK per person applies.","Spa & Wellness for External Visitors","Pricing: All prices are subject to change."];
 if(!required.every(x=>page.text.includes(x)))throw Error("Changed exact Voco spa price scope");
 if(rule.vocoProduct==="child")return {prices:["Barn 0–3 år: fri entré"],terms:["Barn 4–15 år har barnpris och gäster från 16 år vuxenpris; beloppen för externa gäster är inte publicerade här. Barn under 16 år före kl. 18 i sällskap med vuxen från 18 år.","Externa besökare har ett tvåtimmarspass. Förbokning rekommenderas, drop-in endast i mån av plats."]};
 return {prices:["Hotellgäst – spatillägg från 195 kr/besök","Hotellgäst – allmän helgdag, ordinarie taxa 495 kr/person"],terms:["Frånpris för boendegäster med separat spatillägg; hotellgästsrabatten gäller inte på allmänna helgdagar. Kontrollera aktuellt pris och tillgänglighet.","Beloppen är inte verifierat ordinarie tvåtimmarspris för externa daggäster. En spaentré kan ingå i vissa rumspriser."]};
}
