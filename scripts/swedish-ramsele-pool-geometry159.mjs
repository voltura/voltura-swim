import {load} from "cheerio";
import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// Official High Coast joint municipal visitor guide, summer 2013, page 36.
// 100-page native PDF SHA256 45c5d14bb056df5366d89349037fe1cef4f78d0f976b616f4bf177990eac7751.
// Exact readable text in native unpdf page 36 despite heading font encoding:
// "vid Ramsele camping: 25 m bassäng, barnbassäng". Current operator's
// photographs and the currently syndicated camping description support
// the same two-pool footprint. Nominal length only, not a new survey.
const id="ramsele-tempererade-bad",name="Ramsele tempererade bad",operator="Ramsele Camping",website="https://www.ramselecamping.net/";
const archive="https://pdf.mediahandler.se/pdf/oviks-kommun-hogakusten-gastguide-2013/files/assets/common/downloads/JM%20Inredningsval%20.pdf#page=36";
const listing="https://www.husbilhusvagn.se/camping/ramsele-camping";
const photo=website+"images/gallery-pool.webp";
const checkedAt="2027-01-02T13:40:00.000Z",validTo="2027-12-31";
const note="Höga Kustens besöksguide 2013 angav 25 meter för stora utomhusbassängen vid Ramsele camping. Campingens aktuella publicerade bild visar samma stora rektangulära bassäng och separat barnbassäng; den publicerade campingbeskrivningen anger fortfarande 25 meter. Måttet är nominellt, inte en ny kontrollmätning.";
const links=[{title:"Höga Kustens besöksguide 2013, badbeskrivning på sidan 36",url:archive},{title:"Aktuellt poolområde på Ramsele Camping",url:website},{title:"Publicerad campingbeskrivning",url:listing}];
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
function page(html,url,title,heading){
 const a=nordicPageFingerprint(html,url),$=load(html);
 if(a.title!==title||a.canonical!==url||$("base,meta[http-equiv=refresh i]").length||$("h1").filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).text())===heading).length!==1)throw Error("Changed Ramsele exact source identity");
 return {$,a};
}
export function verifyRamseleCurrent159(operatorHtml,listingHtml){
 // Native normalized 2027-01-02 owner 012be57970c548c206155e2a43f34ed2714b0b5209b1d0b7bad196fdbd42de9b;
 // directory bc7bd0fcac3333224193300acd031ab05f93ec4d8822e9a767062b09abb67873.
 const {$,a}=page(operatorHtml,website,"Ramsele Camping | Stugor och camping vid Faxälven","Bo naturnära vid Faxälven");
 const {$:q}=page(listingHtml,listing,"Ramsele Camping | Husbil & Husvagn","Ramsele Camping");
 const img=$('img[alt="Poolområdet på Ramsele Camping"][src="/images/gallery-pool.webp"]').filter((_,e)=>!$(e).closest(hidden).length);
 if(img.length!==1||!a.text.includes("Kyrkvägen 24")||!a.text.includes("2tempererade pooler")||
    /(?:nybyggd|nybyggda|ombyggd|ersatt|bytt ut).{0,30}(?:bassäng|pool)/iu.test(a.text)||
    q("p").filter((_,e)=>!q(e).closest(hidden).length&&norm(q(e).clone().find(hidden).remove().end().text()).includes("Poolen är 25 x 8m och har en separat barnpool.")).length!==1)throw Error("Changed Ramsele current two-pool scope");
 return true;
}
export function verifyRamselePhoto159(bytes){
 // Exact primary photograph personally reviewed: full large rectangular
 // outdoor pool, separate smaller rectangular pool, same facility grounds.
 if(!(bytes instanceof Uint8Array)||bytes.length!==523736||Buffer.from(bytes.subarray(0,4)).toString()!=="RIFF"||
    Buffer.from(bytes.subarray(8,12)).toString()!=="WEBP"||createHash("sha256").update(bytes).digest("hex")!=="ae1d7b319ff7f23aad03c804fb01f974bc008b5a348aa5b4fa2f10bbc45cbb7d")throw Error("Changed current Ramsele pool photograph");
 return true;
}
const matches=(f,s)=>f?.id===id&&s?.id===id&&f.name===name&&f.operator===operator&&f.municipalityCode==="2283"&&f.sections?.length===1&&s.name===name&&s.website===website&&s.address==="Kyrkvägen 24"&&s.environment==="outdoor"&&JSON.stringify(s.location)===JSON.stringify([63.535789,16.458149])&&
 s.pools?.length===2&&s.pools[0].name==="Utomhusbassäng"&&s.pools[0].kind==="lap"&&s.pools[1].name==="Barnbassäng"&&s.pools[1].kind==="leisure"&&s.pools.every(p=>(p.quantity??1)===1);
const own=s=>s?.sources?.poolMeasurements?.url===archive&&Number.isFinite(Date.parse(s.sources.poolMeasurements.checkedAt))&&Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(checkedAt)&&s.pools?.[0]?.length===25&&s.pools?.[0]?.swimLength===undefined&&s.pools?.[0]?.width===undefined&&s.pools?.[0]?.depth===undefined;
const measured=s=>s&&(!own(s)&&(s.sources?.poolMeasurements||s.pools?.some(p=>["length","swimLength","width","depth"].some(k=>p[k]!==undefined))));
export function ramseleGeometryRoute159(f,s,today){return matches(f,s)&&today>=checkedAt.slice(0,10)&&today<=validTo?archive:undefined;}
export async function refreshRamseleGeometry159(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 const f=facilities.find(f=>f.id===id),s=f?.sections?.[0];if(!s?.sources||!matches(f,s))return false;
 const p=previous?.get(id),old=matches(f,p)?p:undefined;
 const remove=()=>{if(!own(s))return false;delete s.pools[0].length;delete s.sources.poolMeasurements;if(s.visit){s.visit.notes=s.visit.notes.filter(x=>x!==note);s.visit.links=s.visit.links.filter(l=>!links.some(k=>k.title===l.title&&k.url===l.url));}return true;};
 if(today>validTo)return remove();
 if(measured(s)||measured(old)||[s,old].filter(own).some(x=>Date.parse(x.sources.poolMeasurements.checkedAt)>now))return false;
 const at=[s,old].filter(own).map(x=>x.sources.poolMeasurements.checkedAt).sort().at(-1);let verified=at;
 if(!at||now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(website,async()=>{const [current,description,image]=await Promise.all([fetchOfficial(website),fetchOfficial(listing),fetchOfficial(photo,"bytes")]);try{verifyRamseleCurrent159(current,description);verifyRamselePhoto159(image);return true;}catch{mismatch=true;throw Error("Changed current Ramsele exact footprint evidence");}});
   if(mismatch)return remove();
   if(result===true)verified=stamp;else if(!at||now-Date.parse(at)>30*86400000)return remove();
 }
 s.pools[0].length=25;s.sources.poolMeasurements={url:archive,checkedAt:verified};
 const visit=s.visit??={notes:[],links:[]};if(!visit.notes.includes(note))visit.notes.push(note);
 for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links.push({...l});
 return true;
}
export const ramseleGeometryReceipt159={archive,checkedAt,validTo};
