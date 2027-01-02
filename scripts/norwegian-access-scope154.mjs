// Exact public facility-access observations and separately rented dry facilities.
// Native source payloads, unrelated BookUp rows and photos are not retained.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const knap="https://www.io.kommune.no/tjenester/kultur-idrett-og-fritid/kultur-og-fritidsaktiviteter/svommehaller-og-bad/folkebadet-pa-knapstad/";
const rental="https://www.io.kommune.no/tjenester/kultur-idrett-og-fritid/se-ledige-lokaler/";
const search="https://www.bookup.no/api/public/list/?clientId=undefined&configId=&DateFrom=&DateTo=&ClientIds%5B%5D=4822&SearchWord=Knapstad&Config=&People=0";
const nord="https://www.nordlysbadet.no/";
const ad="https://tverrelvdalenil.no/storage/files/uploads/filer/TIL-avisa%202011_2_1.pdf#page=15";
const tour=nord+"virtuelltur/";
const wfs="https://wfs.geonorge.no/skwms1/wfs.tilgjengelighet?service=WFS&version=2.0.0&request=GetFeature&typeNames=app%3ATettstedInngangBygg&srsName=EPSG%3A4326&bbox=23.26945%2C69.96550%2C23.26960%2C69.96560%2CEPSG%3A4326";
const kin="https://ullensvang.kommune.no/tenester/kultur-idrett-og-fritid/folkebading/";
const kinSchool="https://ullensvang.kommune.no/tenester/oppvekst-og-utdanning/skule/vare-skular/kinsarvik-skule/om-kinsarvik-skule/";
const checkedAt="2027-01-02T11:11:17.522Z",validTo="2027-06-30";
const nordSeed=[["Hovedbasseng","lap",25],["Opplæringsbasseng","teaching",undefined],["Aktivitetsbasseng","diving",16.5],["Plaskebasseng","leisure",undefined],["Barnebasseng","leisure",undefined],["Boblebad","leisure",undefined]];
export const accessScope154=[
 {sectionId:"no-knapstad-svommehall",website:knap,directory:"https://svom.no/svommehaller",checkedAt,
 destination:["Knapstad svømmehall","Indre Østfold kommune","3118","Knapstad svømmehall","Tomterveien 15, 1823 Knapstad","indoor",false],location:[59.6251918,11.0235751],seedPools:[],pools:[["Svømmebasseng","teaching",12.5]],width:10,
 witnesses:[
 {url:knap,checkedAt:"2027-01-02T11:09:42.780Z",digest:"a8ba14d6eeb0aae00bf84ea17232a09175c35728550c78bf48f7a5b7a896fa2e",proof:"Exact municipal bath and public visit page, free admission for companion card, link to separate BookUp rentals."},
 {url:rental,checkedAt:"2027-01-02T11:09:42.564Z",digest:"7d2a70e252903e1804cffab277a3c99b58d07185148b50943ff638fc8809cbf4",proof:"Official municipal public BookUp directory, client 4822."},
 {url:search,checkedAt:"2027-01-02T11:10:00.088Z",digest:"a211c94117bd77dbced24adf4175bd15cf4697aee16295bede411d9fff0dc5e7",proof:"Active exact public rental object 1815 (Knapstad school swimming hall) describes two changing rooms, 10×12.5 m pool, universal design. Separately listed active public object 2504 activity room for strength/fitness at Knapstadhallen, 1628 sports hall, 2117 social/kiosk room rented as meeting room with tables, chairs and basic kitchen/coffee; not swimming hall service."}
 ],
 gallery:[{url:"https://prokomsaas.blob.core.windows.net/bookup/Private/npanfqnitu/Inngang%20sv%C3%B8mmehall%20Knapstad_fdbc20.jpg",source:"https://www.bookup.no/utleie/Index/1815",bytes:511200,sha256:"88ac525c7dc9612f7afa6573db03c5900630ee5ecd89f12f9f084663bbc9dac3"}],
 facts:{
 accessible:{available:true,url:rental,guidance:"Indre Østfold kommunes utleiebeskrivelse for selve Knapstad svømmehall oppgir universell utforming. Bildet av bassenginngangen viser rampe med rekkverk. Kommunen godtar dessuten ledsagerbevis. Avklar konkret stigning, terskel, garderobetilgang og eventuell bassengheis med badet før besøk."},
 gym:{available:false,url:rental,guidance:"Kommunens utleieoversikt skiller svømmehallen med basseng og to garderober fra Knapstadhallens separat utleide aktivitetsrom for styrke og trim. Treningsrom inngår ikke i ordinært folkebad; gjelder ikke særskilt leie av idrettslokaler. Ny kontroll senest 30. juni 2027."},
 cafe:{available:false,url:rental,guidance:"Kommunens utleieoversikt skiller svømmehallen fra Knapstadhallens separat utleide sosiale rom/kiosk, beskrevet som møterom med bord, stoler og enkel kjøkken/kaffemulighet. Det er ikke en ordinær kafé- eller kiosktjeneste i dokumentert folkebadtilbud. Gjelder ikke eventuelt salg på særskilte arrangementer. Ny kontroll senest 30. juni 2027."}
 }},
 {sectionId:"no-nordlysbadet",website:nord,directory:"https://badelandene.no/badeland/",checkedAt,
 destination:["Nordlysbadet","Nordlysbadet","5601","Nordlysbadet","Markedsgata 27, 9600 Alta","indoor",false],location:[69.966,23.269],seedPools:nordSeed,pools:[...nordSeed,["Strømningskanal","leisure",undefined],["Iskulp i velværeavdeling","leisure",undefined],["Utendørs stamp","leisure",undefined]],
 witnesses:[
 {url:nord,checkedAt:"2027-01-02T11:08:34.705Z",digest:"26617cb87fa815843d699df0918240bcc419f0a3e52ddeed78d7f88d7dffba2d",proof:"Current operator: two flex changing rooms for families and persons unable to use conventional changing rooms; accepts companion cards."},
 {url:nord+"om-oss/",checkedAt:"2027-01-02T11:08:34.713Z",digest:"c64dcbf464ea620a50b0dacecf3a7e5980b4adec5f2efa4deca4198bbf8bb894",proof:"Current operator confirms adjustable-floor teaching pool and two neutral flex changing rooms."},
 {url:ad,checkedAt:"2027-01-02T11:08:34.968Z",digest:"19ef6b25f8a84e4860f797e2021613bbc207d2aae454e212567cc31af0675691",proof:"2011 opening-era operator advertisement published by local club; precisely identifies Markedsgata 27 and dedicated accessible changing rooms and lift; visually verified p15."},
 {url:tour+"pano.xml",checkedAt:"2027-01-02T11:10:51.097Z",digest:"a145e29c993465a66b3e507a12162c17308d08f6d338df6d2582a13402d0ed16",proof:"Currently linked operator virtual tour with January 2023 interior captures and flex changing-room hotspot; ordinary changing floor below lobby."},
 {url:wfs,checkedAt:"2027-01-02T11:08:50.928Z",digest:"b490bbcb92033b7f7d5ae8ea5ee08a1365a937572358aee16cca7035154a2768",proof:"Kartverket surveyed exact entrance last changed 18 July 2022 (UUID 3c3745ce-fa15-430b-9962-91e6525ce948): 86cm semi-automatic door, 2cm threshold, no steps, manual wheelchair inaccessible, powered wheelchair and sight partially accessible. Exact entrance photograph bears Nordlysbadet name."}
 ],
 gallery:[{url:"https://data.kartverket.no/tilgjengelighet/tilgjengelighet/2012-788.jpg",source:wfs,bytes:235160,sha256:"e04e15dd9a29cc50c2a64ae264e8467fcc12516d43a534ec5b9e9f0951259c26"}],
 facts:{accessible:{available:true,url:nord,guidance:"Nordlysbadet oppgir flexigarderober, hev-/senkbart opplæringsbasseng og ledsagerbevis. Handicapgarderober og heis var dokumentert ved åpningen. Kartverkets inngangskartlegging (sist endret i 2022) vurderte manuell rullestol som ikke tilgjengelig og elektrisk som delvis tilgjengelig. Dette er delvis tilrettelegging, ikke garanti om selvstendig adgang; avklar dagens heis, alternativ dør, assistanse og adgang ned i vannet med resepsjonen."}}
 },
 {sectionId:"no-kinsarvik-folkebading",website:kin,directory:kin,checkedAt,
 destination:["Kinsarvik folkebading","Ullensvang kommune","4618","Kinsarvik folkebading","Sandvikevegen 16, 5780 Kinsarvik","indoor",false],location:[60.37370900788144,6.719639803430739],seedPools:[],pools:[["Opplæringsbasseng","teaching",12]],width:8,
 witnesses:[
 {url:kin,checkedAt:"2027-01-02T11:10:24.265Z",digest:"cb6e85f1157bddf82d64ff0ef122dd9a0dd988a7c5af2d43d088fa2b351f3d7a",proof:"Current municipal public pool programme at Kinsarvik school."},
 {url:kinSchool,checkedAt:"2027-01-02T11:10:24.124Z",digest:"04caaffd43c79073bd75e0d0d92c5bf90a54cd7e32a1ff5d17d461ab0231cd23",proof:"School explicitly distinguishes its own pool from separately leased Fjordahallen for physical education."},
 {url:"https://data.brreg.no/enhetsregisteret/api/enheter/917463166",checkedAt:"2027-01-02T11:10:23.948Z",digest:"48b5cdce24f9d3f365b9870c5fd8694dd3cf41ce9c1e9a9c3e26c26f3e226f8d",proof:"Separate registered operator Fjordahallen AS at Sandvikevegen 18; pool school at 16."},
 {url:"https://api.kartverket.no/adresser/v1/sok?adressetekst=Sandvikevegen&kommunenummer=4618&treffPerSide=30",checkedAt:"2027-01-02T11:10:23.892Z",digest:"3ffbf9af4dc84bd96dd7afa1600f0b213ac5df6a250c06c7e6a86353d6e6663a",proof:"Distinct official address points 16 and 18, about 94m apart."}
 ],
 facts:{gym:{available:false,url:kinSchool,guidance:"Kinsarvik skule oppgir eige symjebasseng, men leiger den separate Fjordahallen i Sandvikevegen 18 til kroppsøving. Eige treningsrom med treningsutstyr inngår ikkje i ordinær folkebading ved skulen i nr. 16. Gjeld ikkje separat hallaktivitet eller leige. Ny kontroll seinast 30. juni 2027."}}
 }
];
const unknown=v=>v===undefined||same(v,{available:null});
function geom(s,r,seed){const expected=seed?r.seedPools:r.pools,p=s.pools?.map(p=>[p.name,p.kind,p.length]);
 if(!same(s.location,r.location)||!Array.isArray(p)||(s.poolCount!=null&&s.poolCount!==p.length)||s.pools.some(p=>p.depth!==undefined||p.depthMaximum!==undefined))return false;
 if(seed)return same(p,expected);
 if(!same(p,expected)&&!same(p,r.seedPools))return false;
 return !p.length||r.width===undefined||s.pools[0].width===r.width;
}
export function applyAccessScope154(market,f,s,entry,time){
 const r=accessScope154.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r,false)||!geom(entry.section,r,true))return false;
 let changed=false;
 for(const [field,g] of Object.entries(r.facts)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:g.available,source:{url:g.url,checkedAt},validTo,guidance:g.guidance};changed=true;
 }
 return changed;
}
