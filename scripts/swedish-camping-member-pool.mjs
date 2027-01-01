import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const id="tofta-beach-club";
const member="https://camping.se/sv/campingar/2756/Tofta-Camping";
const operator="https://www.toftacamping.se/pool/";
const poolName="Utomhusbassäng";
const title="Tofta Camping - Gotlands Tofta - Gotland | Camping.se";
const operatorTitle="Tofta Camping - Välkommen till vår generösa pool nära stranden";
const guidances=[
  ["Camping Tält","Anläggningen har 25 meterspool (belagd med inträde) och en fantastisk sandstrand."],
  ["Campingtomt Husvagn/Husbil Ängen","Tofta Beach Club, 25 meters pool (belagd med inträde), lekplats och padelbanor."],
];
const normalize=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();

export function reviewedCampingMemberChannel(html){
  if(typeof html!=="string"||html.length>800_000)throw Error("Invalid reviewed campsite listing");
  const a=nordicPageFingerprint(html,member);
  if(a.title!==title||a.canonical!==member||a.headings.filter(x=>x==="Tofta Camping").length!==1||
     !a.text.includes("Toftavägen 362")||!a.text.includes("Tofta Beach Club"))throw Error("Wrong campsite identity");
  // This is the public room-description dataset rendered on the member
  // listing, not a booking session, authenticated API, or private channel.
  const $=load(html);
  const settings=$('script[type="application/json"][data-drupal-selector="drupal-settings-json"]');
  if(settings.length!==1||settings.text().length>160_000)throw Error("Missing uniquely scoped member booking listing");
  const data=JSON.parse(settings.text());
  const cards=Object.values(data.bookvisit_content_list??{});
  const rooms=cards.filter(c=>c?.type==="rooms");
  if(data.path?.pathPrefix!=="sv/"||rooms.length!==1||typeof rooms[0].channel_id!=="string"||
     !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.test(rooms[0].channel_id))
    throw Error("Wrong public accommodation dataset");
  return rooms[0].channel_id;
}

export function reviewedCampingMemberPool(data,channel){
  if(data?.channel_id!==channel||!Array.isArray(data.data)||data.data.length>150)
    throw Error("Wrong campsite accommodation response");
  for(const [name,proof] of guidances){
    const records=data.data.filter(r=>typeof r?.name==="string"&&normalize(r.name)===name);
    if(records.length!==1||typeof records[0].description!=="string"||records[0].description.length>12_000)
      throw Error("Ambiguous member-authored accommodation description");
    const $=load(records[0].description);
    $("script,style,noscript,template,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
    $("[style]").filter((_,e)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(e).attr("style"))).remove();
    if(normalize($("body").text()).split(proof).length!==2)return null;
  }
  return 25;
}

export function verifyCampingMemberOperator(html){
  const a=nordicPageFingerprint(html,operator);
  if(a.canonical!==operator||a.title!==operatorTitle||a.headings.filter(x=>x==="Poolen").length!==1||
     !["Njut av härliga dagar på en skön solstol i vår generösa pool på Tofta Beach Club!",
       "Både vanlig pool och en mindre barnanpassad finns. Drop-in gäller.","Toftavägen 362 622 66 Gotlands Tofta"]
       .every(p=>a.text.split(p).length===2))throw Error("Current operator does not distinguish main pool and child pool");
}

const destination=(f,s)=>f.id===id&&f.name==="Tofta Beach Club – Tofta Camping"&&f.operator==="Tofta Camping"&&
  f.municipalityCode==="0980"&&f.sections.length===1&&s?.id===id&&s.website===operator&&s.address==="Toftavägen 362"&&s.environment==="outdoor"&&
  s.pools?.length===2&&s.pools.some(p=>p.name==="Barnbassäng"&&p.kind==="leisure")&&
  s.pools.filter(p=>p.name===poolName&&p.kind==="leisure"&&(p.quantity??1)===1).length===1;
export function campingMemberPoolRoute(f,s){return destination(f,s)?member:undefined;}
export async function collectCampingMemberPool(facility,previous,stamp,fetchOfficial,trySource){
  const s=facility.sections[0];
  if(!destination(facility,s))return facility;
  const fits=p=>p?.name===poolName&&p.kind==="leisure"&&(p.quantity??1)===1;
  const targets=s.pools.filter(fits);
  const source=s.sources?.poolMeasurements;
  const oldSource=previous?.id===s.id&&previous.website===operator&&previous.address===s.address?previous.sources?.poolMeasurements:undefined;
  if(targets.length!==1||(source&&source.url!==member)||(!source&&oldSource&&oldSource.url!==member)||
     Date.parse(source?.checkedAt)>Date.parse(stamp)||!source&&(targets[0].length||targets[0].width||targets[0].swimLength))return facility;
  const old=[s,previous].find(v=>v?.id===s.id&&v.website===operator&&v.address===s.address&&
    v.sources?.poolMeasurements?.url===member&&Number.isFinite(Date.parse(v.sources.poolMeasurements.checkedAt))&&
    Date.parse(v.sources.poolMeasurements.checkedAt)<=Date.parse(stamp)&&v.pools?.filter(fits).length===1&&v.pools.find(fits).length===25);
  const cached=old&&Date.parse(stamp)-Date.parse(old.sources.poolMeasurements.checkedAt)<7*86400000;
  const length=cached?undefined:await trySource(member,async()=>{
    const channel=reviewedCampingMemberChannel(await fetchOfficial(member));
    const endpoint=new URL("https://camping.se/sv/api/bookvisit/content/rooms");
    endpoint.searchParams.set("channel_id",channel);
    const measured=reviewedCampingMemberPool(await fetchOfficial(endpoint.href,"json"),channel);
    verifyCampingMemberOperator(await fetchOfficial(operator));
    return measured;
  });
  if(length===null){
    if(source?.url!==member)return facility;
    const sources={...s.sources};delete sources.poolMeasurements;
    const pools=s.pools.map(p=>{if(p!==targets[0])return p;const next={...p};delete next.length;return next;});
    const visit=s.visit??{notes:[],links:[]};
    return {...facility,sections:[{...s,pools,sources,visit:{...visit,links:visit.links.filter(l=>l.url!==member)}}]};
  }
  const measuredSource=length?{url:member,checkedAt:stamp}:old?.sources.poolMeasurements;
  if(!measuredSource)return facility;
  const visit=s.visit??{notes:[],links:[]};
  const links=[...visit.links];
  for(const link of [{title:"Campingens bassängmått i bokningsbeskrivningen",url:member},{title:"Aktuellt badutbud",url:operator}])
    if(!links.some(x=>x.url===link.url))links.push(link);
  return {...facility,sections:[{...s,pools:s.pools.map(p=>p===targets[0]?{...p,length:25}:p),
    sources:{...s.sources,poolMeasurements:measuredSource},visit:{...visit,links}}]};
}
