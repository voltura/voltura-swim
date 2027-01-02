import { createHash } from "node:crypto";
import { fetchSwimProgramme } from "./swim-organisers-pdf.mjs";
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

  ...[
    ["fi-kaunissaaren-niemen-sauna-helsinki","Niemen sauna (Kaunissaari)",false,"NIEMENSAUNA",islandExceptions,"Yleinen saunavuoro"],
    ["fi-kaunissaaren-perhesauna-helsinki","Perhesauna (Kaunissaari)",true,"PERHESAUNA",[],"Vuokrasauna"],
  ].map(([id,name,reserved,identity,exceptions,label])=>({id,name,reserved,exceptions,label,address:"Kaunissaari, Helsinki",operator:"Kaunissaaren Ravintola & Retkikeskus",code:"091",environment:"indoor",
    url:"https://www.kaunissaarenravintola.fi/uusi-sivu",website:"https://www.kaunissaarenravintola.fi/uusi-sivu",
    from:reviewed,to:"2027-01-31",title:"Saunat | kaunissaarenravintola",
    digest:"c645150ae6dbaa70222b30d5a8a24513b7bdf822e487477c145b3e94329bfaed",
    evidence:[identity,"Kaunissaaren saunat (Niemen sauna ja Perhesauna) ovat vuokrattavissa yksityiskäyttöön kaikkina ravintolan aukiolopäivinä.","Ravintola & retkikeskuksesta noudat rannekkeen aina vain saman päivän yleisösaunavuoroille."],
    supplement:{url:"https://www.kaunissaarenravintola.fi/",title:"kaunissaarenravintola",digest:"34a1110de728f268200411ac301739ac7e894a31288e45366bd6eaa1bcaf2342",
      evidence:["Nyt kaunissaari rauhoittuu talviunille.","RAVINTOLA & RETKIKESKUS SULJETTU AVAAMME JÄLLEEN TOUKOKUUSSA 2027"]},
    text:"Kaunissaaren saunakauden 2026 palvelut ovat päättyneet. Vuokrasaunat ovat käytössä ravintolan aukiolopäivinä ja yleisösaunojen rannekkeet noudetaan ravintolasta. Ravintola ja retkikeskus on suljettu toukokuuhun 2027; saunojen tarkkoja avauspäiviä ei ole ilmoitettu."})),

  {id:"fi-ohrasaaren-sauna-sysma",name:"Ohrasaaren sauna",operator:"Sysmän kunta",code:"781",address:"Ohrasaarentie 11, Sysmä",environment:"mixed",reserved:true,
    url:"https://sysma.fi/ohrasaari/",website:"https://sysma.fi/ohrasaari/",from:reviewed,to:"2027-03-31",label:"Vuokrasauna",facilityOnly:true,previousCheckedAt:"2026-12-12T05:38:00.000Z",
    title:"Ohrasaari - Sysmä",digest:"e16ab450544a7a4fd7429459c3190de51e724968c2bbc76d4f76dcb52fffa685",
    evidence:["Kuntalaiset, vapaa-ajan asukkaat sekä matkailijat voivat vuokrata saaressa sijaitsevaa saunaa.","Katso Ohrasaaren saunan säännöt."],
    // Current linked May 2026 rules: April–October only, no winter use.
    // The full reviewed PDF is validated by bytes, not an extracted fragment.
    supplement:{url:"https://sysma.fi/wp-content/uploads/2026/05/Ohrasaaren-sauna-saannot.pdf",pdf:true,digest:"aa163d24cbf62ab34c10edeafabc5bb20146c6c32662e5f414385dac9fb8f69b"},
    text:"Ohrasaaren vuokrasauna on suljettu talvikaudella. Kunnan sääntöjen mukaan saunaa voi käyttää huhti–lokakuussa hyväksytyllä varauksella klo 8–24; yöpyminen ei ole sallittua. Tarkista vapaa varaustilanne kunnan asiointipisteestä. Saunan sulku ei koske yleistä ulkoilualuetta; uimaveden aukioloa ei ole vahvistettu."},


  {id:"fi-ruostejarven-sauna-tammela",name:"Ruostejärven sauna",operator:"Forssan kaupunki",code:"834",address:"Kesäsiirtolantie 71, 31380 Tammela",environment:"mixed",reserved:false,
    url:"https://www.visitforssaregion.fi/travel/see-and-experience/?targetid=740&title=Public+sauna+at+Ruostej%C3%A4rvi+Lake",
    website:"https://www.visitforssaregion.fi/travel/see-and-experience/?targetid=740&title=Public+sauna+at+Ruostej%C3%A4rvi+Lake",
    from:reviewed,to:"2027-01-31",label:"Yleinen saunavuoro",facilityOnly:true,exceptions:islandExceptions,
    title:"Public sauna at Ruostejärvi Lake | See and experience | Visit Forssa Region",digest:"e9f5677283670ef02050bcf597f0602cec81ef085c8f6b310a3a8b4c61fd9c88",
    evidence:["Kesäsiirtolantie 71, 31380 Tammela","The sauna season runs from May 12 to September 29, 2026."],
    supplement:{url:"https://www.forssa.fi/uutiset/?newsid=3631&newstitle=Saunakausi+p%C3%A4%C3%A4t%C3%B6kseen+Ruostej%C3%A4rvell%C3%A4",
      title:"Saunakausi päätökseen Ruostejärvellä | Uutiset | Forssan kaupunki",digest:"25270aef7ce0311ecdb20e91aa5bc49c9aec1fe97fec41d9edea94d4ba3fb3b7",
      evidence:["Ruostejärven retkeily- ja virkistysalueen sauna tarjosi kauden viimeiset lempeät löylynsä tiistaina 29.9.2026.","Suositut saunavuorot jatkuvat jälleen ensi keväänä.","Vuoden 2027 päivämäärät tullaan julkaisemaan kaupungin kanavissa myöhemmin."]},
    text:"Ruostejärven yleiset saunavuorot päättyivät 29.9.2026 ja jatkuvat keväällä 2027. Kaupunki ei ole ilmoittanut tarkkaa aloituspäivää. Talvitauko koskee saunaa, ei erillistä uimarantaa; uimaveden aukioloa ei ole vahvistettu."},


  {id:"fi-sotainvalidien-sauna-helsinki",name:"Sotainvalidien sauna",operator:"Sotainvalidien kesämajayhdistys ry",code:"091",address:"Länsiulapanpolku 29, Helsinki",environment:"indoor",reserved:false,
    url:"https://www.soke.fi/kesasaunat",website:"https://www.soke.fi/kesasaunat",from:reviewed,to:"2027-01-31",label:"Yleinen saunavuoro",facilityOnly:true,exceptions:islandExceptions,
    title:"Sotainvalidien kesämajayhdistys ry - Kesäsaunat yleisölle",digest:"32b0447847d111d363ded2dd4d4d0d0e65f962dc8efe2d9326ed118d931924f3",
    evidence:["Yleiset kesäsaunat touko-syyskuussa","touko-syyskuun viimeisenä sunnuntaina."],
    supplement:{url:"https://www.soke.fi/tietoa-mokkilaisille/sauna",title:"Sotainvalidien kesämajayhdistys ry - Sauna",digest:"6315bdd5bf72d0ab4ebe06ba0ecdb55c2ffebff817774790db618a25953aae5d",
      evidence:["Sauna on käytössä kesäkaudella kesävesien ollessa päällä.","Kesäkausi päättyy 8.10. torstaisaunaan."]},
    text:"Sotainvalidien yleiset saunavuorot olivat kesäkaudella 2026 touko–syyskuun viimeisinä sunnuntaina. Yhdistyksen sauna toimii kesävesien ollessa päällä ja kausi päättyi 8.10.2026. Vuoden 2027 julkisten vuorojen päivämääriä ei ole vahvistettu. Talvitauko koskee saunaa, ei erillistä rantaa."},

];
function closure(spec) {return {from:spec.from,to:spec.to,text:spec.text,url:spec.supplement?.url??spec.url};}
function programme(spec,source) {return {hours:[{...hoursEntry(spec.label??"Yleinen saunavuoro","swim",Array.from({length:7},()=>[]),spec.from,spec.to,source),...(spec.facilityOnly&&{facilityOnly:true})}],exceptions:spec.exceptions??[],...(spec.supplement&&{hoursSupplement:{url:spec.supplement.url,checkedAt:source.checkedAt}})};}
export const seasonalSaunaClosurePools=specs.map(spec=>({
  id:spec.id,url:spec.url,through:spec.to,finiteSeasonClosure:true,...(spec.supplement&&{extraUrl:spec.supplement.url}),
  ...(spec.supplement?.pdf&&{extra:({fetchImpl})=>fetchSwimProgramme(spec.supplement.url,fetchImpl)}),
  matches(f,s) {
    return f.id===spec.id && f.name===spec.name && (f.operator??"")===spec.operator && f.municipalityCode===spec.code &&
      f.sections.length===1 && s.id===spec.id && s.name===spec.name && s.address===spec.address && s.website===spec.website &&
      s.environment===spec.environment && Boolean(s.reservationOnly)===spec.reserved && !s.memberSwimming && !s.nonPublicAccess && !f.upcoming;
  },
  parse(html,source,id,extraHtml) {
    const day=dateIn(source);
    if(id!==spec.id || source.url!==spec.url || day<reviewed || day>spec.to ||
      load(html)("[role=alert],meta[http-equiv=refresh i]").length) throw Error("Seasonal sauna closure identity/edition changed");
    const a=reviewedArticleFingerprint(html,spec.url);
    if(a.digest!==spec.digest || a.title!==spec.title || !spec.evidence.every(x=>a.text.includes(x))) throw Error("Seasonal sauna closure notice changed");
    if(spec.supplement) {
      const extra=spec.supplement;
      if(extra.pdf) {
        const $=load(html);
        const links=$("a[href]").toArray().filter(el=>$(el).attr("href")===extra.url&&$(el).text().trim()==="Ohrasaaren saunan säännöt"&&
          !$(el).closest("[hidden],[inert],[aria-hidden=true i]").length);
        if(links.length!==1||!(extraHtml instanceof Uint8Array)||extraHtml.byteLength>500000||
          new TextDecoder().decode(extraHtml.subarray(0,5))!=="%PDF-"||
          createHash("sha256").update(extraHtml).digest("hex")!==extra.digest) throw Error("Seasonal sauna linked rules changed");
      } else {
        if(typeof extraHtml!=="string"||load(extraHtml)("[role=alert],meta[http-equiv=refresh i]").length) throw Error("Seasonal sauna closure supplement missing");
        const b=reviewedArticleFingerprint(extraHtml,extra.url);
        if(b.digest!==extra.digest||b.title!==extra.title||!extra.evidence.every(x=>b.text.includes(x))) throw Error("Seasonal sauna closure supplement changed");
      }
    }
    return programme(spec,source);
  },
  ownsPrevious(s,result,now) {
    if(s.holidays?.length||!same(s.exceptions??[],spec.exceptions??[])||s.sources.specialHours) return false;
    const h=s.sources.hours;
    if((h?.checkedAt===""||spec.previousCheckedAt&&h?.checkedAt===spec.previousCheckedAt) && h.url===spec.website && !s.hours.length &&
       !s.closure && !s.sources.status && !s.sources.hoursSupplement) return true;
    return h?.url===spec.url && Date.parse(h.checkedAt)<=+new Date(now) &&
      same(s.hours,programme(spec,h).hours) && same(s.closure,closure(spec)) && s.sources.status?.url===(spec.supplement?.url??spec.url) &&
      (spec.supplement?s.sources.hoursSupplement?.url===spec.supplement.url&&s.sources.hoursSupplement.checkedAt===h.checkedAt:!s.sources.hoursSupplement) &&
      Date.parse(s.sources.status.checkedAt)<=+new Date(now) && same(result.exceptions,spec.exceptions??[]);
  },
  visitor(s,source) {
    return {fields:{closure:closure(spec),visit:{...s.visit,notes:[...new Set([...(s.visit?.notes??[]),spec.text])],links:s.visit?.links??[]}},
      sources:{status:{...source,url:spec.supplement?.url??source.url},visit:source}};
  },
}));
