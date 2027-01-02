import {isDeepStrictEqual as same} from "node:util";
import {winterDocument} from "./nordic-winter-document.mjs";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
import {saariselkaGuestEvidence,saariselkaRenovationDigest,saariselkaRenovationUrl} from "./fi-saariselka-hotel-sauna-ticket.mjs";
const from="2026-12-31";
const saar=saariselkaRenovationUrl;
const saarOldNote="Kylpylä ja saunat ovat suljettuina toistaiseksi peruskorjauksen vuoksi. Hotelli tiedottaa avaamisajankohdasta aikataulun tarkentuessa. Aurora Spa -hoito-osasto toimii erikseen omissa hoitotiloissaan; hoidot eivät ole uintia.";
const rauhaOld="https://visittampere.fi/artikkelit/tampereen-kuumimmat-yleiset-saunat/";
const rauhaNews="https://rauhaniemi.net/rauhaniemen-kansankylpylan-paivittyva-remonttitiedote/";
const yyteriOld="https://virkistyshotelli.fi/virkistyshotelli-yyteri-on-suljettu-toistaiseksi/";
export const spaSaunaClosureSpecs=[
 {id:"fi-holiday-club-saariselan-kylpyla",name:"Holiday Club Saariselän kylpylä",operators:["","Holiday Club"],code:"148",facts:"https://api.lipas.fi/v1/sports-places/505734",address:"Saariseläntie 7, 99830 Saariselkä",point:[68.4201893865038,27.4188864995769],environment:"indoor",
  website:saar,url:saar,title:"Holiday Club Saariselän peruskorjaus etenee | Holiday Club",digest:saariselkaRenovationDigest,through:"2027-01-31",
  evidence:[...saariselkaGuestEvidence,"Aurora Spa -hoito-osasto palvelee normaalisti omissa hoitotiloissaan."],
  previous:[{text:"Kylpylä ja saunat ovat toistaiseksi suljettuina remontin vuoksi.",url:saar},
   {from:"2026-04-19",text:"Kylpylä ja saunat ovat suljettuina peruskorjauksen vuoksi 19.4.2026 alkaen. Holiday Clubin arvioitu valmistumisaika on kevät 2027; tarkkaa avauspäivää ei ole ilmoitettu. Aurora Spa -hoito-osasto palvelee normaalisti.",url:saar}],
  priorNotes:["Kylpylä ja saunat ovat toistaiseksi suljettuina remontin vuoksi.",saarOldNote],
  priorGeneratedNote:saarOldNote,
  note:"Kylpylän altaat ovat suljettuina toistaiseksi peruskorjauksen vuoksi; hotelli tiedottaa avaamisajankohdasta aikataulun tarkentuessa. Hotellivieraiden sauna-, pesu- ja pukuhuonetilat avattiin 18.12.2026; hotellivieraille saunat päivittäin klo 16–21, 10 €/henkilö, ei uintia. Ulkopuolisten saunavuoroja ei ole vahvistettu. Aurora Spa -hoito-osasto palvelee erikseen; hoidot eivät ole uintia."},
 {id:"fi-rauhaniemen-kansankylpyla-tampere",name:"Rauhaniemen kansankylpylä",operators:["","TaTU Tampere Ry"],code:"837",facts:rauhaOld,address:"Rauhaniementie 24, Tampere",environment:"indoor",
  website:rauhaOld,url:"https://rauhaniemi.net/",title:"Etusivu - Rauhaniemen kansankylpylä",digest:["db3774c88a3494e9536275adbc82628fcef53b4d26d6776933dfe356313c9752","26ac5271cf2eb246d07bca6c0a7fb066b0da1ccbf1af2abca71558b8eb1103e4"],through:"2027-02-28",saunaOnly:true,
  evidence:["Rauhaniemen Kansankylpylä on sulkeutunut remontin vuoksi!","Maanantai – perjantai: Suljettu Lauantai: Suljettu Sunnuntai: Suljettu"],
  extraUrl:rauhaNews,extraTitle:"Rauhaniemen kansankylpylä on sulkeutunut remontin ajaksi 22.3.2026 alkaen - Rauhaniemen kansankylpylä",extraDigest:["87cd49964130a8f7d76a847a49ef01f1af44d154845e5847d402d9a1ca3069f1","43fa5eda748356f0760b7ac8e3862c6035e89cfb0d9861c740bec280ce57b2d8"],
  extraEvidence:["Tavoitteena on, että uudistunut kokonaisuus valmistuu maaliskuussa 2027","jonka jälkeen rakennus päästään kalustamaan ja ottamaan käyttöön."],
  previous:[{text:"Saunat on suljettu remontin vuoksi. Arvioitu avaus on keväällä 2027.",url:rauhaOld}],
  priorNotes:["Saunat on suljettu remontin vuoksi. Arvioitu avaus on keväällä 2027.","Suljettu remontin vuoksi 22.3.2026 alkaen; avautumispäivää ei ole julkaistu (tarkistettu 12.12.2026)."],
  note:"Rauhaniemen kansankylpylän saunat on suljettu remontin vuoksi 22.3.2026 alkaen. Rakennustöiden valmistumistavoite on maaliskuu 2027, jonka jälkeen seuraavat kalustus ja käyttöönotto. Saunan tarkkaa avauspäivää ei ole vahvistettu; tämä ei ole erillisen uimarannan aukiolotieto."},
 {id:"fi-virkistyshotelli-yyteri",name:"Virkistyshotelli Yyteri",operators:[""],code:"609",facts:"https://api.lipas.fi/v1/sports-places/505783",address:"Sipintie 1, 28840 Pori",point:[61.5703930238122,21.5170527042159],environment:"mixed",
  website:"https://virkistyshotelli.fi/spa/",url:"https://virkistyshotelli.fi/",title:"Virkistyshotelli Yyteri - Tervetuloa Raikastumaan & Rakastumaan",digest:"35c5bf4107dd704fb1b015c5f083701204fdb87b633971783638a61acdf85c51",through:"2027-01-31",
  evidence:["Virkistyshotelli Yyteri on suljettu toistaiseksi","Hotelli sulkee ovensa toistaiseksi alkaen 2.3.2025","Kylpylä ja Kuntosali suljettu toistaiseksi"],
  extraUrl:"https://www.visitpori.fi/?service-card=virkistyshotelli-yyteri",extraTitle:"Virkistyshotelli Yyteri / Suljettu toistaiseksi - Visit Pori | Porin matkailuneuvonta",extraDigest:"b8c8668403f1da406962a8925951edd90bb03340f6ee63009bfb5a8533475998",
  extraEvidence:["Hotelli on suljettu toistaiseksi 2.3.2025 alkaen, jolloin kaikki hotellin toiminnot ovat tauolla."],
  oldStatus:yyteriOld,
  previous:[{text:"Virkistyshotelli Yyteri ja Kylpylä Merenneito ovat suljettuina toistaiseksi remontin vuoksi. Hotelli ei ole vahvistanut avaamisajankohtaa; aiempi arvio kesästä 2026 ei ole toteutunut julkaistuna aukiolona.",url:yyteriOld}],
  priorNotes:["Virkistyshotelli Yyteri ja Kylpylä Merenneito ovat suljettuina toistaiseksi remontin vuoksi. Hotelli ei ole vahvistanut avaamisajankohtaa; aiempi arvio kesästä 2026 ei ole toteutunut julkaistuna aukiolona."],
  note:"Virkistyshotelli Yyteri ja Kylpylä Merenneito ovat suljettuina toistaiseksi. Hotellin oma sivu ja Visit Porin palvelukuvaus vahvistavat tauon. Uutta avaamisajankohtaa ei ole vahvistettu."},
];
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const closure=(s,note=s.note)=>({from,to:s.through,text:note,url:s.url});
function result(s,source,note=s.note){
  const h=hoursEntry(s.saunaOnly?"Yleinen saunavuoro":"Kylpylä","swim",Array.from({length:7},()=>[]),from,s.through,source);
  h.notes=[note];
  if(s.saunaOnly)h.facilityOnly=true;
  return {hours:[h],exceptions:[],...(s.extraUrl&&{hoursSupplement:{url:s.extraUrl,checkedAt:source.checkedAt}})};
}
function proof(html,url,title,digest,evidence){
  const p=winterDocument(html);
  return p.title===title&&[].concat(digest).includes(p.digest)&&evidence.every(x=>p.text.includes(x))&&typeof p.canonical==="string"&&new URL(p.canonical,url).href===url;
}
export function spaSaunaClosurePool(s,digests={}){
  return {id:s.id,url:s.url,extraUrl:s.extraUrl,through:s.through,
    matches(f,p){return f.id===s.id&&f.name===s.name&&s.operators.includes(f.operator??"")&&f.municipalityCode===s.code&&f.sections.length===1&&f.sections[0]===p&&p.id===s.id&&p.name===s.name&&p.website===s.website&&p.address===s.address&&p.environment===s.environment&&p.sources?.facts?.url===s.facts&&(!s.point?!p.location:p.location?.length===2&&p.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-s.point[i])<0.0001))&&!f.upcoming&&!p.reservationOnly&&!p.memberSwimming&&!p.nonPublicAccess;},
    parse(html,source,key,extra){if(key!==s.id||source.url!==s.url||dateIn(source)<from||dateIn(source)>s.through||!proof(html,s.url,s.title,digests.main??s.digest,s.evidence)||s.extraUrl&&(!extra||!proof(extra,s.extraUrl,s.extraTitle,digests.extra??s.extraDigest,s.extraEvidence)))throw Error("Current spa/sauna closure needs review");return result(s,source);},
    ownsPrevious(p,r,now){
      const h=p.sources?.hours,extra=p.sources?.hoursSupplement,status=p.sources?.status;
      if(p.holidays?.length||p.exceptions?.length||p.sources?.specialHours)return false;
      if(h?.url===s.website&&!p.hours.length&&!extra&&(!h.checkedAt||checked(h,now))&&s.previous.some(c=>same(p.closure,c))&&(!s.oldStatus?!status:status?.url===s.oldStatus&&checked(status,now)))return true;
      return h?.url===s.url&&checked(h,now)&&[s.note,s.priorGeneratedNote].filter(Boolean).some(note=>same(p.hours,result(s,h,note).hours)&&same(p.closure,closure(s,note)))&&status?.url===s.url&&checked(status,now)&&same(r.exceptions,[])&&(!s.extraUrl?!extra:extra?.url===s.extraUrl&&checked(extra,now));
    },
    visitor(p,source){const visit={...p.visit,notes:[...new Set([...(p.visit?.notes??[]).filter(n=>!s.priorNotes.includes(n)),s.note])],links:p.visit?.links??[]};
      return {fields:{closure:closure(s),visit},sources:{status:source,visit:source}};},
  };
}
export const currentSpaSaunaClosurePools=spaSaunaClosureSpecs.map(s=>spaSaunaClosurePool(s));
