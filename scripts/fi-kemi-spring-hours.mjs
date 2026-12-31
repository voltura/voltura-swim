import {load} from "cheerio";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
import {finnishYearEndEditions,finnishYearEndPool,finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {winterDocument} from "./nordic-winter-document.mjs";

const id="fi-kemin-uimahalli",from="2026-12-31",through="2027-04-30";
const spec=finnishYearEndEditions.find(row=>row.id===id);
const price=spec.url+"hinnasto/";
const priceProof="87ac737af04cd5cd2e2fcbd49ff95db0b04d1722cb1fc1deb41e936a33093056";
const previousEdition="600da4f68a15bc4111f2994901b50d4683267ba05b36c82c7f24fef3f9c72812";
const notice={from:through,url:price,text:"Nykyisen uimahallin ilmoitettu sulkemispäivä on 30.4.2027 uuden uimahallin rakentamisen vuoksi. Viimeisen päivän uintiaikaa tai uuden uimahallin avautumispäivää ei ole ilmoitettu."};
const dates=["2027-02-10","2027-03-03","2027-04-07"];
function linked(html) {
  const $=load(html),link=$("main a[href]").filter((_,e)=>$(e).text().trim()==="Tästä linkistä hinnastosivulle");
  return link.length===1&&new URL(link.attr("href"),spec.url).href===price&&
    !link.parents().add(link).toArray().some(el=>$(el).is("[hidden],[inert],[aria-hidden=true i]")||
      /display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(el).attr("style")??""));
}
const sameNotice=n=>n.from===notice.from&&n.to===undefined&&n.url===price&&n.text===notice.text&&!n.ongoing&&!n.unavailableAmenities;

export function kemiSpringRoute(original,now,proofs={main:spec.proof,holiday:spec.extraProof,price:priceProof}) {
  if(original?.id!==id||dateIn({checkedAt:now})<from)return original;
  const expanded=finnishYearEndPool({...spec,proof:proofs.main,extraProof:proofs.holiday,through});
  return {...original,through,reviewedFrom:from,
    matches(f,s) {
      return original.matches(f,s)&&f.operator==="Kemi"&&s.address==="Meripuistokatu 28, 94100 KEMI"&&
        s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/505841"&&
        s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-[65.7302010088912,24.5570061831143][i])<0.0001);
    },
    async readPages({fetchImpl,canStartSource,priorPage}) {
      const read=async address=>{
        const cached=await priorPage?.(address);
        if(typeof cached==="string")return cached;
        if(!canStartSource())throw Error("Kemi spring timetable deferred");
        return fetchNordicSource(address,{fetchImpl});
      };
      return [await read(spec.url),{holiday:await read(spec.extraUrl),price:await read(price)}];
    },
    parse(html,source,key,proof) {
      if(!linked(html)||winterDocument(proof?.price??"").digest!==proofs.price)throw Error("Kemi closure notice needs review");
      const result=expanded.parse(html,source,key,proof.holiday);
      for(const date of dates)result.exceptions.push({from:date,to:date,kind:"swim",intervals:[{start:420,end:750},{start:900,end:1230}]});
      for(const date of ["2027-03-26","2027-03-27","2027-03-28","2027-03-29","2027-04-30"])
        result.exceptions.push({from:date,to:date,kind:"swim",unconfirmed:true});
      result.hours[0].notes.push("Henkilöstön palaveripäivät 10.2., 3.3. ja 7.4.2027 katkaisevat uintiajan; aamupäivä klo 7–12.30, iltapäivä klo 15–20.30.");
      // The city announces a future closure, not an already existing
      // closure. Neither this forecast nor the old demolition date gives
      // the actual last-day water window or a verified future status.
      return {...result,plannedNotice:notice};
    },
    ownsPrevious(s,result,now) {
      const source=s.sources?.hours,supplement=s.sources?.hoursSupplement;
      if(s.closure||s.holidays?.length||s.sources?.specialHours||source?.url!==spec.url||
          !Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>+new Date(now)||
          s.hours.some(h=>h.source?.url!==spec.url||Date.parse(h.source?.checkedAt)>+new Date(now))||
          supplement&&(supplement.url!==spec.extraUrl||Date.parse(supplement.checkedAt)>+new Date(now))||
          s.notices?.some(n=>n.url===price&&!sameNotice(n)))return false;
      const key=finnishPreviousProgramme(s);
      return key===previousEdition||key===spec.previous||
        key===finnishPreviousProgramme(result)&&supplement?.url===spec.extraUrl;
    },
    applyDetails(f,s,result) {
      original.applyDetails?.(f,s,result);
      if(!s.notices.some(sameNotice))s.notices.push({...result.plannedNotice});
    },
  };
}
