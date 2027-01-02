import {load} from "cheerio";
import {hotelSpaBrowserSource} from "./hotel-spa-browser-source.mjs";
// Current ferry/hotel travel offering repeats the named hotel's own
// marketing manager's year-round 38 C outdoor pool claim. The current
// independent visitor guide distinguishes the other seasonal outdoor pool.
// The live hotel spa page still confirms the outdoor pool, not its temperature.
const id="hotell-havsbaden-grisslehamn",name="Hotell Havsbaden i Grisslehamn";
const source="https://www.eckerolinjen.ax/resor/koppla-av-pa-havsbaden-spa-resort",owner="https://hotellhavsbaden.se/spa";
const interview="https://storynews.se/unna-dig-vardagslyx-med-spa-pa-hotell-havsbaden-i-grisslehamn-2/";
const guide="https://thatsup.se/stockholm/guide/guiden-till-utomhuspooler-i-stockholm";
const checkedAt="2027-01-02T15:22:00.000Z",validTo="2027-06-30";
const note="Eckerö Linjens aktuella erbjudande på Hotell Havsbaden i Grisslehamn anger att den uppvärmda utomhuspoolen håller 38 °C året runt. Hotellets marknadsansvarige har också uppgett detta. Uppgiften avser den året runt-öppna utomhuspoolen, inte andra säsongsbassänger, inomhuspooler eller spabad. Angiven temperatur är inte en aktuell mätning.";
const links=[{title:"Eckerö Linjen – Havsbaden, angiven utomhustemperatur",url:source},{title:"Hotell Havsbaden – aktuellt spautbud",url:owner},{title:"Hotell Havsbadens marknadsansvarige, intervju 2021",url:interview},{title:"Thatsup – två åtskilda utomhuspooler",url:guide}];
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
function page(html,url,title,heading,selector,proof){
 const $=load(html),visible=e=>!$(e).closest(hidden).length,text=e=>norm($(e).clone().find(hidden).remove().end().text());
 if($("head>title").length!==1||norm($("head>title").text())!==title||$("link[rel=canonical]").length!==1||$("link[rel=canonical]").attr("href")!==url||
 $("base,meta[http-equiv=refresh i]").length||$("h1").filter((_,e)=>visible(e)&&text(e)===heading).length!==1||
 $(selector).filter((_,e)=>visible(e)&&text(e).includes(proof)).length!==1)throw Error("Changed Havsbaden scoped source identity");
 return $;
}
export function verifyHavsbadenWater163(a,b,c,d){
 page(a,source,"Koppla av på Havsbaden Spa & Resort - Eckerö Linjen","Koppla av på Havsbaden Spa & Resort","p","Njut året om i vår uppvärmda utomhuspool som håller 38 grader oavsett säsong – perfekt för ett dopp under stjärnorna.");
 const $=page(b,owner,"Spa i Grisslehamn | Hotell Havsbaden Spa","Spa & Relaxvid havet i Grisslehamn","p","Pausa dagen i vår oas vid havet. Tillgång till hela vårt spa: pooler, spabad, Saunaworld, kallbad och utomhuspool.");
 if(/[0-9]{2}\s*(?:grader|°\s*C)/iu.test(norm($("main").clone().find(hidden).remove().end().text())))throw Error("New numerical hotel temperature statement");
 page(c,interview,"Unna dig vardagslyx med spa – på Hotell Havsbaden i Grisslehamn - StoryNews","Unna dig vardagslyx med spa – på Hotell Havsbaden i Grisslehamn","p","en uppskattad utomhuspool som är 38 grader varm året runt, säger Anton Lukeniuk, marknadsansvarig på Hotell Havsbaden.");
 page(d,guide,"Guiden till utomhuspooler i Stockholm – Thatsup","Guiden till utomhuspooler i Stockholm","p","I Grisslehamn, norr om Norrtälje, ligger det stora spakomplexet Hotell Havsbaden. Här finns två utomhuspooler, varav den ena är igång året runt och håller en konstant temperatur på 38 grader.");
 return true;
}
const matches=(f,s)=>f?.id===id&&s?.id===id&&f.name===name&&f.operator==="Hotell Havsbaden"&&f.municipalityCode==="0188"&&f.sections?.length===1&&s.name===name&&s.website===owner&&s.address==="Skatuddsvägen 18"&&s.environment==="mixed"&&s.reservationOnly===true&&JSON.stringify(s.location)===JSON.stringify([60.0996595,18.8143669])&&s.pools?.length===3&&s.pools.every(p=>(p.quantity??1)===1)&&["Inomhuspool","Utomhuspool","Lågvattenbassäng"].every(n=>s.pools.filter(p=>p.name===n&&p.kind==="leisure").length===1);
const keys=["temperature","temperatureSource","temperatureMinimum","temperatureMinimumSource","temperatureApproximate","temperatureRangeApproximate"];
const owns=p=>p?.temperatureSource?.url===source&&Object.keys(p.temperatureSource).sort().join("|")==="checkedAt|url"&&Date.parse(p.temperatureSource.checkedAt)>=Date.parse(checkedAt)&&JSON.stringify(p.temperature)===JSON.stringify([38,38])&&keys.slice(2).every(k=>p[k]===undefined);
const independent=p=>p&&keys.some(k=>p[k]!==undefined)&&!owns(p);
const target=s=>s.pools.find(p=>p.name==="Utomhuspool"&&p.kind==="leisure");
export function havsbadenWaterRoute163(f,s,today){return matches(f,s)&&today>=checkedAt.slice(0,10)&&today<=validTo?source:undefined}
export async function refreshHavsbadenWater163(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 const f=facilities.find(f=>f.id===id),s=f?.sections?.[0];if(!matches(f,s))return false;
 const p=previous?.get(s.id),old=matches(f,p)?target(p):undefined,current=target(s);
 const remove=()=>{if(!owns(current))return false;delete current.temperature;delete current.temperatureSource;if(s.visit){s.visit.notes=s.visit.notes.filter(x=>x!==note);s.visit.links=s.visit.links.filter(l=>!links.some(k=>k.title===l.title&&k.url===l.url));}return true;};
 if(today>validTo)return remove();
 if([current,old].some(x=>independent(x)||owns(x)&&Date.parse(x.temperatureSource.checkedAt)>now))return false;
 const at=[current,old].filter(owns).map(p=>p.temperatureSource.checkedAt).sort().at(-1);let verified=at;
 if(!at||now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(source,async()=>{const [a,b,c,d]=await Promise.all([fetchOfficial(source),fetchOfficial(owner),fetchOfficial(interview),fetchOfficial(guide)]);
     const rendered=await (hotelSpaBrowserSource(owner,b)??b);
     try{return verifyHavsbadenWater163(a,rendered,c,d);}catch{mismatch=true;throw Error("Changed Havsbaden exact year-round outdoor pool temperature");}});
   if(mismatch)return remove();
   if(result===true)verified=stamp;else if(!at||now-Date.parse(at)>14*86400000)return remove();
 }
 current.temperature=[38,38];current.temperatureSource={url:source,checkedAt:verified};
 const visit=s.visit??={notes:[],links:[]};if(!visit.notes.includes(note))visit.notes.push(note);
 for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links.push({...l});
 return true;
}
export const havsbadenWaterReceipt163={source,owner,interview,guide,checkedAt,validTo,note};
