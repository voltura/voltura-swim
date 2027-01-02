import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// The property answered a public Booking.com guest question on
// 2021-10-17: its indoor swimming pool measures 10 x 4 metres.
// This is an operator answer, not a guest estimate or a measurement
// from images. Current official gallery publishes two matching
// 2023 interior photographs; current operator identifies the
// existing swimming pool separately from the newly added jacuzzi
// and lounge. The supplier Hotellpremien's project note explicitly
// leaves use of existing facilities unaffected. Review nominal
// geometry of the original indoor swimming pool only.
const source="https://www.booking.com/hotel/se/smygehus-havsbad-smygehamn1.sv.html";
const owner="https://smygehushavsbad.se/spa-relax/";
const packagePage="https://smygehushavsbad.se/paket/bara-spa/";
const extension="https://www.hotellpremien.se/Hotel?s=Smygehus_Havsbad";
const photos=[
 ["https://smygehushavsbad.se/wp-content/uploads/2023/11/Par-i-innepoolen.jpg",226465,"80d899accaca0933fa7620cce794e9e4616667fbb844a59fcbcd8c641df31a5b"],
 ["https://smygehushavsbad.se/wp-content/uploads/2023/04/Narbild-pool-scaled-1.jpg",167431,"eedf1e9befa7027f46f8e448423469ed89125c94e26c6f2f2991f78f04f5e72d"]
];
const checkedAt="2027-01-02T14:58:00.000Z",validTo="2027-12-31";
const note="Den ursprungliga inomhuspoolen har nominella mått 10 × 4 meter enligt Smygehus Havsbads offentliga svar på Booking.com den 17 oktober 2021. Anläggningens aktuella bildgalleri visar samma rektangulära, mörkkaklade inomhuspool och operatören beskriver den separat från den senare tillkomna jacuzzin och viloloungen. Måttet är inte en ny kontrollmätning; uppgiften avser inte jacuzzin eller utomhuspoolerna.";
const links=[{title:"Smygehus Havsbad – mått i anläggningens offentliga svar 17 oktober 2021",url:source},{title:"Smygehus Havsbad – aktuellt spa och bildgalleri",url:owner},{title:"Smygehus Havsbad – tillbyggnad av jacuzzi och vilolounge",url:packagePage},{title:"Projektinformation om tillbyggnaden och befintliga faciliteter",url:extension}];
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
function page(html,url,title,proof){
 const a=nordicPageFingerprint(html,url),$=load(html);
 if(a.title!==title||a.canonical!==url||$("base,meta[http-equiv=refresh i]").length||
 $("p").filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).clone().find(hidden).remove().end().text()).includes(proof)).length!==1)
  throw Error("Changed exact current Smygehus pool identity");
 return {$,a};
}
export function verifySmygehusCurrent162(a,b){
 const {$,a:p}=page(a,owner,"Spa & Relax vid havet hos Smygehus Havsbad i Skåne","Inomhus väntar vår swimmingpool, perfekt för en stilla simtur eller ett rogivande dopp. Intill hittar du jacuzzin");
 page(b,packagePage,"Bara spa | Smygehus Havsbad","Vi har byggt ut vår relaxavdelning och bjuder nu in till en helt ny jacuzzi och en rofylld vilolounge");
 if(/(?:ny|nybyggd|ombyggd|ersatt|bytt ut|stängd).{0,30}(?:swimmingpool|inomhuspool)|(?:swimmingpool|inomhuspool).{0,30}(?:ombyggd|ersatt|bytt ut|stängd)/iu.test(p.text))throw Error("Changed original Smygehus indoor swimming pool");
 for(const [url] of photos){
   if($("a.e-gallery-item[href]").filter((_,e)=>!$(e).closest(hidden).length&&$(e).attr("href")===url).length!==1)throw Error("Changed exact linked Smygehus indoor pool photo");
 }
 return true;
}
const matches=(f,s)=>f?.id==="smygehus-havsbad-spa"&&f.name==="Smygehus Havsbad – Spa & Relax"&&f.operator==="Smygehus Havsbad"&&f.municipalityCode==="1287"&&f.sections?.length===1&&s?.id===f.id&&s.name===f.name&&s.website===packagePage&&s.address==="Smyge Strandväg 136"&&s.environment==="mixed"&&JSON.stringify(s.location)===JSON.stringify([55.3481304,13.3837461])&&JSON.stringify(s.pools?.map(p=>[p.name,p.kind]))===JSON.stringify([["Inomhuspool","leisure"],["Utomhuspool","leisure"],["Inomhusjacuzzi","leisure"],["Separat utomhuspool sommartid","leisure"]]);
const own=s=>s?.sources?.poolMeasurements?.url===source&&Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(checkedAt)&&s.pools?.[0]?.length===10&&s.pools?.[0]?.width===4&&s.pools[0].swimLength===undefined&&s.pools[0].depth===undefined;
const measured=s=>s&&(!own(s)&&(s.sources?.poolMeasurements||s.pools?.some(p=>["length","swimLength","width","depth"].some(k=>p[k]!==undefined))));
export function smygehusGeometryRoute162(f,s,today){return matches(f,s)&&today>=checkedAt.slice(0,10)&&today<=validTo?source:undefined}
export async function refreshSmygehusGeometry162(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 const f=facilities.find(f=>f.id==="smygehus-havsbad-spa"),s=f?.sections?.[0];if(!s?.sources||!matches(f,s))return false;
 const p=previous?.get(s.id),old=matches(f,p)?p:undefined;
 const remove=()=>{if(!own(s))return false;delete s.pools[0].length;delete s.pools[0].width;delete s.sources.poolMeasurements;if(s.visit){s.visit.notes=s.visit.notes.filter(x=>x!==note);s.visit.links=s.visit.links.filter(l=>!links.some(k=>k.title===l.title&&k.url===l.url));}return true;};
 if(today>validTo)return remove();
 if(measured(s)||measured(old)||[s,old].filter(own).some(x=>Date.parse(x.sources.poolMeasurements.checkedAt)>now))return false;
 const at=[s,old].filter(own).map(x=>x.sources.poolMeasurements.checkedAt).sort().at(-1);let verified=at;
 if(!at||now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(owner,async()=>{
     const [a,b,...images]=await Promise.all([fetchOfficial(owner),fetchOfficial(packagePage),...photos.map(([u])=>fetchOfficial(u,"bytes"))]);
     try{
       verifySmygehusCurrent162(a,b);
       for(const [i,bytes] of images.entries())if(!(bytes instanceof Uint8Array)||bytes.byteLength!==photos[i][1]||createHash("sha256").update(bytes).digest("hex")!==photos[i][2])throw Error("Changed current pool photo content");
       return true;
     }catch{mismatch=true;throw Error("Changed current Smygehus indoor pool evidence");}
   });
   if(mismatch)return remove();
   if(result===true)verified=stamp;else if(!at||now-Date.parse(at)>30*86400000)return remove();
 }
 s.pools[0].length=10;s.pools[0].width=4;s.sources.poolMeasurements={url:source,checkedAt:verified};
 const visit=s.visit??={notes:[],links:[]};if(!visit.notes.includes(note))visit.notes.push(note);
 for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links.push({...l});
 return true;
}
export const smygehusGeometryReceipt162={source,owner,packagePage,extension,photos,checkedAt,validTo,note};
