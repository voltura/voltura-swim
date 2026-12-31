import {createHash} from "node:crypto";
import {load} from "cheerio";
import {saunaDocument,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {readSourceResponse} from "./source-response.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {dateIn,hoursEntry,parseInterval} from "./finnish-pool-hours-shared.mjs";
const id="fi-vesaniemen-avantosauna-kangasala",from="2026-12-31",through="2027-05-14";
const pdf="https://www.uintiseura.fi/gallery/Avantosaunavuorot%202026-2027.pdf",root="https://www.uintiseura.fi/";
const proof="972cc6ddd15b467c2c63f58f2c5967b628be88b14806b0569da36e6c72328350",pdfProof="36a771401d733eabbf227fda70e2a53ba8b57458e87e0d1f239ce5915d471605";
const previous="4d259d80801a45aeb80c4446952ba7f73afe54684871d55a82a577064d8de50a";
function linked(html){
  const $=load(html);
  return $("base[href]").length===1&&$("base").attr("href")===root&&$("a[href]").toArray().some(a=>{
    if($(a).closest("[hidden],[aria-hidden=true i],[inert],[style*='display:none'],[style*='display: none']").length)return false;
    try{return new URL($(a).attr("href"),root).href===pdf&&/avantosaunavuorot/iu.test($(a).text());}catch{return false;}
  });
}
const day=v=>v?[parseInterval(v)]:[];
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
export function vesaniemiSeasonRoute(legacy,now,proofs={}){
  if(legacy?.id!==id||dateIn({checkedAt:now})<from)return legacy;
  return {...legacy,reviewedFrom:from,through,extraUrl:pdf,
    matches(f,s){return f.id===id&&f.municipalityCode==="211"&&f.sections.length===1&&f.sections[0]===s&&
      s.id===id&&s.name==="Vesaniemen avantosauna"&&s.environment==="mixed"&&s.website===legacy.url&&!s.closure&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&
      s.sources?.hours?.url===legacy.url&&(!s.sources.hoursSupplement||s.sources.hoursSupplement.url===pdf);},
    async readPages({fetchImpl=fetch,priorPage,canStartSource}){
      let html=await priorPage?.(legacy.url);
      if(typeof html!=="string"){if(!canStartSource())throw Error("Vesaniemi source budget");html=await fetchNordicSource(legacy.url,{fetchImpl});}
      if(!linked(html)||!canStartSource())throw Error("Vesaniemi programme link/budget changed");
      const response=await fetchImpl(new URL(pdf),{redirect:"manual",headers:{"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal:AbortSignal.timeout(16000)});
      if(response.status!==200||response.url&&response.url!==pdf||!/^application\/pdf(?:;|$)/iu.test(response.headers.get("content-type")??"")){
        await response.body?.cancel();throw Error("Vesaniemi programme PDF response changed");}
      return [html,await readSourceResponse(response,"bytes")];
    },
    parse(html,source,key,bytes){
      if(key!==id||source.url!==legacy.url||dateIn(source)<from||dateIn(source)>through||!linked(html)||
        saunaDocument(html).digest!==(proofs.main??proof)||!(bytes instanceof Uint8Array)||createHash("sha256").update(bytes).digest("hex")!==(proofs.pdf??pdfProof))throw Error("Vesaniemi season programme needs review");
      const notes=["Miehille ja naisille erilliset saunat. Kassa sulkeutuu arkisin klo 20.15 ja sunnuntaisin klo 18.15; yleistä viimeistä sisäänpääsyaikaa ei ole ilmoitettu.",
        "Uinti myös järjestettyjen sauna-aikojen ulkopuolella on mahdollista kaupungin maksullisella pukusuoja-avaimella, mutta sen kellonaikoja ei ole ilmoitettu."];
      const winter=["17-21","","17-21","17-21","17-21","","16-19"],april=[...winter.slice(0,6),""],may=["17-21","","","","17-21","",""];
      const programmes=[[from,"2027-03-31",winter],["2027-04-01","2027-04-30",april],["2027-05-01",through,may]];
      const hours=programmes.map(([start,end,week])=>({...hoursEntry("Avantosauna ja talviuinti","swim",week.map(day),start,end,source),notes}));
      hours.push(hoursEntry("Viimeistä sisäänpääsyä ei ole vahvistettu","entry",Array(7).fill(null),from,through,source));
      return {hours,exceptions:[],hoursSupplement:{url:pdf,checkedAt:source.checkedAt}};
    },
    ownsPrevious(s,p,now){
      const h=s.sources?.hours,extra=s.sources?.hoursSupplement;
      if(h?.url!==legacy.url||!checked(h,now)||s.closure||s.holidays?.length||s.sources.specialHours||s.hours.some(e=>e.source?.url!==legacy.url||!checked(e.source,now)))return false;
      const key=saunaTimetableKey(s);return key===previous&&!extra||key===saunaTimetableKey(p)&&extra?.url===pdf&&checked(extra,now);
    }
  };
}
