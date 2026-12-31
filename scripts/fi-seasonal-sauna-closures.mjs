import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { hoursEntry, dateIn } from "./finnish-pool-hours-shared.mjs";

const reviewed="2026-12-31";
const islandExceptions=["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06"].map(day=>({from:day,to:day,kind:"entry",intervals:[]}));
const specs=[
  {id:"fi-lonnan-sauna",name:"Lonnan sauna",operator:"",code:"091",address:"Lonnan saari, Helsinki",environment:"indoor",reserved:true,
    url:"https://www.lonna.fi/info/",website:"https://www.lonna.fi/saaren-palvelut/sauna/",from:reviewed,to:"2027-04-30",
    title:"Ota yhteyttä / aukioloajat | Lonna",digest:"7e2605963e575383188d9f16778de19abded12a812b5981e5528a64c1b52c585",
    evidence:["Lonnan saari avautuu taas toukokuussa 2027, tervetuloa!", "SAUNA Suljettu talveksi"],
    text:"Lonnan sauna on suljettu talveksi. Lonnan saari avautuu toukokuussa 2027, mutta saunan tarkkaa avauspäivää ei ole ilmoitettu."},
  {id:"fi-mallassauna-oulu",name:"Mallassauna",operator:"Hailuodon Panimo",code:"564",address:"Pikisaarentie 15, 90100 Oulu",environment:"mixed",reserved:false,
    url:"https://mallassauna.fi/",website:"https://mallassauna.fi/",from:"2026-12-24",to:"2027-01-01",
    title:"Mallassauna – Olutravintola Oulun Pikisaaressa",digest:"afde8928e2f30f320ccb53de1de193a247f58e0df4446ec1c9006acec7d7ee59",
    evidence:["Mallassaunan rauhoittuu joulun viettoon 24.12.2026–1.1.2027."],
    text:"Mallassauna on joulutauolla 24.12.2026–1.1.2027. Saunakohtaisia normaaleja aukioloaikoja ei ole vahvistettu."},
  ...[
    ["fi-pihlajasaaren-aalto-sauna-helsinki","Aalto-sauna (Pihlajasaari)","Itäinen Pihlajasaari, Helsinki","Aalto-sauna on Itäisellä Pihlajasaarella sijaitseva"],
    ["fi-pihlajasaaren-rantasauna-helsinki","Rantasauna (Pihlajasaari)","Pihlajasaari, Helsinki","Pieni rantasauna on Pihlajasaaren etelärannalla sijaitseva"],
  ].map(([id,name,address,identity])=>({id,name,address,operator:"Helsingin kaupunki",code:"091",environment:"indoor",reserved:true,
    url:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari",
    website:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari",
    from:reviewed,to:"2027-01-31",label:"Vuokrasauna",exceptions:islandExceptions,
    title:"Pihlajasaari | Helsingin kaupunki",digest:"756b37fd125a360f27bebf7613f14ba23c3487cffc61f281a51035c38f346c9e",
    evidence:[identity,"Saunat ovat käytössä kesäkaudella. Saunavuorot tulevat varattavaksi Varaamo-palveluun vuosittain maalis-huhtikuussa. Tarkemmat ajankohdat julkaistaan Varaamossa niiden varmistuttua."],
    text:"Vuokrasauna on käytössä vain kesäkaudella. Varaamo julkaisee varausajankohdat maalis–huhtikuussa; vuoden 2027 tarkkoja saunavuoroja ei ole vahvistettu."})),

];
function closure(spec) {return {from:spec.from,to:spec.to,text:spec.text,url:spec.url};}
function programme(spec,source) {return {hours:[hoursEntry(spec.label??"Yleinen saunavuoro","swim",Array.from({length:7},()=>[]),spec.from,spec.to,source)],exceptions:spec.exceptions??[]};}
export const seasonalSaunaClosurePools=specs.map(spec=>({
  id:spec.id,url:spec.url,through:spec.to,
  matches(f,s) {
    return f.id===spec.id && f.name===spec.name && (f.operator??"")===spec.operator && f.municipalityCode===spec.code &&
      f.sections.length===1 && s.id===spec.id && s.name===spec.name && s.address===spec.address && s.website===spec.website &&
      s.environment===spec.environment && Boolean(s.reservationOnly)===spec.reserved && !s.memberSwimming && !s.nonPublicAccess && !f.upcoming;
  },
  parse(html,source,id) {
    const day=dateIn(source);
    if(id!==spec.id || source.url!==spec.url || day<reviewed || day>spec.to ||
      load(html)("[role=alert],meta[http-equiv=refresh i]").length) throw Error("Seasonal sauna closure identity/edition changed");
    const a=reviewedArticleFingerprint(html,spec.url);
    if(a.digest!==spec.digest || a.title!==spec.title || !spec.evidence.every(x=>a.text.includes(x))) throw Error("Seasonal sauna closure notice changed");
    return programme(spec,source);
  },
  ownsPrevious(s,result,now) {
    if(s.holidays?.length||!same(s.exceptions??[],spec.exceptions??[])||s.sources.hoursSupplement||s.sources.specialHours) return false;
    const h=s.sources.hours;
    if(h?.checkedAt==="" && h.url===spec.website && !s.hours.length &&
       !s.closure && !s.sources.status) return true;
    return h?.url===spec.url && Date.parse(h.checkedAt)<=+new Date(now) &&
      same(s.hours,programme(spec,h).hours) && same(s.closure,closure(spec)) && s.sources.status?.url===spec.url &&
      Date.parse(s.sources.status.checkedAt)<=+new Date(now) && same(result.exceptions,spec.exceptions??[]);
  },
  visitor(s,source) {
    return {fields:{closure:closure(spec),visit:{...s.visit,notes:[...new Set([...(s.visit?.notes??[]),spec.text])],links:s.visit?.links??[]}},
      sources:{status:source,visit:source}};
  },
}));
