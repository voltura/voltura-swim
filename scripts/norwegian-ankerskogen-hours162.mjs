import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
const id="no-ankerskogen-svommehall-og-idrettspark",website="https://www.ankerskogen.no/";
const hub=website+"2026/04/29/vi-forbedrer-fasilitetene/",oldUrl=website+"avvikende-apningstider/";
const from="2027-01-02",through="2027-01-10",checkedAt="2027-01-02T14:37:18.031Z";
const oslo=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
export const ankerskogen162={
 id,website,hub,checkedAt,through,digest:"456b1b64c8c6e6a1dbb1ac0e5bf56a3f4322554bcc19e058d25fafe49450a1ed",
 rawDigest:"5d1ee9a72cfc86b0028f5304af7ec3c855b6ab32431c999a31bbadd531c2edd5",
 destination:["Ankerskogen svømmehall","Ankerskogen svømmehall","3403","Ankerskogen svømmehall","Ankerskogvegen 7, 2319 Hamar","indoor",false],location:[60.804,11.066],
 documents:[
  {title:"Timeplan 25-metersbassenget uke 53",url:website+"wp-content/uploads/2026/12/Timeplan-25-metersbassenget-uke-53.pdf",sha:"f6bdfc13327167e59b60381ac76bd45fbeec2f7491cfe3193c50d5854cd39ecf",size:84637},
  {title:"Timeplan 25-metersbassenget uke 1 2027",url:website+"wp-content/uploads/2027/01/Timeplan-25-metersbasseng-uke-1-2027.pdf",sha:"68fdcf7664f1f1c04f3472f1c96612715122aec11755bee7ac6ec7303cf96511",size:88444},
  {title:"Timeplan terapibassenget uke 53",url:website+"wp-content/uploads/2026/12/Timeplan-terapibasseng-uke-53.pdf",sha:"53230b3a0f89580a1967473ac4a0749964b322f832d932bb996fd3f59c98d865",size:100755},
  {title:"Timeplan terapibassenget uke 1 2027",url:website+"wp-content/uploads/2027/01/Timeplan-terapibassenget-uke-1-2027.pdf",sha:"25702dee729589b5fbeaef283ae8511b1bba936eec37b648c076e8b776567ffe",size:104102}
 ]
};
const swimNote="25-meters treningsbasseng: publisert tid for svømmetrening for medlemmer og gjester. Atkomst via velværeavdelingen; annen kapasitet og dagsavvik kan forekomme.";
const therapyNote="Terapibassenget: tid for egentrening og svømmeopplæring for medlemmer og gjester. Timeplanen oppgir barn under 3 år. Avklar alder, aktivitet og adgang før besøk.";
const visitNote="Ankerskogen har egne bassengtimeplaner for 2.–10. januar 2027, ikke en fri åpningstid for alle bassengene. 25-metersbassenget brukes til svømmetrening, med atkomst via velværeavdelingen; terapibassenget har egne tider og vilkår. Familieavdelingen stenger 4. januar under rehabiliteringen, og gjenåpning er ikke bekreftet. 50-metersbassenget, stupetårnet, varmebassenget og hovedgarderobene er fortsatt stengt. Sjekk neste ukes timeplan etter 10. januar.";
const m=x=>Math.floor(x/100)*60+x%100;
const s=(a,b,n)=>({start:m(a),end:m(b),...n&&{note:n}});
const t=(a,b)=>({...s(a,b,therapyNote),restricted:true});
const lane=n=>"Oppgitt "+n+" baner ledig, svømmetrening.";
// From the dated operator PDFs, visually checked by exact colour legend
// and printed times, not inferred from grid cell heights or school hours.
export function reviewedAnkerskogenProgramme162(at){
 const d=ankerskogen162.documents;
 const group=(i,poolName,kind,length,validFrom,validTo,week,note)=>({kind:"swim",label:poolName+(i%2?" – uke 1":" – uke 53"),poolName,poolKind:kind,...length&&{poolLength:length},
  validFrom,validTo,week,notes:[note,"Timeplan for denne datoen; ikke ordinær ukentlig åpningstid eller garanti for kapasitet."],source:{url:d[i].url,checkedAt:at}});
 return [
  group(0,"Treningsbasseng","lap",25,from,"2027-01-03",[null,null,null,null,null,[s(1115,1630)],[s(1000,1630)]],swimNote),
  group(1,"Treningsbasseng","lap",25,"2027-01-04",through,[
   [s(1100,1130),s(1230,1630),s(1830,2030)],
   [s(630,800),s(1100,1130),s(1230,1500),s(1930,2030,lane("2–3"))],
   [s(1100,1130),s(1230,1630),s(1830,2030)],
   [s(630,800),s(1100,1130),s(1230,1500),s(1930,2030)],
   [s(1100,1130),s(1230,1600),s(1800,2030)],
   [s(1000,1115,lane("2–3")),s(1115,1630)],
   [s(1000,1115,lane("2")),s(1115,1630)]
  ],swimNote),
  group(2,"Terapibassenget","leisure",null,from,"2027-01-03",[null,null,null,null,null,[t(1000,1630)],[t(1000,1630)]],therapyNote),
  group(3,"Terapibassenget","leisure",null,"2027-01-04",through,[
   [t(1315,1555),t(1800,1930)],[t(630,800),t(1700,1900),t(2000,2030)],
   [t(1245,1555),t(1700,2030)],[t(630,800),t(1410,1900),t(2000,2030)],
   [t(1145,2030)],[t(1000,1030),t(1230,1630)],[t(1105,1630)]
  ],therapyNote)
 ];
}
const historic=s=>s.hours.filter(g=>g.source?.url===oldUrl&&g.validFrom==="2026-12-30"&&g.validTo==="2027-01-01"&&g.label==="Familieavdeling og 25-metersbasseng");
function identity(f,s,seed=false){
 const r=ankerskogen162;
 return f.id===id&&f.sections.length===1&&f.sections[0]===s&&f.directory==="https://badelandene.no/badeland/"&&s.id===id&&s.website===website&&same(s.location,r.location)&&
 matchesNordicReviewPin(f,s,r.destination)&&!s.closure&&!s.reservationOnly&&!s.statusRequired&&!s.outdoorStatusRequired&&
 s.pools?.some(p=>p.name==="Treningsbasseng"&&p.kind==="lap"&&p.length===25)&&
 (seed||s.pools.some(p=>p.name==="Terapibassenget"&&p.kind==="leisure"))&&Array.isArray(s.visit?.notes)&&Array.isArray(s.visit?.links);
}
function edition(s){
 const old=historic(s),active=s.hours.filter(g=>!old.includes(g));
 if(old.length>1)return;
 if(!active.length&&[oldUrl,website].includes(s.sources?.hours?.url)&&
  (old.length||!s.exceptions.length&&!s.sources.hours.checkedAt))return "initial";
 const at=s.sources?.hours?.checkedAt;
 if(s.sources?.hours?.url===hub&&Number.isFinite(Date.parse(at))&&same(active,reviewedAnkerskogenProgramme162(at)))return "reviewed";
}
function apply(f,at){
 const s=f.sections[0],phase=edition(s);
 if(!identity(f,s)||!phase||Date.parse(s.sources.hours.checkedAt)>Date.parse(at))return false;
 s.hours=[...historic(s),...reviewedAnkerskogenProgramme162(at)];
 s.sources={...s.sources,hours:{url:hub,checkedAt:at},hoursSupplement:{url:ankerskogen162.documents[1].url,checkedAt:at}};
 if(!s.visit.notes.includes(visitNote))s.visit.notes.push(visitNote);
 for(const d of ankerskogen162.documents)if(!s.visit.links.some(x=>x.url===d.url))s.visit.links.push({title:d.title,url:d.url});
 return true;
}
export function applyAnkerskogen162Receipt(candidate,seed,at){
 if(candidate.market!=="no"||seed?.market!=="no"||!Number.isFinite(Date.parse(at))||Date.parse(at)<Date.parse(checkedAt)||Date.parse(at)-Date.parse(checkedAt)>3*3600000||oslo.format(new Date(at))>through)return false;
 const a=candidate.facilities.find(f=>f.id===id),b=seed.facilities.find(f=>f.id===id);
 return Boolean(a&&b&&identity(b,b.sections[0],true)&&edition(a.sections[0])==="initial"&&apply(a,checkedAt));
}
export function ankerskogen162Route(f,at,plan){
 const timestamp=Date.parse(at),s=f.sections[0];
 if(!Number.isFinite(timestamp)||timestamp<Date.parse(checkedAt)||oslo.format(timestamp)>through||!identity(f,s)||!edition(s))return false;
 if(plan){plan(id,"hours","ankerskogen-dated-pdf",hub,undefined,through);for(const d of ankerskogen162.documents)plan(id,"hoursSupplement","ankerskogen-dated-pdf",d.url,undefined,through);return true;}
 return edition(s)==="initial"||timestamp-Date.parse(s.sources.hours.checkedAt)>=8*3600000;
}
export function proveAnkerskogenHub162(html){
 const r=ankerskogen162,fp=reviewedArticleFingerprint(html,hub),$=load(html);
 if(fp.title!=="Vi forbedrer fasilitetene og er snart i mål | Ankerskogen"||fp.digest!==r.digest||
 !fp.text.includes("25-metersbassenget: Åpent med timeplan for ordinært publikum.")||!fp.text.includes("Terapibassenget: Åpent med timeplan"))throw Error("Changed Ankerskogen rehab status");
 for(const d of r.documents)if($("a[href]").toArray().filter(a=>$(a).text().trim()===d.title&&$(a).attr("href")===d.url&&!$(a).closest("[hidden],[inert],[aria-hidden=true i],template").length).length!==1)throw Error("Changed Ankerskogen week link");
}
export function proveAnkerskogenPdf162(d,bytes){
 if(bytes.length!==d.size||bytes.subarray(0,5).toString()!=="%PDF-"||createHash("sha256").update(bytes).digest("hex")!==d.sha)throw Error("Changed Ankerskogen weekly timetable");
}
export async function refreshAnkerskogen162(f,at,{fetchImpl=globalThis.fetch,canStartSource=()=>true}={}){
 if(!ankerskogen162Route(f,at))return false;
 const read=async(url,type)=>{
  if(!canStartSource())throw Error("Ankerskogen source budget exhausted");
  const response=await fetchSourceResponse(url,{headers:{accept:type==="text"?"text/html":"application/pdf"},redirect:"error",signal:AbortSignal.timeout(10000)},fetchImpl);
  if(response.status!==200||response.url!==url||response.redirected||response.headers.has("refresh")||
  !(type==="text"?/^text\/html\b/iu:/^application\/pdf\b/iu).test(response.headers.get("content-type")??"")){
   await response.body?.cancel();throw Error("Wrong Ankerskogen source");
  }
  return readSourceResponse(response,type);
 };
 proveAnkerskogenHub162(await read(hub,"text"));
 for(const d of ankerskogen162.documents)proveAnkerskogenPdf162(d,Buffer.from(await read(d.url,"bytes")));
 return apply(f,at);
}
