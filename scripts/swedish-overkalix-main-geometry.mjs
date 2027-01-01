import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
const project="https://www.arcticsweden.com/guides/overkalix/";
const site="https://explorethenorth.se/lodges/grand-arctic-resort";
const regional="https://www.visitoverkalix.se/se-och-goera/sommaraktiviteter/sommarpool/";
const note="Den regionala besöksguiden Arctic Sweden beskriver simlängder om 25 m i Grand Arctic Resorts utomhuspool. Visit Överkalix bekräftar den stora poolen och den separata barnpoolen på Överkalix Camping. Bredd, djup och barnbassängens mått är inte verifierade.";
const links=[{title:"Arctic Sweden – 25 meter långa simlängder",url:project},{title:"Visit Överkalix – sommarpool och barnbassäng",url:regional}];
const id="overkalix-camping-utebad",name="Överkalix Camping utebad";
const target="Uppvärmd utomhusbassäng",names=[target,"Barnbassängen"];
const shape={length:25};
function page(h,url,title,heading,proof,canonicalRequired=true){
 const a=nordicPageFingerprint(h,url);
 if((canonicalRequired?a.canonical!==url:!!a.canonical&&a.canonical!==url)||a.title!==title||!a.headings.includes(heading)||!proof.every(p=>a.text.includes(p)))throw Error("Changed exact Overkalix source");
}
export function verifyOverkalixGeometry(a,b,c){
 page(a,project,"24 hours in Överkalix - Arctic Sweden","24 hours in Överkalix",[
  "The dominant impression as you enter Överkalix is the Grand Arctic Resort",
  "You can choose between staying at the campsite, the hotel, or the hostel (for groups), and there’s also a pool here for your 25 metre laps",
  "Early bird as you are you make it to the pool – with its 27-degree water – to swim a couple of hundred metres."
 ]);
 page(b,site,"Grand Arctic Resort in Överkalix","Grand Arctic Resort",[
  "Överkalix Camping","Our heated outdoor pool is open from mid-June to mid-August and is available for all resort guests to enjoy"
 ],false);
 page(c,regional,"Sommarpool - Visit Överkalix","Sommarpool",[
  "Den härliga poolen och barnpoolen på Överkalix Camping håller +27°",
  "Adress Överkalix Camping Bulandsgatan 2, Överkalix",
  "Dagskort finns att köpa för de som inte bor på campingen."
 ]);
 return {...shape};
}
function sectionIdentity(s){
  return s?.id===id&&s.name===name&&s.website===site&&s.address==="Bulandsgatan 2"&&s.environment==="outdoor"&&
    s.pools?.length===2&&names.every(n=>s.pools.filter(p=>p.name===n&&p.kind==="leisure"&&(p.quantity??1)===1).length===1);
}
function pool(s){return s.pools.find(p=>p.name===target)}
function owns(s){return sectionIdentity(s)&&s.sources?.poolMeasurements?.url===project&&pool(s).length===shape.length}
export function overkalixMainGeometryRoute(f,s){
  if(f.id===id&&f.name===name&&f.operator==="Explore the North"&&f.municipalityCode==="2513"&&f.sections.length===1&&sectionIdentity(s))return project;
}
export async function collectOverkalixMainGeometry(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections[0];
  if(!overkalixMainGeometryRoute(f,s))return f;
  const now=Date.parse(stamp),current=s.sources?.poolMeasurements,old=sectionIdentity(previous)?previous.sources?.poolMeasurements:undefined;
  if(!Number.isFinite(now)||[current,old].some(x=>x&&(x.url!==project||!Number.isFinite(Date.parse(x.checkedAt))||Date.parse(x.checkedAt)>now)))return f;
  const p=pool(s);
  if(!owns(s)&&(p.length!==undefined||p.swimLength!==undefined))return f;
  if(sectionIdentity(previous)&&!owns(previous)&&(pool(previous).length!==undefined||pool(previous).swimLength!==undefined))return f;
  const prior=[s,previous].filter(owns).sort((a,b)=>Date.parse(b.sources.poolMeasurements.checkedAt)-Date.parse(a.sources.poolMeasurements.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.sources.poolMeasurements.checkedAt)<7*86400000;
  const live=recent?undefined:await trySource(project,async()=>{
    const a=await fetchOfficial(project),b=await fetchOfficial(site),c=await fetchOfficial(regional);
    try{return {size:verifyOverkalixGeometry(a,b,c)}}catch{return {changed:true}}
  });
  const visit=s.visit??{notes:[],links:[]},notes=[...visit.notes],visitLinks=[...visit.links];
  if(live?.changed){
    if(!owns(s))return f;
    const pools=s.pools.map(q=>{if(q!==p)return q;const v={...q};delete v.length;return v});
    const sources={...s.sources};delete sources.poolMeasurements;
    return {...f,sections:[{...s,pools,sources,visit:{...visit,notes:notes.filter(n=>n!==note),links:visitLinks.filter(l=>!(l.url===project&&l.title===links[0].title))}}]};
  }
  const evidence=live?.size?{url:project,checkedAt:stamp}:prior?.sources.poolMeasurements;
  if(!evidence)return f;
  const pools=s.pools.map(q=>q===p?{...q,...shape}:q);
  if(!notes.includes(note))notes.push(note);
  for(const l of links)if(!visitLinks.some(x=>x.url===l.url))visitLinks.push(l);
  return {...f,sections:[{...s,pools,sources:{...s.sources,poolMeasurements:evidence},visit:{...visit,notes,links:visitLinks}}]};
}
