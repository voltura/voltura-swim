import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// Official Gothia Towers English FAQ specifies a depth of 1.2m for
// each of the three Upper House pools. It is an expandable FAQ, not
// hidden content unconnected to a public UI control. The current spa
// and relax pages corroborate the exact three-pool inventory. The
// old holiday booking dates are not copied as current availability.
const id="upper-house-spa",name="Upper House Spa";
const source="https://en.gothiatowers.com/bring-the-kids-to-the-spa/";
const owner="https://upperhouse.se/spa/upper-house-spa/";
const relax="https://upperhouse.se/relaxavdelning/";
const website="https://upperhouse.se/spa/spaentre/";
const checkedAt="2027-01-02T15:09:00.000Z",validTo="2027-12-31";
const note="Gothia Towers anger i sin besöksinformation att var och en av de tre poolerna på Upper House Spa är 1,2 meter djup. Spaets aktuella anläggningsbeskrivning listar samma tre pooler. Längd, bredd och temperatur är inte bekräftade av denna källa. Uppgiften avser bassängdjup, inte aktuella lovtider eller fri tillgång.";
const links=[{title:"Gothia Towers – bassängernas djup (Which pools are available?)",url:source},{title:"Upper House – aktuella tre pooler",url:owner},{title:"Upper House – pooltyper",url:relax}];
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
function page(html,url,title,heading){
 const a=nordicPageFingerprint(html,url),$=load(html);
 if(a.title!==title||a.canonical!==url||$("base,meta[http-equiv=refresh i]").length||$("h1").filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).text())===heading).length!==1)throw Error("Changed Upper House source identity");
 return {$,a};
}
export function verifyUpperHouseDepth163(a,b,c){
 const {$}=page(a,source,"Bring the kids to the spa | Gothia Towers Gothenburg","New: Bring the whole family to the spa");
 const h=$(".brix-expandable-list .item .inner > .title > h3").filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).text())==="Which pools are available?");
 if(h.length!==1)throw Error("Missing exact public Upper House pool FAQ");
 const button=h.parent().children("button").filter((_,e)=>!$(e).closest(hidden).length),panel=h.parent().parent().children("div.content");
 if(button.length!==1||panel.length!==1||button.attr("type")!=="button"||!["false","true"].includes(button.attr("aria-expanded"))||
 !panel.attr("id")||button.attr("aria-controls")!==panel.attr("id")||$("[id]").filter((_,e)=>$(e).attr("id")===panel.attr("id")).length!==1||
 panel.parent().closest(hidden).length||panel.is('[hidden],[inert],template,[style*="display:none" i],[style*="display: none" i]')||
 (button.attr("aria-expanded")==="false")!==(panel.attr("aria-hidden")==="true"))throw Error("Unbound or inaccessible Upper House FAQ content");
 const proof=norm(panel.clone().removeAttr("aria-hidden").find(hidden).remove().end().text());
 if(!proof.includes("We offer three unique pools, one of which is a spectacular outdoor pool with a glass floor on the 19th floor and views of Liseberg amusement park. Each pool has a depth of 1.2 metres."))throw Error("Changed exact Upper House three-pool depth statement");
 const {$:x}=page(b,owner,"Spa i Göteborg med fantastisk utsikt | Upper House","Göteborgs högst belägna spa");
 const {$:y}=page(c,relax,"Relaxavdelning i Göteborg hos Upper House Spa","Relaxavdelning i Göteborg");
 if(x("p").filter((_,e)=>!x(e).closest(hidden).length&&norm(x(e).clone().find(hidden).remove().end().text()).includes("tre olika pooler, varav en frihängande utomhuspool med glasgolv på våning 19.")).length!==1||
 y("p").filter((_,e)=>!y(e).closest(hidden).length&&norm(y(e).clone().find(hidden).remove().end().text()).includes("tre olika pooler – en utomhuspool, en lugn softpool och en jetstreampool")).length!==1)throw Error("Changed named Upper House pool inventory");
 return true;
}
const matches=(f,s)=>f?.id===id&&s?.id===id&&f.name===name&&f.operator==="Upper House"&&f.municipalityCode==="1480"&&f.sections?.length===1&&s.name===name&&s.website===website&&s.address==="Mässans gata 24"&&s.environment==="mixed"&&JSON.stringify(s.location)===JSON.stringify([57.6974794,11.9890508])&&JSON.stringify(s.pools?.map(p=>[p.name,p.kind]))===JSON.stringify([["Soffpool","leisure"],["Inomhuspool med motström","leisure"],["Utomhuspool","leisure"]]);
const own=s=>s?.sources?.poolMeasurements?.url===source&&Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(checkedAt)&&s.pools?.every(p=>JSON.stringify(p.depth)===JSON.stringify([1.2,1.2]))&&s.visit?.notes.includes(note);
const measured=s=>s&&!own(s)&&(s.sources?.poolMeasurements||s.pools?.some(p=>["depth","depthMaximum","depthApproximate","length","width","swimLength"].some(k=>p[k]!==undefined)));
export function upperHouseDepthRoute163(f,s,today){return matches(f,s)&&today>=checkedAt.slice(0,10)&&today<=validTo?source:undefined}
export async function refreshUpperHouseDepth163(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 const f=facilities.find(f=>f.id===id),s=f?.sections?.[0];if(!s?.sources||!matches(f,s))return false;
 const p=previous?.get(s.id),old=matches(f,p)?p:undefined;
 const remove=()=>{if(!own(s))return false;for(const p of s.pools)delete p.depth;delete s.sources.poolMeasurements;s.visit.notes=s.visit.notes.filter(x=>x!==note);s.visit.links=s.visit.links.filter(l=>!links.some(k=>k.title===l.title&&k.url===l.url));return true;};
 if(today>validTo)return remove();
 if(measured(s)||measured(old)||[s,old].filter(own).some(x=>Date.parse(x.sources.poolMeasurements.checkedAt)>now))return false;
 const at=[s,old].filter(own).map(x=>x.sources.poolMeasurements.checkedAt).sort().at(-1);let verified=at;
 if(!at||now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(source,async()=>{const [a,b,c]=await Promise.all([fetchOfficial(source),fetchOfficial(owner),fetchOfficial(relax)]);try{verifyUpperHouseDepth163(a,b,c);return true;}catch{mismatch=true;throw Error("Changed exact Upper House pool depth or current inventory");}});
   if(mismatch)return remove();
   if(result===true)verified=stamp;else if(!at||now-Date.parse(at)>30*86400000)return remove();
 }
 for(const p of s.pools)p.depth=[1.2,1.2];s.sources.poolMeasurements={url:source,checkedAt:verified};
 const visit=s.visit??={notes:[],links:[]};if(!visit.notes.includes(note))visit.notes.push(note);
 for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links.push({...l});
 return true;
}
export const upperHouseDepthReceipt163={source,owner,relax,checkedAt,validTo,note};
