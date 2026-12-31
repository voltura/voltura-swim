import {saunaHours,saunaDocument} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
const url="https://mikkelipuisto.fi/saunaravintola-kaihu/";
const holiday="https://www.raflaamo.fi/fi/tapahtuma/6297/uusivuosi";
const morning="https://www.raflaamo.fi/fi/tapahtuma/3675/aamusaunat-kaihulla-joka-toinen-perjantai";
const morningLabel="Aamusauna (2 h)";
const mornings=["2027-01-15","2027-01-29","2027-02-12","2027-02-26","2027-03-12"];
const spec={
  id:"fi-saunaravintola-kaihu-mikkeli",name:"Saunaravintola Kaihu",code:"491",environment:"mixed",url,
  proof:"7e01a7a8f32a26ac824d7ec02ccdd93a6974fafd7ec942f9a96e1a1aae10af0d",
  prior:"41485bf8d2862e5095f38db76dfcf6c5939989e804ff65d6ea5e922e621377e6",
  supplement:{url:holiday,proof:"12c0f869f50beed75d4e432a31083854102d8ad2552939955874b56158703add"},
  through:"2027-03-12",
  sessions:[
    {label:"Yleiset saunavuorot (2 h)",times:"15-21 15-21 15-21 15-21 15-19+19-22/adults 12-19+19-22/adults 12-20",end:"2027-01-31",
      notes:["Varausta suositellaan; 2 tunnin saunavuoro. Pe–la klo 19–22 vain aikuisille."]},
    {label:morningLabel,times:"? ? ? ? ? ? ?",start:"2027-01-15",notes:["Erikseen ilmoitetut perjantaiaamut klo 7–11. Aamupala ennakkoon saman viikon keskiviikkoon mennessä; valitse 2 tunnin saunavuoro."]},
  ],
  changes:{"2026-12-31":"15-23","2027-01-01":"15-19+19-22/adults","2027-01-02":"12-19+19-22/adults","2027-01-03":"12-20","2027-01-06":"12-20"},
  normal:mornings,
  sessionChanges:Object.fromEntries(mornings.map(date=>[date,{[morningLabel]:"7-11"}])),
};
const morningProof="0c4a6056e945609dfbb2e0975c637d0015b35c1ac919c9def3abcd14bc9007d0";
export function kaihuSaunaPool(proofs={main:spec.proof,holiday:spec.supplement.proof,morning:morningProof}) {
  const base=saunaHours({...spec,proof:proofs.main,supplement:{url:holiday,proof:proofs.holiday}});
  return {...base,
    async readPages({fetchImpl,priorPage,canStartSource}) {
      const read=async address=>{
        const cached=await priorPage?.(address);
        if(typeof cached==="string")return cached;
        if(!canStartSource())throw Error("Kaihu programme deferred");
        return fetchNordicSource(address,{fetchImpl});
      };
      return [await read(url),{holiday:await read(holiday),morning:await read(morning)}];
    },
    parse(html,source,key,extra) {
      if(saunaDocument(extra?.morning??"").digest!==proofs.morning)throw Error("Kaihu dated morning programme needs review");
      const result=base.parse(html,source,key,extra.holiday);
      result.hours.find(h=>h.label===morningLabel).source={url:morning,checkedAt:source.checkedAt};
      return result;
    },
  };
}
