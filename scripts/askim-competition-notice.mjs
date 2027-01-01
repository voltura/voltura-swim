import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const id="askims-simhall";
export const askimCompetitionUrl="https://goteborg.se/wps/portal?id=21f6f449-0866-44d1-a7f6-9e1c3983dfb6&uri=gbglnk%3A202611611941092";
const articleUrl="https://goteborg.se/wps/portal/enheter/askims-simhall/aktuellt?uri=gbglnk%3A202611611941092&id=21f6f449-0866-44d1-a7f6-9e1c3983dfb6";
const heading="Fredag den 15 januari är Askims gym- och simhall stängt";
const day="2027-01-15";
const notice={url:askimCompetitionUrl,from:day,to:day,text:"Fredag 15 januari är gymmet och simhallen stängda för allmänheten eftersom anläggningen är uthyrd för tävling.",unavailableAmenities:["gym"]};
const key="askimCompetitionNotice";
const fits=(f,s)=>f.id===id&&f.name==="Askims simhall"&&f.operator==="Göteborgs Stad"&&f.municipalityCode==="1480"&&s?.id===id&&s.name==="Askims simhall"&&s.website==="https://goteborg.se/askimssimhall"&&s.address==="Gärdesvägen 5"&&s.environment==="indoor";
const owns=n=>n.url===askimCompetitionUrl&&n.from===day&&n.to===day;
const matches=n=>owns(n)&&n.text===notice.text&&n.unavailableAmenities?.length===1&&n.unavailableAmenities[0]==="gym";

export function verifiedAskimCompetitionNotice(html){
  const a=nordicPageFingerprint(html,articleUrl);
  const headline=a.headings[0];
  if(a.canonical!=="https://goteborg.se/wps/portal?uri=gbglnk%3a202611611941092"||
    a.headings.length!==1||!headline||a.title!==headline+" - Askims simhall - Göteborgs Stad"||
    !/^Publicerad [0-9]{1,2} [A-Za-zÅÄÖåäö]+ 20[0-9]{2} /u.test(a.text)||
    !a.text.includes(headline+" "))throw Error("Unrecognized Askim competition announcement");
  // A successfully fetched and recognizable revised announcement is not a
  // transport failure. A withdrawn closure must not be preserved until 15 January.
  if(headline!==heading||!a.text.startsWith("Publicerad 21 december 2026 "+heading+" ")||
    !a.text.includes("Anläggningen är uthyrd för tävling. Välkommen till oss en annan dag."))return false;
  return true;
}
export function askimCompetitionNoticeRoute(f,s,today){return fits(f,s)&&today<=day?askimCompetitionUrl:undefined;}

export async function collectAskimCompetitionNotice(facility,previous,stamp,today,fetchOfficial,trySource){
  const s=facility.sections[0];
  if(facility.sections.length!==1||!fits(facility,s))return facility;
  const current=s.notices??[];
  const source=s.sources?.[key];
  const old=[s,previous].find(x=>fits(facility,x)&&x.notices?.some(matches)&&x.sources?.[key]?.url===askimCompetitionUrl&&
    Number.isFinite(Date.parse(x.sources[key].checkedAt))&&Date.parse(x.sources[key].checkedAt)<=Date.parse(stamp));
  // The authoritative dated swim/entry calendar already records the
  // competition. We only add the separately confirmed gym closure and
  // visitor explanation, never rewrite recurring swim starts.
  const closed=["25-metersbassängen","Undervisningsbassängen","Reception"].every(label=>
    s.exceptions?.filter(e=>e.label===label&&e.from===day&&e.to===day&&Array.isArray(e.intervals)&&!e.intervals.length).length===1);
  const active=today<=day&&closed;
  const cached=old&&Date.parse(stamp)-Date.parse(old.sources[key].checkedAt)<23*3600000;
  const checked=active&&!cached?await trySource(askimCompetitionUrl,async()=>verifiedAskimCompetitionNotice(await fetchOfficial(askimCompetitionUrl))):undefined;
  const retain=active&&(checked===true||checked===undefined&&old);
  if(!retain&&!current.some(owns)&&!source)return facility;
  const notices=current.filter(n=>!owns(n));
  const sources={...s.sources};
  if(retain){notices.push(notice);sources[key]=checked?{url:askimCompetitionUrl,checkedAt:stamp}:old.sources[key];}
  else delete sources[key];
  return {...facility,sections:[{...s,notices,sources}]};
}
