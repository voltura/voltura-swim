import {isDeepStrictEqual as same} from "node:util";
import {winterDocument} from "./nordic-winter-document.mjs";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
const from="2026-12-31";
const impivaara="https://www.turku.fi/impivaaran-uimahalli";
const impivaaraOld="https://www.turku.fi/ajankohtaista/impivaaran-uimahallin-25-metrin-allas-ja-lasten-altaat-avataan-rajatuille-ryhmille";
const tapiolaOld="https://www.espoo.fi/fi/uutiset/2025/06/tapiolan-uimahallin-peruskorjaus-ja-laajennusurakka-on-alkanut";
const urheilupuistoOld="https://www.kouvola.fi/ajankohtaiset/voimassa-olevat-kausi-ja-sarjalipputuotteet-voidaan-siirtaa-uuden-uimahallin-jarjestelmaan/";
const vesihelmiOld="https://www.forssa.fi/uutiset/?newsid=3645&newstitle=Vesihelmen+peruskorjauksen+tilannekatsaus";
export const indoorRenovationSpecs=[
 {id:"fi-impivaaran-uimahalli",name:"Impivaaran uimahalli",operator:"Turku",code:"853",lipas:505819,address:"Uimahallinpolku 4, 20320 TURKU",point:[60.478395665854,22.259722830029],
  website:impivaara,url:impivaara,title:"Impivaaran uimahalli | Turku.fi",digest:"2ddb9443ce5100bb577a0d6aa750fa64af7bb794c578388dca98029697fdbb66",through:"2027-01-31",
  evidence:["Allasalue on suljettu yleisöltä remontin vuoksi helmikuuhun 2027 asti.","allasalue on osittain auki vain rajatuille ryhmille.","Koko uimahalli avataan yleisölle helmikuussa 2027"],
  oldStatus:impivaaraOld,
  previous:[{from:"2026-12-07",to:"2026-12-31",text:"Allasosasto on suljettu yleisöltä. Osa altaista on avoinna rajatuille ryhmille.",url:impivaaraOld},
   {from:"2026-12-07",text:"Allasosasto on suljettu yleisöltä remontin vuoksi vuodenvaihteeseen 2026–2027 asti; tarkkaa avauspäivää ei ole vahvistettu. Osa altaista on avoinna rajatuille ryhmille 7.12. alkaen. Kuntosalit ja kassa ovat avoinna (ma–to 6–20, pe 11–18, la–su 9–17) — nämä eivät ole yleisöuintiaikoja.",url:impivaara}],
  priorNotes:["Kaupunki arvioi avaavansa allasosaston yleisölle vuodenvaihteessa 2026–2027. Tarkkaa päivää ei ole vahvistettu. Kuntosalit ovat avoinna."],
  note:"Yleisöuinti on tauolla remontin vuoksi helmikuuhun 2027 asti. Lastenaltaat ja 25 m allas ovat osittain avoinna rajatuille ryhmille; erikseen ilmoitetut varattavat ryhmä- ja uintivuorot on tarkistettava kaupungilta. Kuntosalit ovat avoinna erikseen. Tarkkaa yleisölle avaamisen päivää ei ole vahvistettu."},
 {id:"fi-tapiolan-uimahalli",name:"Tapiolan uimahalli",operator:"Espoo",code:"049",lipas:606225,address:"Kirkopolku 3, 02100 Espoo",point:[60.1785599767582,24.807201782768587],
  website:tapiolaOld,url:"https://www.espoo.fi/fi/hankkeet/tapiolan-uimahallin-peruskorjaus-ja-laajennus",title:"Tapiolan uimahallin peruskorjaus ja laajennus | Espoon kaupunki",digest:"0b94573de65e554fd45d05564477e900b1d6fb944a34f178c00208181e6a028f",noCanonical:true,through:"2027-12-31",
  evidence:["Kaikki uimahallin tilat sekä ulkoalueet korjataan tai rakennetaan osittain uutena rakenteena","Valmistuminen: alustava arvio kevät 2028"],
  previous:[{text:"Uimahalli on suljettu peruskorjauksen vuoksi. Kaupungin arvioima avaus on vuonna 2028.",url:tapiolaOld},
   {text:"Uimahalli on suljettu peruskorjauksen ja laajennuksen vuoksi (poissa yleisön käytöstä vuodesta 2016). Kaupungin alustava arvio valmistumisesta on kevät 2028; tarkkaa avauspäivää ei ole vahvistettu.",url:tapiolaOld}],
  priorNotes:["Uimahalli on suljettu peruskorjauksen vuoksi. Kaupungin arvioima avaus on vuonna 2028."],
  note:"Uimahalli on suljettu peruskorjauksen ja laajennuksen vuoksi. Hankkeen alustava valmistumisarvio on keväällä 2028; yleisölle avaamisen päivää ei ole ilmoitettu."},
 {id:"fi-urheilupuiston-uimahalli",name:"Urheilupuiston uimahalli",operator:"Kouvola",code:"286",lipas:506004,address:"Palomäenkatu 44, 45100 Kouvola",point:[60.8741742982034,26.7153524297397],
  website:urheilupuistoOld,url:"https://www.kouvola.fi/ajankohtaiset/uuden-uimahallin-rakennustyot-etenevat-kohti-kayttoonottoa-ensi-vuonna/",title:"Uuden uimahallin rakennustyöt etenevät kohti käyttöönottoa ensi vuonna - Kouvolan kaupunki",digest:"8ea3cfd13d816c963aa62ef8e5ceadc929e7ae585b243ce965cd48710c25391d",through:"2027-04-30",
  evidence:["Tavoitteena on, että halli avataan yleisölle kalustuksen ja koekäytön jälkeen toukokuussa 2027."],
  extraUrl:"https://www.kouvola.fi/liikuntatilojen-kayttoaikarajoitukset/",extraTitle:"Liikuntatilojen käyttöaikarajoitukset - Kouvolan kaupunki",extraDigest:"70733345057d258868b6133d7e79a77a9590938c453a945c2f8a8e9e907c9e1a",
  extraEvidence:["Urheilupuiston uimahalli Päivä Auki- sulkuoloaika Muutoksen syy 1.7. – suljettu uuden uimahallin rakennustyöt"],
  previous:[{text:"Uusi uimahalli avataan arviolta keväällä 2027.",url:urheilupuistoOld},
   {text:"Urheilupuiston uimahalli on suljettu peruskorjauksen ja laajennuksen vuoksi. Kaupungin arvion mukaan uusi uimahalli valmistuu keväällä 2027; tarkkaa avauspäivää, aukioloaikoja tai hinnastoa ei ole vielä julkaistu.",url:urheilupuistoOld}],
  priorNotes:["Uusi uimahalli avataan arviolta keväällä 2027.","Uusi uimahalli avataan tavoitteena toukokuussa 2027 (peruskorjaus ja laajennus). Tarkkaa avauspäivää, aukioloaikoja tai hinnastoa ei ole vielä julkaistu."],
  note:"Urheilupuiston uimahalli on suljettu rakennustöiden vuoksi. Uuden uimahallin tavoitteena on avautua yleisölle toukokuussa 2027 kalustuksen ja koekäytön jälkeen; tarkkaa päivää ei ole vahvistettu."},
 {id:"fi-viihdeuimala-vesihelmi",name:"Viihdeuimala Vesihelmi",operator:"Forssa",code:"061",lipas:506023,address:"Eteläinen Puistokatu 2, 30420 Forssa",point:[60.8104592347892,23.6184506866431],
  website:"https://www.vesihelmi.fi/",url:"https://www.forssa.fi/vapaa-aika-ja-matkailu/viihdeuimala-vesihelmi-1102245898/",title:"Vesihelmi | Forssan kaupunki",digest:"24c1bbdacc7fb021e36683436eeb316512275d8e08d962261105420f104a48f9",through:"2027-02-28",
  evidence:["Viihdeuimala Vesihelmi on sulkeutunut 11.5.2025 peruskorjauksen vuoksi.","Peruskorjauksen arvioitu valmistuminen ja viihdeuimalan uudelleen avaaminen tapahtuu maaliskuussa 2027."],
  previous:[{url:vesihelmiOld,text:"Uimahalli on suljettu peruskorjauksen vuoksi. Kaupungin arvioitu avaamisaika on maaliskuu 2027."},
   {from:"2025-05-11",text:"Uimahalli on suljettu peruskorjauksen vuoksi 11.5.2025 alkaen; kaikki palvelut ovat tauolla. Kaupungin tämänhetkinen arvio avaamisesta on maaliskuu 2027; tarkkaa päivää ei ole vahvistettu.",url:"https://www.vesihelmi.fi/"}],
  priorNotes:["Uimahalli on toistaiseksi suljettu peruskorjauksen vuoksi."],
  note:"Viihdeuimala on ollut suljettu peruskorjauksen vuoksi 11.5.2025 alkaen. Kaupungin arvioitu avaamisaika on maaliskuu 2027; tarkkaa avauspäivää ei ole vahvistettu."},
];
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const closure=s=>({from,to:s.through,text:s.note,url:s.url});
function result(s,source){
  const h=hoursEntry("Yleisöuinti","swim",Array.from({length:7},()=>[]),from,s.through,source);
  h.notes=[s.note];
  return {hours:[h],exceptions:[],...(s.extraUrl&&{hoursSupplement:{url:s.extraUrl,checkedAt:source.checkedAt}})};
}
function proof(html,url,title,digest,evidence,noCanonical=false){
  const p=winterDocument(html);
  return p.title===title&&p.digest===digest&&evidence.every(x=>p.text.includes(x))&&(noCanonical?p.canonical===undefined:typeof p.canonical==="string"&&new URL(p.canonical,url).href===url);
}
export function indoorRenovationPool(s,digests={}){
  return {id:s.id,url:s.url,extraUrl:s.extraUrl,through:s.through,
    matches(f,p){return f.id===s.id&&f.name===s.name&&f.operator===s.operator&&f.municipalityCode===s.code&&f.sections.length===1&&f.sections[0]===p&&p.id===s.id&&p.name===s.name&&p.website===s.website&&p.address===s.address&&p.environment==="indoor"&&p.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/"+s.lipas&&p.location?.length===2&&p.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-s.point[i])<0.0001)&&!f.upcoming&&!p.reservationOnly&&!p.memberSwimming&&!p.nonPublicAccess;},
    parse(html,source,key,extra){if(key!==s.id||source.url!==s.url||dateIn(source)<from||dateIn(source)>s.through||!proof(html,s.url,s.title,digests.main??s.digest,s.evidence,s.noCanonical)||s.extraUrl&&(!extra||!proof(extra,s.extraUrl,s.extraTitle,digests.extra??s.extraDigest,s.extraEvidence)))throw Error("Current indoor renovation closure needs review");return result(s,source);},
    ownsPrevious(p,r,now){
      const h=p.sources?.hours,extra=p.sources?.hoursSupplement,status=p.sources?.status;
      if(p.holidays?.length||p.exceptions?.length||p.sources?.specialHours)return false;
      if(h?.url===s.website&&!p.hours.length&&!extra&&(!h.checkedAt||checked(h,now))&&s.previous.some(c=>same(p.closure,c))&&(!s.oldStatus?!status:status?.url===s.oldStatus&&checked(status,now)))return true;
      return h?.url===s.url&&checked(h,now)&&same(p.hours,result(s,h).hours)&&same(p.closure,closure(s))&&status?.url===s.url&&checked(status,now)&&same(r.exceptions,[])&&(!s.extraUrl?!extra:extra?.url===s.extraUrl&&checked(extra,now));
    },
    visitor(p,source){const visit={...p.visit,notes:[...new Set([...(p.visit?.notes??[]).filter(n=>!s.priorNotes.includes(n)),s.note])],links:p.visit?.links??[]};
      return {fields:{closure:closure(s),visit},sources:{status:source,visit:source}};},
  };
}
export const currentIndoorRenovationPools=indoorRenovationSpecs.map(s=>indoorRenovationPool(s));
