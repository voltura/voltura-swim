// Direct spa operator page last modified 2026-12-30T10:39:31+01:00,
// with its current winter opening schedule and January interruption.
export const farnaJanuaryClosureRule={
 id:"farna-herrgard-spa",name:"Färna Herrgård & Spa",operator:"Färna Herrgård & Spa",municipalityCode:"1904",address:"Färna Herrgård 1",
 website:"https://farnaherrgard.se/spa/dagspa/",url:"https://farnaherrgard.se/spa/",
 checkedAt:"2027-01-01T23:59:45.904Z",digest:"0f0751851f0f6f1d1e296768c8a8537e3367aefea79db62004cb26107c7b683d",
 proof:["Spa håller stängt från 1 – 4 januari","Lördag kl. 09.00–22.00 (09.00-20:00 fram till 8/1 då vi åter har öppet till 22.00)"],
 from:"2027-01-01",to:"2027-01-04",
 text:"Färnas aktuella spaöppettider (uppdaterade 30 december 2026) anger stängt 1–4 januari 2027. Kontrollera aktuella bokningsbara spatider efter uppehållet. Hotellets övriga verksamhet omfattas inte av beskedet."
};
const r=farnaJanuaryClosureRule;
const owns=c=>c?.from===r.from&&c?.to===r.to&&c?.url===r.url&&c?.text===r.text;
const fits=(f,s)=>f?.id===r.id&&f.name===r.name&&f.operator===r.operator&&f.municipalityCode===r.municipalityCode&&f.sections.length===1&&
 s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.environment==="mixed"&&s.reservationOnly===true&&s.website===r.website;
const conflicts=s=>s&&(s.closure&&!owns(s.closure)||s.sources?.status&&s.sources.status.url!==r.url||
 (s.exceptions??[]).some(e=>e.from<=r.to&&e.to>=r.from&&e.intervals?.length&&(!e.kind||e.kind==="swim"))||
 (s.holidays??[]).some(h=>h.date>=r.from&&h.date<=r.to&&h.intervals?.length&&(!h.kind||h.kind==="swim"))||
 (s.hours??[]).some(h=>h.kind==="swim"&&h.validFrom>=r.from&&h.validFrom<=r.to&&h.week.some(d=>d?.length)));
export function verifyFarnaJanuaryClosure(html,fingerprint){
 const a=fingerprint(html,r.url);
 return a.digest===r.digest&&r.proof.every(p=>a.text.includes(p));
}
export async function refreshFarnaJanuaryClosure(facilities,previous,fetchOfficial,trySource,stamp,today,fingerprint){
 const now=Date.parse(stamp),checked=Date.parse(r.checkedAt);
 if(!Number.isFinite(now)||now<checked)return false;
 const f=facilities.find(f=>f.id===r.id),s=f?.sections[0];
 if(!fits(f,s))return false;
 const prior=previous?.get(s.id);
 const remove=()=>{
  if(!owns(s.closure))return false;
  delete s.closure;
  if(s.sources?.status?.url===r.url)delete s.sources.status;
  return true;
 };
 if(today>r.to||conflicts(s)||fits(f,prior)&&conflicts(prior))return remove();
 const at=[s,prior].filter(p=>fits(f,p)&&owns(p.closure)&&p.sources?.status?.url===r.url)
  .map(p=>p.sources.status.checkedAt).filter(t=>Date.parse(t)>=checked&&Date.parse(t)<=now).sort().at(-1)??r.checkedAt;
 let verifiedAt=at;
 if(now-Date.parse(at)>=23*3600000){
  let mismatch=false;
  const confirmed=await trySource(r.url,async()=>{
   const html=await fetchOfficial(r.url);
   try{if(verifyFarnaJanuaryClosure(html,fingerprint))return true;}catch{/* parser change */}
   mismatch=true;throw Error("Changed Färna January closure announcement; review current dates");
  });
  if(mismatch)return remove();
  if(confirmed===true)verifiedAt=stamp;
 }
 s.closure={from:r.from,to:r.to,url:r.url,text:r.text};
 s.sources??={};
 s.sources.status={url:r.url,checkedAt:verifiedAt};
 return true;
}
