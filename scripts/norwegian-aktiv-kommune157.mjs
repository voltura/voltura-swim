// Municipality's live public booking resources provide exact facility inventories.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const checkedAt="2027-01-02T12:27:45.000Z",validTo="2027-06-30";
const dir="https://svom.no/svommehaller";
const ak=(city,id)=>"https://"+city+".aktiv-kommune.no/bookingfrontend/client/no/resource/"+id;
const sta="https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/";
const nar="https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/";
const dys="https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/dysjalandshallen/";
const hund=sta+"hundvag-svommehall/",kver=sta+"kvernevik-svommehall/";
const liftPrior={available:true,validTo:"2027-06-30",checkedAt:"2027-01-02T12:17:52.000Z"};
export const aktivKommune157=[
 {sectionId:"no-narvik-svommehall",website:nar+"narvik-svommehall/",directory:nar+"narvik-svommehall/",checkedAt,
 destination:["Narvik svømmehall","Narvik kommune","1806","Narvik svømmehall","Brugata 8, 8517 Narvik","indoor",false],location:[68.442018,17.4183512],seedPools:[["25 m basseng","lap",25],["Barnebasseng","teaching",null]],
 witnesses:[
 {url:ak("narvik",140),checkedAt:"2027-01-02T12:25:17.325Z",digest:"8744e88b155a9a5833c1d5993446c01b0dd8aca44adac1b413ccc21b40054944",proof:"Narvik municipal public booking exact Idrettens Hus ID17, pool unit140: pool with changing rooms and saunas, 25m main and 12.5m child pool."},
 {url:ak("narvik",143),checkedAt:"2027-01-02T12:25:17.848Z",digest:"dbadc84309252949f86a1de4fd2a3a6194436bf9cd4cd86b3e194617140e673b",proof:"Exact named women's swimming hall changing room with sauna, not separate sports locker room."},
 {url:ak("narvik",144),checkedAt:"2027-01-02T12:25:17.807Z",digest:"2646fd472290cab776ce7e7bc51694b68bc73bf363b3d70523e10c7a876514e6",proof:"Exact named men's swimming hall changing room with sauna."},
 {url:nar+"priser-og-kontaktinformasjon/",checkedAt:"2027-01-02T12:27:44.482Z",digest:"1c3b6b797c83c086d7ebab4e54c7407ff3dbf35e9056e9fe82ab6a5fc3fcce4c",proof:"Current municipal public swimming fee schedule offers sauna as additional service, not guaranteed included in ordinary pool admission."},
 {url:nar+"narvik-svommehall/",checkedAt:"2027-01-02T12:27:44.437Z",digest:"44973b7a01b93a5c2f76b819f7397d4b2fe6448c72a58109b279ce61fda0f3e5",proof:"Current exact public pool at Idrettens Hus."}
 ],facts:{sauna:{available:true,url:ak("narvik",140),guidance:"Narvik kommunes aktuelle Aktiv kommune-oversikt dokumenterer egne badstuer ved herre- og damegarderoben i selve svømmehallen i Idrettens Hus. Kommunens ordinære prisliste oppgir badstue som ekstratjeneste; avklar dagens adgang, åpning og eventuell tilleggspris med hallen."}}},
 {sectionId:"no-dysjaland-svommehall",website:dys,directory:dir,checkedAt,
 destination:["Dysjaland svømmehall","Sola kommune","1124","Dysjaland svømmehall","Tjeltavegen 3, 4054 Tjelta","indoor",false],location:[58.8412596,5.5998978],seedPools:[],pools:[["Svømmebasseng",null,25]],
 witnesses:[
 {url:dys,checkedAt:"2027-01-02T12:27:44.504Z",digest:"0ac1d8191079a33df5a02fb89a02035c64e63d8c189ae57e68f29abee7e792cb",proof:"Current Sola owner public swim page explicitly says kiosk is open in connection with events, operated by IL Havdur; exact named Dysjalandshallen."},
 {url:ak("sola",16),checkedAt:"2027-01-02T12:26:57.140Z",digest:"6656bcc8acf946548327f8fb3944211e676f3e7f2d8574de11767426287414e6",proof:"Exact Sola booking pool resource describes identical 25x12.5m, 1–4.2m deep, 28.5°C pool with same tower configuration and repeats events-only kiosk restriction."}
 ],facts:{cafe:{available:false,url:dys,guidance:"Dysjalandhallen har kiosk drevet av IL Havdur, men kommunen oppgir uttrykkelig at den er åpen i forbindelse med arrangementer. Dette er ikke ordinært kafé-/kiosktilbud ved et vanlig badebesøk. Eventuell servering ved særskilte arrangementer kan forekomme."}}},
 {sectionId:"no-hundvag-svommehall",website:hund,directory:dir,checkedAt,
 destination:["Hundvåg Svømmehall","Stavanger kommune","1103","Hundvåg Svømmehall","Austbøgeilen 35, 4085 Hundvåg","indoor",false],location:[58.9946969,5.7402023],seedPools:[["Hovedbasseng","lap",25]],
 witnesses:[
 {url:ak("stavanger",223),checkedAt:"2027-01-02T12:25:14.875Z",digest:"fd5c2a9ed7f558704ec99145c803b923ace73750ca27740535bc7863c88987af",proof:"Municipal exact active Hundvåg pool resource ID223 explicitly confirms pool lift available, basic training room beside water with mats, medicine balls and wall bars. Does not separately state room available to all public visitors."},
 {url:hund,checkedAt:"2027-01-02T12:16:00.373Z",digest:"95bf1075db6f32e08a648f8453b56217b0fae5f2489dfe4bb3bbc1bd007423c1",proof:"Current public pool rules generally refer to trimroom exit and valid companion access but don't individually confirm training-room public access."}
 ],facts:{},lift:{url:ak("stavanger",223),priorUrl:hund,guidance:"Kommunens bilder viser rullestolmerkede dører ved bassengområdet, og byggedokumentasjonen beskriver HC-garderobe. Den aktuelle kommunale bookingoversikten for Hundvåg bekrefter også tilgjengelig bassengheis. Godkjent ledsager har gratis adgang. Avklar dagens heis, garderobe, trinnfri adkomst og nødvendig assistanse med hallen."},
 note:"Kommunens bookingoversikt beskriver et lite basistreningsrom ved bassenget med matter, medisinballer og ribbevegg. Ordinær adgang for badegjester er ikke særskilt bekreftet; avklar bruk med Hundvåg svømmehall.",
 noteUrl:ak("stavanger",223)},
 {sectionId:"no-kvernevik-svommehall",website:kver,directory:dir,checkedAt,
 destination:["Kvernevik svømmehall","Stavanger kommune","1103","Kvernevik svømmehall","Traneveien 14, 4048 Hafrsfjord","indoor",false],location:[58.9659907,5.6107241],seedPools:[["Hovedbasseng","lap",25]],
 witnesses:[
 {url:ak("stavanger",245),checkedAt:"2027-01-02T12:25:15.044Z",digest:"a70c48a181d6088af246291054add0debffbe4e948da80fd27d05f1826f926fb",proof:"Municipal exact Kvernevik pool resource ID245 explicitly confirms pool lift and small basic exercise room adjacent to pool with mats, medicine balls and wall bars."},
 {url:kver,checkedAt:"2027-01-02T12:16:00.313Z",digest:"20ee0fc87d81edeab65b53f619f42694776de67ff523d0906eebb6b2eace3ba6",proof:"Current public ticket rules specify all out of the pool, sauna and trimroom before closure."},
 {url:"https://abcdocz.com/doc/4956682/%C3%A5pningen-av-turstien-langs-hafrsfjord-i-nydelig-sommerv%C3%A6r",proof:"Local 2016 opening report specifically explains the dedicated strength exercise room is for all users of Kvernevik swimming hall. Current municipal booking inventory confirms room remains. Browser-read, native HTTP403."}
 ],facts:{gym:{available:true,url:ak("stavanger",245),guidance:"Kvernevik har et lite basistreningsrom direkte ved bassenget med matter, medisinballer og ribbevegg. Åpningsomtalen beskriver rommet som tilbud til hallens brukere, og dagens regler omtaler trimrommet ved avslutning av badebesøket. Ikke et fullverdig treningssenter; avklar dagens bruk og adgang med hallen."}},
 lift:{url:ak("stavanger",245),priorUrl:kver,guidance:"Kommunens bilder viser rullestolmerket rom og særskilt merket tilrettelagt garderobe direkte ved bassengområdet. Den aktuelle kommunale bookingoversikten for Kvernevik bekrefter tilgjengelig bassengheis. Godkjent ledsager har gratis adgang. Avklar dagens heis, garderobe, trinnfri adkomst og assistanse med hallen."}}
];
const unknown=v=>v===undefined||same(v,{available:null});
function geom(s,r,seed){const p=s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);return same(s.location,r.location)&&Array.isArray(p)&&(s.poolCount==null||s.poolCount===p.length)&&same(p,seed?r.seedPools:r.pools??r.seedPools);}
export function applyAktivKommune157(market,f,s,entry,time){
 const r=aktivKommune157.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r,false)||!geom(entry.section,r,true))return false;
 let changed=false;
 for(const [field,fact] of Object.entries(r.facts)){if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;s.amenities[field]={available:fact.available,source:{url:fact.url,checkedAt},validTo,guidance:fact.guidance};changed=true;}
 if(r.lift){
  const old=s.amenities.accessible;
  if(old?.available===liftPrior.available&&old.validTo===liftPrior.validTo&&old.source?.checkedAt===liftPrior.checkedAt&&old.source.url===r.lift.priorUrl){
   s.amenities.accessible={...old,source:{url:r.lift.url,checkedAt},guidance:r.lift.guidance};changed=true;
  }
 }
 if(r.note){
  s.visit??={};s.visit.notes??=[];s.visit.links??=[];
  if(!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);if(!s.visit.links.some(x=>x.url===r.noteUrl))s.visit.links.push({title:"Stavanger kommune – basseng og basistreningsrom",url:r.noteUrl});changed=true;}
 }
 return changed;
}
