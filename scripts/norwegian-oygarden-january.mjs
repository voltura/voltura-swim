import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const url = "https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/offentleg-bading/";
const school = "https://www.oygarden.kommune.no/tjenester/skule-og-sfo/skule/ferie-og-fridagar/ferie-og-fridagar-i-skulen/";
const from = "2026-12-31", through = "2027-01-31";
const local = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const label = "Publikumsbading", entry = "Siste innslipp er ikkje stadfesta";
const weeks = [
  ["no-agotnes", "Ågotnes", "Ågotnes", "https://www.bvsk.no/publikumssvomming/", "Hamramyra 10, 5363 Ågotnes", [60.4068821,4.9954297], [[1,1050,1245],[3,1050,1245]]],
  ["no-hjeltefjorden-arena-svommehall", "Hjeltefjorden Arena svømmehall", "Øygarden kommune", "https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/fritid/offentleg-bading/", "Ternholmvegen 61", [60.517621,4.909129], [[2,1020,1260],[5,600,900],[6,600,900]]],
  ["no-straume-terapibad", "Straume Terapibad", "Øygarden kommune", "https://www.oygarden.kommune.no/tjenester/helse-omsorg-og-velferd/fysio-og-ergoterapi/terapibasseng/terapibasseng-straume/", "Blombakkane 7", [60.364203,5.118012], [[4,960,1200],[5,600,900],[6,600,900]]],
];
const specs = new Map(weeks.map(([id,name,operator,website,address,location,intervals])=>[id,{id,name,operator,website,address,location,intervals}]));
const weekly = (spec, exitMinutes = 0) => {
  const week = Array.from({length:7},()=>[]);
  for (const [weekday,start,end] of spec.intervals) week[weekday] = [{start,end:end-exitMinutes}];
  return week;
};
const previous = (spec,source) => [{label,kind:"swim",week:weekly(spec),validFrom:"2026-12-08",validTo:"2026-12-20",source,notes:[]}];
function programme(spec, source) {
  const period = {validFrom:from,validTo:through,source};
  const hours = [
    {label,kind:"swim",facilityOnly:true,week:weekly(spec,15),...period,
      notes:["Alle må ut av bassenga 15 minutt før stenging. Prisen gjeld for ein time i bassenget.","Opningstidene gjeld offentleg bading; bassenga er stengde i skuleferiane."]},
    {label:entry,kind:"entry",week:Array(7).fill(null),...period,notes:[]},
  ];
  // The school calendar specifies December 21–January 1. Its weekend
  // boundary is unspecified, so do not equate January 2–3 with confirmed
  // closure or an ordinary opening. The January 29 planning day is not
  // explicitly a pool holiday either.
  const exceptions = hours.flatMap(h => [
    {kind:h.kind,label:h.label,from,to:"2027-01-01",intervals:[]},
    {kind:h.kind,label:h.label,from:"2027-01-02",to:"2027-01-03",unconfirmed:true},
    {kind:h.kind,label:h.label,from:"2027-01-29",to:"2027-01-29",unconfirmed:true},
  ]);
  return {hours,exceptions,hoursSupplement:{url:school,checkedAt:source.checkedAt}};
}
function verify(html, address, title, digest, phrase) {
  const a=reviewedArticleFingerprint(html,address);
  const $=load(html),alerts=$("[role=alert]");
  // The municipal accessibility widget advertises translation cookies in
  // a role=alert. Only that exact, single observed prompt is harmless.
  const cookieText="For å bruke Google Omsetjing må du godta følgjande informasjonskapslar: Målretta informasjonskapslar Funksjonelle informasjonskapslar";
  const cookie=alerts.length===1&&alerts.is("cc-cookie-consent-conditional-content-component.cc-cookie-consent-conditional-content")&&
    alerts.text().replace(/\s+/gu," ").trim()===cookieText;
  if(a.title!==title||a.digest!==digest||!a.text.includes(phrase)||
    $("meta[http-equiv=refresh i]").length||(alerts.length&&!cookie)) throw Error("Øygarden schedule or school calendar changed");
}
export function oygardenJanuaryRoute(facility,now) {
  const spec=specs.get(facility.id);
  if(!spec||local.format(now)<from)return;
  return {id:spec.id,url:key=>key===spec.id?url:undefined,extraUrl:school,sharedSupplement:true,through,filtersWhenUnmatched:true,
    matches(f,s) {
      const prior=s.sources?.hours;
      if(f.id!==spec.id||f.name!==spec.name||f.operator!==spec.operator||f.municipality!=="Øygarden"||f.municipalityCode!=="4626"||
        f.directory!=="https://svom.no/svommehaller"||f.sections.length!==1||s.id!==spec.id||s.name!==spec.name||s.website!==spec.website||
        s.address!==spec.address||!same(s.location,spec.location)||s.environment!=="indoor"||f.upcoming||f.hotel||s.closure||
        s.reservationOnly||s.memberSwimming||s.nonPublicAccess||s.statusRequired||s.outdoorStatusRequired||s.holidays?.length||s.notices?.length||
        s.sources?.specialHours||prior?.url!==url||!(Date.parse(prior.checkedAt)<=+now))return false;
      if(!s.sources.hoursSupplement&&same(s.hours,previous(spec,prior))&&!s.exceptions.length)return true;
      const active=programme(spec,prior);
      return same(s.hours,active.hours)&&same(s.exceptions,active.exceptions)&&same(s.sources.hoursSupplement,active.hoursSupplement);
    },
    parse(html,source,key,extra) {
      const day=Number.isFinite(Date.parse(source?.checkedAt))?local.format(new Date(source.checkedAt)):"";
      if(key!==spec.id||source.url!==url||day<from||day>through)throw Error("Øygarden timetable edition expired");
      verify(html,url,"Offentleg bading - Øygarden kommune","82e940ac42766b92b56116c3d027644c6e2f6bc353dd79f247a7e5f92755a9fe",
        "Opningstida i bassenga følgjer skuleruta. Bassenga er stengt i skulen sine feriar.");
      verify(extra,school,"Ferie og fridagar i barnehage og skule - Øygarden kommune","13218d9b717817dc75732e9760df2b20616a07d6106bfd099319517222d1e74c",
        "Juleferie skule 21.12.2026 - 01.01.2027");
      return programme(spec,source);
    }
  };
}
