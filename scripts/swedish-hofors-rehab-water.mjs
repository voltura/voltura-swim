// The municipality's current standing rehab page states a separate reservable
// 34 C therapy basin. Region Gävleborg's May 2026 venue-specific FaR listing
// independently identifies the same rehab basin (native fingerprint below).
// This is a structured version of an existing visitor note, not a measured
// temperature of the ordinary swimming or children's basin.
export const hoforsRehabRule={
 id:"hoforshallens-simhall",name:"Hoforshallen simhall",operator:"Hofors kommun",municipalityCode:"2104",address:"Göklundsvägen 8",
 website:"https://hofors.se/kultur--fritid/idrottsanlaggningar/hoforshallen-simhall.html",
 url:"https://hofors.se/kultur--fritid/idrottsanlaggningar/hoforshallen-simhall/rehabbassang.html",
 checkedAt:"2027-01-01T22:21:07Z",validTo:"2027-06-30",digest:"77d290b5892dd7adcbcf69133c3480c163b188180f09e921e98c74dcadb322d8",
 corroboration:"https://far.regiongavleborg.se/Home/Index/8",corroborationDigest:"f0f5e046f18a32c44aa276f48c685f9db7f97a35fa70cb304fe49250924a5857",
 proof:["Rehabbassängen bokas via lokalbokningen och kan användas för vattengymnastik, babysim,simskola och rehabträning.","I rehabbassängen är det 34 grader & vi har olika alternativ för människor med funktionshinder att ta sig ner & upp ur bassängen."],
};
const r=hoforsRehabRule;
const basePools=[{name:"Simbassäng",length:25,kind:"lap"},{name:"Barnbassäng",kind:"leisure"}];
const poolAt=checkedAt=>({name:"Rehabbassäng",kind:"therapy",temperature:34,temperatureSource:{url:r.url,checkedAt},restricted:true});
const fits=(f,s)=>f?.id===r.id&&f.name===r.name&&f.operator===r.operator&&f.municipalityCode===r.municipalityCode&&f.sections.length===1&&s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===r.website&&s.environment==="indoor"&&!s.reservationOnly;
const own=p=>p?.name==="Rehabbassäng"&&p.kind==="therapy"&&p.temperature===34&&p.restricted===true&&p.temperatureSource?.url===r.url&&Object.keys(p).sort().join("|")==="kind|name|restricted|temperature|temperatureSource"&&Object.keys(p.temperatureSource).sort().join("|")==="checkedAt|url"&&Number.isFinite(Date.parse(p.temperatureSource.checkedAt));
const seedMatches=p=>basePools.every(x=>p.filter(y=>y.name===x.name&&y.kind===x.kind&&Object.entries(x).every(([k,v])=>y[k]===v)).length===1)&&p.filter(y=>!own(y)).length===2;
export function verifyHoforsRehab(html,fingerprint){
 const a=fingerprint(html,r.url);
 return a.title==="Rehabbassäng - Hofors kommun"&&a.headings.length===1&&a.headings[0]==="Rehabbassäng"&&a.digest===r.digest&&r.proof.every(p=>a.text.includes(p));
}
export async function refreshHoforsRehab(facilities,previous,fetchOfficial,trySource,stamp,today,fingerprint){
 const now=Date.parse(stamp),checked=Date.parse(r.checkedAt);
 if(!Number.isFinite(now)||now<checked)return false;
 const f=facilities.find(x=>x.id===r.id),s=f?.sections[0];
 if(!fits(f,s)||!Array.isArray(s.pools))return false;
 const prior=previous?.get(s.id);
 const remove=()=>{const n=s.pools.filter(p=>!own(p));if(n.length===s.pools.length)return false;s.pools=n;return true;};
 if(today>r.validTo)return remove();
 // Do not create duplicates or interfere with independent new pool inventory.
 if(!seedMatches(s.pools)||s.pools.filter(own).length>1||fits(f,prior)&&(!seedMatches(prior.pools??[])||prior.pools.filter(own).length>1))return false;
 const at=[...s.pools,...(fits(f,prior)?prior.pools:[])].filter(own).map(p=>p.temperatureSource.checkedAt)
  .filter(t=>Date.parse(t)>=checked&&Date.parse(t)<=now).sort().at(-1)??r.checkedAt;
 let verifiedAt=at;
 if(now-Date.parse(at)>=23*3600000){
  let mismatch=false;
  const result=await trySource(r.url,async()=>{
   const html=await fetchOfficial(r.url);
   try{if(verifyHoforsRehab(html,fingerprint))return true;}catch{/* changed source identity */}
   mismatch=true;throw Error("Changed Hofors rehab basin description; review");
  });
  if(mismatch)return remove();
  if(result===true)verifiedAt=stamp;
 }
 const replacement=poolAt(verifiedAt);
 s.pools=s.pools.some(own)?s.pools.map(p=>own(p)?replacement:p):[...s.pools,replacement];
 return true;
}
