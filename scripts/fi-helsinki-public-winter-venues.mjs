import {saunaDocument,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {hoursEntry,dateIn} from "./finnish-pool-hours-shared.mjs";
import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
const from="2026-12-31";
const city="https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/talviuintipaikat";
const cityProof="9ca916671a652c005d659126e9af87efd4c4c596b676bee67df4855a1d98808b";
export const helsinkiWinterSpecs=[
 {id:"fi-aurinkolahden-talviuintipaikka-helsinki",name:"Aurinkolahden talviuintipaikka",operator:"Big Kapa Oy",address:"Lohikallionranta 31, 00990 Helsinki",point:[60.20202531649139,25.159802602005676],
  facts:"https://api.lipas.fi/v2/sports-sites/609503",map:"https://www.lipas.fi/liikuntapaikat/609503",url:"https://aurinkolahti.fi/talviuinti",proof:"fea58e1e2c49e31b1ff199ea7320b4634b392229d9bc22d79ca2e0b130676908",cityLink:"https://aurinkolahti.fi/talviuinti",cityLabel:"Aurinkolahden talviuinti",through:"2027-04-30",
  note:"Kausi 1.10.2026–30.4.2027. Ranneke ostetaan K-Marketin kassalta; vanhan rannekkeen uudelleenaktivointi 24 tunnin sisällä ostosta. Aktivointiaika ei ole uintiaika. Talviuintijäsenyys ei sisällä saunaa. LIPASin uintilaiturin sijaintitieto ja toimijan nykyinen vierailuosoite voivat erota toisistaan.",
  admission:{title:"Talviuintikausi 2026–2027",prices:["Kausimaksu 55 €","Rannekepantti 5 €"],terms:["Rannekepantti palautetaan palautettaessa ranneke. Talviuintijäsenyys ei sisällä saunaa. Kertalipun hintaa tai kellonaikaa ei ole vahvistettu."]}},
 {id:"fi-munkkiniemen-talviuintipaikka-helsinki",name:"Munkkiniemen talviuintipaikka",operator:"Munkkiniemen Avantouimarit ry",address:"Munkkiniemenranta 44, 00330 Helsinki",point:[60.20044,24.857698],
  facts:"https://api.hel.fi/servicemap/v2/unit/41264/",map:"https://palvelukartta.hel.fi/fi/unit/41264",url:"https://www.munkkiniemenavantouimarit.com/hae-j%C3%A4seneksi",proof:"9132b4cb426d8f577c4850b2556283479296fd1cb13548d2dae891a57c7bfa1c",cityLink:"https://liikunta.hel.fi/fi/paikat/tprek:41264",cityLabel:"Munkkiniemen talviuintipaikka",through:"2027-05-27",noSauna:true,
  note:"Seuran nykyinen kausi 1.10.2026–27.5.2027. Jäsenhakemukset käsitellään saapumisjärjestyksessä, kun paikkoja vapautuu. Palvelukartta ilmoittaa erilliset lämpimät pukutilat naisille ja miehille, ei saunaa. Pukutilojen kellonaikaa ei ole julkaistu.",
  admission:{title:"Seuran jäsenyys, kausi 2026–2027",prices:["Kausimaksu 100 €","Liittymismaksu 90 € (sisältää rannekkeen 10 €)"],terms:["Jäsenpaikat hakujärjestyksessä, vapaita paikkoja ei ole vahvistettu. Kertalipun hintaa tai kellonaikaa ei ole vahvistettu."]}},
 {id:"fi-vartiokylan-talviuintipaikka-helsinki",name:"Vartiokylän talviuintipaikka",operator:"Vartiokylän Ranta- ja Venekerho",address:"Varjakanvalkama 21 A, 00950 Helsinki",point:[60.21485,25.118338],
  facts:"https://api.hel.fi/servicemap/v2/unit/72031/",map:"https://palvelukartta.hel.fi/fi/unit/72031",url:"https://www.vrvk.fi/talviuinti-2024-2025",proof:"20f9d66c4f9afcf25cb35ad46b7a0fa8696839072b9eba02868e8d1834d2b544",cityLink:"https://liikunta.hel.fi/fi/paikat/tprek:72031",cityLabel:"Vartiokylänrannan talviuintipaikka",through:"2027-04-30",changing:true,
  // Current native ISO-8859-1 article decoded by the existing source reader;
  // exact same seasonal €55 bracelet and changing-room-only timetable,
  // corroborated by the unchanged exact current municipal public list.
  currentProof:{checkedAt:"2027-01-01T22:43:31.208Z",digest:"1e6d9674bec1a95c01459075e04cc2bca022a9a9641881674fcb6ad30fcc3eba"},
  note:"Kausi lokakuusta 2026 30.4.2027 asti. Lämmin pukukoppi avoinna päivittäin klo 6–21 kausirannekkeella; alueelta poistuttava klo 21. Pukukopin aukioloa ei tulkita veden varsinaiseksi aukioloajaksi.",
  admission:{title:"Talviuintikausi 2026–2027",prices:["Kausimaksu 55 € (sisältää rannekkeen)"],terms:["Ilmoittaudu etukäteen, maksa kortilla rannekkeen noudon yhteydessä. Ensikertalaisille turvaohjeistus. Kertalipun hintaa tai kellonaikaa ei ole vahvistettu."]}},
];
const publicNote="Helsingin kaupungin joulukuussa 2026 päivittämä luettelo ilmoittaa, että tässä talviuintipaikassa on kertamaksullista uintia kaudella 2026–2027. Tarkkaa kertavuoron kellonaikaa tai hintaa ei ole vahvistettu toimijan nykyisellä sivulla.";
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const withoutStamp=({checkedAt:_checkedAt,...fields})=>fields;
function hasPublicLink(html,spec){
  const $=load(html),heading=$("h2").filter((_,h)=>$(h).text().trim()==="Talviuintia kertamaksulla");
  if(heading.length!==1||heading.closest("[hidden],[aria-hidden=true i],[inert],[style*='display:none'],[style*='display: none']").length)return false;
  const panel=heading.nextUntil("h2,h3");
  return /Talvella 2026–2027 pääset uimaan kertamaksulla/u.test(panel.text())&&panel.find("a[href]").toArray().some(a=>
    !$(a).closest("[hidden],[aria-hidden=true i],[inert],[style*='display:none'],[style*='display: none']").length&&$(a).attr("href")===spec.cityLink&&$(a).text().trim().startsWith(spec.cityLabel));
}
function project(spec,source){
  const unknown=()=>Array(7).fill(null),supp={url:city,checkedAt:source.checkedAt};
  const water={...hoursEntry("Kertamaksullinen talviuinti (kellonaika vahvistamatta)","swim",unknown(),from,spec.through,supp),notes:[publicNote]};
  const changing={...hoursEntry("Lämmin pukutila (kausikäyttö)","swim",spec.changing?Array.from({length:7},()=>[{start:360,end:1260,restricted:true,note:"Kausirannekkeella"}]):unknown(),from,spec.through,source),facilityOnly:true,notes:[spec.note]};
  const entry=hoursEntry("Viimeistä sisäänpääsyä ei ole vahvistettu","entry",unknown(),from,spec.through,source);
  return {hours:[water,changing,entry],exceptions:[],hoursSupplement:supp,admission:{...spec.admission,url:source.url,checkedAt:source.checkedAt}};
}
export function helsinkiWinterWaterPool(spec,proofs={}){
  return {id:spec.id,url:spec.url,extraUrl:city,reviewedFrom:from,through:spec.through,
    matches(f,s){return f.id===spec.id&&f.name===spec.name&&f.operator===spec.operator&&f.municipalityCode==="091"&&f.sections.length===1&&f.sections[0]===s&&
      s.id===spec.id&&s.name===spec.name&&s.address===spec.address&&s.website===spec.url&&s.environment==="outdoor"&&s.sources?.facts?.url===spec.facts&&same(s.location,spec.point)&&
      !s.closure&&!s.reservationOnly&&!s.memberSwimming&&!s.nonPublicAccess&&!f.upcoming;},
    parse(html,source,key,extra){
      const reviewedProof=spec.id==="fi-vartiokylan-talviuintipaikka-helsinki"&&
        spec.url==="https://www.vrvk.fi/talviuinti-2024-2025"&&spec.currentProof&&
        Date.parse(source.checkedAt)>=Date.parse(spec.currentProof.checkedAt)
        ?spec.currentProof.digest:spec.proof;
      if(key!==spec.id||source.url!==spec.url||dateIn(source)<from||dateIn(source)>spec.through||saunaDocument(html).digest!==(proofs.main??reviewedProof)||
        !extra||!hasPublicLink(extra,spec)||saunaDocument(extra).digest!==(proofs.city??cityProof))throw Error("Helsinki public day admission or operator season needs review");
      return project(spec,source);
    },
    ownsPrevious(s,p,now){
      const h=s.sources?.hours,supp=s.sources?.hoursSupplement;
      return h?.url===spec.url&&!s.closure&&!s.holidays.length&&!s.sources.specialHours&&(
        !h.checkedAt&&!s.hours.length&&!s.exceptions.length&&!supp||
        checked(h,now)&&supp?.url===city&&checked(supp,now)&&s.hours.every(e=>[spec.url,city].includes(e.source?.url)&&checked(e.source,now))&&saunaTimetableKey(s)===saunaTimetableKey(p));
    },
    applyDetails(_f,s,p){
      if(!s.admission)s.admission=[];
      const i=s.admission.findIndex(a=>a.title===p.admission.title&&a.url===p.admission.url);
      if(i===-1)s.admission.push(p.admission);
      else if(same(withoutStamp(s.admission[i]),withoutStamp(p.admission)))s.admission[i]=p.admission;
    },
  };
}
export function helsinkiWinterWaterSeed(spec,checkedAt,p){
  const source={url:spec.url,checkedAt},route=helsinkiWinterWaterPool(spec),s={id:spec.id,name:spec.name,website:spec.url,environment:"outdoor",address:spec.address,location:spec.point,
    hours:p.hours,exceptions:p.exceptions,holidays:[],notices:[],pools:[],
    amenities:{sauna:spec.noSauna?{available:false,source:{url:spec.facts,checkedAt}}:{available:null},hotTub:{available:null},gym:{available:null},classes:{available:null}},
    schedules:[],booking:[],sources:{hours:source,hoursSupplement:p.hoursSupplement,facts:{url:spec.facts,checkedAt},visit:source},
    visit:{notes:[publicNote,spec.note],links:[{title:"Toimijan talviuintisivu",url:spec.url},{title:"Helsingin julkiset kertamaksulliset talviuintipaikat",url:city},{title:"Virallinen sijaintitieto",url:spec.map}]},
    admission:[]};
  const f={id:spec.id,name:spec.name,municipality:"Helsinki",municipalityCode:"091",operator:spec.operator,directory:spec.facts,sections:[s]};
  route.applyDetails(f,s,p);return f;
}
export const helsinkiWinterWaterPools=helsinkiWinterSpecs.map(spec=>helsinkiWinterWaterPool(spec));
