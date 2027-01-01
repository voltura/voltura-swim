// Exact public owner announcement, verified during the winter 2027 review.
// The current spa FAQ says the relax operates only on hotel opening days.
export const nayaJanuaryClosureRule={
 id:"naya-retreat-spa",name:"Naya Retreat & Hotell",operator:"Naya Retreat & Hotell",municipalityCode:"0840",address:"Dansbanevägen 3",
 website:"https://www.nayaretreat.se/spa-pa-oland/",url:"https://www.nayaretreat.se/oland-i-januari/",
 checkedAt:"2027-01-01T21:38:57.094Z",digest:"eb15a8cb523d7a3e504c85276bd8850f6c03a63f2c544e410601bfcc2044bfe9",
 proof:["Naya i januari 2027 När vi har öppet.","HotelletStängt 2–31 januariÖppet 1 januari. Vi öppnar igen 4 februari.",
  "Relaxen har bastu, jacuzzi och en utomhuspool som håller 26 grader året om. Passen går kl 10–14 och 16–20"],
 // Current direct spa FAQ checked 2027-01-01T21:38:57.124Z, SHA256
 // 79e9fd84590580721395c377bb01b2765d1b427cf9f0cb8de38e27ee0c7b75ed:
 // "Är relaxen öppen vintertid? Ja, de dagar hotellet har öppet."
 from:"2027-01-02",to:"2027-02-03",
 text:"Naya har enligt hotellets januariprogram stängt 2–31 januari 2027 och planerar att öppna igen den 4 februari. Relaxen är öppen endast de dagar hotellet är öppet och är därför planerat stängd 2 januari–3 februari. Kontrollera återöppning och bokningsbara pass med hotellet."
};
const r=nayaJanuaryClosureRule;
const owns=c=>c?.from===r.from&&c?.to===r.to&&c?.url===r.url&&c?.text===r.text;
const fits=(f,s)=>f?.id===r.id&&f.name===r.name&&f.operator===r.operator&&f.municipalityCode===r.municipalityCode&&f.sections.length===1&&
 s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.environment==="outdoor"&&s.reservationOnly===true&&s.website===r.website;
const conflicts=s=>s&&(s.closure&&!owns(s.closure)||s.sources?.status&&s.sources.status.url!==r.url||
 (s.exceptions??[]).some(e=>e.from<=r.to&&e.to>=r.from&&e.intervals?.length&&(!e.kind||e.kind==="swim"))||
 (s.holidays??[]).some(h=>h.date>=r.from&&h.date<=r.to&&h.intervals?.length&&(!h.kind||h.kind==="swim"))||
 (s.hours??[]).some(h=>h.kind==="swim"&&h.validFrom>=r.from&&h.validFrom<=r.to&&h.week.some(d=>d?.length)));
export function verifyNayaJanuaryClosure(html,fingerprint){
 const a=fingerprint(html,r.url);
 return a.digest===r.digest&&r.proof.every(p=>a.text.includes(p));
}
export async function refreshNayaJanuaryClosure(facilities,previous,fetchOfficial,trySource,stamp,today,fingerprint){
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
   try{if(verifyNayaJanuaryClosure(html,fingerprint))return true;}catch{/* parser change */}
   mismatch=true;throw Error("Changed Naya January closure announcement; review current dates");
  });
  if(mismatch)return remove();
  if(confirmed===true)verifiedAt=stamp;
 }
 s.closure={from:r.from,to:r.to,url:r.url,text:r.text};
 s.sources??={};
 s.sources.status={url:r.url,checkedAt:verifiedAt};
 return true;
}
