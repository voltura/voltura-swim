import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { verifiedProjectCards } from "./swedish-reviewed-project-geometry.mjs";

const rules = new Map([
  ["arken-art-garden-spa", {
    name:"Arken Art Garden Spa",owner:"Arken Hotel",municipality:"1480",environment:"mixed",
    sectionAddress:"Oljevägen 100",website:"https://arkenhotel.com/erbjudanden/njuta-halvdag/",
    project:2277,title:"Arken Hotel & Art Garden Spa",address:"Oljevägen 100, 41834, Göteborg, Schweden",outside:true,
    operator:"https://arkenhotel.com/art-garden-spa/bad-bastu/",
    operatorTitle:"Bad & bastu | Spa i Göteborg | Arken Hotel & Art Garden Spa",operatorHeading:"BAd & bastu",
    proof:["Njut av våra två varma utomhuspooler – den ena i skyddat läge alldeles utanför dörren – och den andra inbäddad bland klipporna med utsikt över Göteborgs hamninlopp.","Boka spa med övernattning boka spa över dagen"],
    cards:[["Hotel Freibecken","40 m²","New construction","10,9 x 4 m","2020"]],
    group:"Utomhuspooler",first:"En av utomhuspoolerna (dokumenterat mått)",second:"Den andra utomhuspoolen",
    length:10.9,width:4,year:"2020",
  }],
  ["naas-fabriker-badhuset", {
    name:"Badhuset – Nääs Fabriker",owner:"Nääs Fabriker",municipality:"1441",environment:"outdoor",
    sectionAddress:"Spinnerivägen 1",website:"https://www.naasfabriker.se/hotell/badhuset/",
    project:1997,title:"Nääs-Fabriker",address:"Spinnerivägen 1, 44851, Tollered, Schweden",outside:true,
    operator:"https://www.naasfabriker.se/hotell/badhuset/",
    operatorTitle:"Badhus med bastu och varma pooler vid sjön - Nääs Fabriker",operatorHeading:"Badhuset vid sjön Sävelången",
    proof:["två varma bubbelpooler utomhus som håller 38 grader året om","Vill du komma utan paket kan du köpa drop in i mån av plats"],
    // The 2017 installation is deliberately not reused: it may have been
    // replaced. The newly completed 2026 warm bubble pool is the only size.
    cards:[["Außenbecken","7,22 m²","New construction","3,8 x 1,9 m","2017"],["Warmsprudelbecken","2,93 m²","New construction","1,93 x 1,93 m","2026"]],
    group:"Uppvärmda bubbelpooler utomhus",first:"En av bubbelpoolerna utomhus (dokumenterat mått)",second:"Den andra bubbelpoolen utomhus",
    length:1.93,width:1.93,year:"2026",water:true,
  }],
]);
const urlOf=r=>"https://www.berndorf-baederbau.com/en/referenzen/"+r.project;
const normal=t=>t.normalize("NFC").replace(/\s+/gu," ").trim();
const noteOf=r=>"Bassängtillverkaren dokumenterar måttet "+String(r.length).replace(".",",")+" × "+String(r.width).replace(".",",")+" m för en av de två utomhuspoolerna ("+r.year+"). Mått för den andra poolen är inte bekräftat.";
const linksOf=r=>[{title:"Bassängtillverkarens dokumenterade mått ("+r.year+")",url:urlOf(r)},{title:"Aktuellt badutbud på anläggningen",url:r.operator}];

export function verifyPartialOutdoorGeometry(id,projectPage,operatorPage) {
  const r=rules.get(id);
  if(!r)throw Error("Unknown reviewed project");
  const cards=verifiedProjectCards(projectPage,r);
  const fields=["Pool types","Water surface","Construction","Dimensions","Year of completion"];
  if(cards.length!==r.cards.length||!r.cards.every(expected=>cards.filter(c=>fields.every((k,i)=>c[k]===expected[i])).length===1))throw Error("Changed completed project inventory");
  const $=load(projectPage);
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,e)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style"))).remove();
  const client=$("h1").parent().find("p").filter((_,e)=>normal($(e).text())==="Client");
  if(client.length!==1||normal(client.next().text())!==r.title)throw Error("Wrong project client");
  const a=nordicPageFingerprint(operatorPage,r.operator);
  if(a.canonical!==r.operator||a.title!==r.operatorTitle||a.headings.length!==1||a.headings[0]!==r.operatorHeading||
     !r.proof.every(p=>a.text.split(p).length===2))throw Error("Changed current pool identity or public access");
  return {length:r.length,width:r.width};
}
function sectionIdentity(s,id,r){
  return s?.id===id&&s.name===r.name&&s.website===r.website&&s.address===r.sectionAddress&&s.environment===r.environment;
}
function facilityIdentity(f,s,r){
  return f.name===r.name&&f.operator===r.owner&&f.municipalityCode===r.municipality&&f.sections.length===1&&sectionIdentity(s,f.id,r);
}
function common(p,r){
  if(p.kind!=="leisure")return;
  if(r.water){
    if(p.temperature?.length!==2||p.temperature[0]!==38||p.temperature[1]!==38||
       p.temperatureSource?.url!==r.operator||!Number.isFinite(Date.parse(p.temperatureSource.checkedAt)))return;
    if(Object.keys(p).some(k=>!["name","kind","quantity","temperature","temperatureSource","length","width"].includes(k)))return;
    return {kind:p.kind,temperature:p.temperature,temperatureSource:p.temperatureSource};
  }
  if(Object.keys(p).some(k=>!["name","kind","quantity","length","width"].includes(k)))return;
  return {kind:p.kind};
}
function grouping(s,r){
  const found=s.pools?.filter(p=>p.name===r.group)??[];
  if(found.length!==1||found[0].quantity!==2||found[0].length!==undefined||found[0].width!==undefined||
     s.pools.some(p=>p.name===r.first||p.name===r.second))return;
  const data=common(found[0],r);
  if(data)return {pool:found[0],data};
}
function split(s,r){
  const aa=s.pools?.filter(p=>p.name===r.first)??[],bb=s.pools?.filter(p=>p.name===r.second)??[];
  if(aa.length!==1||bb.length!==1||s.pools.some(p=>p.name===r.group))return;
  const [a]=aa,[b]=bb;
  if(a.length!==r.length||a.width!==r.width||b.length!==undefined||b.width!==undefined||(a.quantity??1)!==1||(b.quantity??1)!==1)return;
  const ca=common(a,r),cb=common(b,r);
  if(!ca||!cb||JSON.stringify(ca)!==JSON.stringify(cb))return;
  return {a,b,data:ca};
}
export function partialOutdoorGeometryRoute(f,s){
  const r=rules.get(f.id);
  if(!r||!facilityIdentity(f,s,r))return;
  if(grouping(s,r)||split(s,r))return urlOf(r);
}
export async function collectPartialOutdoorGeometry(f,previous,stamp,fetchOfficial,trySource){
  const r=rules.get(f.id),s=f.sections[0];
  const url=r&&partialOutdoorGeometryRoute(f,s);
  if(!url)return f;
  const current=s.sources?.poolMeasurements;
  const old=sectionIdentity(previous,f.id,r)?previous.sources?.poolMeasurements:undefined;
  const now=Date.parse(stamp);
  if(!Number.isFinite(now)||[current,old].some(x=>x&&(x.url!==url||!Number.isFinite(Date.parse(x.checkedAt))||Date.parse(x.checkedAt)>now)))return f;
  const group=grouping(s,r),existing=split(s,r);
  if(existing&&!current)return f;
  const prior=[s,previous].filter(x=>sectionIdentity(x,f.id,r)&&split(x,r)&&x.sources?.poolMeasurements?.url===url)
    .sort((a,b)=>Date.parse(b.sources.poolMeasurements.checkedAt)-Date.parse(a.sources.poolMeasurements.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.sources.poolMeasurements.checkedAt)<7*86400000;
  const live=recent?undefined:await trySource(url,async()=>{
    const a=await fetchOfficial(url),b=await fetchOfficial(r.operator);
    try{return {size:verifyPartialOutdoorGeometry(f.id,a,b)}}catch{return {changed:true}}
  });
  const visit=s.visit??{notes:[],links:[]},links=[...visit.links],notes=[...visit.notes];
  if(live?.changed){
    if(!existing||!current)return f;
    const pools=s.pools.flatMap(p=>p===existing.a?[{name:r.group,...existing.data,quantity:2}]:p===existing.b?[]:[p]);
    const sources={...s.sources};delete sources.poolMeasurements;
    return {...f,sections:[{...s,pools,sources,visit:{...visit,notes:notes.filter(n=>n!==noteOf(r)),links:links.filter(l=>!linksOf(r).some(x=>x.url===l.url&&x.title===l.title))}}]};
  }
  const evidence=live?.size?{url,checkedAt:stamp}:prior?.sources.poolMeasurements;
  if(!evidence)return f;
  const pools=group?s.pools.flatMap(p=>p===group.pool?[{name:r.first,...group.data,length:r.length,width:r.width},{name:r.second,...group.data}]:[p]):s.pools;
  if(!notes.includes(noteOf(r)))notes.push(noteOf(r));
  for(const l of linksOf(r))if(!links.some(x=>x.url===l.url))links.push(l);
  return {...f,sections:[{...s,pools,sources:{...s.sources,poolMeasurements:evidence},visit:{...visit,notes,links}}]};
}
