import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";

export const privateSeasonRules152={
 "vattenlekpark-grodis": {
  url:"https://www.bjorkbacken.se/sv/vattenlekpark-grodis-i-vimmerby",
  title:"Senast publicerade badentré – säsongsbad",format:"privateSeasonStanding152",heading:"Heldagsbad, kvällsdopp och boende",
  prices:true,requiredPriceRows:12,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-05-31"
 },
 "ursands-poolomrade": {
  url:"https://www.ursand.se/pooler",title:"Senast publicerade badentré – barnavgift",
  format:"privateSeasonStanding152",heading:"Barn under 3 år och separat poolentré",
  prices:true,requiredPriceRows:1,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-04-30"
 }
};
export const privateSeasonReceipts152={
 "vattenlekpark-grodis":{
  title:"Vattenlekpark Grodis i Vimmerby | Lek & bad för hela familjen | Björkbacken",
  digest:"bf542c44373345db7a369a50540a902dff216f5c7d623589a89ab86dcdefb77a",
  // Native current source read 2027-01-02T10:12:10.752Z. Exact operator
  // announces next season opening June 2027 but does not label these
  // published prices as new 2027 tariff. Retain all separate products,
  // and do not claim current opening or a future price guarantee.
  proofs:[
   "Priser Heldagsbad (09.00–21.00) Under 2 år: gratis tillsammans med betalande vuxen 2 år och uppåt: 90 kr Pensionär: 70 kr 4–5 personer: 290 kr",
   "Kvällsdopp (15.00–21.00) Under 2 år: gratis tillsammans med betalande vuxen 2 år och uppåt: 50 kr Pensionär: 30 kr 4–5 personer: 150 kr",
   "För boende gäster (giltigt hela vistelsen) Per familj: 390 kr",
   "För hela familjen (2 vuxna och upp till 3 barn) kostar biljett 390 kr.",
   "Vi erbjuder även säsongskort till Vattenlekpark Grodis: 1 person: 290 kr 3 personer: 590 kr 4–5 personer: 890 kr",
   "Entré köps separat och gäller för alla besökare.",
   "Poolen är nu stängd för säsongen 2026.",
   "poolen öppnar igen i juni 2027."
  ],
  prices:[
   "Heldagsbad – barn under 2 år: gratis med betalande vuxen",
   "Heldagsbad – från 2 år: 90 kr",
   "Heldagsbad – pensionär: 70 kr",
   "Heldagsbad – 4–5 personer: 290 kr",
   "Kvällsdopp – barn under 2 år: gratis med betalande vuxen",
   "Kvällsdopp – från 2 år: 50 kr",
   "Kvällsdopp – pensionär: 30 kr",
   "Kvällsdopp – 4–5 personer: 150 kr",
   "Boende – familj 2 vuxna och upp till 3 barn, hela vistelsen: 390 kr",
   "Säsongskort – 1 person: 290 kr",
   "Säsongskort – 3 personer: 590 kr",
   "Säsongskort – 4–5 personer: 890 kr"
  ],
  terms:[
   "Senast publicerade priser, inte bekräftade för säsongen 2027. Badet är säsongsstängt; operatören planerar öppning i juni 2027. Kontrollera årets priser och tider inför besöket.",
   "Separat entré för alla besökare. De publicerade avgifterna för heldagsbad (09–21) och kvällsdopp (15–21) gäller olika produkter; tiderna är inte aktuella öppettider.",
   "Familjebiljett för hela vistelsen är ett separat erbjudande för boende gäster."
  ]
 },
 "ursands-poolomrade":{
  title:"Vårt poolområde | Ursand Resort & Camping",
  digest:"4960d8b4cdf2094f6e331be3ae57bfce8cd4fadf7368090f3ad5a10ece0b26a6",
  // Native current source read 2027-01-02T10:12:11.267Z. The pool
  // advertises opening May 2027, but only the under-three price appears.
  // Never invent an adult fee or label this as free public access.
  proofs:[
   "Barn under 3 år går in gratis i samband med en betalande vuxen.",
   "Poolinträdet ingår inte i bokningen av stuga eller campingtomt",
   "Alla besökare som önskar gå in på poolområdet måste betala inträde, oavsett om man ska bada eller inte.",
   "POOLEN ÄR NU STÄNGD FÖR SÄSONGEN OCH ÖPPARN IGEN UNDER MAJ 2027",
   "Vi reserverar oss för eventuella ändringar.",
   "Inträdet köps i Glassbaren och alla är välkomna i mån av plats."
  ],
  prices:["Barn under 3 år: gratis i samband med betalande vuxen"],
  terms:[
   "Senast publicerade barnvillkor. Vuxen- och övriga entrépriser är inte publicerade på den aktuella sidan; badet är säsongsstängt och planerar öppna i maj 2027. Kontrollera årets priser.",
   "Separat avgift även för besökare som inte själva badar. Poolentré ingår inte i stug- eller campingbokning; boende kan få reducerat pris med servicekort eller stugnyckel.",
   "Entré säljs i Glassbaren i mån av plats; särskilda tidsbegränsade badpass kan användas under högsäsong."
  ]
 }
};
export function isPrivateSeasonRule152(facility,section,rule){
 const expected=privateSeasonRules152[section];
 return facility===section&&Boolean(expected)&&Object.entries(expected).every(([key,v])=>rule?.[key]===v);
}
export function parsePrivateSeasonArticle152(article,rule,today){
 const section=Object.keys(privateSeasonRules152).find(id=>isPrivateSeasonRule152(id,id,rule));
 if(!section||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected private seasonal admission period");
 const r=privateSeasonReceipts152[section];
 if(article?.canonical!==rule.url||article.title!==r.title||article.digest!==r.digest||
    typeof article.text!=="string"||!r.proofs.every(p=>article.text.includes(p)))throw Error("Changed private seasonal admission or venue identity");
 return {prices:[...r.prices],terms:[...r.terms]};
}
export function parsePrivateSeasonAdmission152(html,rule,today){
 return parsePrivateSeasonArticle152(swedishAmenityArticle(html,rule.url),rule,today);
}
