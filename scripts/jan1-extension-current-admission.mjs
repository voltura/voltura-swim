import { createHash } from "node:crypto";
import { load } from "cheerio";
import { collectFagerstaApprovedAdmission, fagersta2027Tariff } from "./fagersta-adopted-2027-admission.mjs";
import { normal } from "./stockholm.mjs";

export const osterasFamilyPrice = "https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/oppettider-och-entrepriser#h-PriserFamiljebadet";
const osteras2027Changes = "https://www.hassleholm.se/alla-nyheter/nyheter/2026-12-17-osterasbadet-far-nya-arskort-till-relaxen-och-andrade-priser";
const osteras2026Outdoor = "https://www.hassleholm.se/alla-nyheter/nyheter/2026-06-22-sommarbadet-pa-osterasbadet-har-oppnat---nu-gar-bussen-hit-aven-pa-sondagar";

// An ordinary day ticket that explicitly includes the seasonal outdoor
// section. Do not copy lap swimming/relax prices into the outdoor section.
export async function collectOsterasOutdoorDayAdmission(rule, read, today) {
  if (rule.url!==osterasFamilyPrice || rule.heading!=="Priser: Familjebadet" ||
      rule.validFrom!=="2027-01-01" || rule.validTo!=="2027-12-31") throw Error("Unexpected Österåsbadet outdoor day admission source");
  if (today<rule.validFrom || today>rule.validTo) return {prices:[],terms:[]};
  const $=load(await read(rule.url)), news=load(await read(osteras2027Changes)), summer=load(await read(osteras2026Outdoor));
  const family=$("#h-PriserFamiljebadet").parent();
  const lines=family.find("h2,h3,p").toArray().map(node=>normal($(node).text())).filter(Boolean);
  if (lines[0]!==rule.heading || lines[1]!=="Ingår i priset: Entré till Familjebadet, Motionsbassängen (under dess öppettider) samt Sommarbadet (under säsong)" ||
      lines[2]!=="Enkel" || lines[10]!=="Röd avgång" ||
      !lines.some(line=>line.includes("Grupp: Max 5 personer där 1-2 är vuxna.")) ||
      !lines.some(line=>line.includes("Barn 0-12 år behöver vara i sällskap med ombytt vuxen.")) ||
      !summer("p").toArray().some(node=>normal(summer(node).text())==="Utomhusbadet ingår i entrén till Familjebadet.")) throw Error("Missing Österåsbadet ordinary admission outdoor inclusion");
  const changeList=news("#h-Dettaarnytt").next("ul").find("li").toArray().map(node=>normal(news(node).text()));
  const knownChanges=[
    "Röd avgång på Relaxavdelningen höjs från 140 till 150 kr.",
    "Nytt årskort till Relaxavdelningen kommer att finnas. Vuxen kostar 4 000 kr och pensionär/person med funktionsnedsättning kostar 3 000 kr. Handduk och morgonrock ingår, liksom entré till Motionsbassängen och Familjebadet.",
    "Vattengympa: Drop-in höjs från 100 till 150 kr per tillfälle. Terminspriset höjs från 800 till 900 kr. Klippkort 12 gånger till vattengympa drop-in och sluten grupp försvinner.",
    "Köp av armband, ersättning för borttappat armband och personligt kort kostar 100 kr.",
    "Tilläggsrabatterna som tidigare funnits när man har årskort och vill köpa enkel entrébiljett till övriga avdelningar försvinner.",
  ];
  if (normal(news("h1").text())!=="Österåsbadet får nya årskort till relaxen och ändrade priser" ||
      !news("p").toArray().some(node=>normal(news(node).text())==="De nya priserna och avgifterna gäller från och med den 1 januari 2027.") ||
      JSON.stringify(changeList)!==JSON.stringify(knownChanges)) throw Error("Österåsbadet 2027 price change scope is no longer exact");
  const rows=lines.slice(3,10);
  const patterns=[
    [/^Barn 0-2 år\* Gratis$/, "Barn 0–2 år – gratis"],
    [/^Barn 3-6 år\* ([1-9]\d*) kr$/, "Barn 3–6 år"],
    [/^Ungdom 7-17 år\* ([1-9]\d*) kr$/, "Ungdom 7–17 år"],
    [/^Vuxen ([1-9]\d*) kr$/, "Vuxen"],
    [/^Pensionär ([1-9]\d*) kr$/, "Pensionär"],
    [/^Funktionshinder ([1-9]\d*) kr$/, "Funktionshinder"],
    [/^Grupp\*\* ([1-9]\d*) kr$/, "Grupp (max 5 personer, 1–2 vuxna)"],
  ];
  const prices=patterns.map(([pattern,label],i)=>{
    const m=rows[i].match(pattern);
    if (!m) throw Error("Unexpected Österåsbadet ordinary family bath tariff");
    return m[1]?label+" – "+m[1]+" kr":label;
  });
  return {prices,terms:["Ordinarie enkelbiljett till Familjebadet inkluderar Sommarbadet under öppet säsong och Motionsbassängen under dess öppettider. Inte pris för enbart utomhusbadet.","Barn 0–12 år i sällskap med ombytt vuxen; simkunniga barn som fyllt 12 år får bada själva."]};
}


const fagerstaSwim = "https://fagersta.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/fagerstahallen/simhall";
const fagerstaPrice = "https://fagersta.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/fagerstahallen/priser-fagerstahallen";
const fagerstaOutdoorTerms = ["Ordinarie badentré till Fagerstahallen. Utomhusbadet är tillgängligt när det är öppet under sommarsäsongen; under den perioden är inomhusbadet stängt. Inget separat utebadspris har publicerats."];
function fagerstaRule(rule) {
  if (rule.url !== fagersta2027Tariff + "#page=1" || rule.title !== "Beslutad entrétaxa 2027 – utebad" ||
      rule.heading !== "Bad" || rule.format !== "jan1FagerstaOutdoorDay" || rule.validFrom !== "2027-01-01" ||
      rule.validTo !== "2027-12-31" || rule.requiredPriceRows !== 5) throw Error("Unexpected Fagersta outdoor tariff owner");
  return {...rule,format:"fagerstaAdopted2027",title:"Beslutad entrétaxa 2027"};
}
export function cachedFagerstaOutdoorDayAdmission(rule, id, previous, stamp, today) {
  fagerstaRule(rule);
  const age=Date.parse(stamp)-Date.parse(previous?.checkedAt);
  const expected=["Vuxen – 80 kr","Barn och ungdom (7–17 år) – 60 kr","Barn (3–6 år) – 40 kr","Pensionär, studerande – 60 kr","Barn (0–2 år) – 0 kr"];
  if (id!=="fagerstahallen-utebad" || today<rule.validFrom || today>rule.validTo ||
      !(age>=0&&age<23*60*60_000) || Date.parse(previous?.checkedAt)<Date.parse("2026-12-31T23:00:00Z") ||
      previous?.title!==rule.title || previous.url!==rule.url || previous.scope!==rule.heading ||
      JSON.stringify(previous.prices)!==JSON.stringify(expected) || JSON.stringify(previous.terms)!==JSON.stringify(fagerstaOutdoorTerms)) return;
  return previous;
}
export async function collectFagerstaOutdoorDayAdmission(rule, read, today, fingerprint) {
  const ordinary=fagerstaRule(rule);
  if (today<rule.validFrom || today>rule.validTo) return {prices:[],terms:[]};
  const page=load(await read(fagerstaSwim)), pricePage=load(await read(fagerstaPrice));
  const links=page("a[href]").toArray().filter(node=>{
    try{return new URL(page(node).attr("href"),fagerstaSwim).href===fagerstaPrice && normal(page(node).text())==="Priser Fagerstahallen";}catch{return false;}
  });
  const body=normal(page("main").text()||page("body").text());
  const priceBody=normal(pricePage("main").text()||pricePage("body").text());
  if (!links.length || normal(page("title").text())!=="Simhall" || !body.includes("I Fagerstahallen kan vi erbjuda både inomhus- och utomhusbad.") ||
      !body.includes("Badet är endast öppet under juni, juli och augusti och då är inomhusbadet stängt.") ||
      normal(pricePage("title").text())!=="Priser Fagerstahallen" ||
      !priceBody.includes("Här hittar du priser för Fagerstahallens bad- och gymanläggning samt våra lokalhyror.") ||
      !priceBody.includes("Alla som besöker badanläggningen betalar entréavgift.")) throw Error("Missing Fagerstahallen common bath tariff outdoor scope");
  const values=await collectFagerstaApprovedAdmission(ordinary,read,today,fingerprint);
  return {prices:values.prices,terms:[...fagerstaOutdoorTerms]};
}


const goteborg2027Protocol = "https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/2A8CB52D4403A591C1258ED1002E79D3/$File/Protokoll20261215.signerad.pub.pdf?OpenElement";
export const goteborg2027Price = "https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/CA80821757692BC0C1258EC900500270/$File/12.%20Bilaga%203.%20Priser%202027.pdf?OpenElement";
const goteborg2027Comment = "https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/CA80821757692BC0C1258EC900500270/$File/12.%20Bilaga%206.%20Kommentarer%20till%20i%20taxor%202027.pdf?OpenElement";
const lundbyOutdoor = "https://goteborg.se/wps/portal/start/uppleva-och-gora/idrott-motion-och-friluftsliv/simma-och-bada/badplatser/hitta-badplatser-utomhusbad?id=7267";
const goteborgSeniorConditions = "https://goteborg.se/wps/portal/start/uppleva-och-gora/idrott-motion-och-friluftsliv/motion-och-halsa/gym-och-motionscentrum/traning-for-seniorer";
const goteborgFreeConditions = "https://goteborg.se/wps/portal/start/uppleva-och-gora/idrott-motion-och-friluftsliv/simma-och-bada/bad--och-simhallar/fri-badentre-for-pensionarer-och-barn";
const goteborg2027Docs=[
  [goteborg2027Protocol,"df721a98830225ac6eca2ad7508c8d67185955895def99b788fc5ac898bc8bd1"],
  [goteborg2027Price,"80b95c85cf6781d540e7fb9b9935c917357f602e661b66fae7d7d26164b36e98"],
  [goteborg2027Comment,"5c81cbfe1fe7f3ab6a57738f3907c0618f8ae18e8d953df9c1d6329428c00d2e"],
];
const goteborgOrdinary=["Vuxen – 80 kr","Ungdom 12–17 år – 50 kr","Student, senior, FaR, arbetslös, person med sjuk- eller aktivitetsersättning – 65 kr","Barn 0–11 år i vuxens sällskap – gratis"];
const goteborgOrdinaryTerms=["Kommunens beslutade Badkort 2027, engångsentré. Fri badentré för seniorer 65+ anges i prislistan; besöksinformationen beskriver fri entré på vardagar före kl. 14 för pensionärer, med armband och 100 kr deposition. Kontrollera aktuella villkor, särskilt vid pension före 65 år. Barns fria entré gäller allmänhetens badtider."];
const lundbyOutdoorTerms=[...goteborgOrdinaryTerms,"Kommunen anger att entrén bokas och betalas till Lundbybadet. Detta är anläggningens badentré; utomhusbadet är tillgängligt när det är öppet under sommarsäsongen."];
function validateGoteborgOutdoor(rule) {
  if (rule.url!==goteborg2027Price+"#page=1" || rule.title!=="Beslutad entrétaxa 2027 – utebad" ||
      rule.heading!=="Badkort, engångsentré" || rule.format!=="jan1GoteborgOutdoorDay" ||
      rule.validFrom!=="2027-01-01" || rule.validTo!=="2027-12-31" || rule.requiredPriceRows!==goteborgOrdinary.length) throw Error("Unexpected Göteborg outdoor tariff owner");
}
export function cachedGoteborgOutdoorDayAdmission(rule,id,previous,stamp,today) {
  validateGoteborgOutdoor(rule);
  const age=Date.parse(stamp)-Date.parse(previous?.checkedAt);
  if (id!=="lundbybadet-utomhus" || today<rule.validFrom || today>rule.validTo ||
      !(age>=0&&age<23*60*60_000) || Date.parse(previous?.checkedAt)<Date.parse("2026-12-31T23:00:00Z") ||
      previous?.title!==rule.title || previous.url!==rule.url || previous.scope!==rule.heading ||
      JSON.stringify(previous.prices)!==JSON.stringify(goteborgOrdinary) || JSON.stringify(previous.terms)!==JSON.stringify(lundbyOutdoorTerms)) return;
  return previous;
}
export async function collectGoteborgOutdoorDayAdmission(rule,read,today,fingerprint=bytes=>createHash("sha256").update(bytes).digest("hex")) {
  validateGoteborgOutdoor(rule);
  if (today<rule.validFrom || today>rule.validTo) return {prices:[],terms:[]};
  const page=load(await read(lundbyOutdoor)), senior=load(await read(goteborgSeniorConditions)), free=load(await read(goteborgFreeConditions));
  if (!normal(page("title").text()).startsWith("Lundbybadets utomhusbad") ||
      !normal(page("body").text()).includes("Du bokar och betalar entéavgift till Lundbybadet.") ||
      !normal(senior("body").text()).includes("Som senior simmar du gratis på alla idrotts- och föreningsförvaltningens simhallar på vardagar fram till kl 14.") ||
      !normal(free("body").text()).includes("betala en deposition på 100 kronor") ||
      !normal(free("body").text()).includes("Fri entré gäller endast under tider då simhallarna är öppna för allmänheten")) throw Error("Missing Göteborg common facility admission or local concession conditions");
  // Dec 15 §229, confirmed by signed minutes p16, approved exact Bilaga 3.
  // P1 and p2 of Badkort price sheet and supporting commentary establish
  // 2027's reduced-price tier and senior category, not the outdated web rate.
  for (const [url,expected] of goteborg2027Docs) if(fingerprint(await read(url,"bytes"))!==expected) throw Error("Göteborg adopted 2027 tariff or conditions changed");
  return {prices:[...goteborgOrdinary],terms:[...lundbyOutdoorTerms]};
}

const goteborgCommonVenues = new Map([
  ["angered-arena","Angered Arena"],["askims-simhall","Askims simhall"],["hammarbadet","Hammarbadet"],
  ["karra-simhall","Kärra simhall"],["lundbybadet","Lundbybadet"],
]);
const goteborgPassTerms=["Beslutade Badkort 2027. Reducerat pris kräver behörighet; studerande visar Mecenatkort, arbetslösa giltigt intyg från Arbetsförmedlingen eller Socialtjänsten (högst en månad gammalt), personer med sjuk- eller aktivitetsersättning visar intyg från Försäkringskassan."];
const goteborgCommonProducts = {
  ordinary:{title:"Beslutad badentré 2027",heading:"Badkort, engångsentré",page:1,prices:goteborgOrdinary,terms:goteborgOrdinaryTerms},
  adultPass:{title:"Beslutade badkort 2027 – vuxen och reducerat pris",heading:"Badkort",page:2,prices:[
    "10-gångerskort, vuxen – 705 kr","10-gångerskort, reducerat pris – 564 kr",
    "Månadskort, vuxen – 440 kr","Månadskort, reducerat pris – 352 kr",
    "Månadsbetalning med 12 månaders bindningstid, vuxen – 260 kr/mån","Månadsbetalning med 12 månaders bindningstid, reducerat pris – 208 kr/mån",
    "Månadsbetalning utan bindningstid, vuxen – 350 kr/mån","Månadsbetalning utan bindningstid, reducerat pris – 280 kr/mån",
    "Halvårskort, vuxen – 1 885 kr","Halvårskort, reducerat pris – 1 508 kr",
    "Årskort, vuxen – 2 830 kr","Årskort, reducerat pris – 2 264 kr",
  ],terms:[...goteborgPassTerms,"20-gångerskortet tas bort enligt förändringsbilagan 2027; 10-gångerskortet är personligt."]},
  youthPass:{title:"Beslutade badkort 2027 – ungdom 12–17 år",heading:"Badkort",page:2,prices:[
    "10-gångerskort – 423 kr","Månadskort – 264 kr","Månadsbetalning med 12 månaders bindningstid – 156 kr/mån",
    "Månadsbetalning utan bindningstid – 210 kr/mån","Halvårskort – 1 131 kr","Årskort – 1 698 kr",
  ],terms:["Beslutade Badkort 2027 för ungdom 12–17 år. 10-gångerskortet är personligt enligt förändringsbilagan."]},
  amundonSeason:{title:"Beslutade säsongspriser 2027 – Lilla Amundön",heading:"Badkort Lilla Amundön",page:2,prices:[
    "Person boende i Göteborgs kommun – 170 kr","Person boende utanför Göteborgs kommun – 450 kr",
    "Gruppboende inom Göteborgs kommun – 400 kr","Gruppboende utanför Göteborgs kommun – 910 kr",
  ],terms:["Säsongsentré för personer med synlig funktionsnedsättning och behörighet. Intyg från läkare eller sjukgymnast för varma bad, färdtjänstintyg eller handikapptillstånd för bil tillsammans med legitimation krävs. Gruppavgiften avser hela gruppboendet/daglig verksamhet."]},
};
const goteborgAmundonPage="https://goteborg.se/wps/portal/enheter/lilla-amundons-bad/priser";
function validateGoteborgCommon(rule) {
  const product=goteborgCommonProducts[rule.goteborgProduct];
  const amundon=rule.goteborgProduct==="amundonSeason";
  if (!product || !(amundon?rule.goteborgVenue==="lilla-amundons-bad":goteborgCommonVenues.has(rule.goteborgVenue)) ||
      rule.url!==goteborg2027Price+"#page="+product.page || rule.title!==product.title || rule.heading!==product.heading ||
      rule.format!=="jan1GoteborgCommon2027" || rule.validFrom!=="2027-01-01" || rule.validTo!=="2027-12-31" ||
      rule.requiredPriceRows!==product.prices.length) throw Error("Unexpected Göteborg 2027 tariff product");
  return product;
}
export function cachedGoteborgCommonAdmission(rule,id,previous,stamp,today) {
  const p=validateGoteborgCommon(rule),age=Date.parse(stamp)-Date.parse(previous?.checkedAt);
  if(id!==rule.goteborgVenue || today<rule.validFrom || today>rule.validTo ||
      !(age>=0&&age<23*60*60_000) || Date.parse(previous?.checkedAt)<Date.parse("2026-12-31T23:00:00Z") ||
      previous?.title!==rule.title || previous.url!==rule.url || previous.scope!==rule.heading ||
      JSON.stringify(previous.prices)!==JSON.stringify(p.prices) || JSON.stringify(previous.terms)!==JSON.stringify(p.terms)) return;
  return previous;
}
export async function collectGoteborgCommonAdmission(rule,read,today,fingerprint=bytes=>createHash("sha256").update(bytes).digest("hex")) {
  const p=validateGoteborgCommon(rule);
  if(today<rule.validFrom||today>rule.validTo)return {prices:[],terms:[]};
  if(rule.goteborgProduct==="amundonSeason") {
    const $=load(await read(goteborgAmundonPage)), body=normal($("body").text());
    if(!normal($("title").text()).includes("Lilla Amundöns bad")||!body.includes("Person boende i Göteborgs kommun")||
      !body.includes("Gruppboende utanför Göteborgs kommun"))throw Error("Missing Lilla Amundön specific concession identity");
  } else {
    const free=load(await read(goteborgFreeConditions)), senior=load(await read(goteborgSeniorConditions));
    const b=normal(free("body").text()), venue=goteborgCommonVenues.get(rule.goteborgVenue);
    if(!b.includes(venue)||!b.includes("Angered Arena, Askims simhall, Frölundabadet (stängt för renovering), Hammarbadet, Lundbybadet och Kärra simhall")||
       !b.includes("betala en deposition på 100 kronor")||
       !normal(senior("body").text()).includes("Som senior simmar du gratis på alla idrotts- och föreningsförvaltningens simhallar på vardagar fram till kl 14.")) throw Error("Missing Göteborg exact common municipal bath identity or concession conditions");
  }
  for(const [url,expected] of goteborg2027Docs)if(fingerprint(await read(url,"bytes"))!==expected)throw Error("Göteborg adopted 2027 tariff or conditions changed");
  return {prices:[...p.prices],terms:[...p.terms]};
}
