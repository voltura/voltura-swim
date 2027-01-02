// Reviewed concrete facility adaptations. A positive fact does not promise every route or pool.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const checkedAt="2027-01-02T12:13:02.000Z",validTo="2027-04-30";
const ank="https://www.ankerskogen.no/";
const rehab=ank+"2026/04/29/vi-forbedrer-fasilitetene/";
const ankplan="https://www.hamar.kommune.no/getfile.php/1359654-1700035038/Hamar%20kommune/Kategorier/Politikk%20og%20administrasjon/Tiltaksplan%20Ankerskogen%20H%C3%98P%202023%20-%20revisjon%2001.11.23.pdf";
const bad="https://badeparken.no/badeparken";
const nhf="https://nhf.no/wp-content/uploads/2021/11/Grenselost_2021-04.pdf#page=17";
const jor="https://jorekstad.no/";
const jorBooking="https://www.expedia.no/Lillehammer-Hoteller-Jorekstad-Ferieleiligheter.h17934249.Hotellinformasjon";
export const verifiedAccess156=[
 {sectionId:"no-badeparken-i-langesund",website:bad,directory:bad,checkedAt,
 destination:["Badeparken Langesund","Quality Hotel Skjærgården","4012","Badeparken Langesund","Stathelleveien 35, 3970 Langesund, Norge","mixed",false],
 location:[59.0140244,9.7448607],seedPools:[["Innendørsbasseng","leisure",null],["Utendørsbasseng","leisure",null],["Barnebasseng","leisure",null]],
 witnesses:[
 {url:bad,checkedAt:"2027-01-02T12:12:40.351Z",digest:"bf8304fe555569ce774e8b83d8f406a3b2b91d7b59d808124813fdc94eaf5526",proof:"Current operator's exact bathing park, Quality Hotel Skjærgården, with ordinary public indoor and outdoor pools."},
 {url:"https://www.visitnorway.no/listings/badeparken-i-langesund/13495/",checkedAt,proof:"Current regional Visit Grenland listing explicitly for Badeparken (not merely hotel) marks adapted toilet and adapted facilities for disabled visitors; browser-read, native HTTP403."},
 {url:nhf,checkedAt,proof:"Norges Handikapforbund's Grenseløst 04/2021 p17, LFA Oslofjord Vest's firsthand account of actual visit at Quality Hotel Skjærgården Langesund, specifically records adapted swimming pool, accessible changing room, bathing chair and ramp into pool. Browser-read PDF, native connection closed."}
 ],url:nhf,guidance:"Norges Handikapforbund dokumenterte ved besøk i Badeparken HC-garderobe, badestol og rampe ut i bassenget (2021). Den aktuelle regionale reiselivsoppføringen for selve Badeparken oppgir også tilrettelagt toalett. Avklar dagens tilgjengelighet, utlån av badestol og hvilke bassenginnganger som passer med badet før ankomst."},
 {sectionId:"no-jorekstad-fritidsbad",website:jor,directory:"https://badelandene.no/badeland/",checkedAt,
 destination:["Jorekstad Fritidsbad","Jorekstad Fritidsbad","3405","Jorekstad Fritidsbad","Jørstadmoveien 690, 2625 Fåberg","indoor",false],
 location:[61.156,10.392],seedPools:[["Innendørs svømmebasseng","lap",25],["Terapibasseng","teaching",12.5],["Lekebasseng","leisure",null]],
 witnesses:[
 {url:jor+"om-jorekstad/",checkedAt:"2027-01-02T12:13:01.454Z",digest:"813fe498e22942d9c9fe5836988c1ccceffc2086600128b6cdf15eddb0197271",proof:"Operator's exact description confirms Jorekstad Fritidsbad is the common public bathing facility for its adjoining Jorekstad Ferieleiligheter, with indoor and outdoor pools."},
 {url:jor,checkedAt:"2027-01-02T12:13:01.090Z",digest:"948e9dcd80b2d2f4906d44ee2fe244d7511f80a1598906abca27ef5ae3f3bb1c",proof:"Current operator programme lists para swimming and Friday quiet hour except holidays/summer; not proof of physical access itself."},
 {url:jorBooking,checkedAt,proof:"Current Expedia inventory for same operator's Jorekstad Ferieleiligheter explicitly lists on-site pool access ramp, wheelchairs and wheelchair-accessible pool. Independent verified guest review 17 July 2025 confirms actual accessible indoor changing room and pool. Browser-read; native HTTP429."}
 ],url:jorBooking,guidance:"Jorekstad Ferieleiligheters aktuelle tilgjengelighetsoversikt oppgir bassengrampe og rullestolvennlig basseng ved felles badeanlegg. Et verifisert gjestebesøk fra juli 2025 bekrefter tilrettelagt garderobe og innendørsbasseng. Avklar dagens tilgang, utlånsutstyr og konkret basseng med Jorekstad Fritidsbad før ankomst."},
 {sectionId:"no-ankerskogen-svommehall-og-idrettspark",noteOnly:true,website:ank,directory:"https://badelandene.no/badeland/",checkedAt,
 destination:["Ankerskogen svømmehall","Ankerskogen svømmehall","3403","Ankerskogen svømmehall","Ankerskogvegen 7, 2319 Hamar","indoor",false],
 location:[60.804,11.066],seedPools:[["Treningsbasseng","lap",25]],pools:[["Treningsbasseng","lap",25],["Terapibassenget","leisure",null]],
 witnesses:[
 {url:ank+"2020/06/08/gjenapning-av-ankerskogen-svommehall-treningssenter-og-velvaere/",checkedAt:"2027-01-02T12:12:40.791Z",digest:"25cb25d2ddd4e54e3f95c5b6e3d5b162eee778779c5d9c0fee6e7758af4a1063",proof:"Operator's prior public operating instructions confirmed accessible changing rooms available as needed/by arrangement."},
 {url:ankplan+"#page=16",checkedAt:"2027-01-02T12:12:42.273Z",digest:"ee49173aefd58d49b8195f4f8865e6dd9f70ca61040cd0371d156538442c364c",proof:"2023 municipal owner fact report identifies existing HC changing rooms, floor repairs, and upgrading HC/velvære changing rooms (not demolition)."},
 {url:rehab,checkedAt:"2027-01-02T12:12:40.322Z",digest:"5d1ee9a72cfc86b0028f5304af7ec3c855b6ab32431c999a31bbadd531c2edd5",proof:"Current staged renovation update: main changing rooms closed until expected late January 2027, all small changing rooms available during main work; 25m and therapy pool remain open on timetables. Exact current HC room availability not separately named."},
 {url:ank+"svommehall/",checkedAt:"2027-01-02T12:12:40.321Z",digest:"4b34898faeb6dd2027e53965d612865fb5b0d355373d41ad471ea2daa56dd536",proof:"Current operator swimming hall with adjustable-floor 25m training/teaching pool."}
 ],url:ankplan+"#page=16",guidance:"Ankerskogen har egne HC-garderober, dokumentert av kommunen og tidligere av operatøren. Rehabilitering pågår: hovedgarderobene er stengt, og operatøren oppgir smågarderober tilgjengelige i perioden. Det er ikke eget bekreftet tidspunkt for tilgang til HC-garderoben. Avklar aktuell tilrettelagt garderobe, vannadkomst og bassengtid direkte med Ankerskogen før besøk."}
];
const unknown=v=>v===undefined||same(v,{available:null});
function geom(s,r,seed){const p=s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);return same(s.location,r.location)&&Array.isArray(p)&&(s.poolCount==null||s.poolCount===p.length)&&(same(p,seed?r.seedPools:r.pools??r.seedPools)||!seed&&same(p,r.seedPools));}
export function applyVerifiedAccess156(market,f,s,entry,time){
 const r=verifiedAccess156.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-05-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r,false)||!geom(entry.section,r,true)||!unknown(s.amenities.accessible)||!unknown(entry.section.amenities.accessible))return false;
 if(r.noteOnly){
  s.visit??={};
  s.visit.notes??=[];s.visit.links??=[];
  if(s.visit.notes.includes(r.guidance))return false;
  s.visit.notes.push(r.guidance);
  if(!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"Hamar kommune – dokumentasjon på HC-garderober",url:r.url});
  return true;
 }
 s.amenities.accessible={available:true,source:{url:r.url,checkedAt},validTo,guidance:r.guidance};return true;
}
