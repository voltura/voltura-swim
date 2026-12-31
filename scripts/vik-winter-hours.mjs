import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { CHRISTMAS_DATES, normalized, dateIn, ICELAND_TZ, regularHours, interval, unconfirmedExceptions } from "./iceland-pool-hours-shared.mjs";
const id="is-sundlaugin-vik";
export const vikHoursUrl="https://www.vik.is/is/thjonusta/ithrottamannvirki/sundlaug";
const from="2026-12-31",through="2027-01-31";
const week=[...Array.from({length:5},()=>[interval("08:30–20:00")]),...Array.from({length:2},()=>[interval("09:30–18:00")])];
const holidayDates=CHRISTMAS_DATES.slice(-2);
const ordinary=source=>regularHours("Almennir opnunartímar","swim",week,from,through,source);
const options=["Dagar|Sundlaug","Mán.–fös.|08:30–20:00","Lau.–sun.|09:30–18:00"];
function parse(html,source,slug) {
  const today=dateIn(source,ICELAND_TZ);
  if(slug!=="vik"||source.url!==vikHoursUrl||today<from||today>through)
    throw Error("Vík winter schedule outside reviewed edition");
  const $=load(html);
  const heading=$("h1").filter((_,e)=>normalized($(e).text())==="Sundlaug");
  const schedule=$(".entryContent > h2").filter((_,e)=>normalized($(e).text())==="Opnunartímar");
  const article=schedule.parent(),table=schedule.next("table");
  const identity=schedule.prev("p");
  const notice=table.next("p");
  const visible=e=>isVisibleIcelandEvidence($,e)&&![e,...$(e).parents().toArray()].some(n=>$(n).is("s,del,strike")||/line-through/iu.test($(n).attr("style")??""));
  const rows=table.find("tr").map((_,e)=>$(e).children().map((_,n)=>normalized($(n).text())).get().join("|")).get();
  if($("title").length!==1||normalized($("title").text())!=="Sundlaug | Mýrdalshreppur"||
      heading.length!==1||schedule.length!==1||article.length!==1||table.length!==1||
      normalized(identity.text())!=="Sundlaugin í Vík í Mýrdal er staðsett að Mánabraut 3."||
      normalized(notice.text())!=="Tímabundnar breytingar eða lokanir eru auglýstar á Facebook."||
      !same(rows,options)||![heading[0],schedule[0],identity[0],notice[0],table[0],...table.find("*").toArray()].every(visible))
    throw Error("Changed Vík pool-specific ordinary opening table");
  // Normal public pool hours on current municipal venue page. The sports
  // page notes a different June–August schedule, so do not imply a summer
  // calendar. The operator publishes temporary changes elsewhere; leave
  // the two imminent holidays unconfirmed rather than inventing opening.
  return {hours:[ordinary(source)],exceptions:unconfirmedExceptions(holidayDates)};
}
function destination(f,s) {
  return f.id===id&&s.id===id&&f.sections.length===1&&s.website===vikHoursUrl&&s.sources?.hours?.url===vikHoursUrl&&
    matchesNordicReviewPin(f,s,["Sundlaugin í Vík í Mýrdal","","8508","Sundlaugin í Vík í Mýrdal","Mánabraut 3, 870 Vík í Mýrdal","outdoor",false])&&
    Array.isArray(s.location)&&s.location.length===2&&s.location.every((n,i)=>Math.abs(n-[63.4168129,-19.008228][i])<0.0001);
}
function owns(s,source) {
  const old=s.sources?.hours;
  if(!old||old.url!==vikHoursUrl||s.closure||s.nonPublicAccess||s.reservationOnly||s.memberSwimming||
      s.sources?.specialHours||s.sources?.hoursSupplement||s.holidays?.length||s.notices?.length)return false;
  if(!old.checkedAt)return !s.hours.length&&!s.exceptions.length;
  return Number.isFinite(Date.parse(old.checkedAt))&&Date.parse(old.checkedAt)<=Date.parse(source.checkedAt)&&
    same(s.hours,[ordinary(old)])&&same(s.exceptions,unconfirmedExceptions(holidayDates));
}
export const vikForRefresh=()=>({slug:"vik",url:vikHoursUrl,through,parse,destination,owns});
