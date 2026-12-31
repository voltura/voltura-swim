import {createHash} from "node:crypto";
import {load} from "cheerio";
import {saunaHours,saunaDocument} from "./fi-sauna-hours.mjs";
import {saunaReviews} from "./fi-reviewed-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {readSourceResponse} from "./source-response.mjs";
import {dateIn,hoursEntry,parseInterval} from "./finnish-pool-hours-shared.mjs";
const id="fi-tykkimaen-sauna-kouvola",from="2027-01-01",through="2027-01-31";
const january="https://tykkimaensauna.fi/2026/12/21/tykkimaensaunantammikuu/";
const pdf="https://tykkimaensauna.fi/wp-content/uploads/2026/12/01_tammikuu-1.pdf";
const service="https://tykkimaensauna.fi/saunanpalvelut/saunaan-uimaan/";
const pdfProof="4796b08a71f0f937e62cfd4d6be27de9b5c6c7a11bcde4c4bd457d5a70b20d91";
const wood="Perinteinen puulämmitteinen saunalautta",landscape="Maisemasaunalautta",water="Yleisöuinti Käyrälammella";
const weekly=(...days)=>days.map(d=>d?[parseInterval(d)]:[]);
function hasLink(html,address,base){
  const $=load(html);
  return $("a[href]").toArray().some(a=>{
    if($(a).closest("[hidden],[aria-hidden=true i],[inert],[style*='display:none'],[style*='display: none']").length)return false;
    try{return new URL($(a).attr("href"),base).href===address;}catch{return false;}
  });
}
export function tykkimakiJanuaryRoute(legacy,now,proofs={}){
  if(legacy?.id!==id||dateIn({checkedAt:now})<"2026-12-31")return legacy;
  const old=saunaReviews.find(x=>x.id===id);
  const review={...old,proof:proofs.main??old.proof,supplement:{...old.supplement,proof:proofs.holiday??old.supplement.proof},
    currentPrior:["62a51b5b43f89c330f0668d035d06d3d38de8f2b28a38b7440ae8fe58a149eee"]};
  const base=saunaHours(review);
  return {...base,reviewedFrom:"2026-12-31",
    async readPages({fetchImpl=fetch,canStartSource,priorPage}){
      const read=async u=>{const cache=await priorPage?.(u);if(typeof cache==="string")return cache;if(!canStartSource())throw Error("Tykkimäki source budget");return fetchNordicSource(u,{fetchImpl});};
      const h=await read(base.url),holiday=await read(base.extraUrl),article=await read(january),details=await read(service);
      if(!hasLink(h,january,base.url)||!hasLink(h,service,base.url)||!hasLink(article,pdf,january))throw Error("Tykkimäki programme links changed");
      if(!canStartSource())throw Error("Tykkimäki programme PDF budget");
      const response=await fetchImpl(new URL(pdf),{redirect:"manual",headers:{"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal:AbortSignal.timeout(16000)});
      if(response.status!==200||response.url&&response.url!==pdf||!/^application\/pdf(?:;|$)/iu.test(response.headers.get("content-type")??"")){
        await response.body?.cancel();throw Error("Tykkimäki programme PDF response changed");}
      return [h,{holiday,article,details,bytes:await readSourceResponse(response,"bytes")}];
    },
    parse(html,source,key,extra){
      if(!hasLink(html,january,base.url)||!hasLink(html,service,base.url)||!hasLink(extra?.article??"",pdf,january)||
        saunaDocument(extra?.article??"").digest!==(proofs.article??"09488db00c1ed646bc5772d6f3a730557820f79de298eb22fb8fdaac1ca0d371")||
        saunaDocument(extra?.details??"").digest!==(proofs.service??"59a8e0411505dc70104be18d42acd35193654bd45f6f543a3c3c13abe43d6d73")||
        !(extra?.bytes instanceof Uint8Array)||createHash("sha256").update(extra.bytes).digest("hex")!==(proofs.pdf??pdfProof))
        throw Error("Tykkimäki January floating sauna programme needs review");
      const result=base.parse(html,source,key,extra.holiday),general=result.hours[0],pdfSource={url:pdf,checkedAt:source.checkedAt};
      // The public visitor programme remains distinct from separately named
      // sauna boats. Competition day water access is not inferred from sauna opening.
      const swim={...general,label:water,notes:["Avovesiuinti 25 metrin valaistuilla radoilla. Terassin pulahdusallas talvella +39 °C ja kesällä +5 °C (eri kaudet). Avanto Cupin kilpailupäivän 9.1. yleisen uintivuoron käytettävyys on vahvistamatta."]};
      delete swim.facilityOnly;
      const boat=(label,days,notes)=>({...hoursEntry(label,"swim",days,from,through,pdfSource),facilityOnly:true,notes});
      const exceptions=result.exceptions.flatMap(e=>e.kind==="entry"?[e]:[
        {...e,kind:"swim",label:general.label},{...e,kind:"swim",label:water}]);
      const dated=(label,date,times,proof=pdfSource)=>exceptions.push({from:date,to:date,kind:"swim",label,source:proof,
        ...(times===null?{unconfirmed:true}:{intervals:times?[parseInterval(times)]:[]})});
      dated(water,"2027-01-09",null);
      for(const [date,times] of [["2027-01-01","17-22"],["2027-01-02",null],["2027-01-06",null],["2027-01-09","14-16"],["2027-01-26","17-21"],["2027-01-27","17-21"],["2027-01-30","14-22"],["2027-01-31","14-22"]])dated(wood,date,times);
      for(const [date,times] of [["2027-01-01","14-22"],["2027-01-02",null],["2027-01-06","12-21"],["2027-01-20","17-21"],["2027-01-25","17-21"],["2027-01-28","17-21"],["2027-01-29","17-21"],["2027-01-30","14-22"],["2027-01-31","14-22"]])dated(landscape,date,times);
      return {...result,exceptions,hours:[general,swim,
        boat(wood,weekly("","17-21","","","","","14-22"),["Yleisövuorot tammikuun 2027 ohjelman mukaan; yksityisvaraukset erikseen."]),
        boat(landscape,weekly("","","","17-21","","",""),["20.1. klo 17–21 hiljainen sauna. Yleisövuorot tammikuun 2027 ohjelman mukaan."]),
        ...result.hours.slice(1)]};
    },
  };
}
