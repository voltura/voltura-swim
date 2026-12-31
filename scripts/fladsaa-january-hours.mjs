import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { parseFladsaaPool } from "./danish-gapfill-round2-pool-hours.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const fladsaaJanuarySources = {
  front:"https://fladsaahallen.dk/", pool:"https://fladsaahallen.dk/svoemmehallen-2?mobile_ver=0",
  christmas:"https://fladsaahallen.dk/uf/110000_119999/111949/daeee7a91a2d2d360198703c00ae8062.png"
};
const {front,pool,christmas}=fladsaaJanuarySources;
const id="dk-fladsaa-svoemmehal", name="Fladså Svømmehal", from="2026-12-31", through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const digests={front:"b450d112994bee9e877747270a750869f140edd8d3d7e34e4e031f769754e74a",pool:"b6375bcc2e87244baf814df3f0ba9977648ffb02c10b9007baed2c5e4db39da2",christmas:"dbeaa1a01df8e6e7610cd2b9565229aa7fdc2d69d8316437055e5a7c5611cf55"};
const oldPoster="https://fladsaahallen.dk/uf/110000_119999/111949/64ca6b2c27041c07258946fa661216f6.png";
const oldHtml='<body>Fladså <img src="'+oldPoster+'"><img src="'+christmas+'"></body>';
const need=(ok,message)=>{if(!ok)throw Error("Fladså January requires review: "+message);};
function proof(html,url,key){
  const p=reviewedArticleFingerprint(html,url);
  need(p.title==="Fladsaahallen"&&p.canonical===""&&!p.malformed&&p.digest===digests[key],"changed "+key+" page");
  const $=load(html);
  need(!$("[role=alert],meta[http-equiv=refresh i]").length,"operational alert");
  if(key==="front") {
    const nodes=$("img[src]").filter((_,n)=>new URL($(n).attr("src"),front).href===christmas);
    need(nodes.length===1&&!nodes.closest('[hidden],[inert],[aria-hidden=true],template').length&&
      ![nodes,...nodes.parents().toArray().map(n=>$(n))].some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(n.attr("style")??"")),"missing public Christmas poster");
  }
}
function programme(source, oldSource=source) {
  const baseline=parseFladsaaPool(oldHtml,oldSource,id), week=structuredClone(baseline.hours[0].week);
  week[4][1].end=1080;
  return {hours:[{...baseline.hours[0],source,week,validFrom:from,validTo:through,facilityOnly:true,
    notes:[]},
    {kind:"entry",label:"Sidste indgang ikke bekræftet",source,validFrom:from,validTo:through,week:Array(7).fill(null),
      notes:["Saunaerne er åbne i de anførte tider. Hallen skal forlades senest 20 minutter efter den annoncerede lukketid. Sidste indgang er ikke bekræftet."]}],
    exceptions:baseline.exceptions,hoursSupplement:{url:pool,checkedAt:source.checkedAt}};
}
export function parseFladsaaJanuary(html,source,facilityId,extra){
  const day=local.format(new Date(source.checkedAt));
  need(facilityId===id&&source.url===front&&day>=from&&day<=through,"wrong venue or date");
  proof(html,front,"front");
  need(extra?.holidayHash===digests.christmas,"changed holiday poster");
  proof(extra.poolHtml,pool,"pool");
  return programme(source);
}
export function fladsaaJanuaryRoute(facility,now){
  if(facility.id!==id||local.format(now)<from)return;
  return {id,url:front,shareEvidence:true,extraUrl:pool,through,
    async extra({fetchImpl,sharedPage}) {
      const r=await fetchSourceResponse(christmas,{headers:{accept:"image/png"},signal:AbortSignal.timeout(15000)},(u,opts)=>{
        need(u.href===christmas,"redirected poster");return fetchImpl(u.href,opts);
      });
      need(r.status===200&&r.url===christmas&&!r.headers.has("refresh")&&r.headers.get("content-type")?.split(";")[0]==="image/png","holiday poster unavailable");
      const hash=createHash("sha256").update(await readSourceResponse(r,"bytes")).digest("hex");
      return {holidayHash:hash,poolHtml:await sharedPage(pool)};
    },
    matches(f,s){
      const prior=s.sources?.hours;
      if(f.id!==id||f.name!==name||f.operator!=="Fladsåhallen"||f.municipalityCode!=="370"||f.sections?.length!==1||f.sections[0]!==s||
        s.id!==id||s.name!==name||s.website!==pool||s.address!=="Mogenstrup Parkvej 10, 4700 Næstved"||s.environment!=="indoor"||f.upcoming||
        s.closure||s.holidays?.length||s.notices?.length||s.memberSwimming||s.nonPublicAccess||s.reservationOnly||s.sources?.specialHours||
        prior?.url!==front||!(Date.parse(prior.checkedAt)<=+now))return false;
      try {
        const old=parseFladsaaPool(oldHtml,prior,id);
        if(!s.sources.hoursSupplement&&same(s.hours,old.hours)&&same(s.exceptions,old.exceptions))return true;
        const p=programme(prior);
        // V1 put the unchanged cutoff caveat on the swim group; accept only
        // that exact deployed programme when migrating to the dedicated entry group.
        const v1=[{...p.hours[0],notes:p.hours[1].notes}];
        return (same(s.hours,p.hours)||same(s.hours,v1))&&same(s.exceptions,p.exceptions)&&same(s.sources.hoursSupplement,p.hoursSupplement);
      }catch{return false;}
    },
    parse:parseFladsaaJanuary
  };
}
