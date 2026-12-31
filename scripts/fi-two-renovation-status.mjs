import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { hoursEntry, dateIn } from "./finnish-pool-hours-shared.mjs";

const reviewed="2026-12-31", through="2027-07-31";
const inari="https://www.inari.fi/fi/palvelut/sivistyspalvelut/liikuntapalvelut-ja-nuorisotyo/liikuntapalvelut/uimahalli";
const ylitornio="https://ylitornio.fi/vapaa-aika/liikunta/kuntotalo/";
const oldInari={text:"Uimahalli on suljettu remontin vuoksi. Arvioitu avaus on loppukesällä 2027.",url:inari};
const specs=[
  {id:"fi-kuntotalon-uimahalli",name:"Kuntotalon uimahalli",operator:"Ylitornio",code:"976",address:"Alkkulanraitti 2, 95600 Ylitornio",
    url:ylitornio,website:"https://api.lipas.fi/v1/sports-places/505864",from:"2026-06-01",title:"Kuntotalo – Ylitornio",
    digest:"614d9df1bca3304abe24c45a5b2f2110365115ae0a1ef1ad14425edf946053fb",
    evidence:["Kuntotalo on suljettu 1.6.2026 alkaen","Kuntotalon remontti on suunniteltu valmistuvaksi elokuussa 2027.", "Kuntosali on siirtynyt remontin ajaksi entisen opistotalon tiloihin"],
    text:"Kuntotalon uimahalli on suljettu remontin vuoksi 1.6.2026 alkaen. Kuntotalon remontin arvioidaan valmistuvan elokuussa 2027; uimahallin avauspäivää ei ole ilmoitettu. Kuntosali toimii väistötilassa, ei uimahallina."},
  {id:"fi-ivalon-uimahalli",name:"Ivalon uimahalli",operator:"",code:"148",address:"Saarineitamontie 60, 99800 Ivalo",
    url:inari,website:inari,from:reviewed,title:"Uimahalli - INARI.FI",
    digest:"1a1c7eea95a8a8cd24132418bbe5ad032563e8c29b2b46cfcf9f6b9e4f521a3d",
    evidence:["IVALON UIMAHALLI, toistaiseksi suljettu remontin vuoksi","Arvion mukaan uimahalli avataan uudelleen käyttäjille loppukesästä 2027.", "Tarkempi avausajankohta ilmoitetaan remontin edetessä."],
    text:"Ivalon uimahalli on suljettu toistaiseksi remontin vuoksi. Arvioitu avaus on loppukesällä 2027; tarkka avausajankohta ilmoitetaan remontin edetessä.",priorClosure:oldInari},
];
function closure(spec) {return {from:spec.from,to:through,text:spec.text,url:spec.url};}
function programme(spec,source) {return {hours:[hoursEntry("Yleisöuinti","swim",Array.from({length:7},()=>[]),spec.from,through,source)],exceptions:[]};}
export const twoRenovationStatusPools=specs.map(spec=>({
  id:spec.id,url:spec.url,through,
  matches(f,s) {
    return f.id===spec.id && f.name===spec.name && (f.operator??"")===spec.operator && f.municipalityCode===spec.code &&
      f.sections.length===1 && s.id===spec.id && s.name===spec.name && s.address===spec.address && s.website===spec.website &&
      s.environment==="indoor" && !s.memberSwimming && !s.reservationOnly && !s.nonPublicAccess && !f.upcoming;
  },
  parse(html,source,id) {
    const day=dateIn(source);
    if(id!==spec.id || source.url!==spec.url || day<reviewed || day>through ||
      load(html)("[role=alert],meta[http-equiv=refresh i]").length) throw Error("Finnish renovation identity/edition changed");
    const a=reviewedArticleFingerprint(html,spec.url);
    if(a.digest!==spec.digest || a.title!==spec.title || !spec.evidence.every(x=>a.text.includes(x))) throw Error("Finnish renovation notice changed");
    return programme(spec,source);
  },
  ownsPrevious(s,result,now) {
    if(s.holidays?.length||s.exceptions?.length||s.sources.hoursSupplement||s.sources.specialHours) return false;
    const h=s.sources.hours;
    if(h?.checkedAt==="" && h.url===spec.website && !s.hours.length &&
       same(s.closure,spec.priorClosure) && !s.sources.status) return true;
    return h?.url===spec.url && Date.parse(h.checkedAt)<=+new Date(now) &&
      same(s.hours,programme(spec,h).hours) && same(s.closure,closure(spec)) && s.sources.status?.url===spec.url &&
      Date.parse(s.sources.status.checkedAt)<=+new Date(now) && same(result.exceptions,[]);
  },
  visitor(s,source) {
    return {fields:{closure:closure(spec),visit:{...s.visit,notes:[...new Set([...(s.visit?.notes??[]),spec.text])],links:s.visit?.links??[]}},
      sources:{status:source,visit:source}};
  },
}));
