import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
const slug="heydalur",id="is-"+slug;
export const heydalurHoursUrl="https://www.heydalur.is/en/activities";
const accommodation="https://www.heydalur.is/en/accommodation";
const pin=["Heydalur","","4803","Heydalur","Mjóafirði, 401 Ísafirði (dreifbýli)","mixed",false];
const position=[65.8439566,-22.6800456],poolName="Sundlaug í gróðurhúsi";
const local=value=>new Date(value).toISOString().slice(0,10);
const label="Sundlaug í gróðurhúsi · gistigestir";
function programme(source){
  const validFrom=local(source.checkedAt),validTo=local(Date.parse(source.checkedAt)+31*86400000);
  const scope={validFrom,validTo,source};
  return {hours:[
    {label,kind:"swim",poolName,week:Array.from({length:7},()=>[{start:0,end:1440,restricted:true,note:"Gistigestir"}]),...scope,
      notes:["Sundlaugin í gróðurhúsinu er aðgengileg gistigestum allan sólarhringinn. Opnun og aðgangstímar dagsgesta eru ekki staðfestir. Tímarnir eiga ekki við náttúrulaugina eða heita potta."]},
    {label:"Almenningsopnun óstaðfest",kind:"swim",facilityOnly:true,week:Array(7).fill(null),...scope,notes:["Opnunartími dagsgesta er ekki birtur; hafið samband við Heydal."]},
    {label:"Aðgangur dagsgesta óstaðfestur",kind:"entry",week:Array(7).fill(null),...scope,notes:[]},
  ],exceptions:["2026-12-31","2027-01-01"].flatMap(date=>["swim","entry"].map(kind=>({from:date,to:date,kind,unconfirmed:true})))};
}
export function parseHeydalurHours(html,source,key,extra){
  if(key!==slug||source.url!==heydalurHoursUrl||!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)<Date.parse("2026-12-31"))throw Error("Wrong Heydalur schedule destination");
  const a=reviewedArticleFingerprint(html,heydalurHoursUrl),b=reviewedArticleFingerprint(extra,accommodation);
  if(a.digest!=="e979c3111ff3acf92194f97461cff83a2ed198946482edebce77e7ac788408ac"||
    !a.text.includes("The swimming pool in the greenhouse Our guests are welcome to enjoy the pool anytime, it's open 24 hours.")||
    !a.text.includes("The natural thermal spring This hot pot situated across the river")||
    b.digest!=="77eed32256bc059dea03a16d77a5a26c5b0485b882a2179c254331180f19f800"||
    !b.text.includes("Swimming Pool and Natural Thermal Spring: Free access"))throw Error("Changed Heydalur guest access source");
  return programme(source);
}
export function heydalurForRefresh(){return {slug,url:heydalurHoursUrl,extraUrl:accommodation,parse:parseHeydalurHours,
  destination:(f,s)=>f.id===id&&s.id===id&&f.sections.length===1&&s.website==="https://www.heydalur.is/"&&
    matchesNordicReviewPin(f,s,pin)&&same(s.location,position)&&same(s.pools.map(p=>[p.name,p.kind]),[[poolName,"leisure"],["Galtarhryggslaug (náttúrulaug)","leisure"]])&&
    !s.reservationOnly&&!s.nonPublicAccess&&!f.upcoming,
  owns(s,source){
    const old=s.sources?.hours;
    if(s.closure||s.memberSwimming||s.reservationOnly||s.nonPublicAccess||s.holidays?.length||s.notices?.length||s.sources?.hoursSupplement||s.sources?.specialHours)return false;
    if(old?.url==="https://www.heydalur.is/"&&old.checkedAt==="")return !s.hours.length&&!s.exceptions.length;
    if(old?.url!==heydalurHoursUrl||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(source.checkedAt))return false;
    const p=programme(old);return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions);
  }
};}
