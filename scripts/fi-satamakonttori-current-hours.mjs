import {load} from "cheerio";
import {saunaHours,saunaDocument,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
const url="https://www.kemi.fi/tapahtumat/satamakonttorin-saunan-yleinen-vuoro-tammikuu-2027/";
const dec="https://www.kemi.fi/tapahtumat/satamakonttorin-saunan-yleinen-vuoro-joulukuu-2026/";
const candle="https://www.kemi.fi/tapahtumat/joulun-ajan-kynttilasauna-satamakonttorilla/?date=2027-01-03";
const epiphany="https://www.kemi.fi/tapahtumat/loppiaissauna-satamakonttorilla/";
const proofs={
  main:"399e0818fd989ed716c9eeac505dc807c923d32272ba739dae4a6cec4d333829",
  currentMain:"dda23316a3bfc1cdb0e3225a7a55e5153e0dc06f2ca47e0275ec3f89e114fd58",
  candle:"ab66337772d6758207f10157f8a45eb88bf1607e39dd7e6abbf97e46e0c050a1",
  epiphany:"ba1faf1a3fca12083d84041134653c33f61dc6aa389536f6c5db724cb4805cd9",
};
const spec={
  id:"fi-satamakonttorin-sauna-kemi",name:"Satamakonttorin sauna",code:"240",environment:"mixed",url,
  website:"https://satamakonttori.com/in-english/",before:"https://satamakonttori.com/in-english/",
  prior:"f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
  // The municipal December listing has removed the past Dec31 appointment.
  // Exact prior timetable ownership permits retiring only that expired row.
  currentPrior:["d5e8c92d57c0d66b682d22cf7e1b10c42c767e13eccca4f5e48cd72431d3709b"],
  through:"2027-01-17",
  sessions:[{label:"Yleinen sauna ja uinti (70 min)",times:"? ? ? ? ? ? ?",waterOpen:true,
    notes:["Satamakonttorin järjestäjän Kemin tapahtumakalenterissa ilmoittamat yksittäiset vuorot. Meriuinti saunavuoron yhteydessä. Sekavuorolla uima-asu pakollinen. Muiden päivien aukiolo vahvistamatta."]}],
  changes:{"2027-01-01":"16-21","2027-01-02":"13-17","2027-01-03":"16-21","2027-01-06":"16-21",
    "2027-01-07":"17-19","2027-01-09":"12-17","2027-01-10":"16-20","2027-01-15":"17-21","2027-01-16":"12-17","2027-01-17":"16-20"},
};
const datedSources={"2027-01-03":candle,"2027-01-06":epiphany};
function extendedDates(html){
  // The municipal event block includes two upcoming programme rows hidden
  // behind its explicit Show more control. Confirm their exact text and
  // linkage; any change in the hidden calendar must require re-review.
  const $=load(html),scope=$(".single-event-page__infobox--upcoming-events"),rows=scope.find("li.is-extra[hidden]");
  const button=scope.children("button.single-event-page__infobox-show-more[aria-expanded=false]");
  return scope.length===1&&button.length===1&&button.text().trim()==="Näytä lisää"&&rows.length===2&&
    JSON.stringify(rows.toArray().map(el=>$(el).text().replace(/\s+/gu," ").trim()))===JSON.stringify(["16.01.2027 kello 12:00 – 17:00","17.01.2027 kello 16:00 – 20:00"]);
}
// On 2 January the organizer removed the passed 1 January session. The
// native current edition moves 16 January into the displayed rows; the
// same 17 January remains behind the explicitly linked Show more button.
const currentChanges=Object.fromEntries(Object.entries(spec.changes).filter(([date])=>date!=="2027-01-01"));
const currentSpec={...spec,changes:currentChanges,currentPrior:[...spec.currentPrior,
  "d8cbdd0f7796f62577eaefcbb7ee1a712c6ba196fa54da29ae8d10e7ea1a41d9"]};
function currentDates(html){
  const $=load(html),scope=$(".single-event-page__infobox--upcoming-events"),rows=scope.find("li");
  const button=scope.children("button.single-event-page__infobox-show-more[aria-expanded=false]");
  const expected=["07.01.2027 kello 17:00 – 19:00","09.01.2027 kello 12:00 – 17:00","10.01.2027 kello 16:00 – 20:00",
    "15.01.2027 kello 17:00 – 21:00","16.01.2027 kello 12:00 – 17:00","17.01.2027 kello 16:00 – 20:00"];
  return scope.length===1&&button.length===1&&button.text().trim()==="Näytä lisää"&&rows.length===expected.length&&
    rows.toArray().every((el,i)=>$(el).text().replace(/\s+/gu," ").trim()===expected[i]&&
      (i===expected.length-1?$(el).is("li.is-extra[hidden]"):!$(el).is("[hidden],.is-extra")));
}
export function satamakonttoriCurrentPool(expected=proofs){
  const base=saunaHours({...spec,proof:expected.main,supplement:{url:candle,proof:expected.candle}});
  const current=saunaHours({...currentSpec,proof:expected.currentMain,supplement:{url:candle,proof:expected.candle}});
  return {...base,
    matches(f,s){
      if(base.matches(f,s))return true;
      if(s.sources?.hours?.url!==url||s.sources?.hoursSupplement?.url!==dec||
        !spec.currentPrior.includes(saunaTimetableKey(s)))return false;
      const section={...s,sources:{...s.sources,hoursSupplement:{...s.sources.hoursSupplement,url:candle}}};
      return base.matches({...f,sections:f.sections.map(x=>x===s?section:x)},section);
    },
    async readPages({fetchImpl,priorPage,canStartSource}){
      const read=async address=>{const cached=await priorPage?.(address);if(typeof cached==="string")return cached;if(!canStartSource())throw Error("Satamakonttori calendar deferred");return fetchNordicSource(address,{fetchImpl});};
      return [await read(url),{candle:await read(candle),epiphany:await read(epiphany)}];
    },
    parse(html,source,key,extra){
      const newer=dateIn(source)>="2027-01-02";
      if(!(newer?currentDates(html):extendedDates(html))||saunaDocument(extra?.candle??"").digest!==expected.candle||saunaDocument(extra?.epiphany??"").digest!==expected.epiphany)
        throw Error("Satamakonttori dated public sauna calendar needs review");
      const result=(newer?current:base).parse(html,source,key,extra.candle);
      for(const row of result.exceptions)if(datedSources[row.from])row.source={url:datedSources[row.from],checkedAt:source.checkedAt};
      return result;
    },
    ownsPrevious(s,replacement,now){
      return current.ownsPrevious(s,replacement,now)||base.ownsPrevious(s,replacement,now);
    },
  };
}
