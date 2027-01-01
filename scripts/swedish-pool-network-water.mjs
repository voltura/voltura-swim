import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const id="vita-sandars-poolbad";
const operator="https://vitasandarscamping.se/aktiviteter/poolomrade/";
const network="https://swecamp.se/destinationer/vita-sandars-camping/";
const main="Stora utomhusbassängen", child="Barnpool med rutschkanor";
const note="Swecamp anger 24–27 °C som den uppvärmda poolens normala temperatur under badsäsongen. Detta är ett publicerat driftintervall, inte en aktuell mätning; barnpoolens temperatur är inte angiven.";
const link={title:"Swecamps temperaturuppgift för Vita Sandar",url:network};
const normal=v=>v.normalize("NFC").replace(/\s+/gu," ").trim();
const exact=(a,t)=>a.text.split(t).length===2;

function clean(html){
  if(typeof html!=="string"||html.length>800000)throw Error("Invalid pool network page");
  const $=load(html);
  $("script,style,noscript,template,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,e)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(e).attr("style"))).remove();
  return $;
}

export function verifiedVitaNetworkTemperature(html,current){
  const a=nordicPageFingerprint(html,network), b=nordicPageFingerprint(current,operator);
  if(a.canonical!==network||a.title!=="Vita Sandar I Camping I Swecamp"||
    a.headings.length!==1||a.headings[0]!=="Vita Sandars Camping: Ett familjeparadis vid Vänern"||
    !exact(a,"Välkommen till Vita Sandars Camping, en underbar familjevänlig plats belägen i Mellerud, längs en av Vänerns bästa stränder.")||
    !exact(a,"Ja! Poolen håller en temperatur mellan 24-27°C.")||
    b.canonical!==operator||b.title!=="Poolområde I Aktiviteter I Vita Sandars Camping"||
    b.headings.length!==1||b.headings[0]!=="Poolområde"||
    !exact(b,"Poolen ligger centralt på campingområdet och är ett populärt samlingsställe för gäster som vill bada, leka eller koppla av i solen.")||
    !exact(b,"Här finns pool och barnpool med vattenrutschbanor där de yngre gästerna kan leka tryggt i vattnet.")||
    !exact(b,"då kan man gå in och ut som man vill under hela dagen"))
    throw Error("Missing exact current pool identity or advertised range");
  const $=clean(html), op=clean(current);
  const items=$(".faq__item").filter((_,e)=>normal($(e).find(".faq__question").text())==="Är poolen uppvärmd?");
  if(items.length!==1||items.find(".faq__question").length!==1||items.find(".faq__answer").length!==1||
    normal(items.find(".faq__answer").text())!=="Ja! Poolen håller en temperatur mellan 24-27°C."||
    $('a[href="https://vitasandarscamping.se"]').filter((_,e)=>normal($(e).text())==="Gå till Vita Sandars Camping").length!==1||
    op('a[href="https://www.swecamp.se/"]').filter((_,e)=>normal(op(e).text())==="En del av").length!==1||
    !normal(op("footer").text()).includes("Vita Sandars Camping AB")||
    !normal(op("footer").text()).includes("Vita Sannar Campingen 1"))
    throw Error("Missing reciprocal operator and network identity");
  // The operator explicitly uses unqualified pool for the main basin and
  // separately names the children's pool. Never assign the range to both.
  return [24,27];
}

const exactPool=(p,name)=>p?.name===name&&p.kind==="leisure"&&(p.quantity??1)===1;
function exactSection(s){
  return s?.id===id&&s.name==="Vita Sandars poolbad"&&s.website===operator&&
    s.address==="Vita Sannar Campingen 1"&&s.environment==="outdoor"&&s.pools?.length===2&&
    s.pools.filter(p=>exactPool(p,main)).length===1&&s.pools.filter(p=>exactPool(p,child)).length===1;
}
export function vitaNetworkWaterRoute(f,s){
  if(f.id===id&&f.name==="Vita Sandars poolbad"&&f.operator==="Vita Sandars Camping AB"&&
      f.municipalityCode==="1461"&&f.sections.length===1&&exactSection(s))return network;
}

export async function collectVitaNetworkWater(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections[0];
  if(!vitaNetworkWaterRoute(f,s))return f;
  const target=s.pools.find(p=>exactPool(p,main));
  const prior=exactSection(previous)?previous.pools.find(p=>exactPool(p,main)):undefined;
  const owns=p=>p?.temperatureSource?.url===network;
  const hasWater=p=>p&&(p.temperature!==undefined||p.temperatureApproximate!==undefined||p.temperatureRangeApproximate!==undefined||p.temperatureMinimum!==undefined||p.temperatureMinimumSource);
  const usable=p=>owns(p)&&Number.isFinite(Date.parse(p.temperatureSource.checkedAt))&&
    Date.parse(p.temperatureSource.checkedAt)<=Date.parse(stamp)&&
    JSON.stringify(p.temperatureRangeApproximate)==="[24,27]"&&p.temperature===undefined&&p.temperatureApproximate===undefined&&
    !p.temperatureMinimumSource&&p.temperatureMinimum===undefined;
  if([target,prior].some(p=>p&&(p.temperatureSource&&!owns(p)||!p.temperatureSource&&hasWater(p)||
    owns(p)&&!usable(p))))return f;
  const old=[target,prior].find(usable);
  const recent=old&&Date.parse(stamp)-Date.parse(old.temperatureSource.checkedAt)<7*86400000;
  const live=recent?undefined:await trySource(network,async()=>{
    const n=await fetchOfficial(network), o=await fetchOfficial(operator);
    try{return verifiedVitaNetworkTemperature(n,o);}catch{return null;}
  });
  const visit=s.visit??{notes:[],links:[]},links=visit.links.filter(l=>l.url!==network),notes=visit.notes.filter(n=>n!==note);
  if(live===null){
    if(!owns(target))return f;
    const updated={...target};delete updated.temperatureRangeApproximate;delete updated.temperatureSource;
    return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?updated:p),visit:{...visit,links,notes}}]};
  }
  const evidence=live?{url:network,checkedAt:stamp}:old?.temperatureSource;
  if(!evidence)return f;
  return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?{...p,temperatureRangeApproximate:live??old.temperatureRangeApproximate,temperatureSource:evidence}:p),
    visit:{...visit,notes:[...notes,note],links:[...links,link]}}]};
}
