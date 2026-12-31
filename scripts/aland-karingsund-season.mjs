import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesAlandSite } from "./aland-filter-pages.mjs";

const id="ax-karingsund-resort";
export const karingsundSeasonUrl="https://www.karingsund.ax/oppettider";
export const karingsundPoolUrl="https://www.karingsund.ax/aktiviteter/bastu-bad-chillax";
const from="2026-12-31",through="2027-06-24";
const day=now=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Mariehamn"}).format(now);
const original={
  from:"2026-09-07",to:"2026-12-31",url:karingsundSeasonUrl,
  text:"Utepoolerna är stängda för säsongen 2026.",
};
const old={...original,text:"Utepoolerna är stängda för säsongen. Pooldatum för 2027 är ännu inte publicerade."};
const closure={
  ...original,to:through,text:"Utepoolerna är säsongsstängda till och med 24 juni 2027. Poolerna öppnar tidigast 25 juni, när vädret tillåter. Detta gäller inte den separat bokningsbara strandbastun eller badtunnorna.",
};
export function karingsundSeasonRoute(facility,now){
  const s=facility.sections[0],status=s.sources.status;
  if(facility.id!==id||!matchesAlandSite(facility)||day(now)<from||day(now)>through||
    !s.reservationOnly||s.hours.length||s.holidays.length||s.exceptions.length||s.notices.length||
    s.sources.hours.url!==karingsundSeasonUrl||s.sources.hours.checkedAt!==""||
    status?.url!==karingsundSeasonUrl||!(Date.parse(status.checkedAt)<=+now)||
    !(status.checkedAt==="2026-12-07T14:44:23.842Z"&&(same(s.closure,original)||same(s.closure,old))||
      Date.parse(status.checkedAt)>=Date.parse(from+"T00:00:00Z")-2*3600000&&same(s.closure,closure)))return {filtersOnly:true};
  return {karingsund:{through},url:karingsundSeasonUrl,supplementaryUrl:karingsundPoolUrl};
}
export function parseKaringsundSeason(opening,pool,status){
  const today=day(new Date(status.checkedAt));
  if(status.url!==karingsundSeasonUrl||today<from||today>through||
    reviewedArticleFingerprint(opening,karingsundSeasonUrl).digest!=="d57fe83e712b802046403880c5d23298e19fdf88437bb60637ecef2b58a27fa1"||
    reviewedArticleFingerprint(pool,karingsundPoolUrl).digest!=="7493279da554608d990487f5c89d9ab423f9b5c595456865c496b216032923d2")
    throw Error("Käringsund pool season or weather-dependent access changed");
  return structuredClone(closure);
}
