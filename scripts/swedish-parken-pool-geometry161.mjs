import {load} from "cheerio";
import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// Direct swimmer journey in July 2022, "Jakten på 50 meters bassängerna",
// July 18 result names "1 Parkenbadet, Eskilstuna kommun" among the
// nine actually visited 50m pools (native web archive reviewed Jan 2 2027).
// Swedish Swimming Federation official journal, Simsport 1989 no.1–2,
// p6, native PDF SHA256 3aa0e5d8a98fb615f25dbcb6030041f91d65cc3ebb9866cfbad7523ecd27dd2b:
// "Långbana-DM i Parkenbadet, Eskilstuna, 26 juni".
// The modern 2026 independent visitor listing and current owner map/photo
// corroborate the same named outdoor competition basin. Nominal length
// only; neither map nor photograph is used to measure a pool.
const id="parkenbadet",name="Parkenbadet",operator="Parken Zoo";
const website="https://parkenzoo.se/att-gora/parkenbadet/",map="https://parkenzoo.se/infor-besoket/karta/";
const archived="https://simma.nu/arkiv-swe-ny/juli-2022",competition="https://www.skanesim.se/download/18.3dddf7fe18ecba3c7e98d040/1713275055862/Simsport_1989__1-2.pdf#page=6";
const listing="https://www.slimmekids.be/uitjes/parken-zoo-eskilstuna";
const photo="https://parkenzoo.se/app/uploads/parkenbadet.png",mapImage="https://parkenzoo.se/app/uploads/parkkarta-306x121cm-uppdaterad-945x374.png";
const checkedAt="2027-01-02T14:23:00.000Z",validTo="2027-12-31";
const note="Den stora utomhusbassängen har nominell längd 50 meter, dokumenterad av simmare i juli 2022 och historiskt som långbanebassäng av Svenska Simförbundet. Aktuell parkbild och karta visar samma tävlingsbassäng och två mindre bassänger; måttet är inte en ny kontrollmätning. Kontrollera badets aktuella öppettider och tillgång till motionssim.";
const links=[{title:"Simma.nu – 50-metersbassänger, juli 2022",url:archived},{title:"Svenska Simförbundets Simsport 1989, sidan 6",url:competition},{title:"Aktuell poolbild hos Parken Zoo",url:website},{title:"Aktuell karta över Parken Zoo",url:map},{title:"Modern besöksbeskrivning av 50-metersbassängen",url:listing}];
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
function page(html,url,title,heading){
 const a=nordicPageFingerprint(html,url),$=load(html);
 if(a.title!==title||a.canonical!==url||$("base,meta[http-equiv=refresh i]").length||$("h1").filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).text())===heading).length!==1)throw Error("Changed Parken exact source identity");
 return {$,a};
}
export function verifyParkenCurrent161(ownerHtml,mapHtml,listingHtml){
 // Native normalized 2027-01-02 owner 5c7e756dd76844176c72b6e804f4152bb098ef215fb3f09278979b02b46a4554;
 // map 3b784c2e3b9a55a2199e4436d5003dbe9948583a26550a0c0f636b0d34c26f35;
 // listing b367267d2d7daa378b50224d07f71fbd744dab206c0ad8dd1392e8053116b88a.
 const {$,a}=page(ownerHtml,website,"Parkenbadet – Parken Zoo","Parkenbadet");
 const {$:m,a:ma}=page(mapHtml,map,"Karta – Parken Zoo","KARTA");
 const {$:l}=page(listingHtml,listing,"Parken Zoo Eskilstuna: dierentuin en pretpark | Dagje uit","Parken Zoo Eskilstuna: dierentuin en pretpark");
 const selectedImage=$("style").filter((_,e)=>/\.title-background\s*\{\s*background-image:\s*url\(\s*https:\/\/parkenzoo\.se\/app\/uploads\/parkenbadet\.png\s*\);\s*\}/u.test($(e).text()));
 if(selectedImage.length!==1||!a.text.includes("Parkenbadet")||
 !ma.text.includes("Här hittar du en karta över hela vår park!")||
 m('img[src="'+mapImage+'"]').filter((_,e)=>!m(e).closest(hidden).length).length!==1||
 /(?:nybyggd|nybyggda|ombyggd|ersatt|bytt ut).{0,30}(?:bassäng|pool)/iu.test(a.text)||
 l("p").filter((_,e)=>!l(e).closest(hidden).length&&norm(l(e).clone().find(hidden).remove().end().text()).includes("Parkenbadet: een bassin van 50 meter, een kleiner bad en een plonsbad")).length!==1)
  throw Error("Changed Parkenbadet current photo, map or nominal length corroboration");
 return true;
}
export function verifyParkenImages161(poolBytes,mapBytes){
 const checks=[[poolBytes,2291288,"4954e89c618c7eeea59805cf0cf59b63ec0c3f0a3d2a1fc47d90ae88e5e4f271"],[mapBytes,414710,"a0512d82efaa21eaf7880cf177eecfb3bb483bd8653330f82a0d39a70d4b7a77"]];
 if(checks.some(([bytes,size,digest])=>!(bytes instanceof Uint8Array)||bytes.length!==size||Buffer.from(bytes.subarray(0,8)).toString("hex")!=="89504e470d0a1a0a"||createHash("sha256").update(bytes).digest("hex")!==digest))throw Error("Changed Parkenbadet reviewed pool footprint imagery");
 return true;
}
const matches=(f,s)=>f?.id===id&&s?.id===id&&f.name===name&&f.operator===operator&&f.municipalityCode==="0484"&&f.sections?.length===1&&s.name===name&&s.website===website&&s.address==="Flackstavägen 13B"&&s.environment==="outdoor"&&JSON.stringify(s.location)===JSON.stringify([59.3728164,16.4800555])&&s.pools?.length===2&&s.pools[0].name==="Tempererad simbassäng"&&s.pools[0].kind==="lap"&&(s.pools[0].quantity??1)===1&&s.pools[1].name==="Familje- och barnbassänger"&&s.pools[1].kind==="leisure"&&s.pools[1].quantity===2;
const own=s=>s?.sources?.poolMeasurements?.url===archived&&Number.isFinite(Date.parse(s.sources.poolMeasurements.checkedAt))&&Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(checkedAt)&&s.pools?.[0]?.length===50&&s.pools?.[0]?.swimLength===undefined&&s.pools?.[0]?.width===undefined&&s.pools?.[0]?.depth===undefined;
const measured=s=>s&&(!own(s)&&(s.sources?.poolMeasurements||s.pools?.some(p=>["length","swimLength","width","depth"].some(k=>p[k]!==undefined))));
export function parkenGeometryRoute161(f,s,today){return matches(f,s)&&today>=checkedAt.slice(0,10)&&today<=validTo?archived:undefined;}
export async function refreshParkenGeometry161(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 const f=facilities.find(f=>f.id===id),s=f?.sections?.[0];if(!s?.sources||!matches(f,s))return false;
 const p=previous?.get(id),old=matches(f,p)?p:undefined;
 const remove=()=>{if(!own(s))return false;delete s.pools[0].length;delete s.sources.poolMeasurements;if(s.visit){s.visit.notes=s.visit.notes.filter(x=>x!==note);s.visit.links=s.visit.links.filter(l=>!links.some(k=>k.title===l.title&&k.url===l.url));}return true;};
 if(today>validTo)return remove();
 if(measured(s)||measured(old)||[s,old].filter(own).some(x=>Date.parse(x.sources.poolMeasurements.checkedAt)>now))return false;
 const at=[s,old].filter(own).map(x=>x.sources.poolMeasurements.checkedAt).sort().at(-1);let verified=at;
 if(!at||now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(website,async()=>{const [current,currentMap,description,image,wholeMap]=await Promise.all([fetchOfficial(website),fetchOfficial(map),fetchOfficial(listing),fetchOfficial(photo,"bytes"),fetchOfficial(mapImage,"bytes")]);try{verifyParkenCurrent161(current,currentMap,description);verifyParkenImages161(image,wholeMap);return true;}catch{mismatch=true;throw Error("Changed current Parkenbadet exact footprint evidence");}});
   if(mismatch)return remove();
   if(result===true)verified=stamp;else if(!at||now-Date.parse(at)>30*86400000)return remove();
 }
 s.pools[0].length=50;s.sources.poolMeasurements={url:archived,checkedAt:verified};
 const visit=s.visit??={notes:[],links:[]};if(!visit.notes.includes(note))visit.notes.push(note);
 for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links.push({...l});
 return true;
}
export const parkenGeometryReceipt161={archived,checkedAt,validTo};
