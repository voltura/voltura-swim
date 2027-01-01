import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const rules = new Map([
  ["hafstens-poolomrade", {
    name:"Hafstens poolområde",owner:"Hafsten Resort",municipality:"1485",address:"Hafsten 120",environment:"outdoor",
    url:"https://hafsten.se/faciliteter/poolomrade",title:"Poolområde | Hafsten Resort & Camping",heading:"Poolområde",
    names:["Stora poolen","Barnpool","Lekpool"],temperature:28,
    proof:[
      "Tre pooler med 28-gradigt vatten för både stora och små, samt en 86 meter lång vattenrutschbana.",
      "en stor pool, en rund barnpool, en liten lekpool för de minsta och en vattenrutschbana med landningspool.",
      "Vi välkomnar naturligtvis även dagsgäster, som inte bor på anläggningen, till poolområdet.",
    ],
  }],
  ["kallan-hotell-spa", {
    name:"Källan Hotell Spa",owner:"Källan Hotel Spa & Konferens",municipality:"2417",address:"Åmliden 70",environment:"indoor",
    url:"https://kallanhotel.com/relax",title:"Spa i Norsjö - Källan Hotell | Källan Hotell",heading:"AVKOPPLING & VÄLBEFINNANDE",
    names:["Uppvärmd inomhuspool"],temperature:37,
    proof:[
      "37° UPPVÄRMD POOL 90° BASTU",
      "Unna dig avkoppling i vår relaxavdelning med uppvärmd pool, bastu, lounge och omklädningsrum.",
      "Daggäster är välkomna med förbokning via vår hemsida.",
    ],
  }],
  ["skonhetsfabriken-the-treat", {
    name:"Skönhetsfabriken – The Treat Spa",owner:"Clarion Hotel Post",municipality:"1480",address:"Stampgatan 4",environment:"indoor",
    url:"https://skonhetsfabriken.se/spa",title:"Spa i Göteborg | Skönhetsfabriken",heading:"The Treat Spa",
    names:["Varm källa"],temperature:35,
    proof:["Varm källa med 35-gradigt vatten","Drop-in i mån av plats.","Stampgatan 4 411 03 Göteborg"],
  }],
]);
function exactPage(html,r) {
  const a=nordicPageFingerprint(html,r.url);
  if(a.canonical!==r.url||a.title!==r.title||a.headings.length!==1||a.headings[0]!==r.heading||
     !r.proof.every(p=>a.text.split(p).length===2))throw Error("Changed exact public water source");
}
function sectionIdentity(s,id,r){
  return s?.id===id&&s.name===r.name&&s.website===r.url&&s.address===r.address&&s.environment===r.environment&&
    s.pools?.length===r.names.length&&r.names.every(n=>s.pools.filter(p=>p.name===n&&p.kind==="leisure"&&(p.quantity??1)===1).length===1);
}
function exactSeed(p,r){
  return p.temperature?.length===2&&p.temperature[0]===r.temperature&&p.temperature[1]===r.temperature&&
    p.temperatureApproximate===undefined&&p.temperatureRangeApproximate===undefined&&p.temperatureMinimum===undefined&&p.temperatureMinimumSource===undefined;
}
function exactSource(p,r){return exactSeed(p,r)&&p.temperatureSource?.url===r.url&&Number.isFinite(Date.parse(p.temperatureSource.checkedAt))}
export function existingWaterProvenanceRoute(f,s){
  const r=rules.get(f.id);
  if(r&&f.name===r.name&&f.operator===r.owner&&f.municipalityCode===r.municipality&&f.sections.length===1&&sectionIdentity(s,f.id,r)&&
    s.pools.every(p=>exactSeed(p,r)&&(!p.temperatureSource||exactSource(p,r))))return r.url;
}
export function verifyExistingWaterProvenance(id,html){
  const r=rules.get(id);
  if(!r)throw Error("Unknown exact existing pool water source");
  exactPage(html,r);
  return r.temperature;
}
function applyWater(f,previous,stamp,html){
  const s=f.sections[0],r=rules.get(f.id),url=r&&existingWaterProvenanceRoute(f,s);
  const now=Date.parse(stamp);
  if(!url||!Number.isFinite(now))return f;
  const prior=sectionIdentity(previous,f.id,r)?previous:undefined;
  if([s,prior].filter(Boolean).some(x=>x.pools.some(p=>p.temperatureSource&&(!exactSource(p,r)||Date.parse(p.temperatureSource.checkedAt)>now))))return f;
  let live=false,changed=false;
  if(typeof html==="string"){try{verifyExistingWaterProvenance(f.id,html);live=true}catch{changed=true}}
  if(changed){
    // Leave original scalar unchanged (no fresh proof); retire only our own
    // prior provenance after a successfully read but changed page.
    if(!s.pools.some(p=>exactSource(p,r)))return f;
    const pools=s.pools.map(p=>{if(!exactSource(p,r))return p;const v={...p};delete v.temperatureSource;return v});
    return {...f,sections:[{...s,pools}]};
  }
  const pools=s.pools.map(p=>{
    const candidates=[p,prior?.pools.find(q=>q.name===p.name)].filter(q=>q&&exactSource(q,r));
    candidates.sort((a,b)=>Date.parse(b.temperatureSource.checkedAt)-Date.parse(a.temperatureSource.checkedAt));
    const source=live?{url,checkedAt:stamp}:candidates[0]?.temperatureSource;
    return source?{...p,temperatureSource:source}:p;
  });
  return {...f,sections:[{...s,pools}]};
}
export function applyKallanWaterProvenance(f,previous,stamp,html){
  if(f.id!=="kallan-hotell-spa")return f;
  return applyWater(f,previous,stamp,html);
}
export function applyTreatWaterProvenance(f,previous,stamp,html){
  if(f.id!=="skonhetsfabriken-the-treat")return f;
  return applyWater(f,previous,stamp,html);
}
export async function collectHafstenWaterProvenance(f,previous,stamp,fetchOfficial,trySource){
  if(f.id!=="hafstens-poolomrade"||!existingWaterProvenanceRoute(f,f.sections[0]))return f;
  const r=rules.get(f.id),s=f.sections[0],now=Date.parse(stamp);
  // One bounded anonymous read: main registered hours and facts are distinct
  // URLs, not the pool area page. Existing per-field stamps remain transport
  // fallback only, no duplicate verification or synthetic fresh timestamps.
  const prior=[s,previous].filter(x=>sectionIdentity(x,f.id,r)&&x.pools.every(p=>exactSource(p,r)&&Date.parse(p.temperatureSource.checkedAt)<=now))
    .sort((a,b)=>Date.parse(b.pools[0].temperatureSource.checkedAt)-Date.parse(a.pools[0].temperatureSource.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.pools[0].temperatureSource.checkedAt)<7*86400000;
  const html=recent?undefined:await trySource(r.url,()=>fetchOfficial(r.url));
  return applyWater(f,previous,stamp,html);
}

const parkId="parkbadet-sandviken",parkSite="https://sandviken.se/parkbadet",parkCourse="https://sandviken.se/kulturochfritid/idrotttraningochbad/parkbadet/babysimochminisim.9322.html";
const courseNote="Kursomgång 1 våren 2027: Parkbadet anger 34 °C i övningsbassängen vid babysim och 32 °C vid minisim. Ordinarie badtemperatur är inte bekräftad.";
const courseLink={title:"Parkbadets babysim och minisim – kursomgång 1 våren 2027",url:parkCourse};
const through="2027-03-21";
function parkSection(s){return s?.id===parkId&&s.name==="Parkbadet"&&s.website===parkSite&&s.address==="Barrsätragatan 38"&&s.environment==="indoor"&&s.pools?.filter(p=>p.name==="Övningsbassäng"&&p.kind==="teaching"&&(p.quantity??1)===1).length===1}
export function verifyParkbadetCourseWater(html){
  const a=nordicPageFingerprint(html,parkCourse);
  if(a.canonical!==parkCourse||a.title!=="Babysim och minisim - Sandvikens kommun"||a.headings.length!==1||a.headings[0]!=="Babysim och minisim"||
     a.text.split("Kursomgång 1 våren 2027").length!==3||
     a.text.split("Babysim sker med utbildad babysimsinstruktör i Övningsbassängen där vattnet är behagliga 34 grader och djupet cirka 125 cm.").length!==2||
     a.text.split("Minisim sker med utbildade instruktörer i Övningsbassängen som håller behagliga 32 grader och djupet cirka 125 cm.").length!==2)
    throw Error("Changed exact course-specific water evidence");
  return true;
}
const independentKeys=["temperature","temperatureApproximate","temperatureRangeApproximate","temperatureMinimum","temperatureSource","temperatureMinimumSource"];
function verifiedIndependent(p,stamp){
  return [p?.temperatureSource,p?.temperatureMinimumSource].some(x=>x?.url&&Number.isFinite(Date.parse(x.checkedAt))&&Date.parse(x.checkedAt)<=Date.parse(stamp));
}
export async function collectParkbadetCourseWater(f,previous,stamp,today,fetchOfficial,trySource){
  const s=f.sections[0];
  if(f.id!==parkId||f.name!=="Parkbadet"||f.operator!=="Sandvikens kommun"||f.municipalityCode!=="2181"||f.sections.length!==1||!parkSection(s))return f;
  const visit=s.visit??{notes:[],links:[]},notes=[...visit.notes],links=[...visit.links];
  const p=s.pools.find(x=>x.name==="Övningsbassäng"),prior=parkSection(previous)?previous.pools.find(x=>x.name===p.name):undefined;
  // Never remove independent source-verified temperature evidence, including
  // evidence rehydrated from an earlier exact section.
  let pools=s.pools;
  if(!p.temperatureSource&&!p.temperatureMinimumSource&&verifiedIndependent(prior,stamp)){
    pools=s.pools.map(q=>{
      if(q!==p)return q;
      const v={...q};
      for(const k of independentKeys)delete v[k];
      return {...v,...Object.fromEntries(independentKeys.filter(k=>prior[k]!==undefined).map(k=>[k,prior[k]]))};
    });
  }
  const live=await trySource(parkCourse,async()=>{
    const h=await fetchOfficial(parkCourse);
    try{return {verified:verifyParkbadetCourseWater(h)}}catch{return {changed:true}}
  });
  if(live?.changed)return {...f,sections:[{...s,pools,visit:{...visit,notes:notes.filter(n=>n!==courseNote),links:links.filter(l=>!(l.url===courseLink.url&&l.title===courseLink.title))}}]};
  const priorNote=[s,previous].some(x=>parkSection(x)&&x.visit?.links.some(l=>l.url===parkCourse&&l.title===courseLink.title)&&
    (today>through||x.visit.notes.includes(courseNote)));
  if(!live?.verified&&!priorNote)return pools===s.pools?f:{...f,sections:[{...s,pools}]};
  // The unverified seed's blanket 34 °C is contradicted by the two current
  // class-specific operator values. Do not write a new general range or stamp.
  pools=pools.map(q=>{
    if(q.name!==p.name||q.temperatureSource||q.temperatureMinimumSource||q.temperatureApproximate!==undefined||q.temperatureRangeApproximate!==undefined||q.temperatureMinimum!==undefined||
       q.temperature?.length!==2||q.temperature[0]!==34||q.temperature[1]!==34)return q;
    const v={...q};delete v.temperature;return v;
  });
  if(today<=through&&!notes.includes(courseNote))notes.push(courseNote);
  if(!links.some(l=>l.url===parkCourse))links.push(courseLink);
  return {...f,sections:[{...s,pools,visit:{...visit,notes:today>through?notes.filter(n=>n!==courseNote):notes,links}}]};
}
