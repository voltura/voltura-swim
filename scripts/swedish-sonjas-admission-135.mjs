import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
const venue="sonjas-camping-pool",pool="https://sonjascamping.se/pool/",supplement="https://sonjascamping.se/pristillagg/";
export function isSonjasCampingRule(facilityId,sectionId,rule){
 return facilityId===venue&&sectionId===venue&&rule.url===pool&&rule.format==="sonjasCamping2027"&&rule.title==="Badentré 2027"&&rule.heading==="Prislista 2027"&&rule.validFrom==="2027-01-01"&&rule.validTo==="2027-10-04"&&rule.requiredPriceRows===4&&rule.requiredTermRows===3;
}
export function isSonjasPreviousRule(facilityId,sectionId,rule){
 return facilityId===venue&&sectionId===venue&&rule.url===pool&&rule.title==="Badentré 2026"&&rule.heading==="Prislista"&&rule.validFrom==="2026-01-01"&&rule.validTo==="2026-12-31"&&rule.requiredPriceRows===3;
}
export function parseSonjasReviewedArticles(p,s,rule,today){
 if(!isSonjasCampingRule(venue,venue,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Sonjas public season");
 // Native 2027-01-02T02:57:29.345Z pool; same owner explicit -27 season and matching
 // three day amounts in Pristillägg, native 02:58:31.865Z. Older 2026 rates are not carried forward.
 if(p.canonical!==pool||s.canonical!==supplement||p.title!=="Pool & Bad på Norra Öland | Sonjas Camping & Stugor"||
 s.title!=="Pristillägg - Sonjas Camping - En familjecamping på norra Öland"||
 p.digest!=="08f073ec124a20ef2faae3bbb0ebb8e4ae518f6aba09d7944e2bfd40e890e520"||
 s.digest!=="510cb83bff88fb1c7ef6f3ee351a7d297bf41ae1564734c1641ada6501ecc86e")throw Error("Unexpected Sonjas current source identity");
 if(!p.text.includes("perioden 19 juni – 14 augusti är pool-badet avgiftsbelagt.")||
 !p.text.includes("Medföljande personer som inte vill bada utan är med som sällskap går in gratis.")||
 !p.text.includes("före den 19 juni och efter den 14 augusti, är det fritt inträde till stora poolen och barnpoolen för dig som incheckad gäst, övriga måste betala.")||
 !p.text.includes("Mellan klockan 19.00 – 21,30 är det fritt bad för barn under 15 år som är incheckad gäst, det gäller både låg- och högsäsong.")||
 !p.text.includes("Prislista Familj 2 vuxna + max 3 barn per dag - 240:- 1 vuxen person per dag - 80:- 1 barn per dag under 15 år - 60:- 7 dagars familjekort 2 vuxna + max 3 barn - 1680:-")||
 !s.text.includes("Poolen Familj 2 vuxna + 3 barn max per dag 240:- 1 vuxen person per dag 80:- 1 barn per dag under 15 år 60:-")||
 !s.text.includes("före den 19/6 -27 och efter den 14/8 -27 är det fritt inträde till poolen om man är incheckad gäst, övriga måste betala"))throw Error("Changed Sonjas 2027 season or rates");
 return {prices:["Vuxen – 80 kr/dag","Barn under 15 år – 60 kr/dag","Familj (2 vuxna + max 3 barn) – 240 kr/dag","7-dagars familjekort (2 vuxna + max 3 barn) – 1 680 kr"],
 terms:["Publicerade poolpriser för 2027; högsäsong 19 juni–14 augusti avgift för badande. Medföljande som inte badar går in gratis.","Före 19 juni och efter 14 augusti badar incheckade gäster gratis, andra betalar. Incheckade barn under 15 år badar gratis kl. 19.00–21.30 under både låg- och högsäsong.","Kontrollera poolens faktiska öppethållande, tillgång och villkor; datum anger avgiftsperioder, inte bekräftade öppettider för badet."]};
}
export async function collectSonjasCamping2027(rule,read,today){
 if(!isSonjasCampingRule(venue,venue,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Sonjas public season");
 const p=swedishAmenityArticle(await read(pool),pool);
 const s=swedishAmenityArticle(await read(supplement),supplement);
 return parseSonjasReviewedArticles(p,s,rule,today);
}
