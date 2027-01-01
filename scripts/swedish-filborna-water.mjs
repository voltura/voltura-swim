import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="filborna-arena",name="Filborna Arena",site="https://filbornaarena.se/oppettider";
const city="https://helsingborg.se/uppleva-och-gora/anlaggningar-och-sporthallar/badhus-och-bassangbad/filborna-arena/";
const club="https://hssim.com/sida/?ID=609210";
const names=["Sportbassängen","Arenabassängen","Multibassängen","Undervisningsbassängen"];
const note="Helsingborgs stad anger 34 °C för Multibassängen som nominell temperatur; temperaturen vid baby- och minisim anges separat av arrangören.";
export function verifyFilbornaWater(html,url){
 const p=nordicPageFingerprint(html,url);
 if(url===city)return p.title==="Filborna Arena | Helsingborg.se"&&p.canonical===city&&p.headings.length===1&&p.headings[0]===name&&
  p.text.includes("drivs av Helsingborgs simsällskap")&&p.text.includes("25 meters tävlingsbassäng 25 meters motions-/sportbassäng Multibassäng (34 grader) Undervisnings-/lekbassäng");
 if(url===club)return p.title==="Filborna Arena — Helsingborgs Simsällskap"&&p.canonical==="https://www.hssim.com/sida/?ID=609210"&&
  p.text.includes("simarenan vars bassäng är 25 meter med 10 banor")&&
  p.text.includes("ytterligare en 25 meters bassäng med 8 banor samt en undervisningsbassäng")&&
  p.text.includes("multibassäng med höj och sänkbar botten (10 x 12.5 meter)");
 return false;
}
function fits(s){
 return s?.id===id&&s.name===name&&s.website===site&&s.address==="Filbornavägen 105"&&s.environment==="indoor"&&s.pools?.length===4&&
  names.every((n,i)=>s.pools[i].name===n)&&s.pools[2].kind==="leisure";
}
const owned=s=>fits(s)&&s.pools[2].temperatureSource?.url===city&&s.pools[2].temperature?.[0]===34&&s.pools[2].temperature?.[1]===34;
const independent=s=>fits(s)&&!owned(s)&&(s.pools[2].temperature||s.pools[2].temperatureApproximate!==undefined||s.pools[2].temperatureSource||s.pools[2].temperatureMaximum!==undefined);
export async function collectFilbornaWater(f,previous,stamp,fetchOfficial,trySource){
 const s=f.sections?.[0],now=Date.parse(stamp);
 if(f.id!==id||f.name!==name||f.operator!==name||f.municipalityCode!=="1283"||f.sections?.length!==1||!fits(s)||!Number.isFinite(now)||independent(s)||independent(previous))return f;
 const old=[s,previous].filter(owned).filter(x=>Number.isFinite(Date.parse(x.pools[2].temperatureSource.checkedAt))&&Date.parse(x.pools[2].temperatureSource.checkedAt)<=now)
  .sort((a,b)=>Date.parse(b.pools[2].temperatureSource.checkedAt)-Date.parse(a.pools[2].temperatureSource.checkedAt))[0];
 const checks=await Promise.all([city,club].map(url=>trySource(url,async()=>verifyFilbornaWater(await fetchOfficial(url),url))));
 const live=checks.every(v=>v===true),valid=live||checks.every(v=>v!==false)&&old&&now-Date.parse(old.pools[2].temperatureSource.checkedAt)<7*86400000;
 const pool={...s.pools[2]},visit={...(s.visit??{notes:[],links:[]})};
 if(valid){
  pool.temperature=[34,34];pool.temperatureSource=live?{url:city,checkedAt:stamp}:old.pools[2].temperatureSource;
  visit.notes=[...new Set([...visit.notes,note])];
  for(const [url,title] of [[city,"Filborna – Multibassängens nominella temperatur"],[club,"Helsingborgs Simsällskap – bassänger"]])if(!visit.links.some(l=>l.url===url))visit.links=[...visit.links,{url,title}];
 }else if(owned(s)||owned(previous)){
  if(owned(s)){delete pool.temperature;delete pool.temperatureSource;}
  visit.notes=visit.notes.filter(n=>n!==note);
  visit.links=visit.links.filter(l=>!((l.url===city&&l.title==="Filborna – Multibassängens nominella temperatur")||(l.url===club&&l.title==="Helsingborgs Simsällskap – bassänger")));
 }else return f;
 return {...f,sections:[{...s,pools:s.pools.map((p,i)=>i===2?pool:p),visit}]};
}
