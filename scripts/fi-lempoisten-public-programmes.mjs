import { isDeepStrictEqual } from "node:util";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { saunaTimetableKey } from "./fi-sauna-hours.mjs";
import { dateIn } from "./finnish-pool-hours-shared.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

export const lempoistenId="fi-lempoisten-uimala-ja-avanto-lempaala";
export const lempoistenName="Lempoisten uimala ja avanto";
export const lempoistenUrl="https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/lempoisten-uimala-ja-avanto/";
export const lempoVolleyUrl="https://www.lempovolley.fi/talviuinti/";
export const lempoLekiUrl="https://www.lekiku.fi/talviuinti/";
export const lempoistenFacts="https://api.lipas.fi/v2/sports-sites/516677";
export const lempoistenAddress="Nokkatie 5 A, 37500 Lempäälä";
export const lempoistenLocation=[61.32551106916534,23.74299730983546];
export const lempoistenChecked="2027-01-01T20:23:00.000Z";
const through="2027-05-16",first="2027-01-01";
const proofs=["2b08a28fb2177e438de3ea89f97677ce230a5871fb0547c73576c01c8df3355b",
  "61be0f1b0dab6b8ec62fd0bb8433db5435261ab9c0d175cda05cefe06130977d","0fa05aa734679bd7110b379f1c7fae2e249eb1b9c44a1e156f63b7c7cfb69842"];
const titles=["Lempoisten uimala ja avanto - Lempäälä","Talviuinti - Lempo-Volley","Talviuinti Lempoisten uimalassa – LeKi Kuntoilu"];
const volley="Lempo-Volley – yleinen talviuinti ja sauna",leki="LeKi Kuntoilu – kertamaksullinen talviuinti ja sauna";
const urls=[lempoistenUrl,lempoVolleyUrl,lempoLekiUrl];
const dayMs=86400000;
function isoWeek(date) {
  const d=new Date(date+"T00:00:00Z");
  d.setUTCDate(d.getUTCDate()+3-(d.getUTCDay()+6)%7);
  return 1+Math.floor((+d-Date.UTC(d.getUTCFullYear(),0,1))/(7*dayMs));
}
const holidays=new Set(["2027-01-06","2027-03-26","2027-03-28","2027-03-29","2027-05-06","2027-05-16"]);
function priorSources(source) {
  return [source,{url:lempoVolleyUrl,checkedAt:source.checkedAt},{url:lempoLekiUrl,checkedAt:source.checkedAt}];
}
const interval=()=>[{start:960,end:1260,restricted:true,note:"Varaus vaaditaan",publicBookable:true}];

// Both operators use the same physical winter-swimming sauna site. The
// independently announced parity applies only to LeKi Friday sessions,
// not the other organisation's programme or private/summer bookings.
export function lempoistenProgramme(source) {
  const [main,v,l]=priorSources(source);
  const group=(kind,label,week,notes,proof)=>({kind,label,week,validFrom:first,validTo:through,notes,source:proof});
  const exceptions=[...holidays].map(date=>({from:date,to:date,unconfirmed:true}));
  for(let n=Date.parse(first);n<=Date.parse(through);n+=dayMs) {
    const d=new Date(n),date=d.toISOString().slice(0,10);
    if(d.getUTCDay()===5&&isoWeek(date)%2===0&&!holidays.has(date))
      exceptions.push({from:date,to:date,kind:"swim",label:leki,intervals:interval()});
  }
  exceptions.sort((a,b)=>a.from.localeCompare(b.from));
  return {hours:[
    group("swim",volley,[interval(),[],interval(),[],[],[],[]],[
      "Yleiset ennakkovarattavat vuorot maanantaisin ja keskiviikkoisin klo 16–21. Jäsenyyttä ei vaadita.",
      "Tunnin välein alkavien varattavien saunavuorojen viimeinen aloitus klo 20. Tarkista vapaat ajat ja poikkeukset.",
      "Lempo-Volleyn maanantaivuoro on siirtynyt Rantalan saunalta Lempoisten uimalaan."],v),
    group("swim",leki,[[],[],[],interval(),[],[],interval()],[
      "Yleiset kertamaksulliset vuorot torstaisin ja sunnuntaisin, myös parillisten viikkojen perjantaisin klo 16–21, ennakkovaraus vaaditaan.",
      "Kausimaksu-uimareilla on oma käytäntö; uusia kausimaksu-uimareita ei tällä hetkellä oteta. Tarkista vapaa paikka."],l),
    group("entry","Viimeistä sisäänpääsyä ei ole vahvistettu",Array(7).fill(null),[],main),
  ],exceptions,hoursSupplement:v};
}

export function lempoistenAdmission(source) {
  const [,v,l]=priorSources(source);
  return [{...v,title:"Lempo-Volley – yleinen talviuinti",
    scope:"Kertamaksullinen ennakkovarattu vuoro 1.1.2027 alkaen",
    prices:["Kertamaksu 8 € / henkilö","Kymmenen kerran kortti 70 €"],
    terms:["Yksi alle kouluikäinen lapsi veloituksetta huoltajan mukana; ei muita alennuksia.",
      "Varaa vuoro ennakkoon. Maksu paikan päällä saunanhoitajalle.",
      "Kertamaksullinen vuoro on avoin kaikille myös ilman jäsenyyttä."]},
    {...l,title:"LeKi Kuntoilu – kertamaksullinen talviuinti",
      scope:"Erilliset ennakkovarattavat kertamaksuvuorot",
      prices:["Kertamaksu 10 € / henkilö"],
      terms:["Varaa kertamaksuvuoro ennakkoon ja maksa yhdistyksen ohjeen mukaan.",
        "Kertamaksu-uimareilla oma varausjärjestelmä. Uusia kausimaksu-uimareita ei tällä hetkellä oteta."]}];
}

export function lempoistenPublicHours(expected=proofs) {
  return {id:lempoistenId,url:lempoistenUrl,extraUrl:lempoVolleyUrl,thirdUrl:lempoLekiUrl,through,reviewedFrom:first,
    matches(f,s) {
      return f.id===lempoistenId&&f.name===lempoistenName&&f.operator==="Lempäälän kunta"&&f.municipalityCode==="418"&&
        f.sections.length===1&&s.id===lempoistenId&&s.name===lempoistenName&&s.website===lempoistenUrl&&
        s.address===lempoistenAddress&&s.location?.length===2&&s.location.every((n,i)=>n===lempoistenLocation[i])&&
        s.environment==="mixed"&&s.reservationOnly===true&&!s.memberSwimming&&!s.nonPublicAccess&&!s.closure&&
        s.sources?.facts?.url===lempoistenFacts&&s.sources?.hours?.url===lempoistenUrl&&
        s.sources?.hoursSupplement?.url===lempoVolleyUrl&&s.sources?.hoursLeKi?.url===lempoLekiUrl;
    },
    async readPages({fetchImpl=globalThis.fetch,canStartSource,priorPage}) {
      const read=async u=>{const cached=await priorPage?.(u);if(typeof cached==="string")return cached;if(!canStartSource())throw Error("Lempoisten public programme deferred");return fetchNordicSource(u,{fetchImpl});};
      const h=await read(lempoistenUrl),v=await read(lempoVolleyUrl),l=await read(lempoLekiUrl);
      return [h,[v,l]];
    },
    parse(html,source,venue,extra) {
      const today=dateIn(source);
      if(venue!==lempoistenId||source.url!==lempoistenUrl||today<first||today>through||
        !Array.isArray(extra)||extra.length!==2)throw Error("Wrong Lempoisten public programme scope");
      const docs=[html,...extra].map((h,i)=>nordicPageFingerprint(h,urls[i]));
      if(docs.some((d,i)=>d.title!==titles[i]||d.digest!==expected[i]))throw Error("Lempoisten public winter programme needs review");
      return lempoistenProgramme(source);
    },
    ownsPrevious(section,parsed,now) {
      const stamps=[section.sources.hours,section.sources.hoursSupplement,section.sources.hoursLeKi,...section.hours.map(h=>h.source)];
      return stamps.every(s=>s?.checkedAt&&Date.parse(s.checkedAt)<=+new Date(now))&&saunaTimetableKey(section)===saunaTimetableKey(parsed);
    },
    applyDetails(_facility,section,parsed) {
      const source=parsed.hours[2].source;
      section.sources.hoursLeKi={url:lempoLekiUrl,checkedAt:source.checkedAt};
      // Exact independent receipts only. Preserve an unrelated/new offer.
      const current=section.admission??[],next=lempoistenAdmission(source);
      if(current.length===2&&next.every(w=>current.some(p=>Date.parse(p.checkedAt)<=Date.parse(w.checkedAt)&&
        isDeepStrictEqual(p,{...w,checkedAt:p.checkedAt}))))section.admission=next;
    },
  };
}
