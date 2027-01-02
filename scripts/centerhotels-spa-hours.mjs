import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {assertVisibleIcelandHoursDocument} from "./iceland-operating-notices.mjs";

export const centerHotelsSpaHub="https://www.centerhotels.com/is/spa";
const hubDigest="981d65d279ad70c466d26784aa7153504a7939499f01dba856123d8c82c33842";
const from="2026-12-31",through="2027-01-31",prior="2026-12-07T23:06:47.634Z";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Reykjavik"});
const records=[
  {slug:"grandi-spa",website:centerHotelsSpaHub,url:"https://www.centerhotels.com/is/hotel-grandi-reykjavik/grandi-spa",
    pin:["Grandi Spa","Center Hotels","0000","Grandi Spa","Seljavegur 2, 101 Reykjavík","indoor",true],
    oldUrl:centerHotelsSpaHub,digest:"8ee76bc4c86be7f57a3b211ed325c92d595a0f660618ae0c48e662dea01be153",
    name:"Grandi spa",hubProof:"Opið er í heilsulindinni frá 07:00 - 22:00 alla daga.",
    details:["Opið er daglega frá 07:00 til 22:00.","Bóka þarf aðgang að heilsulindinni með a.m.k. 24 klst. fyrirvara."],
    note:"Staðfestur almennur opnunartími heilsulindarinnar; bóka þarf með minnst 24 klst. fyrirvara. Lausir tímar eru óstaðfestir."},
  {slug:"midgardur-spa",website:"https://www.centerhotels.com/en/hotel-midgardur-reykjavik-midgardur-spa",
    url:"https://www.centerhotels.com/en/hotel-midgardur-reykjavik-midgardur-spa",
    pin:["Miðgarður Spa","Center Hotels","0000","Miðgarður Spa","Laugavegur 120, 105 Reykjavík","mixed",true],
    oldUrl:"https://www.centerhotels.com/en/hotel-midgardur-reykjavik-midgardur-spa",
    digest:"72dbb3b77e3e0d8a69ec3a8c543ce224b62dd6906ff1adb18a0286c2cf21c69d",
    name:"Miðgarður spa",hubProof:"Heilsulindin er opin alla daga frá 07:00 - 22:00",
    details:["Spa access is available daily from 07:00-22:00","booking is required at least 24 hours before your visit."],
    note:"Almennur opnunartími; bóka þarf með minnst 24 klst. fyrirvara. Heimildir lýsa mismunandi aldursskilyrðum; staðfestið aðgang að fjölskyldutímum og lausan tíma."},
  {slug:"thingholt-spa",website:"https://www.centerhotels.com/is/hotel-thingholt-reykjavik-thingholt-spa",
    url:"https://www.centerhotels.com/is/hotel-thingholt-reykjavik-thingholt-spa",
    pin:["Þingholt Spa","Center Hotels","0000","Þingholt Spa","Þingholtsstræti 3–5, 101 Reykjavík","indoor",false],
    oldUrl:"https://www.centerhotels.com/is/hotel-thingholt-reykjavik-thingholt-spa",
    digest:"c44bb2242cfe1c92fec02d37159e1a7e2068b1f42293e08a909e22fbf46ba18b",
    name:"Þingholt spa",hubProof:"Heilsulindin er opin alla daga frá 07:00 - 22:00.",
    details:["Lágmarksaldur í heilsulindina er 18 ára.","Frá 08:00 - 11:00 eru börn 12 ára og eldri velkomin í fylgd með fullorðnum."],
    note:"Yfirlit rekstraraðila birtir almennan opnunartíma; staðfestið lausan tíma fyrirfram. Aldursskilyrði eru sérstök."},
];
// Current direct operator detail editions independently re-reviewed January 2;
// the exact common hub and both 07–22 / 24-hour booking statements agree.
// Miðgarður's conflicting family times still require confirmation.
const januaryDetailEditions=new Map([
  ["grandi-spa",["ebf95574f51887915585c74f0268a05b188c1045928cea8511034fa888ef173b","2027-01-02T04:38:38.092Z"]],
  ["midgardur-spa",["ec8e7c775b7a1655dc66618185e13a7e0ce80bd5eabc38c702658a5148c1c8bb","2027-01-02T04:38:36.128Z"]],
]);
const week=()=>Array.from({length:7},()=>[{start:420,end:1320}]);
const unknownDates=["2026-12-31","2027-01-01"];
const exceptions=()=>unknownDates.flatMap(date=>["swim","entry"].map(kind=>({from:date,to:date,kind,unconfirmed:true})));
const hubProof=(source)=>({url:centerHotelsSpaHub,checkedAt:source.checkedAt});
function programme(r,source) {
  return {hours:[
    {label:"Opnunartími heilsulindar",kind:"swim",facilityOnly:true,week:week(),
      source:hubProof(source),validFrom:from,validTo:through,notes:[r.note]},
    {label:"Aðgangur háður staðfestingu",kind:"entry",week:Array(7).fill(null),source,
      validFrom:from,validTo:through,notes:[]},
  ],exceptions:exceptions()};
}
export async function fetchCenterHotelsSpaHub({fetchImpl=globalThis.fetch}={}) {
  return fetchNordicSource(centerHotelsSpaHub,{fetchImpl});
}
export function parseCenterHotelsSpaHours(html,source,slug,extra) {
  const r=records.find(r=>r.slug===slug),day=local.format(new Date(source.checkedAt));
  if(!r||source.url!==r.url||day<from||day>through)throw Error("Wrong Center Hotels Spa timetable destination");
  const detail=reviewedArticleFingerprint(assertVisibleIcelandHoursDocument(html),r.url);
  const hub=reviewedArticleFingerprint(assertVisibleIcelandHoursDocument(extra),centerHotelsSpaHub);
  const current=januaryDetailEditions.get(slug);
  const reviewedDetail=detail.digest===r.digest||
    (current&&detail.digest===current[0]&&Date.parse(source.checkedAt)>=Date.parse(current[1]));
  if(!reviewedDetail||!r.details.every(proof=>detail.text.includes(proof))||
    hub.digest!==hubDigest) throw Error("Center Hotels spa hours or access terms changed");
  // The repeated 07–22 words are scoped to each named venue's own block,
  // not inferred from a sibling facility or the fitness centre.
  const text=hub.text,at=text.indexOf(r.name);
  const next=records.filter(x=>x.slug!==r.slug).map(x=>text.indexOf(x.name,at+r.name.length)).filter(i=>i>at);
  const end=Math.min(...next,text.indexOf("Arnarhvoll spa",at),text.length);
  if(at<0||end<=at||!text.slice(at,end).includes(r.hubProof))throw Error("Center Hotels spa hub venue block changed");
  return programme(r,source);
}
export function centerHotelsSpasForRefresh() {
  return records.map(r=>({slug:r.slug,url:r.url,through,extraUrl:centerHotelsSpaHub,extra:fetchCenterHotelsSpaHub,
    parse:parseCenterHotelsSpaHours,
    destination:(f,s)=>f.id==="is-"+r.slug&&s.id===f.id&&f.sections.length===1&&s.website===r.website&&
      !f.upcoming&&!s.nonPublicAccess&&matchesNordicReviewPin(f,s,r.pin),
    owns(s,source){
      const old=s.sources?.hours;
      if(s.closure||s.memberSwimming||s.nonPublicAccess||s.holidays?.length||s.notices?.length||
        s.sources?.hoursSupplement||s.sources?.specialHours)return false;
      if(old?.url===r.oldUrl&&r.slug==="thingholt-spa"&&!old.checkedAt)
        return !s.hours.length&&!s.exceptions.length;
      if(old?.url===r.oldUrl&&r.slug!=="thingholt-spa"&&old.checkedAt===prior)
        return !s.exceptions.length&&same(s.hours,[{label:"Heilsulind",kind:"entry",week:week(),notes:[],source:old}]);
      if(old?.url!==r.url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(source.checkedAt))return false;
      const p=programme(r,old);
      return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions);
    },
  }));
}
