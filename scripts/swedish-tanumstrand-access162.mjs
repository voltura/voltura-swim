import {createHash} from "node:crypto";
import {extractText} from "unpdf";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

// A rheumatology association's firsthand guided premises review dated
// 2024-10-25 for its March 2025 visit documents lifts, ramps and the
// ramp entering its exact 34°C warm pool. Owner's current named
// Lagunen 34°C and separate 2025 news of a rooftop champagne pool
// corroborate the same indoor venue/temperature without claiming that
// all pools, changing rooms or routes are independently accessible.
const source="https://minio.reumatiker.se/reumatiker-files/218/Inbjudan%20rehabvistelse%20p%C3%A5%20Tanumstrand%20SPA%20v5.pdf";
const owner="https://tanumstrand.se/dagspa/";
const spa="https://tanumstrand.se/spa-horisont/";
const works="https://tanumstrand.se/vi-bygger-om/";
const checkedAt="2027-01-02T14:52:00.000Z",validTo="2027-08-31";
const guidance="Reumatikerföreningen Vänersborgs dokumenterade guidning inför rehabiliteringsvistelsen i mars 2025 beskriver hissar och ramper på anläggningen samt en ramp ner i den 34-gradiga varmbassängen. Operatören listar fortsatt den 34-gradiga Lagunen på Spa Horisont. Uppgiften avser denna bassäng och de beskrivna hjälpmedlen, inte tillträde till samtliga bassänger, omklädningsrum eller en garanterat hinderfri väg. Kontrollera aktuellt behov av assistans med spaet före besöket.";
const links=[{title:"Reumatikerföreningen Vänersborg – dokumenterad tillgänglighetsguidning inför mars 2025",url:source},{title:"Spa Horisont – aktuell Lagunen",url:owner},{title:"TanumStrand – spaets anläggning",url:spa},{title:"TanumStrand – renovering och separat takterrasspool",url:works}];
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
function page(html,url,title,selector,proof){
 const a=nordicPageFingerprint(html,url),$=load(html);
 if(a.title!==title||a.canonical!==url||$("base,meta[http-equiv=refresh i]").length)throw Error("Changed TanumStrand exact owner identity");
 if($(selector).filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).clone().find(hidden).remove().end().text()).includes(proof)).length!==1)throw Error("Changed TanumStrand exact visible proof");
 return a;
}
export function verifyTanumAccessDocument162(pages){
 if(!Array.isArray(pages)||pages.length!==2)throw Error("Changed TanumStrand association review edition");
 const p=norm(pages[0]);
 if(!["Tanumstrand SPA och Resort ligger precis vid vattnet","Arbetsgruppen som tagit fram denna resa har varit på en guidning av anläggningen.","anpassad för rörelsehindrade med hiss, ramper mm.","samma byggnad som SPA- avdelning och gym","Varmbassägen med temperatur på 34 grader har en ramp ner i bassängen."].every(x=>p.includes(x)))throw Error("Changed exact association review of the 34-degree pool");
 return true;
}
export function verifyTanumAccessOwner162(a,b,c){
 const d=page(a,owner,"TanumStrand SPA & Resort - DagSPA","li","Lagunen, vår egen lugna oas en trappa ner med 34 gradig varm pool.");
 const p=page(b,spa,"TanumStrand SPA & Resort - Unna dig lyx och avkoppling","p","varm pool, och en SPAshop.");
 page(c,works,"Hurra vi bygger ut! - TanumStrand SPA & Resort","li","En ny pool med champagnebubblor på SPA Horisonts uteterrass är installerad.");
 if([d.text,p.text].some(x=>/(?:nybyggd|ombyggd|ersatt|bytt ut|stängd).{0,30}(?:Lagunen|varmbassäng|varm pool)|(?:Lagunen|varmbassäng).{0,30}(?:nybyggd|ombyggd|ersatt|bytt ut|stängd)/iu.test(x)))throw Error("Changed TanumStrand warm pool");
 return true;
}
const matches=(f,s)=>f?.id==="stora-bla-tanumstrand"&&f.name==="Stora Blå"&&f.operator==="TanumStrand SPA & Resort"&&f.municipalityCode==="1435"&&s?.id==="tanumstrand-spa-horisont"&&s.name==="Spa Horisont"&&s.address==="TanumStrand hotellet"&&s.website===owner&&s.environment==="mixed"&&JSON.stringify(s.location)===JSON.stringify([58.673003,11.263228])&&s.pools?.length===2&&s.pools.some(p=>p.name==="Lagunen"&&p.kind==="leisure"&&JSON.stringify(p.temperature)===JSON.stringify([34,34]))&&s.pools.some(p=>p.name==="Infinitypool");
const owned=x=>x?.available===true&&x.source?.url===source&&x.validTo===validTo&&x.guidance===guidance&&Date.parse(x.source.checkedAt)>=Date.parse(checkedAt);
export function tanumAccessRoute162(f,s,today){return matches(f,s)&&today>=checkedAt.slice(0,10)&&today<=validTo?source:undefined}
export async function refreshTanumAccess162(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 const f=facilities.find(x=>x.id==="stora-bla-tanumstrand"),s=f?.sections?.find(x=>x.id==="tanumstrand-spa-horisont");
 if(!matches(f,s)||!s.amenities)return false;
 const a=s.amenities.accessible,p=previous?.get(s.id)?.amenities?.accessible;
 const remove=()=>{if(!owned(a))return false;s.amenities.accessible={available:null};if(s.visit)s.visit.links=s.visit.links.filter(l=>!links.some(x=>x.title===l.title&&x.url===l.url));return true;};
 if(today>validTo)return remove();
 if([a,p].some(x=>Date.parse(x?.source?.checkedAt)>now||typeof x?.available==="boolean"&&!owned(x)))return false;
 const at=[a,p].filter(owned).map(x=>x.source.checkedAt).sort().at(-1);let verified=at;
 if(!at||now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(source,async()=>{
     const [pdf,x,y,z]=await Promise.all([fetchOfficial(source,"bytes"),fetchOfficial(owner),fetchOfficial(spa),fetchOfficial(works)]);
     try{
       if(!(pdf instanceof Uint8Array)||pdf.byteLength!==289892||createHash("sha256").update(pdf).digest("hex")!=="5e33df195a37691a82aa874986c9c24a0e8a9a7ca981f42a8e0d66d057a600e4")throw Error("Changed TanumStrand review PDF");
       const {text}=await extractText(pdf.slice(),{mergePages:false});verifyTanumAccessDocument162(text);verifyTanumAccessOwner162(x,y,z);return true;
     }catch{mismatch=true;throw Error("Changed exact TanumStrand current or association evidence")}
   });
   if(mismatch)return remove();
   if(result===true)verified=stamp;else if(!at||now-Date.parse(at)>30*86400000)return remove();
 }
 const next={available:true,source:{url:source,checkedAt:verified},validTo,guidance};s.amenities.accessible=next;
 const visit=s.visit??={notes:[],links:[]};for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links.push({...l});
 return true;
}
export const tanumAccessReceipt162={source,owner,spa,works,checkedAt,validTo,guidance};
