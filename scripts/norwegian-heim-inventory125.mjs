import {isDeepStrictEqual} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

const owner="https://www.heim.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/";
const club="https://www.heimsvommeklubb.no/";
const calendar="https://iheim.no/forening?heim-svomme--livredningsklubb=&id=347979";
const opening={url:club+"apningstider",checkedAt:"2027-01-01T22:16:16.680Z",digest:"7da1a8ba61ee6bbcc5ffa6a0523e97880f718cdb4418655bb1f7ce353c097589"};
const clubReceipt={url:club+"omklubben",checkedAt:"2027-01-01T22:13:30.768Z",digest:"d290245311f61b695eac3c99d96bfbebb2dd426ae6c2e714cc20cba2904ddc92"};
const currentCalendar={url:calendar,checkedAt:"2027-01-01T22:16:16.378Z"};
const contact={url:club+"kontaktoss",checkedAt:"2027-01-01T22:16:16.817Z"};
const rheumatism={url:"https://www.revmatiker.no/ditt-lokallag/trondelag-sor/heim-revmatikerforening/",checkedAt:"2027-01-01T22:16:17.060Z"};
const rows=[
 {id:"no-halsa-svommehall",name:"Halsa svømmehall",address:"Glåmsmyrvegen 63, 6683 Vågland",pin:[63.12009915259172,8.322739353563671],website:owner+"halsa-svommehall",
 checkedAt:"2027-01-01T22:13:30.265Z",digest:"11762078ae7f22548748d484438eaf214f46feee2b3af8d4919018b67f79383d",street:"Glåmsmyrvegen 63",halsa:true},
 {id:"no-kyrksaeterora-svommehall",name:"Svømmehall Kyrksæterøra",address:"Trondheimsveien 22B, 7200 Kyrksæterøra",pin:[63.290384864504325,9.076492433274797],website:owner+"svommehall-kyrksaeterora",
 checkedAt:"2027-01-01T22:13:30.505Z",digest:"fff137e00f094cfbcf530ee3585ec2ac57cac07497c522163f345c8ab8747563",street:"Trondheimsveien 22B",halsa:false}
];
export const heimIds=rows.map(r=>r.id);
const src=(r,at=r.checkedAt)=>({url:r.url??r.website,checkedAt:at});
const through="2027-01-31";
function week(r){
 const w=Array.from({length:7},()=>[]);
 if(r.halsa){w[2]=[{start:1020,end:1200}];w[5]=[{start:660,end:840}];}
 else w[3]=[{start:1080,end:1125,note:"Familiebading – økt 1"},{start:1125,end:1170,note:"Familiebading – økt 2"}];
 return w;
}
const schedule=(r,at=opening.checkedAt)=>({label:"Familiebading",kind:"swim",facilityOnly:true,week:week(r),validFrom:"2027-01-06",validTo:through,notes:["Klubben oppgir ordinære tider august–juni; sjekk aktuell kalender for endringer og skoleferier."],source:src(opening,at)});
const blank=()=>Object.fromEntries(["sauna","hotTub","gym","classes","divingTower","cafe","babysim","accessible","relaxArea"].map(k=>[k,{available:null}]));
export function heimReviewedSeed(){
 return rows.map(r=>{
  const facts=src(r),s={id:r.id,name:r.name,environment:"indoor",website:r.website,address:r.address,location:[...r.pin],hours:[schedule(r)],holidays:[],exceptions:[],notices:[],
   pools:r.halsa?[{name:"Treningsbasseng",kind:"lap",length:25},{name:"Opplæringsbasseng",kind:"teaching",length:12.5}]:[{name:"Basseng",kind:"leisure"}],
   amenities:blank(),schedules:[],booking:[],sources:{facts,directory:facts,location:{url:"https://ws.geonorge.no/adresser/v1/sok?sok="+encodeURIComponent(r.street)+"&kommunenummer=5055&treffPerSide=10",checkedAt:r.halsa?"2027-01-01T22:17:52.160Z":"2027-01-01T22:17:52.240Z"},hours:src(opening),visit:facts}};
  if(r.halsa){s.amenities.sauna={available:true,source:facts};s.sources.poolMeasurements=src(clubReceipt);
   s.visit={notes:["Halsa svømmehall ved Halsahallen på Liabø. Treningsbasseng 25 m, opplæringsbasseng 12,5 m med hev-/senkbar bunn og badstue. Kommunen oppgir 27 °C i treningsbassenget under trening; ordinær badetemperatur er ikke bekreftet.","Offentlig familiebading onsdag og lørdag etter klubbens ordinære plan. AquaFitness og svømmetrening er egne klubbaktiviteter; se aktuell kalender og avklar påmelding og pris."],links:[{title:"Kommunens svømmehall",url:r.website},{title:"Klubbens bassenger",url:clubReceipt.url},{title:"Klubbens ordinære familiebading",url:opening.url},{title:"Aktuelle offentlige bad og klubbaktiviteter",url:calendar},{title:"Besøksadresse",url:contact.url}]};
   s.amenities.classes={available:true,source:src(currentCalendar),guidance:"Klubben viser AquaFitness ved Svømmehallen Liabø i aktuell januarplan; bekreft påmelding, pris og tidspunkt med klubben."};
  }else{
   s.visit={notes:["Svømmehallen ligger ved Hemne Samfunnshus. Kommunen oppgir at hallen er stengt i skoleferiene. Familiebading torsdag er delt i to økter; sjekk aktuell klubbkalender.","Småbarnsvømming 3–5 år og dame-/herresvømming er egne klubbtilbud. Heim Revmatikerforening har separat organisert bassengtrening; avklar adgang og oppdaterte vilkår med arrangøren."],links:[{title:"Kommunens svømmehall",url:r.website},{title:"Klubbens ordinære familiebading",url:opening.url},{title:"Aktuell klubbkalender",url:calendar},{title:"Separat organisert bassengtrening",url:rheumatism.url},{title:"Besøksadresse",url:contact.url}]};
   s.amenities.classes={available:true,source:src(rheumatism),guidance:"Heim Revmatikerforening tilbyr organisert bassengtrening ved Hemne; avklar medlemsvilkår, tid og påmelding hos foreningen."};
  }
  return {id:r.id,name:r.name,operator:"Heim kommune",municipality:"Heim",municipalityCode:"5055",directory:r.website,sections:[s]};
 });
}
export function heimVenue(market,f){
 const r=rows.find(x=>x.id===f?.id),s=f?.sections?.[0];
 return market==="no"&&r&&f.name===r.name&&f.operator==="Heim kommune"&&f.municipality==="Heim"&&f.municipalityCode==="5055"&&f.directory===r.website&&f.sections.length===1&&s.id===r.id&&s.name===r.name&&s.website===r.website&&s.address===r.address&&s.environment==="indoor"&&s.reservationOnly===undefined&&isDeepStrictEqual(s.location,r.pin)?r:null;
}
export function heimDue(r,at){
 return r&&Date.parse(at)>=Date.parse(opening.checkedAt)&&at.slice(0,10)<=through;
}
export function heimReviewSources(r){return [r.website,opening.url];}
export function applyHeimHours(f,at,municipalHtml,clubHtml){
 const r=heimVenue("no",f);if(!heimDue(r,at)||reviewedArticleFingerprint(municipalHtml,r.website).digest!==r.digest||reviewedArticleFingerprint(clubHtml,opening.url).digest!==opening.digest)return false;
 const s=f.sections[0],old=s.hours?.find(h=>h.source?.url===opening.url&&h.label==="Familiebading");
 if(!old||Date.parse(old.source.checkedAt)>Date.parse(at)||!isDeepStrictEqual(old,schedule(r,old.source.checkedAt)))return false;
 s.hours=s.hours.map(h=>h===old?schedule(r,at):h);if(isDeepStrictEqual(s.sources.hours,old.source))s.sources.hours=src(opening,at);return true;
}
