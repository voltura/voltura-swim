import {saunaHours,saunaDocument} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
const info="https://www.saunaravintolakuuma.fi/info/";
const holiday="https://www.saunaravintolakuuma.fi/joulunajan-aukiolot-2026/";
const infoProof="a7dcb15c9b55b8880ae4271d0ac06d4478387de1a4e74136e45dd18dc7782ea9";
const holidayProof="e3622709410237fbd0197e66a47d1e7fdde4ad88acd9d1166d3cbd23741582cf";
export function kuumaCurrentProgramme(review,proofs={info:infoProof,holiday:holidayProof}){
  const base=saunaHours({...review,currentPrior:["8df5c3c8c891296ab306f62e256df863ebf4a7c14a6b385250e1c181c79ea1b0"],
    sessions:review.sessions.map(s=>({...s,waterOpen:true})),
    normal:["2026-12-31","2027-01-01","2027-01-06"],
    sessionChanges:{
      "2026-12-31":{"Aamusauna":"6-7.30+7.30-9+9-10.30","Yleinen saunavuoro":"11-24"},
      "2027-01-01":{"Aamusauna":"-","Yleinen saunavuoro":"12-21"},
      "2027-01-06":{"Aamusauna":"-","Yleinen saunavuoro":"12-21"},
    },
  });
  return {...base,
    async readPages({fetchImpl,priorPage,canStartSource}){
      const read=async url=>{
        const cached=await priorPage?.(url);
        if(typeof cached==="string")return cached;
        if(!canStartSource())throw Error("Kuuma programme deferred");
        return fetchNordicSource(url,{fetchImpl});
      };
      return [await read(base.url),{morning:await read(base.extraUrl),info:await read(info),holiday:await read(holiday)}];
    },
    parse(html,source,key,extra){
      if(saunaDocument(extra?.info??"").digest!==proofs.info||saunaDocument(extra?.holiday??"").digest!==proofs.holiday)
        throw Error("Kuuma water and holiday programme needs review");
      const result=base.parse(html,source,key,extra.morning);
      result.hours.find(h=>h.label==="Yleinen saunavuoro").source={url:info,checkedAt:source.checkedAt};
      for(const row of result.exceptions)if(row.label)row.source={url:holiday,checkedAt:source.checkedAt};
      return result;
    },
  };
}
