import {saunaDocument,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {hoursEntry,dateIn} from "./finnish-pool-hours-shared.mjs";
import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
const from="2026-12-31";
const origin="https://www.vantaa.fi";
const article=origin+"/fi/ajankohtaista/uutinen/vetokannaksen-talviuimarit-voivat-ostaa-kulkuoikeuden-pukutiloihin-tammikuuksi";
const articleProof="47242a7dbaac254b6b199756077450f185bbc1b3e969d06f40226465b832b294";
const vetokannas={
 id:"fi-vetokannaksen-talviuimapaikka",name:"Vetokannaksen talviuimapaikka",slug:"vetokannaksen-talviuimapaikka",unit:56455,
 address:"Vantaanlaaksontie 3, 01610 Vantaa",point:[60.27001,24.881071],proof:"66174b52640279580b8ea5138a08575a0722ea8b5c261f9b9274d4ca8883ec40",through:"2027-01-31",
 notes:["Kaupungin julkinen talviuintipaikka; avannon ja kylmien pukukoppien aukioloaikoja ei ole vahvistettu.",
   "Avantopumppu ja lämmitysmatot ovat kaupungin joulukuun tiedotteen mukaan epäkunnossa, korjaus viivästynyt. Tarkista ajankohtainen avannon kunto ja turvallinen pääsy ennen uintia.",
   "Pukuhuoneiden tammikuun käyttöoikeuksia myydään, mutta ruoppaustyöt voivat keskeyttää käytön jo tammikuun lopulla. Tarkka ajankohta ei ole tiedossa."],
 notice:"Avantopumppu ja lämmitysmatot epäkunnossa, korjaus viivästynyt. Ruoppaustöiden alkamisajankohta ja mahdollinen tammikuun käyttökatko eivät ole tiedossa. Tarkista ajantasainen tilanne ennen uintia.",
 admission:{title:"Lämmin pukuhuone, tammikuu 2027",prices:["Pukutilan käyttöoikeus 15 € / 30 päivää","Henkilökohtainen avain 31 € (ostetaan omaksi)"],
 terms:["Myynti Myyrmäen uimahallin kassalla 29.12.2026 alkaen. Ruoppaustyöt voivat keskeyttää käytön jo tammikuun loppupuolella; mahdollista käyttökatkoa ei hyvitetä. Ei vahvistettua veden tai pukutilan kellonaikaa."]},
};
const kuusijarvi={
 id:"fi-kuusijarven-talviuimapaikka",name:"Kuusijärven talviuimapaikka",slug:"kuusijarven-talviuimapaikka",unit:44546,
 address:"Kuusijärventie 3, 01260 Vantaa",point:[60.313377,25.114065],proof:"940486f3ae2da299ea02b7e66e92e2f079b1cc0f030a1432cfaf22358154074b",through:"2027-05-15",
 notes:["Kaupungin talviuintipaikan ilmoitettu aukiolo on ympäri vuorokauden. Karhunpesän lämmitettyihin pukutiloihin on erillinen henkilökohtainen avain ja kausimaksu; niiden kellonaikoja ei ole julkaistu.",
   "Talviuintikausi jatkuu 15.5.2027 asti. Esteettömän uimapaikan ja ulkoilureitin rakennustyöt voivat tilapäisesti rajoittaa uintia; tarkista tiedotteet.",
   "Café Kuusijärven erilliset saunapalvelut eivät kuulu kaupungin pukutilan käyttöoikeuteen."],
 notice:"Talviuintia voidaan joutua tilapäisesti rajoittamaan esteettömän uimapaikan ja ulkoilureitin rakennustöiden vuoksi. Tarkkoja rajoitusaikoja ei ole ilmoitettu.",
 admission:{title:"Karhunpesän lämmin pukutila (talvikausi)",prices:["Kausimaksu 55 €","Henkilökohtainen avain 31 € (ostetaan omaksi)","Yli 70-vuotiaat vantaalaiset: käyttöoikeus maksutta, avain tarvitaan"],
 terms:["Avaimen myynti ja käyttöoikeuden päivitys Tikkurilan Vantaa-infossa. Karhunpesässä ei ole suihkuja eikä wc:tä. Erillinen Café Kuusijärven saunapalvelu."]},
};
export const vantaaWaterSpecs=[vetokannas,kuusijarvi];
const url=s=>origin+"/fi/palveluhakemisto/toimipiste/"+s.slug;
const facts=s=>"https://api.hel.fi/servicemap/v2/unit/"+s.unit+"/";
const map=s=>"https://palvelukartta.vantaa.fi/fi/unit/"+s.unit;
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const withoutStamp=({checkedAt:_checkedAt,...fields})=>fields;
function hasVenueLink(html,spec){
  const $=load(html);return $("a[href]").toArray().some(a=>{
    if($(a).closest("[hidden],[aria-hidden=true i],[inert],[style*='display:none'],[style*='display: none']").length)return false;
    try{return new URL($(a).attr("href"),origin).href===url(spec)&&$(a).text().trim()===spec.name;}catch{return false;}
  });
}
function project(spec,source){
  const unknown=()=>Array(7).fill(null),allDay=()=>Array.from({length:7},()=>[{start:0,end:1440}]);
  const kuusi=spec.id===kuusijarvi.id;
  const water={...hoursEntry(kuusi?"Talviuinti (kaupungin uimapaikka)":"Talviuinti (aukiolo vahvistamatta)","swim",kuusi?allDay():unknown(),from,spec.through,source),notes:spec.notes};
  const changing={...hoursEntry(kuusi?"Karhunpesän lämmin pukutila":"Tammikuun lämmin pukuhuone","swim",unknown(),from,spec.through,source),facilityOnly:true,notes:[spec.notes[kuusi?0:2]]};
  const entry=hoursEntry(kuusi?"Kaupungin uimapaikan aukiolo":"Viimeistä sisäänpääsyä ei ole vahvistettu","entry",kuusi?allDay():unknown(),from,spec.through,source);
  const supp={url:article,checkedAt:source.checkedAt};
  return {hours:[water,changing,entry],exceptions:[],hoursSupplement:supp,
    notice:{from,ongoing:true,text:spec.notice,url:kuusi?article:source.url},
    admission:{...spec.admission,url:kuusi?source.url:article,checkedAt:source.checkedAt}};
}
export function vantaaWinterWaterPool(spec,proofs={}){
  const primary=url(spec);
  return {id:spec.id,url:primary,extraUrl:article,reviewedFrom:from,through:spec.through,
    matches(f,s){return f.id===spec.id&&f.name===spec.name&&f.operator==="Vantaan kaupunki"&&f.municipalityCode==="092"&&f.sections.length===1&&f.sections[0]===s&&
      s.id===spec.id&&s.name===spec.name&&s.address===spec.address&&s.website===primary&&s.environment==="outdoor"&&s.sources?.facts?.url===facts(spec)&&same(s.location,spec.point)&&
      !s.closure&&!s.reservationOnly&&!s.memberSwimming&&!s.nonPublicAccess&&!f.upcoming;},
    parse(html,source,key,extra){
      if(key!==spec.id||source.url!==primary||dateIn(source)<from||dateIn(source)>spec.through||saunaDocument(html).digest!==(proofs.main??spec.proof)||
        !extra||!hasVenueLink(extra,spec)||saunaDocument(extra).digest!==(proofs.article??articleProof))throw Error("Vantaa winter public water or access warning needs review");
      return project(spec,source);
    },
    ownsPrevious(s,p,now){
      const h=s.sources?.hours,supp=s.sources?.hoursSupplement;
      return h?.url===primary&&!s.closure&&!s.holidays.length&&!s.sources.specialHours&&(
        !h.checkedAt&&!s.hours.length&&!s.exceptions.length&&!supp||
        checked(h,now)&&supp?.url===article&&checked(supp,now)&&s.hours.every(e=>e.source?.url===primary&&checked(e.source,now))&&saunaTimetableKey(s)===saunaTimetableKey(p));
    },
    applyDetails(_f,s,p){
      const source=p.hours[0].source;
      s.sources.status=spec.id===kuusijarvi.id?p.hoursSupplement:source;
      if(!s.notices.some(n=>same(n,p.notice)))s.notices.push(p.notice);
      if(!s.admission)s.admission=[];
      const existing=s.admission.findIndex(a=>a.title===p.admission.title&&a.url===p.admission.url);
      if(existing===-1)s.admission.push(p.admission);
      else if(same(withoutStamp(s.admission[existing]),withoutStamp(p.admission)))s.admission[existing]=p.admission;
    },
  };
}
export function vantaaWinterWaterSeed(spec,checkedAt,parsed){
  const source={url:url(spec),checkedAt},route=vantaaWinterWaterPool(spec);
  const s={id:spec.id,name:spec.name,website:source.url,environment:"outdoor",address:spec.address,location:spec.point,
    hours:parsed.hours,exceptions:parsed.exceptions,holidays:[],notices:[],pools:[],
    amenities:{sauna:{available:null,note:"Mahdolliset erilliset saunapalvelut eivät ole tämän kaupungin talviuintipaikan palveluja."},hotTub:{available:null},gym:{available:null},classes:{available:null}},
    schedules:[],booking:[],sources:{hours:source,hoursSupplement:parsed.hoursSupplement,facts:{url:facts(spec),checkedAt},visit:source},
    visit:{notes:spec.notes,links:[{title:"Kaupungin talviuintipaikka",url:source.url},{title:"Vantaan ajankohtainen talviuintitiedote",url:article},{title:"Palvelukartan sijainti",url:map(spec)}]},
    admission:[]};
  const facility={id:spec.id,name:spec.name,municipality:"Vantaa",municipalityCode:"092",operator:"Vantaan kaupunki",directory:facts(spec),sections:[s]};
  route.applyDetails(facility,s,parsed);
  return facility;
}
export const vantaaWinterWaterPools=vantaaWaterSpecs.map(spec=>vantaaWinterWaterPool(spec));
