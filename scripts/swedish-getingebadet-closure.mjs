import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { reviewSlot, weeklyReviewSlots } from "./nordic-review-slots.mjs";

const site="https://www.halmstad.se/upplevaochgora/idrottmotionochfriluftsliv/friluftslivochmotion/badplatserstranderochaventyrsbad/tempereradeutomhusbad/getingebadet.n1182.html";
export const getingeRenovationSource="https://www.halmstad.se/nyheter/nyhetsarkiv/getingebadetrenoverasstangtforbadsommaren2027.23990.html";
const checked="2027-01-01T13:06:55.173Z", from="2026-12-29", through="2027-12-31";
const text="Stängt för renovering hela sommarsäsongen 2027. Kommunen planerar öppning sommaren 2028; inget exakt datum är bekräftat.";
const digest="2fd28e75eed436e22989f5011cb78b58c7e5b76c9450d931ee4a3ba383a5367e";
const slot=weeklyReviewSlots([getingeRenovationSource]).get(getingeRenovationSource);

function fits(f,s) {
  return f.id==="getingebadet"&&f.name==="Getingebadet"&&f.operator==="Halmstads kommun"&&f.municipalityCode==="1380"&&
    s.id==="getingebadet"&&s.name==="Getingebadet"&&s.address==="Ågatan"&&s.environment==="outdoor"&&s.website===site&&!s.reservationOnly;
}
const oldSeason=c=>c?.url===site&&c.text==="Stängt för säsongen"&&!c.from&&!c.to&&!c.ongoing;
const owned=c=>c?.url===getingeRenovationSource&&c.text===text&&c.from===from&&c.to===through;
export function verifyGetingeClosure(html) {
  const a=nordicPageFingerprint(html,getingeRenovationSource);
  if(a.digest!==digest||!a.text.includes("Arbetet innebär att utebadet kommer att hålla stängt under hela sommarsäsongen 2027. Badet planeras öppna igen sommaren 2028.")||
      !a.text.includes("Publicerad 29 december 2026"))throw Error("Changed Getingebadet renovation notice");
  return true;
}
export async function refreshGetingeClosure(facilities,previous,fetchOfficial,trySource,stamp,today) {
  if(today<from||today>through||Date.parse(stamp)<Date.parse(checked))return false;
  const f=facilities.find(f=>f.id==="getingebadet"),s=f?.sections.find(s=>fits(f,s));
  if(!s||(!oldSeason(s.closure)&&!owned(s.closure)))return false;
  // Do not override a newly verified opening programme or other closure.
  if(s.hours?.length)return false;
  const prior=previous?.get(s.id);
  if(prior?.closure&&!oldSeason(prior.closure)&&!owned(prior.closure))return false;
  const times=[s,prior].filter(item=>item&&fits(f,item)&&owned(item.closure)&&item.sources?.status?.url===getingeRenovationSource)
    .map(item=>item.sources.status.checkedAt).filter(at=>Date.parse(at)>=Date.parse(checked)&&Date.parse(at)<=Date.parse(stamp)).sort();
  let at=times.at(-1)??checked;
  if(reviewSlot(stamp)===slot&&at!==stamp) {
    const verified=await trySource(getingeRenovationSource,async()=>verifyGetingeClosure(await fetchOfficial(getingeRenovationSource)));
    if(verified)at=stamp;
  }
  s.closure={...s.closure,from,to:through,text,url:getingeRenovationSource};
  s.sources??={};
  s.sources.status={url:getingeRenovationSource,checkedAt:at};
  return true;
}
