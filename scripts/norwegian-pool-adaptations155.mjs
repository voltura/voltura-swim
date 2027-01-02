// Concrete, bounded accessibility adaptations: not a claim of step-free access into every pool.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const dir="https://svom.no/svommehaller";
const froland="https://www.froland.kommune.no/frolandia/";
const therapy=froland+"bad/fasiliteter/terapibasseng/";
const dive="https://agderdykkersenter.no/events/provedykk-30-1-1/";
const kjenn="https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/";
const nero="https://nerohil.no/sv%C3%B8mming/svommin";
const adapted="https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/tilrettelagt-fritid/tilrettelagte-aktiviteter/";
const checkedAt="2027-01-02T11:56:51.000Z";
export const poolAdaptations155=[
 {sectionId:"no-frolandia-bad",website:froland,directory:dir,checkedAt,
 destination:["Frolandia bad","Froland kommune","4214","Frolandia bad","Jomåsveien 33, 4820 Froland","indoor",false],location:[58.5269,8.6458],pools:[["Idrettsbasseng","lap",25],["Terapibasseng","leisure",undefined],["Barnebasseng","leisure",undefined]],
 witnesses:[
 {url:therapy,checkedAt:"2027-01-02T11:54:22.661Z",digest:"2a470289b6c87030bd6c9808b663b76add546c7dcdf1c5fb44807a4b1efb9b48",proof:"Current exact municipal therapy basin is warm and suitable for people with joint disorders, with public use outside classes."},
 {url:"https://agderdykkersenter.no/",checkedAt:"2027-01-02T11:54:22.335Z",digest:"9e336bceb7caa27f028a969af06cfeca7774d69e7b4d7ec340642d31f2491e21",proof:"Primary provider working with Frolandia announces individually adapted trial dives specifically for people with disabilities."},
 {url:dive,checkedAt:"2027-01-02T11:55:37.354Z",digest:"83970069a4632f42a0e5828be77325367d826dc2f8b5198608919ed6e24e4468",proof:"Exact January 30 2027 Frolandia booking with dedicated 30-minute reserved sessions for individualized follow-up and advance discussion of assistance needs; ordinary pool admission applies."},
 {url:"https://no.fitfit.fitness/nb/i/3279-frolandia-swimming/",checkedAt:"2027-01-02T11:56:50.615Z",digest:"8a76be5561d8536b0f5dc970982fd9822997d1333c4193503ebce58d5cb53e0f",proof:"Older visitor report (6 years ago) describes purpose-adapted toilet with large changing bench; current status not independently proven."},
 {url:"https://svom.no/svommehall/frolandia-bad",checkedAt:"2027-01-02T11:56:50.934Z",digest:"77760acc4fceed98113555410e58b4490a6661378862763101adc65cc34b9b5b",proof:"Current exact directory lists adapted-access provision."}
 ],amenity:{available:true,source:{url:dive,checkedAt},validTo:"2027-01-30",guidance:"Agder Dykkersenter og Frolandia tilbyr 30. januar 2027 særskilt tilrettelagt prøvedykking med individuelle 30-minutters økter og forhåndsavtale om assistanse. Kommunen har også terapibasseng egnet for personer med leddplager. En eldre gjesterapport beskriver HC-toalett med benk; avklar dagens garderobe, trinnfri inngang og vannadgang med badet. Ingen bassengheis er bekreftet."}},
 {sectionId:"no-kjenn-folkebad",website:kjenn,directory:dir,checkedAt,
 destination:["Kjenn folkebad","Lørenskog kommune","3222","Kjenn folkebad","Hasselveien 4, 1470 Lørenskog","indoor",true],location:[59.9309975,10.9596367],pools:[["Svømmebasseng","lap",25]],
 witnesses:[
 {url:adapted,checkedAt:"2027-01-02T11:52:54.762Z",digest:"be6226a54274337b8a83598576262e47bbf2e078465ae342d997310406c9f94f",proof:"Current municipal adapted activities directory names Kjenn folkebad for NERO HIL exercise swimming."},
 {url:nero,checkedAt:"2027-01-02T11:55:01.721Z",digest:"400a0939c51381794ca631696556d7392eba44d83e96a8401364c020ae18e744",proof:"Current club swimming page lists exact Kjenn folkebad sessions Monday 15–17 and Thursday 15–16:30, tailored to participant abilities; no apparatus or public physical access described."}
 ],
 note:"NERO HIL oppgir egne mosjonssvømmetider ved Kjenn folkebad mandag kl. 15–17 og torsdag kl. 15–16.30 for deltakere med ulike funksjonsnivåer. Dette er klubbtilbud, ikke ordinært folkebad. Avklar deltakelse og konkret fysisk tilrettelegging med arrangøren; trinnfri adkomst og bassengheis er ikke bekreftet.",link:{title:"NERO HIL – tilrettelagt mosjonssvømming ved Kjenn",url:nero}}
];
function geom(s,r){return same(s.location,r.location)&&Array.isArray(s.pools)&&(s.poolCount==null||s.poolCount===s.pools.length)&&same(s.pools.map(p=>[p.name,p.kind,p.length]),r.pools);}
export function applyPoolAdaptations155(market,f,s,entry,time){
 const r=poolAdaptations155.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-01-31T00:00:00+01:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r)||!geom(entry.section,r))return false;
 let changed=false;
 if(r.amenity&&(s.amenities.accessible===undefined||same(s.amenities.accessible,{available:null}))&&(entry.section.amenities.accessible===undefined||same(entry.section.amenities.accessible,{available:null}))){s.amenities.accessible=structuredClone(r.amenity);changed=true;}
 if(r.note&&!s.visit?.notes?.includes(r.note)){s.visit={...s.visit,notes:[...(s.visit?.notes??[]),r.note],links:[...(s.visit?.links??[]),...((s.visit?.links??[]).some(x=>x.url===r.link.url)?[]:[r.link])]};changed=true;}
 return changed;
}
