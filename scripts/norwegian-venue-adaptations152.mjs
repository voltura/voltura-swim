import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const checkedAt="2027-01-02T10:14:38.737Z",validTo="2027-06-30";
const stord="https://stord.kulturhus.no/symjehallen",tynset="https://www.tynset.kommune.no/tjenester/kultur-fritid-og-turistinformasjon/idrett-og-mosjon/svommehallen/",risenga="https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/",volla="https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/volla-folkebad/";
const vollaAnnual="https://live.euronext.com/sites/default/files/company_press_releases/attachments_oslo/2022/05/18/562493_%C3%85rsmelding%202021%20-%20Lillestr%C3%B8m%20kommune.pdf#page=123";
export const venueAdaptations152=[
 {sectionId:"no-stord-svommehall",website:stord,directory:"https://svom.no/svommehaller",destination:["Stord Svømmehall","Stord Svømmehall","4614","Stord Svømmehall","Hamnegata 1, 5411 Stord","indoor",false],location:[59.778378,5.4974879],pools:[["25 m basseng",25],["Barnebasseng",undefined]],emptySeed:true,checkedAt,validTo,
 witnesses:[
  {url:stord,checkedAt:"2027-01-02T10:09:46.725Z",digest:"a56ef6294363b8ff4c712de152ecf2637032671d14a639d8362e7db867e6d6f6",proof:"Existing tower and slide temporarily closed; Multiconsult inspection concluded tower must stay closed until damage repaired"},
  {url:"https://stord.kulturhus.no/offentleg-bading-d4ljf8",checkedAt:"2027-01-02T10:09:46.715Z",digest:"a4cf340a75a511d92f725d5a3d4e8804992ea44f3142a2c4297da3c4fc4aa25f"},
  {url:"https://svom.no/svommehall/stord-svommehall",checkedAt:"2027-01-02T10:09:46.462Z",digest:"a5812d974fa1aa180df59614332724ecd533cce248b7b3206e22e79e062f5565"}
 ],facts:{divingTower:{available:true,url:stord,guidance:"Det eksisterande stupetårnet er dokumentert av Stord kulturhus. MERK: Stupetårnet og vassklia var mellombels stengde ved kontroll 2. januar 2027; etter inspeksjon frå Multiconsult må tårnet vera stengt til skadane er reparerte. Opningsdato er ikkje oppgitt. Kontakt kulturhuset før besøk."}},
 notice:{from:"2027-01-02",to:"2027-01-31",url:stord,text:"Stupetårnet og vassklia er mellombels stengde. Multiconsult har vurdert at stupetårnet må vera stengt til skadane er reparerte. Ingen dato for gjenopning er oppgitt. Meldinga gjeld desse attraksjonane, ikkje stenging av heile symjehallen. Kontroller status hos kulturhuset før besøk."}},
 {sectionId:"no-tynset-svommehall",website:tynset,directory:"https://svom.no/svommehaller",destination:["Tynset svømmehall","Tynset kommune","3427","Tynset svømmehall","Ramm Østgaards gate 6, 2500 Tynset","indoor",false],location:[62.2720161,10.7750303],pools:[["Svømmebasseng",12.5]],emptySeed:true,checkedAt,validTo,
 witnesses:[
  {url:tynset,checkedAt,digest:"948048c7935177284b9febc82b7ed7e029383fd1d8d6e26a78bced863905835b",proof:"Existing public pool operates autumn 2026 – spring 2027"},
  {url:"https://www.tynset.kommune.no/_f/p1/ia4cebabb-145d-44f4-8e76-cc611c37ad36/tynset202002_web.pdf#page=7",checkedAt:"2027-01-02T10:10:57.958Z",digest:"697eb842903bc8474aeb76a101edded2f39d0c742044cfb41de475e41c8a1515",bytes:1976589,proof:"Completed 2020 rehabilitation and two full views of existing 12.5m basin from different corners"}
 ],gallery:[{url:"https://www.tynsetingen.no/wp-content/uploads/sites/3/2020/09/bassenget-1-1-1024x576.jpg",bytes:96674,sha256:"7bead3b1a14d2c0e92bbd375508895a9fb751062e84a787f18b00d3c2199c1bf",checkedAt:"2027-01-02T10:11:15.814Z"}],
 facts:{divingTower:{available:false,url:"https://www.tynset.kommune.no/_f/p1/ia4cebabb-145d-44f4-8e76-cc611c37ad36/tynset202002_web.pdf#page=7",guidance:"Kommunens dokumentasjon av ferdig rehabilitering i 2020 og foto av det eksisterende 12,5 m-bassenget fra flere vinkler viser ordinære badestiger og lavt tak, ikke fast hevet stupetårn. Gjelder den eksisterende svømmehallen og ikke et framtidig nytt basseng eller løyve til stuping. Ny kontroll senest 30. juni 2027."}}},
 {sectionId:"no-risenga-svommehall",website:risenga,directory:"https://svom.no/svommehaller",destination:["Risenga Svømmehall","Asker kommune","3203","Risenga Svømmehall","Brages vei 8, 1387 Asker","indoor",false],location:[59.8246268,10.4419011],pools:[["Svømmebasseng",25],["Baby- og barnebasseng",undefined],["Varmtvannsbasseng",12.5],["Stupebasseng",undefined],["Bølgebasseng",undefined],["Boblebad",undefined],["Kaldtvannskulp",undefined]],checkedAt,validTo,
 witnesses:[
  {url:risenga,checkedAt:"2027-01-02T10:12:24.723Z",digest:"82dfb00ad4dd9d7071b77835973a738c24ff1f92f297fb80c3937e1d357ab4d2",proof:"Risenga tickets may also be used for pool at Holmen; additional payment for training room at Holmen"},
  {url:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/",checkedAt:"2027-01-02T10:12:24.768Z",digest:"0ef6850e4ee7ab8a8e0f6fae97a4a7c999a4de4330dbeee429c36f0b5c94390a",proof:"Holmen current separate training room tickets"},
  {url:risenga+"fakta-om-anlegget/",checkedAt:"2027-01-02T10:13:40.669Z",digest:"71ad3a1c553e05130c44b15af2aaaef2e123545416c98809fa02b35b910f4b88",proof:"Complete current local pool and ancillary inventory, two special changing rooms"},
  {url:"https://nunoarkitektur.no/prosjekter/bad/risenga-sv%C3%B8mmehall",checkedAt:"2027-01-02T10:14:38.510Z",digest:"e66304f47c26129d11331a3120c7834dc4984961d95c37f5fca8e71540027e4f",proof:"Architect describes existing as-built configuration on one level"},
  {url:"https://files.nettsteder.regjeringen.no/wpuploads01/sites/492/2022/11/veileder-universell-utforming-enkeltsider.pdf#page=17",checkedAt:"2027-01-02T10:13:54.043Z",digest:"8ff3d1c6a9421f370fea8e172bd0636a4c3e2900cfd1eb7a3fbe051d28849851",bytes:3589761,proof:"National sports accessibility guidance cites Risenga exterior as example of arrival access"}
 ],facts:{
  gym:{available:false,url:risenga,guidance:"Asker kommune viser treningsrommet og tilhørende tilleggskort til Holmen svømmehall. Den komplette beskrivelsen av Risenga gjelder badeanlegget; utstyrt treningsrom inngår ikke i Risengas ordinære publikumstilbud. Gjelder ikke andre idrettshaller i området eller vanngym. Ny kontroll senest 30. juni 2027."},
  accessible:{available:true,url:risenga+"fakta-om-anlegget/",guidance:"Asker kommune oppgir to spesialgarderober i Risenga. Anlegget er også illustrert i den nasjonale veilederen for universell utforming av idrettsanlegg som eksempel på adkomst; arkitekten beskriver badeområdet på ett sammenhengende plan. Dette bekrefter tilrettelegging, ikke bassengheis eller at alle basseng er tilgjengelige. Avklar konkrete behov med badevaktene før besøk."}
 }},
 {sectionId:"no-volla-svommehall",website:volla,directory:volla,destination:["Volla svømmehall","Triton Lillestrøm svømme- og triatlonklubb","3205","Volla svømmehall","Nittedalsgata 59, 2000 Lillestrøm","indoor",false],location:[59.95850299497062,11.040807075798213],pools:[["Svømmebasseng",25]],checkedAt,validTo,
 witnesses:[
  {url:vollaAnnual,checkedAt:"2027-01-02T10:10:57.830Z",digest:"cc90c5e26ef58dc403aff158bfa7c3bdf4863befa08ffea4296c63c3e8406bc5",bytes:2116397,proof:"Municipal annual report: completed new pool lift at Volla school swimming hall"},
  {url:"https://www.tritonlillestrom.no/folkebad",retrievedAt:"2027-01-02T10:09:20Z",retrieval:"indexed primary page from late December 2026 explicitly confirms Volla pool lift and January 2027 sessions; live site redesigned and current listing no longer contains lift detail"},
  {url:"https://www.tritonlillestrom.no/svommehaller/",checkedAt:"2027-01-02T10:13:24.244Z",digest:"2947166235ea378b30bc0b5820c3afee14c1cb47a51a729f240d2e73c21754e5"},
  {url:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/tilrettelagt-fritid/tilrettelagte-aktiviteter/",checkedAt:"2027-01-02T10:12:53.252Z",digest:"6cb806c4ddd3c91ca2ddf2fad3d58efaabc0c02445548c54d02300289afd6d04",proof:"Current adapted lifeguard training at Volla with own assistant/parent if needed"}
 ],facts:{accessible:{available:true,url:vollaAnnual,guidance:"Lillestrøm kommunes årsberetning dokumenterer at ny bassengheis ble installert ved Volla skole, og Tritons tekniske informasjon for folkebad ved utgangen av 2026 oppga bassengheis akkurat i Volla. Nåværende tilrettelagt svømmetilbud er også dokumentert. Avtal assistanse og kontroller at heisen er i drift med badevaktene før besøket; gjelder ikke Skjetten."}}}
];
function exact(s,r){return same(s.location,r.location)&&(s.poolCount==null||s.poolCount===r.pools.length)&&(s.pools?.length===0&&r.emptySeed||s.pools?.length===r.pools.length&&r.pools.every(([name,len])=>s.pools.some(p=>p.name===name&&p.length===len)));}
const unknown=v=>v===undefined||same(v,{available:null});
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
export function applyVenueAdaptations152(market,f,s,entry,time){
 const r=venueAdaptations152.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||local.format(at)>r.validTo||
 !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,r)||!exact(entry.section,r))return false;
 let changed=false;
 for(const [field,g] of Object.entries(r.facts)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:g.available,source:{url:g.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:g.guidance};changed=true;
 }
 if(r.notice&&local.format(at)<=r.notice.to&&Array.isArray(s.notices)&&!s.notices.some(n=>same(n,r.notice)||n.url===r.notice.url&&/stupetårn.*stengd/i.test(n.text))){
  s.notices.push(structuredClone(r.notice));changed=true;
 }
 return changed;
}
