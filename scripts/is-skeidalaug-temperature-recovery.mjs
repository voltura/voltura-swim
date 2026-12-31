import {isDeepStrictEqual as same} from "node:util";
import {matchesNordicReviewPin,matchesReviewWebsite} from "./nordic-review-destination.mjs";

const id="is-skeidalaug";
const pin=["Skeiðalaug Brautarholti","","8720","Skeiðalaug Brautarholti","Brautarholti, 804 Selfossi (dreifbýli)","mixed",false];
const geometryUrl="https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/skeidalaug-i-brautarholti";
const geometryPrior={url:geometryUrl,checkedAt:"2026-12-10T22:30:00.000Z"};
const temperatureSource={url:"https://www.skeidgnup.is/static/one/attachments/02_skeidalaug-verdskra-2026.pdf",checkedAt:"2026-12-11T13:57:43.280Z"};
const name="16.68×8.00 m laug";
// The published older seed already has this physical temperature proof.
// Reconfirmed identical wording in the official PDF 2026-12-31T13:15:07.550Z
// (SHA256 498ccdb4a50533fe2f6770a29332a3dbd12510eabf1d54446832599463d41a5a).
// Preserve its original observation date. A later pool geometry review is
// not authority to discard that independent temperature, or to retime it
// from the expired 2026 tariff in 2027.
export function recoverSkeidalaugTemperature(market,facility,section,entry,checkedAt){
 if(market!=="is"||facility.id!==id||section.id!==id||!matchesNordicReviewPin(facility,section,pin)||
   !matchesReviewWebsite(section,"https://laug.is/laug/skeidalaug")||
   !(Date.parse(checkedAt)>=Date.parse(temperatureSource.checkedAt)))return false;
 const reviewed=entry?.section,owner=entry?.facility;
 if(owner?.id!==id||reviewed?.id!==id||!matchesNordicReviewPin(owner,reviewed,pin)||
   !matchesReviewWebsite(reviewed,"https://laug.is/laug/skeidalaug")||
   !same(reviewed.sources?.poolMeasurements,geometryPrior)||reviewed.pools?.length!==1||
   section.pools?.length!==1||section.poolCount!==undefined)return false;
 const [seedPool]=reviewed.pools,[pool]=section.pools,current=section.sources?.poolMeasurements;
 if(seedPool.name!==name||seedPool.kind!=="lap"||seedPool.length!==16.68||
    !same(seedPool.temperature,[30,32])||!same(seedPool.temperatureSource,temperatureSource)||
    pool.name!==name||pool.kind!=="lap"||pool.length!==16.68||
    pool.width!==undefined&&pool.width!==8||current?.url!==geometryUrl||
    !(Date.parse(current.checkedAt)>=Date.parse(geometryPrior.checkedAt))||
    !(Date.parse(current.checkedAt)<=Date.parse(checkedAt))||
    pool.temperature!==undefined||pool.temperatureApproximate!==undefined||
    pool.temperatureRangeApproximate!==undefined||pool.temperatureMinimum!==undefined||
    pool.temperatureSource||pool.temperatureMinimumSource)return false;
 pool.temperature=[30,32];pool.temperatureSource={...temperatureSource};
 return true;
}
