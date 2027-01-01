import {getResolvedPDFJS} from "unpdf";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const id="harslovsbadet",name="Härslövsbadet";
const site="https://www.landskrona.se/uppleva-och-gora/idrott-motion-och-friluftsliv/badhus-och-friluftsbad/harslovsbadet/";
const operator=site.replace("www.","");
const plan="https://cms.landskrona.se/wp-content/uploads/2024/09/oversiktsplan-2030-landskrona_stadsbyggnad_2016-02-29.pdf";
export const harslovPlanPage=plan+"#page=96";
const size=82834138,page=96,totalPages=250;
const proof="I anslutning till Härslövs skola ligger Härslövsbadet, ett friluftsbad med 25 meters bassäng, undervisningsbassäng och plaskbassäng.";
const note="Den stora badbassängen är 25 meter enligt Landskronas antagna översiktsplan (befintligt bad, sidan 96), även beskriven i stadens upphandling av driften 2020. Kommunen anger fortfarande samma tre bassängtyper. Övriga mått är inte verifierade.";
const links=[{title:"Landskronas antagna översiktsplan, befintliga Härslövsbadet s. 96",url:harslovPlanPage},
  {title:"Aktuellt badutbud på Härslövsbadet",url:operator},
  {title:"Arkiverat upphandlingsmeddelande och tilldelning 2020 (OJS 104-251822)",url:"https://se.openprocurements.com/tender/2020-drift-av-friluftsbad/"}];
const normalize=s=>String(s??"").replace(/\s+/gu," ").trim();
export function verifyHarslovPlanPage(text,count){
  if(count!==totalPages||typeof text!=="string"||text.length>50000||normalize(text).split(proof).length!==2)throw Error("Changed exact adopted Härslöv plan page");
  return 25;
}
export function verifyHarslovCurrent(html){
  const a=nordicPageFingerprint(html,operator);
  if(a.canonical!==operator||a.title!=="Härslövsbadet |"||a.headings.length!==2||a.headings[0]!=="Välkommen till Landskrona"||a.headings[1]!==name||
     !["Badet är ett utomhusbad och är endast öppet sommartid. Här finns en badbassäng, en undervisningsbassäng, en plaskbassäng samt bastu.",
       "Verksamheten under säsongen drivs av föreningen Landskrona simsällskap.","Besöksadress Mejerivägen 20, 261 65 Härslöv"]
       .every(p=>a.text.split(p).length===2))throw Error("Changed current Härslöv pool identity");
  return true;
}
// The adopted plan is ~83 MB with many photos. Retrieve only ordinary,
// public HTTP byte ranges needed by PDF.js for the named text page. Never
// download the full document or retain images/HTML/ranges beyond this read.
export async function readHarslovPlanPage(fetchImpl=fetch){
  const controller=new AbortController();
  const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(20000)]);
  let bytes=0,requests=0;
  const readPart=async(begin,end)=>{
    const count=end-begin;
    if(!Number.isInteger(begin)||!Number.isInteger(end)||begin<0||end>size||count<1||count>1000000||bytes+count>2000000||++requests>32)
      throw Error("Härslöv PDF range budget exceeded");
    bytes+=count;
    const r=await fetchImpl(plan,{redirect:"error",headers:{Range:"bytes="+begin+"-"+(end-1),"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal});
    if(r.status!==206||r.url!==plan||!/^application\/pdf\b/iu.test(r.headers.get("content-type")??"")||r.headers.get("content-range")!=="bytes "+begin+"-"+(end-1)+"/"+size||
       Number(r.headers.get("content-length"))!==count){
      await r.body?.cancel();throw Error("Changed exact Härslöv PDF range response");
    }
    const reader=r.body?.getReader();if(!reader)throw Error("Missing Härslöv PDF range body");
    const result=new Uint8Array(count);let written=0;
    try{for(let part=await reader.read();!part.done;part=await reader.read()){
      if(written+part.value.byteLength>count){await reader.cancel();throw Error("Invalid Härslöv PDF range length");}
      result.set(part.value,written);written+=part.value.byteLength;
    }}finally{reader.releaseLock();}
    if(written!==count)throw Error("Incomplete Härslöv PDF range");
    return result;
  };
  let task;
  try{
    const {PDFDataRangeTransport,getDocument}=await getResolvedPDFJS();
    const first=await readPart(0,65536);
    let rejectFailure;
    const failure=new Promise((_,reject)=>{rejectFailure=reject});
    void failure.catch(()=>{});
    signal.addEventListener("abort",()=>rejectFailure(Error("Härslöv PDF range read timed out")),{once:true});
    const range=new PDFDataRangeTransport(size,first,false);
    range.requestDataRange=(start,end)=>readPart(start,end).then(data=>range.onDataRange(start,data)).catch(rejectFailure);
    task=getDocument({range,disableAutoFetch:true,disableStream:true,rangeChunkSize:65536,disableFontFace:true,useSystemFonts:false});
    const doc=await Promise.race([task.promise,failure]);
    const p=await Promise.race([doc.getPage(page),failure]);
    const content=await Promise.race([p.getTextContent(),failure]);
    return verifyHarslovPlanPage(content.items.map(x=>x.str??"").join(" "),doc.numPages);
  }finally{controller.abort();if(task)await task.destroy();}
}
const target="Badbassäng";
function fits(s){return s?.id===id&&s.name===name&&s.website===site&&s.address==="Mejerivägen 20"&&s.environment==="outdoor"&&s.pools?.length===3&&
  [[target,"leisure"],["Undervisningsbassäng","teaching"],["Plaskbassäng","leisure"]].every(([n,k])=>s.pools.filter(p=>p.name===n&&p.kind===k&&(p.quantity??1)===1).length===1);}
function pool(s){return s.pools.find(p=>p.name===target)}
function owns(s){return fits(s)&&s.sources?.poolMeasurements?.url===harslovPlanPage&&pool(s).length===25&&pool(s).width===undefined&&pool(s).swimLength===undefined}
export function harslovMainGeometryRoute(f,s){if(f.id===id&&f.name===name&&f.operator==="Landskrona Simsällskap"&&f.municipalityCode==="1282"&&f.sections.length===1&&fits(s))return harslovPlanPage;}
export async function collectHarslovMainGeometry(f,previous,stamp,fetchOfficial,trySource,readPlan=readHarslovPlanPage){
  const s=f.sections[0],now=Date.parse(stamp);
  if(!harslovMainGeometryRoute(f,s)||!Number.isFinite(now))return f;
  const p=pool(s),current=s.sources?.poolMeasurements,old=fits(previous)?previous.sources?.poolMeasurements:undefined;
  if([current,old].some(x=>x&&(x.url!==harslovPlanPage||!Number.isFinite(Date.parse(x.checkedAt))||Date.parse(x.checkedAt)>now))||
     !owns(s)&&(p.length!==undefined||p.width!==undefined||p.swimLength!==undefined))return f;
  const prior=[s,previous].filter(owns).sort((a,b)=>Date.parse(b.sources.poolMeasurements.checkedAt)-Date.parse(a.sources.poolMeasurements.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.sources.poolMeasurements.checkedAt)<7*86400000;
  let live;
  if(!recent){
    const checked=await trySource(operator,async()=>{const html=await fetchOfficial(operator);try{return verifyHarslovCurrent(html)}catch{return false}});
    if(checked===false)live=false;
    // The historical page is immutable and already source-verified in
    // prior data. Recheck only the current municipal identity on schedule.
    if(checked===true)live=prior?true:(await trySource(harslovPlanPage,async()=>await readPlan()))===25?true:undefined;
  }
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),visitLinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(live===false){
    if(!owns(s))return f;
    const pools=s.pools.map(q=>{if(q!==p)return q;const v={...q};delete v.length;return v});
    const sources={...s.sources};delete sources.poolMeasurements;
    return {...f,sections:[{...s,pools,sources,visit:{...visit,notes,links:visitLinks}}]};
  }
  const source=live===true?{url:harslovPlanPage,checkedAt:stamp}:prior?.sources.poolMeasurements;
  if(!source)return f;
  for(const l of links)if(!visitLinks.some(x=>x.url===l.url))visitLinks.push(l);
  return {...f,sections:[{...s,pools:s.pools.map(q=>q===p?{...q,length:25}:q),
    sources:{...s.sources,poolMeasurements:source},visit:{...visit,notes:[...notes,note],links:visitLinks}}]};
}
