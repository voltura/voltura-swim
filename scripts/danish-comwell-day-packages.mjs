import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";

const from="2026-12-31",through="2027-01-31",start2027="2027-01-01";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const base="https://www.comwell.com/hoteller/comwell-hotel-";
const book="Tjek og book ledig tid. Den offentliggjorte pakkes tidsrum er ikke en bekræftelse på ledige pladser.";
const group=(label,slug,digest,proof,week,validFrom=from,notes=[])=>({label,slug,digest,proof,week,validFrom,notes});
const slot=(start,end)=>({start,end,restricted:true,note:book});
const slots=(...ranges)=>ranges.map(([a,b])=>slot(a,b));
const repeat=(n,row)=>Array.from({length:n},()=>structuredClone(row));
const dayBorup=slots([600,780],[810,990],[1020,1200]);
const venues=[
 {id:"dk-borupgaard",site:"https://www.comwell.com/en/hotels/comwell-hotel-borupgaard/spa",path:"borupgaard",
  reviewedAt:"2026-12-31T15:17:15.005Z",pin:["Borupgaard Spa","Comwell","217","Borupgaard Spa","Nørrevej 80, 3070 Snekkersten","mixed",false],
  groups:[
   group("DagSpa – 3 timer","dagspa","40070a2fba9fea41b9e40c6e27ecfb7e8e53e4e13fbd64e596ce818f8258b233",
      ["Vælg mellem timeslots af 3 timer: Mandag-fredag: kl. 10.00-13.00, 13.30-16.30 og 17.00-20.00. Lørdag: kl. 10.00-13.00. Søndag: kl. 12.00-15.00 og 15.00-18.00."],
      [...repeat(5,dayBorup),slots([600,780]),slots([720,900],[900,1080])]),
   group("MorgenSpa – morgenbuffet","morgenspa","e1f60164b66570b7e80cea270d6799e2859a4194bf6e549d2d2f6ff12b928653",
      ["Du kan opleve og nyde MorgenSpa mandag til lørdag fra kl. 7:00 til 12:00."],
      [...repeat(6,slots([420,720])),[]]),
   group("AftenSpa – middag","aftenspa","65964346aa1aa924a368f8d76e5c9f01b88d7a4a29717899848d2a86f9f8dabc",
      ["Adgang til AquaSpa og Spaparken fra kl. 17:00 til 23:00","Du kan opleve og nyde AftenSpa alle dage fra kl. 17:00 til 23:00."],
      repeat(7,slots([1020,1380]))),
  ]},
 {id:"dk-kellers-park",site:base+"kellers-park/spa/dagspa",path:"kellers-park",
  reviewedAt:"2026-12-31T15:17:15.127Z",pin:["Kellers Park Spa","Comwell","630","Kellers Park Spa","H. O. Wildenskovsvej 28, 7080 Børkop","mixed",false],
  groups:[
   group("DagSpa – booket dagsspa","dagspa","c8d0249ca59a9d22d7203ad1fced9177e2633f720f4d6e81332b66430f23c450",
      ["Hvilke dage kan jeg booke DagSpa?: Mandag-fredag: kl. 10.00-18.00 Søndag: kl. 12.00-18.00 OBS: Udvalgte dage kan der ikke bookes DagSpa."],
      [...repeat(5,slots([600,1080])),[],slots([720,1080])],from,
      ["MorgenSpa er et særskilt tilbud; de offentliggjorte produktsider angiver forskellige sluttider. Se den aktuelle booking."]),
   group("AftenSpa – 2027","aftenspa","f6d1709bfb7036db2ee4615db2741092ea46352f90ce60b783764264f3389a74",
      ["AftenSpa er et nyt tilbud, der gælder i 2027, og kan bookes nu.","Hvilke dage kan jeg booke AftenSpa? Mandag–torsdag kl. 17.00–23.00."],
      [...repeat(4,slots([1020,1380])),[],[],[]],start2027),
  ]},
];
const urlFor=(v,g)=>base+v.path+"/spa/"+g.slug;
// Price changes and removal of the one expired December promotion do not
// change the product hours. Retain all other visible article wording,
// headings and identity, including selected-day and booking restrictions.
export function comwellScheduleIdentity(a,url){
  const text=a.text.replace(/\bPris pr\. person:?\s+\d+\s*(?:kr\.|,-)(?: Fra den \d+\. januar er prisen \d+ kr\.)?/gu,"")
    .replace(/Tilbud i december Hverdage fra den 1\.-20\. december kan også få 50% på DagSpa Brug koden [A-Z0-9]+ i feltet "Promo code"\. når du booker din adgang/gu,"")
    .replace(/\s+/gu," ").trim();
  return createHash("sha256").update(JSON.stringify([url,a.canonical,a.title,a.headings,text])).digest("hex");
}

export function comwellSpaProgramme(id,source){
  const v=venues.find(x=>x.id===id);
  if(!v||source.url!==urlFor(v,v.groups[0])||!(Date.parse(source.checkedAt)>=Date.parse(v.reviewedAt))||
    local.format(new Date(source.checkedAt))>through)throw Error("Unreviewed Comwell day-spa edition");
  return {hours:v.groups.map(g=>({kind:"swim",label:g.label,facilityOnly:true,source:{url:urlFor(v,g),checkedAt:source.checkedAt},
    week:structuredClone(g.week),validFrom:g.validFrom,validTo:through,notes:[book,...g.notes]})),
    // The operator does not publish actual availability for year-end dates
    // on these package pages. A nominal time is not a confirmed booking.
    exceptions:[{kind:"swim",from,to:start2027,unconfirmed:true}]};
}
export function comwellSpaPackagesRoute(f,now){
  const v=venues.find(x=>x.id===f.id);
  if(!v||+now<Date.parse(v.reviewedAt)||local.format(now)>through)return;
  const url=urlFor(v,v.groups[0]);
  const matches=(f,s)=>{
    const old=s.sources?.hours;
    if(f.id!==v.id||f.sections.length!==1||f.sections[0]!==s||s.id!==v.id||s.website!==v.site||
      !matchesNordicReviewPin(f,s,v.pin)||s.closure||s.memberSwimming||s.nonPublicAccess||s.holidays?.length||
      s.notices?.length||s.sources?.specialHours||s.sources?.hoursSupplement)return false;
    if(same(old,{url:v.site,checkedAt:""})&&!s.hours.length&&!s.exceptions.length)return true;
    if(old?.url!==url||!(Date.parse(old.checkedAt)>=Date.parse(v.reviewedAt))||Date.parse(old.checkedAt)>+now)return false;
    const p=comwellSpaProgramme(v.id,old);
    return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions);
  };
  return {id:v.id,url,through,matches,
    async collect({facility,section,source,fetchImpl}){
      if(!matches(facility,section)||source.url!==url)throw Error("Comwell day-spa ownership changed");
      await Promise.all(v.groups.map(async g=>{
        const target=urlFor(v,g),a=reviewedArticleFingerprint(await fetchNordicSource(target,{fetchImpl}),target);
        if(comwellScheduleIdentity(a,target)!==g.digest||g.proof.some(p=>!a.text.includes(p)))throw Error("Comwell day-spa product evidence changed: "+g.slug);
      }));
      return comwellSpaProgramme(v.id,source);
    }};
}
