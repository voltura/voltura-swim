import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const id="arabadet-lima",owner="https://www.limaskog.com/arabadet-2/",booking="https://www.tallyweb.dk/arobadet/home",
 municipal="https://malung-salen.se/kultur-och-fritid/badplatser",
 endpoint="https://www.tallyweb.dk/api/v1/locations/arobadet";
export const arabadetRule155={
 url:booking+"/terms-and-conditions",title:"Fri badentré – Äråbadet",format:"arabadetTally155",
 prices:true,requiredPriceRows:1,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-05-31"
};
export function isArabadetRule155(facility,section,rule){
 return facility===id&&section===id&&Object.entries(arabadetRule155).every(([k,v])=>rule?.[k]===v);
}
const normalize=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden=n=>n.is('[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike')||
 /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\b/iu.test(n.attr("style")??"");
export function verifyArabadetOwner155(html){
 const a=nordicPageFingerprint(html,owner),$=load(html),link=$("a").filter((_,e)=>normalize($(e).text())==="Bokning och incheckning");
 if(a.canonical!==owner||a.title!=="Äråbadet – Lima Besparingsskog"||
  !a.text.includes("Äråbadet, Bad & Ställplatser")||
  !a.text.includes("Badet stänger 1 september, men våra ställplatser är självklart öppna året runt.")||
  link.length!==1||link.attr("href")!==booking||link.add(link.parents()).toArray().some(n=>hidden($(n))))throw Error("Changed Äråbadet owner or booking link");
}
export function verifyArabadetMunicipal155(html){
 const a=nordicPageFingerprint(html,municipal);
 if(a.title!=="Badplatser | Malung-Sälen"||a.canonical!==municipal||
  !a.text.includes("Äråbadet i Limedsforsen Öppet: Alla dagar 10-20")||
  !a.text.includes("Utomhusbassäng + barnpool, å med sandbotten")||
  !a.text.includes("Kontakt: Lima Besparingsskog, 0280-550 80."))throw Error("Changed municipal Äråbadet swimming area");
}
export function parseArabadetLocation155(data){
 // Public merchant location record powers the linked visible Swedish
 // terms page; it is not an authenticated order, session or payment API.
 // Only inspect the exact merchant identity and Swedish plain-text terms.
 if(data?.id!==131||data.url!=="arobadet"||data.name!=="Äråbadet/Jernbergsmuseum"||
  data.city!=="Lima"||data.country!=="Sweden"||data.currency!=="SEK"||
  data.address!=="Kyrkbyn 106"||data.vat_number!=="884400-1910")throw Error("Wrong Äråbadet booking venue");
 const terms=data.texts?.["5"]?.terms;
 if(typeof terms!=="string"||terms.length>10_000||/<\/?[a-z][^>]*>/iu.test(terms))throw Error("Unexpected Äråbadet Swedish visitor terms");
 const paragraphs=terms.split(/\r?\n\s*\r?\n/u).map(normalize),scoped=paragraphs.filter(t=>t.startsWith("För Äråbadet:"));
 const free="Badet är öppet kl.10-20 alla dagar och är kostnadsfritt.";
 if(scoped.length!==1||scoped[0].split(free).length!==2||
  !scoped[0].includes("Duschning sker i huvudbyggnaden vid badet.")||
  !paragraphs.some(t=>t.startsWith("Här betalar du din avgift för din husbilsvistelse eller laddning av el"))||
  paragraphs.filter(t=>t.startsWith("För Sixten Jernbergsmuseum:")).length!==1||
  paragraphs.filter(t=>t.includes(free)).length!==1)throw Error("Changed Äråbadet swim admission scope");
 return {prices:["Fri entré till Äråbadet"],terms:[
  "Operatörens publicerade villkor anger kostnadsfritt bad. Detta avser badanläggningen, inte avgiften för husbilsplats, el eller andra produkter.",
  "Badanläggningen är säsongsöppen. Villkoren anger 10–20 dagligen; kontrollera 2027 års öppningsdagar med operatören.",
  "Duschning sker i huvudbyggnaden vid badet enligt operatören. Bokningsportalen gäller ställplatser och el, inte en avgiftsbelagd badbiljett."
 ]};
}
export async function collectArabadetAdmission155(rule,fetchOfficial,today){
 if(!isArabadetRule155(id,id,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Äråbadet admission period");
 const [own,town,data]=await Promise.all([fetchOfficial(owner),fetchOfficial(municipal),fetchOfficial(endpoint,"json")]);
 verifyArabadetOwner155(own);verifyArabadetMunicipal155(town);return parseArabadetLocation155(data);
}
