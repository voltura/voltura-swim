import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
const id="arbra-simhall",name="Arbrå simhall";
const owner="https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/arbra-simhall";
export const arbraAccessSource="https://far.regiongavleborg.se/Home/Index/4";
const supplier="https://public.steelpool.se/projects/1/";
const note="Arbrå sporthall har enligt kommunens uppgifter hos Region Gävleborg (augusti 2026) god fysisk framkomlighet och anpassad toalett, omklädning och dusch. Bassängtillverkaren dokumenterar trappor för bättre tillgänglighet och ledstänger i båda bassängerna vid ombyggnaden 2020. Bassänglift eller möjlighet att rulla ned i vattnet är inte bekräftad.";
const links=[{title:"Region Gävleborg – fysisk tillgänglighet i Arbrå",url:arbraAccessSource},{title:"Bassängtillverkarens dokumenterade anpassningar (2020)",url:supplier}];
const hidden="[hidden],[aria-hidden=true i],[inert],template,noscript,script,style,[style*='display:none' i],[style*='display: none' i]";
const normal=x=>x.replace(/\s+/gu," ").trim();
function fits(s){return s?.id===id&&s.name===name&&s.website===owner&&s.environment==="indoor"&&s.address==="Elevvägen 5"&&s.pools?.length===2&&s.pools.some(p=>p.name==="Stora bassängen"&&p.length===16.67&&p.width===8.5)&&s.pools.some(p=>p.name==="Barnbassängen"&&p.length===7&&p.width===4.6);}
export function arbraAccessRoute(f,s,today){if(f?.id===id&&f.name===name&&f.operator==="Bollnäs kommun"&&f.municipalityCode==="2183"&&f.sections.length===1&&fits(s)&&today<="2027-08-31")return arbraAccessSource;}
export function verifyArbraAccessOwner(html){
  const a=nordicPageFingerprint(html,owner);
  return a.canonical===owner&&a.title==="Arbrå simhall | Bollnäs kommun"&&a.headings.includes(name)&&
    a.text.includes("I den nyrenoverade simhallen i Arbrå finns en bassäng som mäter 16.67 x 8.5 m")&&
    a.text.includes("barnbassäng som är 7 x 4.6 m stor")&&a.text.includes("Besöksadress Elevvägen 5");
}
export function verifyArbraRegionalAccess(html){
  const $=load(html);$(hidden).remove();
  return normal($("title").text())==="Lista aktiviteter - Region Gävleborg"&&normal($("h2").text())==="Bollnäs"&&(()=>{
    const text=normal($("body").text()),rows=$("tr").filter((_,r)=>normal($(r).find("td").eq(1).text()).startsWith("Arbrå Sporthall Se vårt utbud och tider"));
    if(rows.length!==1)return false;
    const c=rows.find("td").toArray().map(e=>normal($(e).text()));
    return c.length===7&&c[0]==="Sporthallarna i Bollnäs kommun"&&c[2]==="Elevvägen 5 820 10 Arbrå"&&c[3].startsWith("F,S,E ?")&&c[6].endsWith("/aug 2026")&&
      ["F står för God fysisk tillgänglighet och innebär att:","Det finns inga trappor eller trösklar (i så fall finns ramp eller hiss)","Det finns tillgänglighetsanpassad toalett och omklädningsrum inklusive dusch","Det är god framkomlighet för rollator och rullstol"].every(x=>text.includes(x));
  })();
}
export function verifyArbraSupplierAccess(html){
  const $=load(html);$(hidden).remove();
  if(normal($("title").text())!=="Projekt - Steelpool Public")return false;
  const h=$("main h2").filter((_,x)=>normal($(x).text())===name);
  if(h.length!==1)return false;
  const card=h.parent(),details=card.children("details"),t=normal(details.text()),description=normal(card.children("p").text());
  return details.length===1&&normal(details.children("summary").text())==="Mer info"&&description.includes("renoverades och moderniserades under 2020 med stålbeklädnad av de befintliga bassängerna")&&
    t.includes("Typ av bassäng: Simbassäng")&&t.includes("Mått: 16,7 x 8.5 x 1.2–3.4 m")&&t.includes("Typ av bassäng: Varmbassäng")&&t.includes("Mått: 7 x 4,6 x 0,7–1,1 m")&&
    t.split("Trappa för bättre tillgänglighet").length===3&&t.split("handledare för simträning").length===3&&t.includes("Plats: Arbrå, Sverige Byggår: 2020 Kund: Bollnäs kommun");
}
function independent(s){const a=s?.amenities?.accessible;return a?.source?.url&&a.source.url!==arbraAccessSource&&Number.isFinite(Date.parse(a.source.checkedAt));}
function owned(s,now){const a=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===arbraAccessSource&&Number.isFinite(t)&&t<=now?a:undefined;}
export async function collectArbraAccess(f,previous,stamp,today,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!fits(s)||f.id!==id||f.name!==name||f.operator!=="Bollnäs kommun"||f.municipalityCode!=="2183"||f.sections.length!==1||!Number.isFinite(now)||independent(s))return f;
  if(fits(previous)&&independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:previous.amenities.accessible}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!arbraAccessRoute(f,s,today))live=false;
  else if(!recent){
    const read=async(url,fn)=>{try{return await trySource(url,async()=>fn(await fetchOfficial(url)));}catch{return undefined;}};
    live=await read(owner,verifyArbraAccessOwner);
    if(live===true)live=await read(arbraAccessSource,verifyArbraRegionalAccess);
    if(live===true&&!prior)live=await read(supplier,verifyArbraSupplierAccess);
  }
  const value=live===true?{available:true,source:{url:arbraAccessSource,checkedAt:stamp},guidance:note}:
    live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  if(!value&&!prior&&!s.visit?.notes.includes(note))return f;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  return {...f,sections:[{...s,amenities:{...s.amenities,accessible:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
