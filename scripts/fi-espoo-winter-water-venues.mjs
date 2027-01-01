import {saunaDocument,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {hoursEntry,dateIn} from "./finnish-pool-hours-shared.mjs";
import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
const origin="https://www.espoo.fi",from="2026-12-31";
const directory=origin+"/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/talviuintipaikat";
const directoryProof="c4abf4ef9c61d8c88430002afacb4e80f329fc6fa772291bc2fe86c2ad33b7bf";
const municipal=[
 ["hanikan","Hanikan talviuintipaikka",73337,"Suvisaarentie 9, 02380 Espoo",[60.129097,24.691757],"4f16d63b8827d5505a16a9db5b7cdae3ec10c0436a148134c8e755f31cb99ce6"],
 ["haukilahden","Haukilahden talviuintipaikka (Mellsten)",44522,"Mellstenintie 6, 02170 Espoo",[60.154037,24.773312],"0120000a6788cf0905eef269889dde86100c294fd118e846f07f02f84353041e"],
 ["kallvikin","Kallvikin talviuintipaikka",44510,"Makasiinitie 25, 02780 Espoo",[60.16218,24.593224],"91e05a9ab04fc44340ac2e21ba19a152b3d0a18ff093faa6ee82ef97fa56fe76"],
 ["kivenlahden","Kivenlahden talviuintipaikka",44545,"Merivalkama 11, 02320 Espoo",[60.15327,24.626165],"82453035f2a58f5e46a7f333d13c8d776e9aba463ad6f80b4bf8b64dec8ec9d6",true],
 ["klobbenin","Klobbenin talviuintipaikka (Soukka)",44521,"Soukanlahdentie 15, 02360 Espoo",[60.134987,24.649635],"a8cc7fa0e33c4943d95b448e7d568744caed0326d1d2abb65851aee2118efea5"],
 ["matinkylan","Matinkylän talviuintipaikka",44523,"Koukkuniementie 1, 02230 Espoo",[60.150085,24.754139],"2cb11ea04fb7a3b92ee6bed66b6468b6a16a0ab8fd93b6547daeeaae7de69fde",true],
 ["tyrskyvuoren","Tyrskyvuoren talviuintipaikka (Laurinlahti)",69116,"Espoonlahdenranta 17, 02320 Espoo",[60.14584,24.63652],"e548d0482d172c8dd6726e431d5ac0f8b24350502b1a105506792842a6bb0b1b"],
 ["westendin","Westendin talviuintipaikka",67840,"Westendintie 4, 02160 Espoo",[60.168217,24.809162],"d3c2961362ed969b95e4ac7cdbdd9146f6f1f948d4c123a794a3cc53fbf250d7"],
].map(([slug,name,unit,address,point,proof,privateSauna])=>({slug,name,unit,address,point,proof,privateSauna,municipal:true,through:"2027-05-31"}));
const clubs=[
 {slug:"laajalahden",name:"Laajalahden talviuintipaikka",unit:39627,address:"Ruukinrannantie 29, 02600 Espoo",point:[60.203354,24.829231],proof:"07a4d2cfc7eee3c706c84ffc54a40b989d2aaa6127cc9f2a91e2b3f56c8cb410",through:"2027-04-30",
   changing:"Lämmitetyn pukutilan käytöstä vastaa Laajalahden talviuimarit. Viimeiset ilmoitetut avainten jakopäivät kaudelle 2026–2027 olivat 8.11. ja 29.11. klo 18–18.30; seuraavaa jakopäivää tai pukutilan aukioloa ei ole ilmoitettu.",
   admission:{title:"Pukukopin avain (2026–2027)",prices:["Avain 10 €, vain käteismaksu"],terms:["Varaa tasaraha. Seuran julkaistut avainten jakopäivät olivat 8.11. ja 29.11. klo 18–18.30 rannassa; seuraavaa jakopäivää ei ole ilmoitettu."]}},
 {slug:"laaksolahden",name:"Laaksolahden talviuintipaikka",unit:44509,address:"Lähdepurontie 1, 02720 Espoo",point:[60.246403,24.749659],proof:"a5e146a8281b236ae628b136d18a6505c044a6e9e99e0483d01d33f0ce7e0e61",through:"2027-05-31",
   changing:"Laaksolahden talviuimarit vastaa lämmitettyjen pukukoppien käytöstä. Maksullinen avain pyydetään seuralta; avaimen hintaa eikä pukukopin aukioloa ole ilmoitettu. Kaupungin ranneketta ei ole ilmoitettu tähän pukutilaan."},
 {slug:"oittaan",name:"Oittaan talviuintipaikka",unit:44524,address:"Kunnarlantie 33-39, 02740 Espoo",point:[60.241894,24.659359],proof:"71bda1f29c2a18e10e6b106a654e950289c8822deda5fabcd4bad95b645022c3",through:"2027-05-31",privateSauna:true,
   changing:"Oittaan Uppo-Nallet vastaa rannassa olevista uimakopeista. Pukukoppien kellonaikaa tai maksua ei ole ilmoitettu kaupungin talviuintisivulla. Ulkoilukeskuksen erillisistä maksullisista saunoista ja pukutiloista voi ostaa lipun kahvilan kassalta."},
];
// The city counts Hanikka as one winter venue despite two map listings at
// the same address. Use the detailed named swimming point 73337 and do
// not seed the overlapping Suinonsalmi unit 76883 as another destination.
export const espooWinterSpecs=[...municipal,...clubs].map(s=>({...s,id:"fi-"+s.slug+"-talviuintipaikka-espoo"}));
const url=s=>origin+"/fi/toimipisteet/"+s.unit;
const facts=s=>"https://api.hel.fi/servicemap/v2/unit/"+s.unit+"/";
const map=s=>"https://palvelukartta.espoo.fi/fi/unit/"+s.unit;
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const withoutStamp=({checkedAt:_checkedAt,...fields})=>fields;
function hasVenueLink(html,spec){
  const $=load(html);
  // The municipal directory exposes service-point links in a collapsed,
  // user-expandable accordion. Verify its exact control, region and all
  // twelve named records (one Hanikka overlap excluded from seed).
  const panel=$('#toimipisteet-service-units[role=region][aria-labelledby="accordion-control-toimipisteet-service-units"]');
  const button=$('#accordion-control-toimipisteet-service-units[aria-controls="toimipisteet-service-units"]');
  if(panel.length!==1||button.length!==1||button.get(0)?.name!=="button"||button.text().trim()!=="Toimipisteet"||
    !["true","false"].includes(button.attr("aria-expanded"))||panel.attr("aria-hidden")!==String(button.attr("aria-expanded")==="false")||
    panel.parents().add(button.parents()).filter("[hidden],[aria-hidden=true i],[inert],[style*='display:none'],[style*='display: none']").length||
    !panel.parent().find(button).length)return false;
  const expected=[...espooWinterSpecs.map(s=>[url(s),s.name]),[origin+"/fi/toimipisteet/76883","Hanikan talviuintipaikka (Suinonsalmi)"]];
  const observed=panel.find("a[href]").toArray().map(a=>{
    if($(a).closest("[hidden],[inert],[style*='display:none'],[style*='display: none']").length)return [];
    try{return [new URL($(a).attr("href"),origin).href,$(a).text().trim()];}catch{return [];}
  });
  const sort=rows=>rows.map(row=>JSON.stringify(row)).sort();
  return same(sort(observed),sort(expected))&&observed.some(a=>a[0]===url(spec)&&a[1]===spec.name);
}
// City-wide free water access is explicit and the exact venue must occur
// within the current public, user-expandable directory. Changing-room and
// sauna tariffs are separate and do not establish a water admission fee.
export function espooWinterWaterAdmissionProof(html,spec,proof=directoryProof){
  try{
    const article=saunaDocument(html);
    return article.digest===proof&&article.title==="Talviuintipaikat | Espoon kaupunki"&&
      article.text.includes("Espoossa on 11 talviuintipaikkaa. Kaikki talviuintipaikat ovat vapaassa käytössä.")&&
      article.text.includes("Pukukoppien käytöstä vastaavat joko Espoon kaupunki tai talviuintiseurat ja -yhdistykset.")&&
      article.text.includes("Muutamissa talviuintipaikoissa on maksulliset yksityisten yritysten ylläpitämät saunat.")&&
      article.text.includes("Talviuintikausi on käynnissä 1.9.-31.5.")&&hasVenueLink(html,spec);
  }catch{return false;}
}
function changingNote(spec){
 return spec.municipal?"Kaupungin lämmitettyjen pukutilojen ovilukot toimivat päivittäin klo 5–24, vain talviuintirannekkeella. Tämä ei ole veden aukioloaika.":spec.changing;
}
function waterNote(spec){
 const season=spec.through==="2027-04-30"?"Laajalahden talviuintipaikan kausi 1.11.–30.4.":"Kaupungin talviuintikausi 1.9.–31.5.";
 return season+" Kaupunki ilmoittaa talviuintipaikan olevan vapaassa käytössä; veden varsinaista aukioloaikaa ei ole julkaistu.";
}
function project(spec,source){
  const unknown=()=>Array(7).fill(null),supp={url:directory,checkedAt:source.checkedAt};
  const water={...hoursEntry("Talviuinti (veden kellonaika vahvistamatta)","swim",unknown(),from,spec.through,source),notes:[waterNote(spec)]};
  const slots=spec.municipal?Array.from({length:7},()=>[{start:300,end:1440,restricted:true,note:"Talviuintiranneke"}]):unknown();
  const changing={...hoursEntry("Lämmitetyt pukutilat","swim",slots,from,spec.through,spec.municipal?supp:source),facilityOnly:true,notes:[changingNote(spec)]};
  const entry=hoursEntry("Viimeistä sisäänpääsyä ei ole vahvistettu","entry",unknown(),from,spec.through,source);
  const fees=spec.municipal?{title:"Kaupungin lämpimät pukutilat",prices:["Talviuintiranneke 30 € / kausi","Uusi ranneke 10 € (jos ei ennestään käytössä)"],terms:["Talviuintipaikka vapaassa käytössä. Maksu koskee lämpimien pukutilojen käyttöä. Tuote ostetaan ja ladataan rannekkeelle kaupungin uimahalleissa; pukutilojen ovilukot toimivat päivittäin klo 5–24."]}:spec.admission;
  return {hours:[water,changing,entry],exceptions:[],hoursSupplement:supp,...(fees&&{admission:{...fees,url:spec.municipal?directory:source.url,checkedAt:source.checkedAt}})};
}
export function espooWinterWaterPool(spec,proofs={}){
  const primary=url(spec);
  return {id:spec.id,url:primary,extraUrl:directory,reviewedFrom:from,through:spec.through,
    matches(f,s){return f.id===spec.id&&f.name===spec.name&&f.operator==="Espoon kaupunki"&&f.municipalityCode==="049"&&f.sections.length===1&&f.sections[0]===s&&
      s.id===spec.id&&s.name===spec.name&&s.address===spec.address&&s.website===primary&&s.environment==="outdoor"&&s.sources?.facts?.url===facts(spec)&&same(s.location,spec.point)&&
      !s.closure&&!s.reservationOnly&&!s.memberSwimming&&!s.nonPublicAccess&&!f.upcoming;},
    parse(html,source,key,extra){
      if(key!==spec.id||source.url!==primary||dateIn(source)<from||dateIn(source)>spec.through||
        saunaDocument(html).digest!==(proofs.main??spec.proof)||!extra||!hasVenueLink(extra,spec)||saunaDocument(extra).digest!==(proofs.directory??directoryProof))throw Error("Espoo public winter water or changing access needs review");
      return project(spec,source);
    },
    ownsPrevious(s,p,now){
      const h=s.sources?.hours,supp=s.sources?.hoursSupplement;
      return h?.url===primary&&!s.closure&&!s.holidays.length&&!s.sources.specialHours&&(
        !h.checkedAt&&!s.hours.length&&!s.exceptions.length&&!supp||
        checked(h,now)&&supp?.url===directory&&checked(supp,now)&&s.hours.every(e=>[primary,directory].includes(e.source?.url)&&checked(e.source,now))&&saunaTimetableKey(s)===saunaTimetableKey(p));
    },
    applyDetails(_f,s,p){
      if(!p.admission)return;
      if(!s.admission)s.admission=[];
      const i=s.admission.findIndex(a=>a.title===p.admission.title&&a.url===p.admission.url);
      if(i===-1)s.admission.push(p.admission);
      else if(same(withoutStamp(s.admission[i]),withoutStamp(p.admission)))s.admission[i]=p.admission;
    },
  };
}
export function espooWinterWaterSeed(spec,checkedAt,p){
  const source={url:url(spec),checkedAt},route=espooWinterWaterPool(spec);
  const s={id:spec.id,name:spec.name,website:source.url,environment:"outdoor",address:spec.address,location:spec.point,
    hours:p.hours,exceptions:p.exceptions,holidays:[],notices:[],pools:[],
    amenities:{sauna:{available:false,source,note:spec.privateSauna?"Rannalla mahdollinen erillinen maksullinen yksityinen sauna, ei tämän kaupungin talviuintipaikan pukutilapalvelu.":"Kaupungin mukaan talviuintipaikalla ei ole saunaa."},hotTub:{available:null},gym:{available:null},classes:{available:null}},
    schedules:[],booking:[],sources:{hours:source,hoursSupplement:p.hoursSupplement,facts:{url:facts(spec),checkedAt},visit:source},
    visit:{notes:[waterNote(spec),changingNote(spec),spec.privateSauna?"Erillinen kaupallinen sauna ei kuulu kaupungin talviuintipaikan pukutilapalveluun.":"Talviuintipaikalla ei ole saunaa eikä suihkuja."],
      links:[{title:"Kaupungin talviuintipaikka",url:source.url},{title:"Talviuintipaikat ja pukuhuoneiden käyttö",url:directory},{title:"Palvelukartan sijainti",url:map(spec)}]},
    admission:[]};
  const f={id:spec.id,name:spec.name,municipality:"Espoo",municipalityCode:"049",operator:"Espoon kaupunki",directory:facts(spec),sections:[s]};
  route.applyDetails(f,s,p);return f;
}
const oittaaClubUrl="https://oittaanupponallet.fi/yhdistys/";
const oittaaClubProof="3b9573310970939fec9b38273653a63cd01bc4dabaecae4fbb27f2e2f7fea6ff";
const oittaaClubNote="Oittaan Uppo-Nalletin mukaan rannan lämmitetyt uimakopit ovat jäsenten käytettävissä ympäri vuorokauden. Tämä ei ole veden eikä erillisen kaupallisen saunan aukioloaika.";
// The municipal directory deliberately leaves the association's door hours
// unknown. Only its own matching operator page can confirm a members' clock.
export function oittaaClubChangingRoute(spec,proofs={}){
  const base=espooWinterWaterPool(spec,proofs);
  if(spec.slug!=="oittaan")throw Error("Not Oittaan club changing access");
  const priorKey="a95827e6187f1b6ec07511fc8a64dd8c444c3b0d4849d2d5dfecdecbc1d3cccd";
  return {...base,
    async readPages({fetchImpl=globalThis.fetch,canStartSource,priorPage}){
      const read=async u=>{const cached=await priorPage?.(u);if(typeof cached==="string")return cached;if(!canStartSource())throw Error("Oittaa changing room proof deferred");return fetchNordicSource(u,{fetchImpl});};
      const main=await read(base.url),directoryHtml=await read(directory),club=await read(oittaaClubUrl);
      return [main,{directory:directoryHtml,club}];
    },
    parse(html,source,key,extra){
      const p=base.parse(html,source,key,extra?.directory);
      const c=saunaDocument(extra?.club??"");
      if(c.digest!==(proofs.club??oittaaClubProof)||c.title!=="Yhdistys | Avantouintiseura Oittaan Uppo-Nallet"||c.canonical!==oittaaClubUrl||
        !c.text.includes("Uppisten kotiranta on Oittaan ulkoilukartanon rannalla Espoossa.")||
        !c.text.includes("Rannan lämpimät uimakopit ovat jäsenten käytettävissä 24/7."))throw Error("Oittaa club changing room hours need review");
      p.hours[1]={...p.hours[1],week:Array.from({length:7},()=>[{start:0,end:1440,restricted:true,note:"Vain jäsenille"}]),
        source:{url:oittaaClubUrl,checkedAt:source.checkedAt},notes:[oittaaClubNote]};
      return p;
    },
    ownsPrevious(s,p,now){
      const h=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(s.closure||s.holidays.length||s.sources.specialHours||s.exceptions.length)return false;
      if(base.ownsPrevious(s,p,now))return true;
      return h?.url===base.url&&checked(h,now)&&supp?.url===directory&&checked(supp,now)&&
        s.hours.every(e=>[base.url,directory,oittaaClubUrl].includes(e.source?.url)&&checked(e.source,now))&&
        (saunaTimetableKey(s)===priorKey||saunaTimetableKey(s)===saunaTimetableKey(p));
    },
    visitor(s,source){
      const notes=[...new Set([...(s.visit?.notes??[]).filter(n=>n!==spec.changing),oittaaClubNote,"Ulkoilukeskuksen erillisistä maksullisista saunoista ja pukutiloista voi ostaa lipun kahvilan kassalta."])];
      const links=s.visit?.links??[];
      return {fields:{visit:{...s.visit,notes,links:[...links.filter(l=>l.url!==oittaaClubUrl),{title:"Oittaan Uppo-Nalletin jäsenpukutilat",url:oittaaClubUrl}]}},sources:{visit:{url:oittaaClubUrl,checkedAt:source.checkedAt}}};
    },
  };
}
export const espooWinterWaterPools=espooWinterSpecs.map(spec=>spec.slug==="oittaan"?oittaaClubChangingRoute(spec):espooWinterWaterPool(spec));
