import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const project="https://www.nibe.eu/sv-se/nibe-fastighet/projekt/aktivitet-och-avkoppling-i-varma-pooler";
const site="https://www.dafto.se/gora/poolomrade";
const en="https://www.dafto.se/en/activities/pool-area";
const note="Största utomhusbassängen: 25,5 × 12,5 m enligt dokumentationen av den färdigställda värmeinstallationen 2018. Mått för de två barnbassängerna är inte bekräftade.";
const links=[{title:"Dokumenterad värmeinstallation och största bassängens mått (2018)",url:project},{title:"Aktuellt poolområde",url:site}];
const id="dafto-resort-poolomrade",name="Daftö Resorts poolområde";
const target="Utomhusbassäng",names=["Äventyrsbassäng med piratskepp","Barnbassäng",target];
const shape={length:25.5,width:12.5};
function page(h,url,title,heading,proof){
  const a=nordicPageFingerprint(h,url);
  if(a.canonical!==url||a.title!==title||a.headings.length!==1||a.headings[0]!==heading||
     !proof.every(p=>a.text.split(p).length===2))throw Error("Changed exact Daftö source");
}
function alt(h,value){
  const $=load(h);
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,e)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style"))).remove();
  if($("img[alt]").filter((_,e)=>$(e).attr("alt")===value).length!==1)throw Error("Missing current publisher's explicit child adventure-pool identity");
}
export function verifyDaftoGeometry(a,b,c){
  page(a,project,"Daftö resorts varma pooler | NIBE","Aktivitet och avkoppling i varma pooler",[
    "På Daftö Resort finns tre pooler. Den största är 12,5 × 25,5 meter, med 330 kubikmeter vatten som värms till 27 grader. De andra två barnpoolerna innehåller tillsam-mans cirka 80 kubikmeter vatten.",
    "Installationen startade i mars 2018 och tog cirka två månader. Anläggningen kunde testas i början av maj och i god tid till säsongsöppning av poolerna kunde den nya, energieffektiva värmen slås på.",
  ]);
  page(b,site,"Camping med pool på Västkusten | Strömstad | Daftö","Poolområdet på Daftö",[
    "Poolområdet är öppet mellan 21 maj till 5 september 2027. Barnpoolen öppnar i juni.",
    "Ett begränsat antal entrébiljetter finns tillgängliga för dagsbesökare.",
    "Här finns tre pooler med piratskepp, vattenfall, vattenkanoner, rutschkana och utkikstorn. Borda ett piratskepp i äventyrspoolen,",
  ]);
  alt(b,"Children's splash pool featuring a pirate ship water slide play structure and a water-spouting sea monster sculpture.");
  page(c,en,"Pool area | Daftö Resort | Strömstad | Daftö","Pool area at Daftö",[
    "The pool area is open from May 21 to September 5, 2027. The children’s pool opens in June.",
    "A limited number of entrance tickets are available for day visitors.",
    "Here you will find three pools with a pirate ship, waterfalls, water cannons, a slide, and a lookout tower. Board a pirate ship in the adventure pool,",
  ]);
  alt(c,"Children's water park play area with a pirate ship slide and sea monster water feature under a clear blue sky.");
  // The old water temperature is deliberately not returned: the current
  // operator's nominal temperature describes the area without naming a basin.
  return {...shape};
}
function sectionIdentity(s){
  return s?.id===id&&s.name===name&&s.website===site&&s.address==="Dafter 1"&&s.environment==="outdoor"&&
    s.pools?.length===3&&names.every(n=>s.pools.filter(p=>p.name===n&&p.kind==="leisure"&&(p.quantity??1)===1).length===1);
}
function pool(s){return s.pools.find(p=>p.name===target)}
function owns(s){return sectionIdentity(s)&&s.sources?.poolMeasurements?.url===project&&pool(s).length===shape.length&&pool(s).width===shape.width}
export function daftoMainGeometryRoute(f,s){
  if(f.id===id&&f.name===name&&f.operator==="Daftö Resort"&&f.municipalityCode==="1486"&&f.sections.length===1&&sectionIdentity(s))return project;
}
export async function collectDaftoMainGeometry(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections[0];
  if(!daftoMainGeometryRoute(f,s))return f;
  const now=Date.parse(stamp),current=s.sources?.poolMeasurements,old=sectionIdentity(previous)?previous.sources?.poolMeasurements:undefined;
  if(!Number.isFinite(now)||[current,old].some(x=>x&&(x.url!==project||!Number.isFinite(Date.parse(x.checkedAt))||Date.parse(x.checkedAt)>now)))return f;
  const p=pool(s);
  if(!owns(s)&&(p.length!==undefined||p.width!==undefined||p.swimLength!==undefined))return f;
  const prior=[s,previous].filter(owns).sort((a,b)=>Date.parse(b.sources.poolMeasurements.checkedAt)-Date.parse(a.sources.poolMeasurements.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.sources.poolMeasurements.checkedAt)<7*86400000;
  const live=recent?undefined:await trySource(project,async()=>{
    const a=await fetchOfficial(project),b=await fetchOfficial(site),c=await fetchOfficial(en);
    try{return {size:verifyDaftoGeometry(a,b,c)}}catch{return {changed:true}}
  });
  const visit=s.visit??{notes:[],links:[]},notes=[...visit.notes],visitLinks=[...visit.links];
  if(live?.changed){
    if(!owns(s))return f;
    const pools=s.pools.map(q=>{if(q!==p)return q;const v={...q};delete v.length;delete v.width;return v});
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
