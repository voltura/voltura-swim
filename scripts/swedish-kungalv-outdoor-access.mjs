import {getResolvedPDFJS} from "unpdf";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="utebadet-kungalv",name="Utebadet i Kungälv";
const site="https://www.kungalv.se/kultur--fritid/bada/utebadet/";
const plan="https://www.kungalv.se/siteassets/dokument/kommun-och-politik/kvalitet-och-uppfoljning/social-hallbarhet-uppfoljning-2022/uppfoljning-2022-funktionshinderplan.pdf";
const planPage=plan+"#page=8";
const lift="https://www.kungalv.se/siteassets/dokument/kommun-och-politik/kvalitet-och-uppfoljning/social-hallbarhet---uppfoljning-2024/uppfoljning-2024-plan-for-okad-delaktighet.pdf#page=9";
const size=12989927,page=8,totalPages=16;
const proof="Ombyggnaden av toalettbyggnad på utesimbadet färdigställdes under 2022 med tillgänglighetsanpassad toalett med ramp.";
const note="Kommunen dokumenterar att tillgänglighetsanpassad toalett med ramp färdigställdes vid Utebadet 2022. I uppföljningen för 2024 anger kommunen att en mobil bassänglift köpts in; dess aktuella placering och funktion är inte bekräftad. Kontrollera tillgång till hjälpmedel och vägen ner i vattnet med badet före besöket.";
const link={title:"Kommunens uppföljning 2022: tillgänglighetsanpassad toalett och ramp",url:planPage};
const liftLink={title:"Kommunens uppföljning 2024: inköpt mobil bassänglift",url:lift};
const normalize=s=>String(s??"").replace(/\s+/gu," ").trim();
export function verifyKungAlvToiletPage(text,count){
  const t=normalize(text);
  if(count!==totalPages||typeof text!=="string"||text.length>50000||t.split(proof).length!==2||!t.includes("Utveckla tillgängligheten vid utesimbadet i Kungälv."))throw Error("Changed exact Kungälv toilet report");
  return true;
}
export function verifyKungAlvCurrent(html){
  const a=nordicPageFingerprint(html,site);
  return (!a.canonical||a.canonical===site)&&a.title==="Utebadet i Kungälv - kungalv.se"&&a.headings.includes(name)&&
    ["Utebadet ligger vid bandyarenan Skarpe Nord i centrala Kungälv.","50-metersbassäng med 8 banor.","Rund lekbassäng, 13 meter i diameter.","Du som har en funktionsnedsättning och har följa-med-kortet kan använda det till entrén till badet."].every(p=>a.text.includes(p));
}
// Historical physical installation report. Read only the necessary public
// HTTP byte ranges for the exact text page, within a 2 MB budget. No image
// rendering or persistent copy. A successfully verified prior observation is
// immutable historical evidence; subsequently renew only current site identity.
export async function readKungAlvToiletPage(fetchImpl=fetch){
  const controller=new AbortController();
  const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(20000)]);
  let bytes=0,requests=0;
  const readPart=async(begin,end)=>{
    const count=end-begin;
    if(!Number.isInteger(begin)||!Number.isInteger(end)||begin<0||end>size||count<1||count>1000000||bytes+count>2000000||++requests>32)
      throw Error("Kungälv PDF range budget exceeded");
    bytes+=count;
    const r=await fetchImpl(plan,{redirect:"error",headers:{Range:"bytes="+begin+"-"+(end-1),"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal});
    if(r.status!==206||r.url!==plan||!/^application\/pdf\b/iu.test(r.headers.get("content-type")??"")||r.headers.get("content-range")!=="bytes "+begin+"-"+(end-1)+"/"+size||
       Number(r.headers.get("content-length"))!==count){
      await r.body?.cancel();throw Error("Changed exact Kungälv PDF range response");
    }
    const reader=r.body?.getReader();if(!reader)throw Error("Missing Kungälv PDF range body");
    const result=new Uint8Array(count);let written=0;
    try{for(let part=await reader.read();!part.done;part=await reader.read()){
      if(written+part.value.byteLength>count){await reader.cancel();throw Error("Invalid Kungälv PDF range length");}
      result.set(part.value,written);written+=part.value.byteLength;
    }}finally{reader.releaseLock();}
    if(written!==count)throw Error("Incomplete Kungälv PDF range");
    return result;
  };
  let task;
  try{
    const {PDFDataRangeTransport,getDocument}=await getResolvedPDFJS();
    const first=await readPart(0,65536);
    let rejectFailure;
    const failure=new Promise((_,reject)=>{rejectFailure=reject});
    void failure.catch(()=>{});
    signal.addEventListener("abort",()=>rejectFailure(Error("Kungälv PDF range read timed out")),{once:true});
    const range=new PDFDataRangeTransport(size,first,false);
    range.requestDataRange=(start,end)=>readPart(start,end).then(data=>range.onDataRange(start,data)).catch(rejectFailure);
    task=getDocument({range,disableAutoFetch:true,disableStream:true,rangeChunkSize:65536,disableFontFace:true,useSystemFonts:false,isEvalSupported:false});
    const doc=await Promise.race([task.promise,failure]);
    const p=await Promise.race([doc.getPage(page),failure]);
    const content=await Promise.race([p.getTextContent(),failure]);
    return verifyKungAlvToiletPage(content.items.map(x=>x.str??"").join(" "),doc.numPages);
  }finally{controller.abort();if(task)await task.destroy();}
}

function fits(s){return s?.id===id&&s.name===name&&s.website===site&&s.address==="Simbadsgatan 2"&&s.environment==="outdoor"&&s.pools?.length===2&&s.pools.some(p=>p.name==="50-metersbassäng"&&p.length===50&&p.kind==="lap")&&s.pools.some(p=>p.name==="Rund lekbassäng"&&p.kind==="leisure");}
export function kungalvAccessRoute(f,s){return f?.id===id&&f.name===name&&f.operator==="Kungälvs Handbollklubb"&&f.municipalityCode==="1482"&&f.sections.length===1&&fits(s)?planPage:undefined;}
function owned(s,now){const a=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===planPage&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.accessible:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==planPage&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectKungalvAccess(f,previous,stamp,fetchOfficial,trySource,readToilet=readKungAlvToiletPage){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!kungalvAccessRoute(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<7*86400000;
  let live;
  if(!recent){
    live=await trySource(site,async()=>{const html=await fetchOfficial(site);try{return verifyKungAlvCurrent(html)}catch{return false;}});
    if(live===true&&!prior)live=await trySource(planPage,readToilet);
  }
  const value=live===true?{available:true,source:{url:planPage,checkedAt:stamp},guidance:note}:
    live===undefined&&prior?prior:undefined;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),links=visit.links.filter(l=>!(l.url===link.url&&l.title===link.title));
  if(value){notes.push(note);if(!links.some(l=>l.url===link.url))links.push(link);if(!links.some(l=>l.url===liftLink.url))links.push(liftLink);}
  if(!value&&!owned(s,now)&&!visit.notes.includes(note))return f;
  // A scoped positive can supersede an earlier source-verified unknown
  // availability for the mobile lift, but never a separate boolean source.
  const accessible=value??{available:null};
  return {...f,sections:[{...s,amenities:{...s.amenities,accessible},visit:{...visit,notes,links}}]};
}
