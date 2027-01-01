import {isDeepStrictEqual} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

const r=(url,checkedAt,digest)=>({url,checkedAt,digest});
const dyroyProgram=r("https://www.dyroy.kommune.no/nyhetsarkiv/nyheter-forsiden/2026-11-30-bassengtrening","2027-01-01T23:04:01.490Z","d2cb62f5bb20354fad92e7ce7a8cd0ffdf01705bb593c0804c15e84215c23af1");
const dyroySchool=r("https://www.dyroy.kommune.no/selvbetjening/tjenester/barn-familie-og-skole/skole","2027-01-01T23:04:01.656Z","7707c11fb81889031003f797c08c0643b54745942d2adde60f9ec2e4776239eb");
const hasvikReopened=r("https://www.hasvik.kommune.no/nyheter/2026-12-11-bassenget-er-na-i-orden-og-har-apnet-igjen","2027-01-01T23:04:02.156Z","5438e20f98e2d8ef09943a2799a819182d363f534f152420a2020a0adcb7e129");
const hasvikAllotted=r("https://www.hasvik.kommune.no/nyheter/2026-09-17-bassenget-er-na-apnet","2027-01-01T23:04:01.961Z","e0e2636442849086297fe6009997b1009dc77b6ca30146356186536dd4e80116");
const hasvikFree=r("https://www.hasvik.kommune.no/nyheter/2026-10-08-folkebad-","2027-01-01T23:05:29.097Z","bb135091c6e58021a8814579a2cbe8e1af61e9e9a492f78a2af15ec4e39e3f87");
const skjervoyBath=r("https://www.skjervoy.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg-svommehall-og-treningstider/idretts--og-svommehall","2027-01-01T23:04:02.367Z","1cb77ab76b2ec02c425bc1883e9ad2bb7ccdf26cd20b92c1205c65d6f166881a");
const skjervoyOpen=r("https://www.skjervoy.kommune.no/nyheter/2026-10-29-skjervoy-svommehall-apner-mandag-2.november-2026","2027-01-01T23:04:02.494Z","20b31261b87011e39eaf504f678202db2eca4c2e91b30c57e726a64be68375f2");
const skjervoyHoliday=r("https://www.skjervoy.kommune.no/nyheter/2026-12-16-informasjon-om-apningstider-og-vakttelefon-i-romjula-2026","2027-01-01T23:04:02.650Z","490bb6b0df1f98b7c275f519b40f92591e0c938b443be98cf48479bcaa9b49e8");
export const northernSchoolReceipts={dyroyProgram,dyroySchool,hasvikReopened,hasvikAllotted,hasvikFree,skjervoyBath,skjervoyOpen,skjervoyHoliday};
const src=(x,at=x.checkedAt)=>({url:x.url,checkedAt:at});
const geo=(street,code)=>"https://ws.geonorge.no/adresser/v1/sok?sok="+encodeURIComponent(street)+"&kommunenummer="+code+"&treffPerSide=10";
const rows=[
 {id:"no-elvetun-svommebasseng",name:"Elvetun svømmebasseng",municipality:"Dyrøy",code:"5528",address:"Fossmoveien 1, 9311 Brøstadbotn",pin:[69.08820103737423,17.697086847335203],primary:dyroyProgram,secondary:dyroySchool,location:{url:geo("Fossmoveien 1","5528"),checkedAt:"2027-01-01T23:04:24.720Z"},registry:"https://data.brreg.no/enhetsregisteret/api/underenheter/974550210"},
 {id:"no-breivikbotn-folkebad",name:"Breivikbotn folkebad",municipality:"Hasvik",code:"5616",address:"Fjellveien 6, 9593 Breivikbotn",pin:[70.59154026898626,22.302783258847207],primary:hasvikReopened,secondary:hasvikAllotted,third:hasvikFree,location:{url:geo("Fjellveien 6","5616"),checkedAt:"2027-01-01T23:04:24.790Z"},registry:"https://data.brreg.no/enhetsregisteret/api/underenheter/974601974"},
 {id:"no-skjervoy-svommehall",name:"Skjervøy svømmehall",municipality:"Skjervøy",code:"5542",address:"Mellomveien 1, 9180 Skjervøy",pin:[70.0334792,20.970721],primary:skjervoyBath,secondary:skjervoyOpen,location:src(skjervoyBath),registry:"https://data.brreg.no/enhetsregisteret/api/underenheter/975299821"}
];
export const northernSchoolIds=rows.map(x=>x.id);
const through="2027-01-31",blank=()=>Object.fromEntries(["sauna","hotTub","gym","classes","divingTower","cafe","babysim","accessible","relaxArea"].map(k=>[k,{available:null}]));
const dyroyClasses=()=>({available:true,source:src(dyroyProgram),validTo:through,guidance:"Kommunen kunngjorde oppstart av åpen organisert bassengtrening 1. desember 2026 med øvelser til musikk. Bekreft neste økt i 2027 hos kommunen. Ikke ordinær fri svømmetid."});
const hasvikTicket=(at=hasvikFree.checkedAt)=>({...src(hasvikFree,at),title:"Folkebad – Breivikbotn Grende- og Idrettslag",scope:"Organisert offentlig folkebad; bekreft neste åpning hos grendelaget",prices:["Gratis adgang"],terms:["Barn under 4. trinn må ha følge av ansvarlig voksen. Kommunen oppgir at bassengleietakere kan bruke tildelte tider igjen etter 11. desember 2026."]});
const skjervoyTicket=(at=skjervoyOpen.checkedAt)=>({...src(skjervoyOpen,at),title:"Folkebad – Skjervøy svømmehall",scope:"Publiserte ordinære priser ved åpning 2. november 2026",prices:["Barn gratis","Voksne 75 kr"],terms:["Sjekk aktuell pris og åpning hos kommunen."]});
function skjervoyHours(at=skjervoyBath.checkedAt){
 const week=Array.from({length:7},()=>[]);for(const d of [0,3])week[d]=[{start:1020,end:1140,note:"Familiesvømming"},{start:1140,end:1260,note:"Voksensvømming"}];
 return {label:"Folkebad – kommunens ordinære plan",kind:"swim",facilityOnly:true,week,validFrom:"2027-01-02",validTo:through,notes:["Kommunens stående ordinære plan. Sjekk ferieavvik og eventuell endring; ingen særskilt dato for neste bassengøkt er kunngjort her."],source:src(skjervoyBath,at)};
}
export function northernSchoolReviewedSeed(){return rows.map(x=>{
 const s={id:x.id,name:x.name,environment:"indoor",website:x.primary.url,address:x.address,location:[...x.pin],hours:[],holidays:[],exceptions:[],notices:[],pools:[{name:"Basseng",kind:"leisure"}],amenities:blank(),schedules:[],booking:[],sources:{facts:src(x.primary),directory:src(x.secondary),location:x.location,hours:{url:x.primary.url,checkedAt:""},visit:src(x.primary)}};
 const addressLink={title:"Offisielt registrert skoleadresse",url:x.registry};
 if(x.id===northernSchoolIds[0]){
  s.amenities.classes=dyroyClasses();s.visit={notes:["Bassenget ligger i Elvetun skole. Skolebyggets adresse/punkt er benyttet; egen bassenginngang er ikke stadfestet.","Kommunen kunngjorde gjenoppstart av åpen bassengtrening med balanse, styrke og utholdenhet 1. desember 2026 kl. 15–16, garderobe fra 14.45, badehette. Bekreft neste organiserte økt i 2027. Ordinær fri bading, pris og fast uketid i 2027 er ikke stadfestet."],links:[{title:"Kommunens bassengtrening",url:dyroyProgram.url},{title:"Elvetun skole",url:dyroySchool.url},addressLink]};
 }else if(x.id===northernSchoolIds[1]){
  s.admission=[hasvikTicket()];s.visit={notes:["Bassenget ligger ved Breivikbotn skole. Kommunen opplyste 11. desember 2026 at bassenget var i orden igjen og tildelte leietider kunne brukes. Skolebyggets adresse/punkt er benyttet, ikke en verifisert egen bassenginngang.","Breivikbotn Grende- og Idrettslag fikk tildelt fredager 18–20 til folkebad og kunngjorde gratis adgang fra 9. oktober 2026. Barn under 4. trinn i følge med ansvarlig voksen. Bekreft neste folkebad med grendelaget; tildelt bassengtid er ikke garanti om aktuell offentlig åpning."],links:[{title:"Kommunens melding om gjenåpning",url:hasvikReopened.url},{title:"Tildelt bassengtid",url:hasvikAllotted.url},{title:"Folkebadets publiserte adgangsvilkår",url:hasvikFree.url},addressLink]};
 }else{
  s.pools=[{name:"25 m basseng",kind:"lap",length:25,width:12.5,depthMaximum:3.4}];s.sources.poolMeasurements=src(skjervoyBath);
  s.hours=[skjervoyHours()];s.sources.hours=src(skjervoyBath);s.admission=[skjervoyTicket()];s.amenities.sauna={available:true,source:src(skjervoyBath),guidance:"Kommunen beskriver badstue i både herre- og damegarderoben. Avklar aktuell bruk med hallen."};
  s.amenities.cafe={available:true,source:src(skjervoyOpen),validTo:through,guidance:"Kommunens åpningmelding for svømmehallen beskriver salg i sportskafeen. Avklar aktuell åpning og servering."};
  s.visit={notes:["Idretts- og svømmehallen ligger på Skjervøy ungdomsskole. Kartpunktet er kommunens lenkede skoleområde, ikke en verifisert bassenginngang. Skolens registrerte adresse er Mellomveien 1.","Svømmebasseng 25 × 12,5 m, maksimalt 3,4 m dypt; badstue i begge garderober. Ordinær plan mandag og torsdag med familiesvømming 17–19 og voksensvømming 19–21. Sjekk ferieavvik og aktuell åpning hos kommunen."],links:[{title:"Kommunens idretts- og svømmehall",url:skjervoyBath.url},{title:"Åpning og priser i vintersesongen",url:skjervoyOpen.url},{title:"Kommunens siste julemelding",url:skjervoyHoliday.url},addressLink]};
 }
 return {id:x.id,name:x.name,municipality:x.municipality,municipalityCode:x.code,operator:x.municipality+" kommune",directory:x.secondary.url,sections:[s]};
});}
export function northernSchoolVenue(market,f){
 const x=rows.find(a=>a.id===f?.id),s=f?.sections?.[0];
 return market==="no"&&x&&f.name===x.name&&f.municipality===x.municipality&&f.municipalityCode===x.code&&f.operator===x.municipality+" kommune"&&f.directory===x.secondary.url&&f.sections.length===1&&s.id===x.id&&s.name===x.name&&s.website===x.primary.url&&s.address===x.address&&s.environment==="indoor"&&s.reservationOnly===undefined&&s.nonPublicAccess===undefined&&isDeepStrictEqual(s.location,x.pin)?x:null;
}
export function northernSchoolDue(at){return Date.parse(at)>=Date.parse(hasvikFree.checkedAt)&&at.slice(0,10)<=through;}
export function northernSchoolReviewSources(x){return [x.primary,x.secondary,...x.third?[x.third]:[]].map(y=>y.url);}
export function applyNorthernSchoolReceipts(f,at,pages){
 const x=northernSchoolVenue("no",f);if(!x||x.id!==northernSchoolIds[2]||!northernSchoolDue(at))return false;
 const receipts=[x.primary,x.secondary,...x.third?[x.third]:[]];if(pages.length!==receipts.length||!receipts.every((y,i)=>reviewedArticleFingerprint(pages[i],y.url).digest===y.digest))return false;
 const s=f.sections[0];let changed=false;
 // Do not renew a dated reopening announcement as a live weekly clock,
 // or a previously advertised programme as a new scheduled session.
 {
  const factory=skjervoyTicket;
  s.admission=s.admission?.map(y=>{if(Date.parse(y.checkedAt)>Date.parse(at)||!isDeepStrictEqual(y,factory(y.checkedAt)))return y;changed=true;return factory(at);});
 }
 if(x.id===northernSchoolIds[2]){
  const old=s.hours?.[0];
  if(old&&Date.parse(old.source.checkedAt)<=Date.parse(at)&&isDeepStrictEqual(old,skjervoyHours(old.source.checkedAt))){s.hours=[skjervoyHours(at),...s.hours.slice(1)];if(isDeepStrictEqual(s.sources.hours,old.source))s.sources.hours=src(skjervoyBath,at);changed=true;}
 }
 return changed;
}
