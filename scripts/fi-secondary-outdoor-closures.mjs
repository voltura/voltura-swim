import {isDeepStrictEqual as same} from "node:util";
import {winterDocument} from "./nordic-winter-document.mjs";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
const from="2026-12-31";
const kerava="https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/maauimala/";
const hyvinkaa="https://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/sveitsin-uimala/";
const leppavaara="https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/leppavaaran-maauimala";
export const secondaryOutdoorSpecs=[
 {host:"fi-keravan-uimahalli",hostName:"Keravan uimahalli",operator:"Keravan kaupunki",code:"245",id:"fi-keravan-maauimala",name:"Keravan maauimala",
  address:"Tuusulantie 45, 04200 Kerava",point:[60.4080332709308,25.0936268633738],
  website:kerava,url:kerava,title:"Maauimala - Kerava",facts:"https://www.kerava.fi/rakentaminen/keravan-maauimalan-peruskorjaus-alkaa-elokuussa/",digest:"41263f478f198d25c02c1fe30328d57d4fd8f9a58016c4a95ce91cb37419f83e",through:"2027-05-31",
  evidence:["Maauimala ei ole käytössä kesällä 2026 peruskorjauksen vuoksi.","Peruskorjaus valmistuu vuoden 2026 lopulla ja maauimala on käytössä kesällä 2027."],
  old:{ongoing:true,text:"Maauimala avataan peruskorjauksen jälkeen kesällä 2027. Tarkka päivä ei ole tiedossa.",url:kerava},
  note:"Keravan maauimala on suljettu peruskorjauksen vuoksi ja seuraava ilmoitettu käyttökausi on kesä 2027. Tarkkaa avauspäivää ei ole ilmoitettu. Sisäuimahalli palvelee erikseen omien aukioloaikojensa mukaan."},
 {host:"fi-leppavaaran-uimahalli",hostName:"Leppävaaran uimahalli",operator:"Espoo",code:"049",id:"fi-leppavaaran-maauimala",name:"Leppävaaran maauimala",
  address:"Veräjäpellonkatu 15, 02650 Espoo",point:[60.2257432278194,24.8036052397832],website:"https://www.espoo.fi/fi/liikunta-ja-luonto",
  url:leppavaara,title:"Leppävaaran maauimala | Espoon kaupunki",facts:"https://api.lipas.fi/v1/sports-places/522580",digest:"96d4c09bdedff0c25c88af08854f4e14213442156e4b8b4d60bfabbf29c0082b",through:"2027-02-28",noCanonical:true,
  evidence:["Maauimala on suljettu Avaamme taas kevätkaudella 2027.","– ma-su suljettu \"Avaamme taas kevätkaudella 2027.\""],
  note:"Leppävaaran maauimala on suljettu. Kaupunki ilmoittaa seuraavaksi kevätkauden 2027; tarkkaa avauspäivää ei ole julkaistu. Sisäuimahallilla on erillinen aukioloaikansa."},
 {host:"fi-hyvinkaan-sveitsin-uimala",hostName:"Hyvinkään Sveitsin uimala",operator:"Hyvinkää",code:"106",id:"fi-hyvinkaan-sveitsin-ulkouimala",name:"Hyvinkään Sveitsin ulkouimala",
  address:"Teerimäenkatu 6, 05900 Hyvinkää",point:[60.6308894624177,24.8326134876299],website:hyvinkaa,url:hyvinkaa,title:"Sveitsin uimala - Hyvinkään kaupunki",facts:"https://api.lipas.fi/v1/sports-places/513016",digest:"ed3f46506b3f970c9aa74cc58be2f11b02598f2acdc3012df7b1580d670d4e86",through:"2027-01-31",coldException:true,
  evidence:["Ulkoaltaat (pl. ulkokylmäallas) on suljettu."],
  note:"Sveitsin ulkouimalan 50 m rata-allas on suljettu. Kaupunki kertoo ulkoaltaiden olevan suljettuina ulkokylmäallasta lukuun ottamatta. Tämä ohjelma koskee vain 50 m ulkoallasta, ei ulkokylmäallasta eikä sisäuimalaa."},
];
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const closure=s=>({from,to:s.through,text:s.note,url:s.url});
function programme(s,source){
  const h=hoursEntry(s.coldException?"50 m ulkoallas":"Yleisöuinti","swim",Array.from({length:7},()=>[]),from,s.through,source);
  h.notes=[s.note];
  return {hours:[h],exceptions:[]};
}
export function secondaryOutdoorRoute(f,now){
  const s=secondaryOutdoorSpecs.find(x=>x.host===f?.id);
  if(!s||f.name!==s.hostName||f.operator!==s.operator||f.municipalityCode!==s.code||f.upcoming||f.sections?.length!==2||
    f.sections[0].id!==s.host||f.sections[0].environment!=="indoor"||dateIn({checkedAt:now})<from||dateIn({checkedAt:now})>s.through)return;
  const p=f.sections[1];
  if(p.id!==s.id||p.name!==s.name||p.address!==s.address||p.website!==s.website||p.environment!=="outdoor"||p.sources?.facts?.url!==s.facts||
    p.location?.length!==2||!p.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-s.point[i])<0.0001)||p.reservationOnly||p.memberSwimming||p.nonPublicAccess||
    s.coldException&&(p.pools?.length!==1||p.pools[0].length!==50||p.pools[0].kind!=="lap"))return;
  return {...s,section:p};
}
export function applySecondaryOutdoorClosure(f,html,checkedAt,digest){
  const now=new Date(checkedAt),s=secondaryOutdoorRoute(f,now);
  if(!s)throw Error("Secondary Finnish outdoor pool identity needs review");
  const p=s.section,h=p.sources?.hours,status=p.sources?.status;
  if(p.holidays?.length||p.exceptions?.length||p.sources?.specialHours||p.sources?.hoursSupplement)throw Error("Independent outdoor timetable needs review");
  const old=h?.url===s.website&&!p.hours.length&&!status&&(!h.checkedAt||checked(h,now))&&same(p.closure,s.old);
  const own=h?.url===s.url&&checked(h,now)&&same(p.hours,programme(s,h).hours)&&same(p.closure,closure(s))&&status?.url===s.url&&checked(status,now);
  if(!old&&!own)throw Error("Existing outdoor programme differs");
  const doc=winterDocument(html);
  if(doc.title!==s.title||doc.digest!==(digest??s.digest)||!s.evidence.every(x=>doc.text.includes(x))||
    !(s.noCanonical?doc.canonical===undefined:typeof doc.canonical==="string"&&new URL(doc.canonical,s.url).href===s.url))
    throw Error("Outdoor pool closure source changed");
  const source={url:s.url,checkedAt};
  p.closure=closure(s);
  Object.assign(p,programme(s,source));
  p.sources={...p.sources,hours:source,status:source};
  return true;
}
