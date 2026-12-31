import {dateIn} from "./finnish-pool-hours-shared.mjs";
import {finnishPreviousProgramme,finnishYearEndEditions,finnishYearEndPool} from "./finnish-year-end-hours.mjs";
const id="fi-linnoituksen-uimahalli",from="2026-12-31";
const mainProof="8d1ba47dee854a1f47ccc834045f2bcf9c925bbe5f92c54bdeba11ad0e619640";
const notice="https://www.hamina.fi/liikuntapaikkojen-hintojen-ja-aukioloaikojen-muutokset-1-1-2027/";
const noticeProof="ccaf1b5b8c5877b79556e03aef7e009b98c207547ad92900b321a964a54cb435";
const currentPrior="5811fb14d605b05fbe6c45f75d08ab187aeaae67cd793b1ceb618d4b2c359a17";
const spec=finnishYearEndEditions.find(row=>row.id===id);
export function linnoitusJanuaryRoute(original,now,proofs={main:mainProof,notice:noticeProof}){
  if(original?.id!==id||dateIn({checkedAt:now})<from)return original;
  const pool=finnishYearEndPool({...spec,proof:proofs.main,alternate:undefined,extraUrl:notice,extraProof:proofs.notice});
  return {...pool,reviewedFrom:from,
    matches(f,s){
      return original.matches(f,s)&&f.operator==="Hamina"&&s.address==="Puistokatu 1, 49400 Hamina"&&
        s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/516719"&&s.location?.length===2&&
        s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-[60.567684625858,27.1914022145464][i])<0.0001);
    },
    ownsPrevious(s,result,now){
      const source=s.sources?.hours;
      if(source?.url===spec.url&&Number.isFinite(Date.parse(source.checkedAt))&&Date.parse(source.checkedAt)<=+new Date(now)&&
        !s.closure&&!s.holidays.length&&!s.sources?.specialHours&&!s.sources?.hoursSupplement&&
        s.hours.every(h=>h.source?.url===spec.url&&Number.isFinite(Date.parse(h.source.checkedAt))&&Date.parse(h.source.checkedAt)<=+new Date(now))&&
        finnishPreviousProgramme(s)===currentPrior)return true;
      return pool.ownsPrevious(s,result,now);
    },
  };
}
