// Named separate activity pool documented by the municipal pool inventory and
// current course page, not the similarly warm Barnlandet leisure pool.
// Native motion article raw 7d2fe825981bb4b149faf5542a33d89b99bb5b3359bd7ec8478a1c9946d9cb2a;
// named activity page raw 24c0ed37ea5c19bbb13b8de117d47edadee69e8c950cff1abc810fe854172bfc.
export const sundsta159={
 id:"sundstabadet",name:"Sundstabadet",operator:"Karlstads kommun",municipalityCode:"1780",address:"Drottning Kristinas väg 3",website:"https://karlstad.se/sundstabadet",
 url:"https://karlstad.se/sundstabadet/bada/motionssim",digest:"7c6db07aeff82eae2a304e90279592c2f249f8f786d9e19511e7f3bfb9e9c9f5",
 corroboration:"https://karlstad.se/sundstabadet/oppettider/aktivitetsbassangen",corroborationDigest:"b5eac6d0ba585ea6bb17be09b7e652d551de153d61238c14860ca7cbc8ed0f9f",
 checkedAt:"2027-01-02T13:34:00.000Z",validTo:"2027-06-30"
};
const r=sundsta159,baseNames=["Stora bassängen","Motionsbassängen","Upplevelsebad","Barnlandet","Varmpool"];
const own=p=>p?.name==="Aktivitetsbassängen"&&p.kind==="teaching"&&JSON.stringify(p.temperature)==="[32,33]"&&p.temperatureSource?.url===r.url&&JSON.stringify(p.depth)==="[0.9,1.2]"&&Object.keys(p).sort().join("|")==="depth|kind|name|temperature|temperatureSource";
const matches=(f,s)=>f?.id===r.id&&f.name===r.name&&f.operator===r.operator&&f.municipalityCode===r.municipalityCode&&f.sections.length===1&&s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===r.website&&s.environment==="indoor"&&!s.reservationOnly;
const base=p=>Array.isArray(p)&&baseNames.every(name=>p.filter(x=>x.name===name).length===1)&&p.filter(x=>!own(x)).length===baseNames.length&&p.filter(own).length<=1;
export function verifySundsta159(first,second,fingerprint){
 const a=fingerprint(first,r.url),b=fingerprint(second,r.corroboration);
 return a.digest===r.digest&&a.headings.length===1&&a.headings[0]==="Motionssim"&&a.text.includes("Vi har tre bassänger för simning.")&&a.text.includes("Aktivitetsbassängen håller behagliga 32-33 grader")&&a.text.includes("djupet varierar mellan 90 cm-120 cm")&&
 b.digest===r.corroborationDigest&&b.headings.length===1&&b.headings[0]==="Aktivitetsbassängen"&&b.text.includes("är placerad mitt emellan Stora bassängen och Motionsbassängen.");
}
export async function refreshSundsta159(facilities,previous,fetchOfficial,trySource,stamp,today,fingerprint){
 const now=Date.parse(stamp),first=Date.parse(r.checkedAt);if(!Number.isFinite(now)||now<first)return false;
 const f=facilities.find(f=>f.id===r.id),s=f?.sections?.[0];if(!matches(f,s)||!Array.isArray(s.pools))return false;
 const prior=previous?.get(s.id);
 const remove=()=>{const p=s.pools.filter(x=>!own(x));if(p.length===s.pools.length)return false;s.pools=p;return true};
 if(today>r.validTo)return remove();
 if(!base(s.pools)||matches(f,prior)&&!base(prior.pools))return false;
 const at=[...s.pools,...(matches(f,prior)?prior.pools:[])].filter(own).map(p=>p.temperatureSource.checkedAt).filter(t=>Date.parse(t)>=first&&Date.parse(t)<=now).sort().at(-1)??r.checkedAt;
 let verified=at;
 if(now-Date.parse(at)>=23*3600000){
  let mismatch=false;const result=await trySource(r.url,async()=>{const [a,b]=await Promise.all([fetchOfficial(r.url),fetchOfficial(r.corroboration)]);try{if(verifySundsta159(a,b,fingerprint))return true}catch{/* changed native identity */}mismatch=true;throw Error("Changed Sundstabadet activity pool inventory")});
  if(mismatch)return remove();
  if(result===true)verified=stamp;
 }
 const p={name:"Aktivitetsbassängen",kind:"teaching",depth:[0.9,1.2],temperature:[32,33],temperatureSource:{url:r.url,checkedAt:verified}};
 s.pools=s.pools.some(own)?s.pools.map(x=>own(x)?p:x):[...s.pools,p];return true;
}
