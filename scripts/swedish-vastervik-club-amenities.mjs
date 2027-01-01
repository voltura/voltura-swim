import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const id="vasterviks-simhall",name="Västerviks simhall",owner="https://www.vastervik.se/simhall";
const cafeEvent="https://www.vasterviksss.se/Kalender/Handelser/2026-09/75-funktionarsutbildning/";
const dmo="https://www.vastervik.com/produkt/vasterviks-simhall/";
const rules={
  accessible:{url:"https://www.vasterviksss.se/parasim/delfinen/",title:"Västerviks Simsällskap – parasim och bassänglift",note:"Västerviks Simsällskap uppger att simhallen har en lift för att hjälpa personer ned i vattnet. Vilken bassäng den gäller och möjlighet till liftassistans vid allmänbad är inte bekräftade; kontakta simhallen inför besöket."},
  cafe:{url:"https://www.vasterviksss.se/cafe-kiosk/",title:"Västerviks Simsällskap – café/kiosk",note:"Västerviks Simsällskap driver ett ideellt söndagscafé i gröna rummet i simhallens nya del, med möjlighet att gå in från baksidan. Serveringen har begränsade tider enligt föreningens information; kontrollera aktuell bemanning och öppethållande. Inkludering i badentrén är inte bekräftad.",links:[{url:cafeEvent,title:"Föreningens dokumenterade café/kioskläge (2026)"},{url:dmo,title:"Visit Västervik – simhallens utbud"}]},
};
const hidden="[hidden],[aria-hidden=true i],[inert],template,noscript,script,style,[style*='display:none' i],[style*='display: none' i]";
const normal=x=>x.replace(/\s+/gu," ").trim();
function visible(html){if(typeof html!=="string")throw Error("Invalid club source");const $=load(html);$(hidden).remove();return $;}
function fits(s){return s?.id===id&&s.name===name&&s.website===owner&&s.environment==="indoor"&&s.address==="Idrottsgatan 4";}
function identity(f,s){return f?.id===id&&f.name===name&&f.operator==="Västerviks kommun"&&f.municipalityCode==="0883"&&f.sections.length===1&&fits(s);}
export function vastervikClubRoutes(f,s){return identity(f,s)?Object.entries(rules).map(([key,{url}])=>({key,url})):[];}
function club($,title){return normal($("title").text())===title&&normal($("body").text()).includes("Västerviks Simsällskap 833600-4257 c/o Simhallen Idrottsgatan 4, SE-59351 Västervik");}
export function verifyVastervikClubOwner(html){
  const a=nordicPageFingerprint(html,owner);
  return a.canonical===""&&a.title==="Simhall, badhus - Västerviks kommun"&&a.headings.includes("Simhall, badhus")&&a.text.includes("Bökensveds Sportcenter Besöksadress: Idrottsgatan 4, 593 50 Västervik")&&a.text.includes("simhallen@vastervik.se");
}
export function verifyVastervikClubAccess(html,today){
  const $=visible(html),year=today.slice(0,4);
  if(!club($,"Delfinen")||!/^20\d{2}$/u.test(year))return false;
  const post=$(".regular-post").filter((_,e)=>normal($(e).find("h2").text())==="Delfinen");
  const groups=$('a[href^="/parasim/delfinen/delfinen/"]').filter((_,e)=>normal($(e).text())==="Delfinen");
  const dated=new RegExp("^(?:jan|feb|mar|apr|maj|jun|jul|aug|sep|okt|nov|dec) "+year+"Delfinen$","u");
  return post.length===1&&post.find("p").toArray().filter(e=>normal($(e).text())==="Vi håller till i Västerviks simhall. Här finns en lift för att hjälpa personer ner i vattnet som har svårt att ta sig i bassängen själva.").length===1&&
    groups.toArray().some(e=>dated.test(normal($(e).parent().parent().text())));
}
export function verifyVastervikClubCafe(html){
  const $=visible(html);
  if(!club($,"Café / kiosk"))return false;
  const h=$("h2").filter((_,e)=>normal($(e).text())==="Vårt café har öppet på söndagar mellan kl 15:00-18:30 ungefär. Det är möjligt att gå in via baksidan också. Varmt välkomna!");
  return h.length===1&&normal(h.parent().text()).includes("Här hittar du en rutinbeskrivning för Caféet, för dig som ska sköta det.")&&normal(h.parent().text()).includes("Var noga med att hålla koll när det är er familjs tur att ha hand om caféet.");
}
export function verifyVastervikCafeLocation(html){
  const $=visible(html);
  return club($,"Funktionärsutbildning")&&normal($("body").text()).includes("lördag 21 november 2026")&&$(".news-content p").toArray().some(e=>normal($(e).text())==='Klockan 10:00 startar vi i "gröna rummet" som ligger i den nya delen av simhallen, där vi har vår kiosk. Det går bra att gå in bakvägen.');
}
export function verifyVastervikCafeDestination(html){
  const $=visible(html),body=normal($("body").text());
  return normal($("title").text())==="Västerviks Simhall - Vastervik.com"&&$("link[rel=canonical]").length===1&&$("link[rel=canonical]").attr("href")===dmo&&
    body.includes("Simhallen vid Bökensved i Västervik.")&&body.includes("I samma byggnad finns även ett Actic-gym och kiosk med kafé")&&body.includes("Idrottsgatan 4, Västervik")&&body.includes("simhallen@vastervik.se");
}
function independent(s,key,r){const v=s?.amenities?.[key];return v?.source?.url&&v.source.url!==r.url&&Number.isFinite(Date.parse(v.source.checkedAt));}
function owned(s,key,r,now){const v=fits(s)?s.amenities?.[key]:undefined,t=Date.parse(v?.source?.checkedAt);return v?.available===true&&v.source?.url===r.url&&Number.isFinite(t)&&t<=now?v:undefined;}
export async function collectVastervikClubAmenities(f,previous,stamp,fetchOfficial,trySource,today=stamp.slice(0,10)){
  let s=f.sections?.[0];const now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now))return f;
  let ownerResult,ownerRead=false,changed=false;
  const read=async(url,fn)=>{try{return await trySource(url,async()=>{const h=await fetchOfficial(url);try{return fn(h);}catch{return false;}});}catch{return undefined;}};
  for(const [key,r] of Object.entries(rules)){
    if(independent(s,key,r))continue;
    if(fits(previous)&&independent(previous,key,r)){s={...s,amenities:{...s.amenities,[key]:previous.amenities[key]}};changed=true;continue;}
    const prior=[owned(s,key,r,now),owned(previous,key,r,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
    const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
    let live;
    if(!recent){
      if(!ownerRead){ownerRead=true;ownerResult=await read(owner,verifyVastervikClubOwner);}
      live=ownerResult;
      if(live===true)live=await read(r.url,key==="accessible"?h=>verifyVastervikClubAccess(h,today):verifyVastervikClubCafe);
      if(live===true&&key==="cafe")live=await read(dmo,verifyVastervikCafeDestination);
      if(live===true&&key==="cafe"&&!prior)live=await read(cafeEvent,verifyVastervikCafeLocation);
    }
    const value=live===true?{available:true,source:{url:r.url,checkedAt:stamp},guidance:r.note}:
      live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
    if(!value&&!prior&&!s.visit?.notes.includes(r.note))continue;
    const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==r.note);
    const links=[{title:r.title,url:r.url},...r.links??[]];
    const vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
    if(value){notes.push(r.note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
    s={...s,amenities:{...s.amenities,[key]:value??{available:null}},visit:{...visit,notes,links:vlinks}};changed=true;
  }
  return changed?{...f,sections:[s]}:f;
}
