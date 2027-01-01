import {createHash} from "node:crypto";
import {extractText} from "unpdf";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const id="sibbarps-kallbadhus",name="Sibbarps Kallbadhus";
const site="https://www.sibbarpkallbadhus.se/ppettider-priser";
const city="https://malmo.se/Uppleva-och-gora/Bada-och-simma/Strander-och-badplatser/Sibbarpsstranden.html";
const association="https://sibbarpsbastuvanner.se/medelmssida/";
const june="https://sibbarpsbastuvanner.se/onewebmedia/%C3%85terkoppling%20punkter%20Sibbarps%20kallbadhus%2020260415.pdf";
const november="https://sibbarpsbastuvanner.se/onewebmedia/Sibbarps%20kallbadhus%20minnesanteckningar%20261110.pdf";
const validTo="2027-06-30";
const guidance="I den kommunala återkopplingen från brukarrådet den 15 april, publicerad av Sibbarps Bastuvänner den 23 juni 2026 efter renoveringen, anges ramper och lift på kallbadhuset. Vid brukarrådet den 13 oktober 2026 uppgavs att det större utrymmet avsett för personer med funktionsnedsättning användes till förvaring och föreningen bad att det rensades. Åtgärd, typ av lift, aktuell funktion och självständigt vatteninträde är inte verifierade. Fråga verksamheten före besök.";
export const sibbarpAccess={id,name,site,city,association,june,november,validTo,guidance};
const links=[{title:"Brukarrådets återkoppling 23 juni 2026 – ramper och lift",url:june},{title:"Brukarråd 13 oktober 2026 – anpassat utrymme",url:november},{title:"Sibbarps Bastuvänner – daterade handlingar",url:association},{title:"Malmö stad – aktuellt kallbadhus",url:city}];
const normal=s=>s.replace(/\s+/gu," ").trim();
const documentRules={
 [june]:{size:56344,sha:"8f72fe7644035f01f5a2e6f0051d1519cf78f93f77efb1e4962ef776ac0ac0c9",pages:1,evidence:["Ramp för funktionshindrade – hela badet är tillgänglighetsanpassad med ramper och lift.","Vänligen återkom mer specifikt var ni önskar ramp."]},
 [november]:{size:144059,sha:"cf883b409506fd991822fb83dc68d639ad461885d365033647e5be0774a9811b",pages:7,evidence:["det större utrymmet avsett för personer med funktionsnedsättning används till förvaring och önskade att verksamheten ser över möjligheten att rensa det.","Frågorna hann inte behandlas under mötet."]}
};
export function verifySibbarpDocumentText(pages,url){
 const r=documentRules[url];
 if(!r||!Array.isArray(pages)||pages.length!==r.pages||!pages.every(x=>typeof x==="string"))return false;
 const text=normal(pages.join(" "));
 return r.evidence.every(v=>text.includes(v));
}
export async function verifySibbarpDocument(bytes,url){
 const r=documentRules[url];
 if(!r||!(bytes instanceof Uint8Array)||bytes.byteLength!==r.size||Buffer.from(bytes.subarray(0,5)).toString("ascii")!=="%PDF-"||createHash("sha256").update(bytes).digest("hex")!==r.sha)return false;
 const {text:pages}=await extractText(bytes.slice(),{mergePages:false});
 return verifySibbarpDocumentText(pages,url);
}
export function verifySibbarpPage(html,url){
 const a=nordicPageFingerprint(html,url);
 if(a.canonical!==url)return false;
 if(url===site)return a.title==="Classes — Sibbarps Kallbadhus"&&a.text.includes("Hela anläggningen är mixad dessa dagar, dvs det finns ingen dam eller herrsida.")&&a.text.includes("Detta gäller bad, bastu, omklädningsrum samt duschar.");
 if(url===city)return a.title==="Sibbarpsstranden - Malmö stad"&&JSON.stringify(a.headings)===JSON.stringify(["Sibbarpsstranden"])&&a.text.includes("På Sibbarps kallbadhus har du möjlighet att kallbada mot öppet hav året runt.");
 if(url!==association||a.title!=="Medlemssida | sibbarpsbastuvänner.se"||a.headings[0]!=="sibbarpsbastuvänner.se"||!a.text.includes("2026-06-23 Återkoppling resterande punkter från SBV, Sibbarps kallbadhus 15 april 2026")||!a.text.includes("2026-11-17 Minnesanteckningar från brukarråd den 13 oktober"))return false;
 const $=load(html),refs=$("a[href]").toArray().flatMap(e=>{
  try{return [new URL($(e).attr("href"),url).href]}catch{return [];}
 });
 return refs.includes(june)&&refs.includes(november);
}
const fits=s=>s?.id===id&&s.name===name&&s.website===site&&s.address==="Strandgatan 85"&&s.environment==="outdoor";
const owned=s=>fits(s)&&s.amenities?.accessible?.source?.url===june&&s.amenities.accessible.guidance===guidance;
const independent=s=>fits(s)&&!owned(s)&&typeof s.amenities?.accessible?.available==="boolean"?s.amenities.accessible:undefined;
const candidate=(s,now)=>owned(s)&&s.amenities.accessible.available===true&&s.amenities.accessible.validTo===validTo&&Number.isFinite(Date.parse(s.amenities.accessible.source.checkedAt))&&Date.parse(s.amenities.accessible.source.checkedAt)<=now?s.amenities.accessible:undefined;
export async function collectSibbarpAccess(f,previous,stamp,fetchOfficial,trySource,verifyDocument=verifySibbarpDocument){
 const s=f.sections?.[0],now=Date.parse(stamp);
 if(f.id!==id||f.name!==name||f.operator!==name||f.municipalityCode!=="1280"||f.sections.length!==1||!fits(s)||!Number.isFinite(now)||independent(s))return f;
 if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:independent(previous)}}]};
 const prior=[candidate(s,now),candidate(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
 const within=stamp.slice(0,10)<=validTo,recent=within&&prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
 let live;
 if(within&&!recent){
  for(const u of [site,city,association,june,november]){
   live=await trySource(u,async()=>u===june||u===november?verifyDocument(await fetchOfficial(u,"bytes"),u):verifySibbarpPage(await fetchOfficial(u),u));
   if(live!==true)break;
  }
 }
 const value=within&&(live===true?{available:true,source:{url:june,checkedAt:stamp},validTo,guidance}:live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined);
 const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==guidance),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
 if(value){notes.push(guidance);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
 if(!value&&!owned(s)&&!visit.notes.includes(guidance))return f;
 return {...f,sections:[{...s,amenities:{...s.amenities,accessible:value||{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
