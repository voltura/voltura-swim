// Exact swimming visitor facts from municipal listings and authoritative regional source.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const el="https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/";
const elBaby="https://www.elverum.kommune.no/vare-tjenester/barnehage-og-skole/helsestasjon/helsestasjon-0-5-ar/tilbud-i-elverum-i-barseltida/";
const elTour="https://en.visitostnorge.no/listing/elverum-sv%C3%B8mmehall/295203306/";
const elClub="https://www.elverumsvomming.com/about-1-4";
const pors="https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/idrett/svoemmehall/";
const dir="https://svom.no/svommehaller";
const strBook="https://www.bookup.no/utleie/Index/768";
const ol="https://www.gjesdal.kommune.no/aktuelt/algard-svommehall-pusses-opp.533783.aspx";
const olBook="https://www.bookup.no/utleie/Index/1101";
const rental=(id,name)=>"https://www.bookup.no/api/public/list/?clientId=undefined&configId=&DateFrom=&DateTo=&ClientIds%5B%5D="+id+"&SearchWord="+name+"&Config=&People=0";
const checkedAt="2027-01-02T11:17:55.000Z",validTo="2027-06-30";
const pic="https://prokomsaas.blob.core.windows.net/bookup/Private/";
const strPools=[["Stort basseng","leisure",16.7],["Barnebasseng","leisure",undefined],["Plaskebasseng","leisure",undefined]];
export const bookUpPool154=[
 {sectionId:"no-elverum-svommehall",website:el,directory:dir,checkedAt,
 destination:["Elverum svømmehall","Elverum kommune","3420","Elverum svømmehall","Eivind Torps veg 6, 2408 Elverum","indoor",false],location:[60.8850395,11.558399],seedPools:[],pools:[["Svømmebasseng",undefined,25],["Barnebasseng","leisure",undefined]],
 witnesses:[
 {url:el,checkedAt:"2027-01-02T11:16:44.479Z",digest:"ee1206ca5e54c9aa599c587a7265d90cff113e894973dab7e71e522a127923ad",proof:"Municipal pool explicitly has no warm-water pool; ordinary baby admission is free, not an organized programme."},
 {url:elBaby,checkedAt:"2027-01-02T11:16:44.451Z",digest:"9d9561bb9bd06cffecdd11e93ba9f02e2d9426499a442c40bdff857354748550",proof:"Municipal health centre page for postpartum family activities explicitly says there is no baby swimming in Elverum; refers families to Hamar, Ottestad and Rena."},
 {url:elClub,checkedAt:"2027-01-02T11:16:44.352Z",digest:"da102d9ac7a734337e19a942029932de3788f12cca892f18f91c93105e64f8f2",proof:"Exact Elverum Svømming venue and children's instruction from age four."},
 {url:elTour,checkedAt:"2027-01-02T11:17:48.591Z",digest:"46943f24758e7424010725e3410941cb8ddbd2fddcf91b85353d71924f5a2f63",proof:"Current regional tourism page explicitly identifies kiosk selling swimming equipment and snacks."}
 ],
 facts:{babysim:{available:false,url:elBaby,guidance:"Elverum kommunes helsestasjon opplyser uttrykkelig at det ikke finnes babysvømming i Elverum. Elverum Svømming tilbyr opplæring fra fylte fire år. Babyer kan likevel besøke folkebadet gratis med foresatte; kommunen opplyser at varmtvannsbasseng mangler. Gjelder organisert babysvømming, ikke adgang for babyer til ordinært bad. Ny kontroll senest 30. juni 2027."},cafe:{available:true,url:elTour,guidance:"Visit Øst-Norge beskriver egen kiosk med snacks og badeutstyr på Elverum svømmehall. Kiosktilbud, ikke bekreftet full kafé eller restaurant. Avklar sortiment og åpning hos badet."}}
 },
 {sectionId:"no-stridsklevhallen",website:pors,directory:dir,checkedAt,
 destination:["Stridsklevhallen","Porsgrunn kommune","4001","Stridsklevhallen","Stridsklev Ring 116, 3929 Porsgrunn, Norge","indoor",false],location:[59.1111855,9.6671126],seedPools:strPools,pools:strPools,
 witnesses:[
 {url:pors,checkedAt:"2027-01-02T11:16:44.549Z",digest:"e33098f6781eaa1a5ea0730279685d519576b438cc5305209e7bf1e2e0d64926",proof:"Official swimming hall, three named basins (large 16.7 x 12.5 m, children's and splash), companion programme and current public pool description. Published 2026 hours not renewed here."},
 {url:rental(3568,"Stridsklev"),checkedAt:"2027-01-02T11:16:51.978Z",digest:"e65f6a931ac5b30bec721a5ea1b2b20d20ec58a96048ac3c77ffa53c4cf7f745",proof:"Active exact municipal rental object 768 Stridsklevbadet, therapy basin, published exterior and two complementary poolroom photographs. Separate rental 767 is sports hall."}
 ],
 gallery:[
 {url:pic+"icokifotola/_DSC6417_938bd2.jpg",source:strBook,bytes:2541894,sha256:"2f584d4fefd93908463aa678663db5cbdd941c340299bba1bc521b1181d6fcc9"},
 {url:pic+"icokifotola/_DSC6423_9184b8.jpg",source:strBook,bytes:3523413,sha256:"46df9e102255888a9ab5e639d4a0752589ca43220de4fd25adc274f1a4d58854"},
 {url:pic+"icokifotola/_DSC6424_1041ac.jpg",source:strBook,bytes:3470265,sha256:"229fd3df77ba7505313117ec318989f40b00a670dca75dc138dea9472470830b"}
 ],
 facts:{accessible:{available:true,url:strBook,guidance:"Porsgrunns publiserte bilder av Stridsklevbadet viser trinnvis bassengadkomst med håndløpere og HC-parkering. Kommunen godtar ledsagerbevis. Trinnfri inngang, garderobetilgang og bassengheis er ikke bekreftet; avklar nødvendig assistanse før besøk."},divingTower:{available:false,url:strBook,guidance:"Kommunen beskriver tre basseng på Stridsklev. Kommunens egne utleiebilder viser bassengrommet fra flere vinkler uten eget fast hevet stupetårn. Gjelder ikke andre bad, løse hjelpemidler, tillatelse eller sikkerhet ved hopping og stup. Ny kontroll senest 30. juni 2027."}}
 },
 {sectionId:"no-oltedal-svommehall",website:ol,directory:ol,checkedAt,
 destination:["Oltedal svømmehall","Gjesdal kommune","1122","Oltedal svømmehall","Bygdaveien 56, 4333 Oltedal","indoor",false],location:[58.82645345414391,6.034775607867379],seedPools:[["Svømmebasseng",undefined,undefined]],pools:[["Svømmebasseng",undefined,12]],
 witnesses:[
 {url:"https://www.gjesdal.kommune.no/bookup/",checkedAt:"2027-01-02T11:17:53.965Z",digest:"24f16bbde4d0008ca18dd0fbf115daaa8d2dba2feb0fb8837aa1c064453a93c3",proof:"Official Gjesdal municipality BookUp public rental directory."},
 {url:rental(2571,"Oltedal"),checkedAt:"2027-01-02T11:16:52.001Z",digest:"eb201c554848ea891d7020a85b970a642e5304d2289c76c816661e9ce249d452",proof:"Exact active Oltedal school swimming hall object 1101, named pool photo. Private rental is not available; clubs may apply for training. Existing registered 12 by 10 metre pool."}
 ],
 gallery:[{url:pic+"qlelwfgzxu/Oltedal-skole-svmmehall-x_a76101.jpg",source:olBook,bytes:1374008,sha256:"a820b683716f5c2d43bfc702ee29338dd68fb6dac5a1660c5232f0bb6931a261"}],
 facts:{divingTower:{available:false,url:olBook,guidance:"Gjesdal kommune publiserer bilde av det registrerte, rektangulære skolebassenget i Oltedal. Det dokumenterte bassengrommet har stiger, men ikke eget fast hevet stupetårn. Gjelder ikke tillatelse eller sikkerhet ved hopping og stup. Ny kontroll senest 30. juni 2027."},hotTub:{available:false,url:olBook,guidance:"Kommunens bassengbilde og anleggsregisteret viser ett 12 × 10 m skolebasseng i Oltedal; eget varmt boblebasseng eller boblekar er ikke del av det dokumenterte anlegget. Gjelder ikke vanlige massasjedyser eller dagens drift. Ny kontroll senest 30. juni 2027."}}
 }
];
const unknown=v=>v===undefined||same(v,{available:null});
function geom(s,r,seed){const expected=seed?r.seedPools:r.pools,p=s.pools?.map(p=>[p.name,p.kind,p.length]);
 if(!same(s.location,r.location)||!Array.isArray(p)||(s.poolCount!=null&&s.poolCount!==p.length)||s.pools.some(p=>p.depth!==undefined||p.depthMaximum!==undefined))return false;
 return same(p,expected)||!seed&&same(p,r.seedPools);
}
export function applyBookUpPool154(market,f,s,entry,time){
 const r=bookUpPool154.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r,false)||!geom(entry.section,r,true))return false;
 let changed=false;
 for(const [field,g] of Object.entries(r.facts)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:g.available,source:{url:g.url,checkedAt},validTo,guidance:g.guidance};changed=true;
 }
 return changed;
}
