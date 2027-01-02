import {load} from "cheerio";
import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// SKL/UFOS 2013, Solenergi – Möjligheter för offentliga lokaler,
// ISBN 978-91-7164-946-1, PDF page 71 (printed p69), completed Kalix
// municipal project 2010. The official live PDF was read natively:
// "Projektet omfattar 100 m2 solfångare som värmer en 25 meters bassäng, en
// barnbassäng och en bubbelbadavdelning." Only nominal 25m is used here.
// Historical temperature and extra massage pool are not current evidence.
const id="strandangsbadet",name="Strandängsbadet",operator="Hotell Valhall Kalix";
const website="https://www.kalix.se/Uppleva/Strandangsbadet/Strandangsbadet/";
const architect="https://nordmarknordmark.se/projekt/10001_strandangsbadet/";
const archive="https://extra.skr.se/download/18.3cd0d917188ba1874345dd83/1687417085663/Solenergi%20-%20m%C3%B6jligheter%20f%C3%B6r%20offentliga%20lokaler%20st%C3%A4mplad.pdf#page=71";
const photoPath="/globalassets/uppleva/strandangarna/5-strandangarna-strandangsbadet.jpg?width=840&mode=crop&format=webp",photo=new URL(photoPath,website).href;
const checkedAt="2027-01-02T14:30:00.000Z",validTo="2027-12-31";
const note="Den stora utomhusbassängen har nominell längd 25 meter enligt SKL/UFOS tekniska fallstudie 2013 av den färdigställda badanläggningen. Kommunens aktuella beskrivning och poolbild samt projektarkitektens dokumentation visar samma badområde med stor bassäng och separat barnbassäng. Måttet är inte en ny kontrollmätning.";
const links=[{title:"SKL/UFOS – teknisk beskrivning av Strandängsbadet (PDF sida 71)",url:archive},{title:"Aktuella bassänger hos Kalix kommun",url:website},{title:"Projektarkitektens dokumentation",url:architect}];
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
function page(html,url,title,heading,tag){
 const a=nordicPageFingerprint(html,url),$=load(html);
 if(a.title!==title||a.canonical&&a.canonical!==url||$("base,meta[http-equiv=refresh i]").length||$(tag).filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).text())===heading).length!==1)throw Error("Changed Strandängsbadet exact source identity");
 return {$,a};
}
export function verifyStrandangsCurrent161(ownerHtml,architectHtml){
 // Native normalized 2027-01-02 municipal 1c3ee967219fca709eddde8b4e165b74c78ddd135bbd0daf71848e862c57a080;
 // original architect b5b15ab8bf2e80bdcc40a3801f00bbfefd175e7e712fe263458a596ffb0a8696.
 const {$,a}=page(ownerHtml,website,"Strandängsbadet | Kalix Kommun","Strandängsbadet","h1");
 const {a:m}=page(architectHtml,architect,"Strandängsbadet - Nordmark & Nordmark","Strandängsbadet","h2");
 const count=$("p").filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).clone().find(hidden).remove().end().text()).includes("På Strandängsbadet finns två tempererade pooler, varav en är grundare och anpassad för mindre barn."));
 if(count.length!==1||!a.text.includes("Badet ligger utmed älvstranden, intill Kalix centrum.")||!a.text.includes("Drivs av Hotell Valhall Kalix")||
 $('img[src="'+photoPath+'"]').filter((_,e)=>!$(e).closest(hidden).length).length!==1||
 /(?:nybyggd|nybyggda|ombyggd|ersatt|bytt ut).{0,30}(?:bassäng|pool)/iu.test(a.text)||
 !m.text.includes("Vid Kalixälvens strandkant, i direkt anslutning till Kalix centrum, ligger Strandängsbadet.")||
 !m.text.includes("In mot poolområdet är planken klädda med lärkträ"))throw Error("Changed present Strandängsbadet two-pool footprint");
 return true;
}
export function verifyStrandangsPhoto161(bytes){
 // Reviewed municipal photo: large rectangular pool immediately adjoining
 // timber sun deck, riverside location and separate small child pool area.
 if(!(bytes instanceof Uint8Array)||bytes.length!==116990||Buffer.from(bytes.subarray(0,4)).toString()!=="RIFF"||Buffer.from(bytes.subarray(8,12)).toString()!=="WEBP"||createHash("sha256").update(bytes).digest("hex")!=="53b9ef882235e48cd42a71823fea698020ecfd4f1a48e3d6d388383e712c076d")throw Error("Changed reviewed Strandängsbadet current photo");
 return true;
}
const matches=(f,s)=>f?.id===id&&s?.id===id&&f.name===name&&f.operator===operator&&f.municipalityCode==="2514"&&f.sections?.length===1&&s.name===name&&s.website===website&&s.address==="Älvängsvägen"&&s.environment==="outdoor"&&JSON.stringify(s.location)===JSON.stringify([65.852555,23.142664])&&s.pools?.length===2&&s.pools[0].name==="Stora bassängen"&&s.pools[0].kind==="lap"&&s.pools[1].name==="Barnbassängen"&&s.pools[1].kind==="leisure"&&s.pools.every(p=>(p.quantity??1)===1);
const own=s=>s?.sources?.poolMeasurements?.url===archive&&Number.isFinite(Date.parse(s.sources.poolMeasurements.checkedAt))&&Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(checkedAt)&&s.pools?.[0]?.length===25&&s.pools?.[0]?.swimLength===undefined&&s.pools?.[0]?.width===undefined&&s.pools?.[0]?.depth===undefined;
const measured=s=>s&&(!own(s)&&(s.sources?.poolMeasurements||s.pools?.some(p=>["length","swimLength","width","depth"].some(k=>p[k]!==undefined))));
export function strandangsGeometryRoute161(f,s,today){return matches(f,s)&&today>=checkedAt.slice(0,10)&&today<=validTo?archive:undefined;}
export async function refreshStrandangsGeometry161(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 const f=facilities.find(f=>f.id===id),s=f?.sections?.[0];if(!s?.sources||!matches(f,s))return false;
 const p=previous?.get(id),old=matches(f,p)?p:undefined;
 const remove=()=>{if(!own(s))return false;delete s.pools[0].length;delete s.sources.poolMeasurements;if(s.visit){s.visit.notes=s.visit.notes.filter(x=>x!==note);s.visit.links=s.visit.links.filter(l=>!links.some(k=>k.title===l.title&&k.url===l.url));}return true;};
 if(today>validTo)return remove();
 if(measured(s)||measured(old)||[s,old].filter(own).some(x=>Date.parse(x.sources.poolMeasurements.checkedAt)>now))return false;
 const at=[s,old].filter(own).map(x=>x.sources.poolMeasurements.checkedAt).sort().at(-1);let verified=at;
 if(!at||now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(website,async()=>{const [current,description,image]=await Promise.all([fetchOfficial(website),fetchOfficial(architect),fetchOfficial(photo,"bytes")]);try{verifyStrandangsCurrent161(current,description);verifyStrandangsPhoto161(image);return true;}catch{mismatch=true;throw Error("Changed current Strandängsbadet exact footprint evidence");}});
   if(mismatch)return remove();
   if(result===true)verified=stamp;else if(!at||now-Date.parse(at)>30*86400000)return remove();
 }
 s.pools[0].length=25;s.sources.poolMeasurements={url:archive,checkedAt:verified};
 const visit=s.visit??={notes:[],links:[]};if(!visit.notes.includes(note))visit.notes.push(note);
 for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links.push({...l});
 return true;
}
export const strandangsGeometryReceipt161={archive,checkedAt,validTo,pdfSha256:"5c8b31dbe22fd0a17463bc5ad2aed9e4b3d9480490cee6c8d201b92d06e9ed6c"};
