import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { legacySolaProgramme } from "./norwegian-sola-pool-hours.mjs";

const base="https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/";
const from="2026-12-31",through="2027-01-31";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const targets=new Map([
  ["no-solabadet",["Solabadet","Kornbergvegen 24, 4055 Sola",undefined,"solabadet/","3d1f3c30bfaa9d7e256d883ba13949c231d101e1d2eccfc09209c6544bae365e"]],
  ["no-tananger-svommehall",["Tananger svømmehall","Skoletunet 1",[58.936938,5.5992599],"tananger-svommehall/","c51d7f1e74457079668546eb174cb9b7af79272e79d4415389bf241a1a822560"]],
  ["no-dysjaland-svommehall",["Dysjaland svømmehall","Tjeltavegen 3, 4054 Tjelta",[58.8412596,5.5998978],"dysjalandshallen/","421e2f9079802d4966ca1b76500c3e4f58b2257ab01ad2a29743d63978f14e94"]],
]);
const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const adultRule="Svømmedyktige kan delta i timer for voksne fra fylte 16 år eller 10. klasse.";
const family=(start,end)=>span(start,end,"Familiebading");
const adult=(start,end)=>span(start,end,"Voksensvømming",true);
const adultWithAge=(start,end)=>span(start,end,"Voksensvømming: svømmedyktige fra 16 år eller 10. klasse",true);
const blank=()=>Array.from({length:7},()=>[]);
const group=(kind,label,week,source,notes=[],fields={})=>({kind,label,week,notes,source,validFrom:from,validTo:through,...fields});
const closure=(kind,first,last)=>({kind,from:first,to:last,intervals:[]});
const legacyExceptions=["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"].map(from=>({from,to:from,unconfirmed:true}));
const beforeVisit="Billetter kjøpes i resepsjonen. Badingen foregår i puljer. Mandag, onsdag og fredag kl. 06:00–14:00 er to baner oppgitt til trening, resten til skoler. Adgang uten avtale er ikke bekreftet.";
const afterVisit="Billetter kjøpes i resepsjonen. Mandag, onsdag og fredag kl. 06:00–14:00 er to baner i konkurransebassenget åpne for publikum; skolene bruker resten av svømmehallen.";
function programme(id,source) {
  if(id==="no-solabadet") {
    const morning=[span(360,840,"Kun to baner i konkurransebassenget; skolene bruker resten.",true)];
    const afternoons=[family(930,1140),adult(1140,1260)],weekend=[family(600,930),adult(930,1050)];
    return {hours:[
      group("swim","Publikumsbading",[afternoons,[],afternoons,[],afternoons,weekend,weekend],source,[],{facilityOnly:true}),
      group("swim","Voksensvømming – to baner",[morning,[],morning,[],morning,[],[]],source,[],{poolName:"Konkurransebasseng"}),
    ],exceptions:[closure("swim","2026-12-24","2027-01-01")],
      visitNoteReplacement:{before:beforeVisit,after:afterVisit}};
  }
  const tananger=id==="no-tananger-svommehall",index=tananger?3:1,swim=blank(),entry=blank();
  swim[index]=[family(1020,1140),adultWithAge(1140,1260)];entry[index]=[family(1020,1080),adultWithAge(1140,1200)];
  const closed=tananger?"2027-01-13":"2027-01-04";
  const exceptions=["swim","entry"].flatMap(kind=>[closure(kind,from,closed),
    ...(!tananger?[closure(kind,"2027-01-12","2027-01-12")]:[])]);
  return {hours:[group("swim","Publikumsbading",swim,source,[adultRule],{facilityOnly:true}),
    group("entry","Billettsalg",entry,source)],exceptions};
}
export function parseSolaCurrent(html,source,id){
  const spec=targets.get(id),local=day.format(new Date(source.checkedAt));
  if(!spec||source.url!==base+spec[3]||local<from||local>through||reviewedArticleFingerprint(html,source.url).digest!==spec[4])
    throw Error("Sola current public schedule or source wording changed; re-review");
  if(id!=="no-solabadet"){
    // The operator's common pool rules are in an expandable panel on
    // Tananger. Verify the actual rule, not just the visible hours heading.
    const $=load(html);const rule=$("main li").filter((_,node)=>$(node).text().replace(/\s+/gu," ").trim()===adultRule);
    if(rule.length!==1)throw Error("Sola adult swimming access rule changed");
  }
  return programme(id,source);
}
export function solaCurrentRoute(facility,now){
  const id=facility.id,spec=targets.get(id);
  if(!spec||day.format(now)<from||day.format(now)>through)return;
  const url=base+spec[3];
  return {id,url:key=>key===id?url:undefined,through,parse:parseSolaCurrent,
    matches(f,s){
      if(f.name!==spec[0]||f.operator!=="Sola kommune"||f.municipalityCode!=="1124"||f.sections.length!==1||
        s.name!==spec[0]||s.id!==id||s.website!==url||s.address!==spec[1]||!same(s.location,spec[2])||
        s.environment!=="indoor"||f.upcoming||s.memberSwimming||s.nonPublicAccess||s.reservationOnly||
        s.closure||s.statusRequired||s.outdoorStatusRequired||s.holidays.length||s.sources.hoursSupplement||s.sources.specialHours)return false;
      const p=s.sources.hours;
      if(p?.url!==url||!(Date.parse(p.checkedAt)<=+now))return false;
      const prior=legacySolaProgramme(id,p),next=programme(id,p);
      return same(s.hours,prior.hours)&&same(s.exceptions,legacyExceptions)||same(s.hours,next.hours)&&same(s.exceptions,next.exceptions);
    }};
}
