import {load} from "cheerio";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
import {winterDocument} from "./nordic-winter-document.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";

const id="fi-orimattilan-uimahalli", name="Orimattilan uimahalli";
const website="https://orimattila.fi/vapaa-aika-ja-hyvinvointi/liikuntapalvelut/liikuntapaikat/sisaliikuntapaikat/uimahalli/";
export const orimattila2027Url="https://orimattila.fi/vapaa-aika-ja-hyvinvointi/liikuntapalvelut/aukioloajat/";
const reviewedAt="2027-01-01T07:16:58.883Z", from="2027-01-01", through="2027-12-31";
const proof="4bd18ccf64bb0d1fa64dc5f5c855c23023bf965fd069a212d30feb69fb713ddb";
const ownerProof="d77d890e1ce0b00c5163400b543e0d43a962f9e875d20c529be964beb34074d4";
const oldProgramme=new Set(["9bdb855ffadcd9ea9abd1c65a91b24b5d772211f9c517fcf142bcca67162d9ee","eb053aee64f24fd7ce16e360628256f1006af5d1bc82d82fe41bef93ed52c6cf"]);
const coords=[60.81566268269899,25.737068782359827];
const interval=(start,end)=>({start,end});
const week=[interval(840,1230),interval(480,1170),interval(420,1170),interval(540,1170),interval(420,1170),interval(600,990),interval(540,990)].map(row=>[row]);
const notes=["Uimahallin uintiaika päättyy 30 min ennen hallin sulkeutumista. Tarkkaa viimeistä sisäänpääsyaikaa ei ole julkaistu."];
const exception=(from,to,intervals)=>({from,to,kind:"swim",intervals});
function programme(source){
  const summer={...hoursEntry("Yleisöuinti","swim",Array.from({length:7},()=>[]),"2027-06-14","2027-08-08",source),notes:["Uimahallin huoltotauko 14.6.–8.8.2027."]};
  const ordinary=(start,end)=>({...hoursEntry("Yleisöuinti","swim",structuredClone(week),start,end,source),notes:[...notes]});
  return {hours:[ordinary(from,"2027-06-13"),summer,ordinary("2027-08-09",through)],exceptions:[
    exception("2027-01-01","2027-01-01",[]),exception("2027-01-06","2027-01-06",[interval(600,990)]),
    exception("2027-03-26","2027-03-29",[]),exception("2027-04-30","2027-04-30",[interval(420,990)]),
    exception("2027-05-01","2027-05-01",[]),exception("2027-05-13","2027-05-13",[]),
    exception("2027-11-06","2027-11-06",[interval(600,990)]),exception("2027-12-06","2027-12-06",[]),
    exception("2027-12-23","2027-12-26",[]),exception("2027-12-31","2028-01-01",[])],
    hoursSupplement:{url:website,checkedAt:source.checkedAt}};
}
function identity(f,s){return f?.id===id&&f.name===name&&f.operator==="Orimattila"&&f.municipalityCode==="560"&&f.sections.length===1&&f.sections[0]===s&&
  s.id===id&&s.name===name&&s.website===website&&s.environment==="indoor"&&s.address==="Opintie 7b, 16300 Orimattila"&&
  s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/608872"&&s.location?.length===2&&
  s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-coords[i])<0.000001)&&!f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&!s.closure;}
function previous(s,replacement,now){
  const old=s.sources?.hours,supp=s.sources?.hoursSupplement;
  if(!old||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+new Date(now)||s.closure||s.holidays?.length||s.sources?.specialHours||
      s.hours.some(h=>h.source?.url!==old.url||h.source?.checkedAt!==old.checkedAt))return false;
  const key=finnishPreviousProgramme(s);
  return old.url===website&&!supp&&oldProgramme.has(key)||old.url===orimattila2027Url&&supp?.url===website&&supp.checkedAt===old.checkedAt&&key===finnishPreviousProgramme(replacement);
}
// The municipal venue links directly to the new, year-scoped municipal table.
// This annual edition explicitly lists both open periods, the maintenance
// closure and holiday exceptions. No 2026 rows are reused or inferred.
export function orimattila2027Route(original,now,proofs={main:proof,owner:ownerProof}){
  if(original?.id!==id||dateIn({checkedAt:now})<from)return original;
  return {id,url:orimattila2027Url,extraUrl:website,reviewedFrom:from,through,
    matches:identity,
    parse(html,source,key,ownerHtml){
      const day=dateIn(source);
      if(key!==id||source.url!==orimattila2027Url||day<from||day>through)throw Error("Orimattila 2027 timetable outside reviewed edition");
      const page=winterDocument(html,{allowRepeatedTitle:true}),owner=winterDocument(ownerHtml,{allowRepeatedTitle:true});
      const $=load(ownerHtml),links=$("main a[href]").toArray().filter(node=>$(node).text().trim()==="Aukioloajat"&&$(node).attr("href")===orimattila2027Url&&!$(node).closest("[hidden],[inert],[aria-hidden=true i],template,script,style").length);
      if(page.canonical!==orimattila2027Url||page.title!=="Aukioloajat - Orimattilan kaupunki"||page.digest!==proofs.main||
          owner.canonical!==website||owner.title!=="Uimahalli - Orimattilan kaupunki"||owner.digest!==proofs.owner||links.length!==1||
          !owner.text.includes("Opintie 7b, 16300 Orimattila"))throw Error("Orimattila 2027 linked municipal schedule changed");
      return programme(source);
    },ownsPrevious:previous};
}

// Publish the reviewed live annual edition once, using its original proof
// timestamp. A later source or an independent timetable/identity wins.
export function applyReviewedOrimattilaProgramme(candidate,checkedAt){
  if(candidate.market!=="fi"||Date.parse(checkedAt)<Date.parse(reviewedAt)||Date.parse(checkedAt)-Date.parse(reviewedAt)>86_400_000)return false;
  const f=candidate.facilities.find(f=>f.id===id),s=f?.sections[0];
  if(!identity(f,s)||s.sources.hours.url!==website)return false;
  const source={url:orimattila2027Url,checkedAt:reviewedAt};
  const next=programme(source);
  if(!previous(s,next,reviewedAt))return false;
  Object.assign(s,{hours:next.hours,exceptions:next.exceptions,sources:{...s.sources,hours:source,hoursSupplement:next.hoursSupplement}});
  return true;
}
