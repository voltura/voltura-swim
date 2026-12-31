import { isDeepStrictEqual as same } from "node:util";
import { dateIn, hoursEntry, exceptionListForKind, parseInterval } from "./finnish-pool-hours-shared.mjs";
import { winterDocument } from "./nordic-winter-document.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { finnishPreviousProgramme } from "./finnish-year-end-hours.mjs";
import { tervakoskiId, tervakoskiClosureUrl, tervakoskiClosureText, tervakoskiThrough } from "./fi-tervakoski-closure.mjs";

const url = "https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/tervakosken-uimahalli/";
const reopening = "https://www.janakkala.fi/uutiset/uimahalli-avautuu-lauantaina/";
const extraUrl = "https://www.janakkala.fi/uutiset/uima-ja-liikuntahalleilla-tapahtuu-valipaivina/";
const from = "2026-12-31", through = "2027-05-30";
const proofs = {
  main: "2272685d6af0b07f571a44c5da32930503a56c6a43a25eb5056ab0c4d11d81ab",
  reopen: "fc09144433797d1bce42ef6de25ad0195e65ff215fc10a66999fe1964832167b",
  holiday: "5868c4188f75a2779b8a32f7bce20b535186d4efa6024a296a684661304a9a15",
};
const obsoleteClosure = {from:"2026-11-13", text:tervakoskiClosureText, url:tervakoskiClosureUrl};
const reopenedNote = "Uimahalli avattiin jälleen 21.11.2026 korjaustöiden jälkeen. Rakenteiden kuntoa seurataan päivittäin.";
const week = ["15-20.30","6-20.30","15-20.30","6-20.30","6-20.30","11-16",""];
const changes = {
  "2026-12-31":"12-18", "2027-01-01":"", "2027-01-05":"6-18", "2027-01-06":"",
  // Vesidisko is an altered swimming event, not guaranteed ordinary swimming.
  "2027-02-19":null,
  ...Object.fromEntries(Array.from({length:7},(_,i)=>["2027-03-0"+(i+1),null])),
  "2027-03-25":"6-18","2027-03-26":"","2027-03-27":"","2027-03-28":"","2027-03-29":"",
  "2027-05-05":"15-18","2027-05-06":"",
};
const intervals = (value, offset) => {
  if (!value) return [];
  const {start,end}=parseInterval(value);
  return [{start,end:end+offset}];
};
function project(source) {
  const hours=[],exceptions=[];
  for(const [kind,label,offset] of [["swim","Yleisöuinti",-30],["entry","Sisäänpääsy",-60]]) {
    const group=hoursEntry(label,kind,week.map(row=>intervals(row,offset)),from,through,source);
    if(kind==="swim")group.notes=[
      "Keskiviikkoaamuisin ohjattu vesijumppa erikseen; ei yleistä aamu-uintivuoroa.",
      "Opetusaltaan ja ratojen varaustilanne tarkistettava varauskalenterista. Perjantain hyppytunnit lyhentävät uintiratoja.",
    ];
    hours.push(group);
    const dated=new Map(Object.entries(changes).map(([date,row])=>[date,row===null?"unconfirmed":intervals(row,offset)]));
    exceptions.push(...exceptionListForKind(dated,["2027-04-30","2027-05-01"],from,through,kind));
  }
  return {hours,exceptions,hoursSupplement:{url:extraUrl,checkedAt:source.checkedAt}};
}
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const oldHours=source=>[hoursEntry("Yleisöuinti","swim",Array.from({length:7},()=>[]),"2026-11-13",tervakoskiThrough,source)];

export function tervakoskiReopeningPool(verified=proofs) {
  return {
    id:tervakoskiId,url,extraUrl,through,
    matches(f,s) {
      return f.id===tervakoskiId&&f.name==="Tervakosken uimahalli"&&f.operator==="Janakkala"&&f.municipalityCode==="165"&&
        f.sections.length===1&&f.sections[0]===s&&s.id===tervakoskiId&&s.name===f.name&&s.website===url&&
        s.address==="Tervajoentie 4, 12400 TERVAKOSKI"&&s.environment==="indoor"&&s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/505978"&&
        s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-[60.8091937158606,24.6235201821981][i])<0.0001)&&
        !f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess;
    },
    async readPages({fetchImpl,canStartSource,priorPage}) {
      const read=async address=>{
        const cached=await priorPage?.(address);
        if(typeof cached==="string")return cached;
        if(!canStartSource())throw Error("Tervakoski source refresh deferred");
        return fetchNordicSource(address,{fetchImpl});
      };
      return [await read(url),{holiday:await read(extraUrl),reopen:await read(reopening)}];
    },
    parse(html,source,key,extra) {
      if(key!==tervakoskiId||source.url!==url||dateIn(source)<from||dateIn(source)>through||
        winterDocument(html).digest!==verified.main||
        winterDocument(extra?.holiday??"").digest!==verified.holiday||
        winterDocument(extra?.reopen??"").digest!==verified.reopen)throw Error("Tervakoski reopening or current timetable needs review");
      return project(source);
    },
    ownsPrevious(s,result,now) {
      const source=s.sources?.hours,status=s.sources?.status,supplement=s.sources?.hoursSupplement;
      if(!checked(source,now)||!checked(status,now)||s.holidays?.length||s.sources?.specialHours)return false;
      if(source.url===tervakoskiClosureUrl) {
        return same(s.closure,obsoleteClosure)&&status.url===tervakoskiClosureUrl&&!supplement&&
          !s.exceptions.length&&same(s.hours,oldHours(source));
      }
      return source.url===url&&status.url===reopening&&!s.closure&&supplement?.url===extraUrl&&checked(supplement,now)&&
        s.hours.every(h=>h.source?.url===url&&checked(h.source,now))&&
        finnishPreviousProgramme(s)===finnishPreviousProgramme(result);
    },
    applyDetails(_f,s,parsed) {
      if(same(s.closure,obsoleteClosure))delete s.closure;
      const status={url:reopening,checkedAt:parsed.hours[0].source.checkedAt};
      s.sources.status=status;
      const oldVisit=s.sources.visit?.url===tervakoskiClosureUrl;
      s.visit={
        ...s.visit,
        notes:[reopenedNote,...(s.visit?.notes??[]).filter(n=>n!==tervakoskiClosureText&&n!==reopenedNote)],
        links:[{title:"Uudelleen avaaminen: Janakkalan kunta",url:reopening},...(s.visit?.links??[]).filter(l=>![tervakoskiClosureUrl,reopening].includes(l.url))],
      };
      if(oldVisit||!s.sources.visit)s.sources.visit=status;
    },
  };
}
