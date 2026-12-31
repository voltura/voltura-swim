import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";

const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const through="2027-01-31";
const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==="object"?
  Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
const editionHash=(hours,exceptions,supplement)=>createHash("sha256").update(JSON.stringify(sorted([
  hours.map(g=>({...g,source:{...g.source,checkedAt:""}})),exceptions,{...supplement,checkedAt:""}
]))).digest("hex");
const restricted=(start,end,note)=>({start,end,restricted:true,note});
const venues=[
  {id:"dk-hedenstedcentret",website:"https://hedenstedcentret.dk/svoemmehal/",
    url:"https://hedenstedcentret.dk/svoemmehal/",checkedAt:"2026-12-31T10:59:41.202Z",
    pin:["Hedenstedcentret","","766","Hedenstedcentret","Gesagervej 68, 8722 Hedensted","indoor",false],
    digest:"cae2ec9283fca7b34309702f1b0eb625d2eb28c8374921478754dcb417a87e46",
    second:"https://hedenstedcentret.dk/aabningstider/",secondDigest:"040f159860cb947e358418c09557c0c7988719e031491c828a16daf12607815d",
    supplement:"https://hedenstedcentret.dk/wp-content/uploads/2026/12/Svommehallens_aabningstider_jul_nytaar_rettet-725x1024.png",
    legacy:"7612cc6474fb999d82eec90213fa6dccc99eecef7d8496014f0e21a507def727"},
  {id:"dk-arden-svoemmehal",website:"https://arden-hallerne.dk/DK/Sv%C3%B8mmehal.aspx",
    url:"https://www.arden-hallerne.dk/DK/Sv%C3%B8mmehal/%C3%85bningstider.aspx",checkedAt:"2026-12-31T10:59:41.705Z",
    pin:["Arden Svømmehal","","846","Arden Svømmehal","Hvarrevej 6, 9510 Arden","indoor",false],
    digest:"6a73d05db5c05fa83559d9829c580de2e6a03cf9315a0527daef276041caf76b",
    supplement:"https://arden-hallerne.dk/DK.aspx?accb0da0bb1511df851a0800200c9a67=1&newsid=1372",
    legacy:"1cf165c84b095760bc83c31bbbafa781207517fc0a6f62813750638a37857edb",revised:"ed30b954fd97e56abe779231b70ab5d82b03d989509d538a952e48b2c274181b"},
  {id:"dk-stoevring-svoemmehal",website:"https://www.xn--stvringmultihus-6tb.dk/",
    url:"https://www.xn--stvringmultihus-6tb.dk/hallen/aabningstider/",checkedAt:"2026-12-31T11:00:20.217Z",
    pin:["Støvring Svømmehal","","840","Støvring Svømmehal","Kr. Østergårdsvej 4, 9530 Støvring","indoor",false],
    digest:"37594fbd11d7f04876deeb8bc46a6b9f701509465e72faefc501285a3cba8ae5",
    second:"https://www.xn--stvringmultihus-6tb.dk/nyheder/julen-2026/",secondDigest:"739592e6c9317e1ac8dc4b6e214cc26e7c23ed728368cfde970e5d1fab4ac671",
    supplement:"https://www.xn--stvringmultihus-6tb.dk/nyheder/julen-2026/",
    legacy:"49b345198196629c84d0d58557d5ea4f09e75ae0ce5e0b1c8d0431a53f66a706",revised:"aeae336e6c11a967ae9ee8603426a682dcfe98265eac94ef70b61d4cf9b8c420"},
];
const from="2027-01-04";
export function danishP1Programme(id,s,source){
  const v=venues.find(x=>x.id===id);
  if(!v||s.id!==id||source.url!==v.url)throw Error("Invalid Danish public resumption programme");
  const supplement=s.sources.hoursSupplement;
  if(v.id==="dk-hedenstedcentret"){
    // The current operator has removed the old holiday poster from both
    // pages. Preserve its dated rows and provenance, and add only the
    // currently confirmed ordinary timetable beginning after that poster.
    const previous=structuredClone(s.hours.slice(0,3));
    const regular={...structuredClone(previous[0]),source,validFrom:from,validTo:through};
    const entry={...structuredClone(previous[2]),source,validFrom:from,validTo:through,
      notes:[previous[2].notes[0]]};
    return {hours:[...previous,regular,entry],exceptions:structuredClone(s.exceptions),hoursSupplement:supplement};
  }
  const hours=structuredClone(s.hours),exceptions=structuredClone(s.exceptions);
  for(const h of hours){h.source=source;h.validTo=through;}
  if(v.id==="dk-arden-svoemmehal"){
    hours[0].week[3]=[{start:360,end:480},{start:1080,end:1200},restricted(1200,1260,"Kun voksne")];
  }else{
    hours[0].week[1]=[restricted(1200,1305,"Kun voksne; vipper tidligst kl. 21")];
    hours[0].week[6]=[restricted(540,600,"Stilletime"),{start:600,end:765}];
    hours[0].notes=["Der fløjtes op af bassinet 15 minutter før lukketid. Sidste indgang er ikke bekræftet.",
      "Tirsdagens aftensvømning er for voksne; vipper tidligst kl. 21. Søndag morgens stilletime er særskilt."];
    for(const r of exceptions){
      if(r.from==="2026-12-23"){delete r.unconfirmed;r.intervals=[];}
      if(["2026-12-20","2027-01-03"].includes(r.from))r.intervals=[restricted(540,600,"Stilletime"),{start:600,end:825}];
      if(r.from==="2026-12-22")r.intervals=[{start:600,end:825},restricted(1200,1305,"Kun voksne; vipper tidligst kl. 21")];
    }
  }
  return {hours,exceptions,hoursSupplement:v.id==="dk-stoevring-svoemmehal"?{url:v.supplement,checkedAt:source.checkedAt}:supplement};
}
// Exact ownership of previously reviewed hours and their independent
// supplement. Check every group's original source and date in addition
// to the normalized public programme digest.
function ownership(v,s,now){
  const old=s.sources?.hours,supplement=s.sources?.hoursSupplement;
  if(!old||old.url!==v.url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+now||
      supplement?.url!==v.supplement||!Number.isFinite(Date.parse(supplement.checkedAt))||
      Date.parse(supplement.checkedAt)>Date.parse(old.checkedAt))return false;
  const legacy=s.hours.every(g=>same(g.source,old))&&supplement.checkedAt===old.checkedAt&&
    editionHash(s.hours,s.exceptions,supplement)===v.legacy;
  if(legacy)return true;
  if(v.id==="dk-hedenstedcentret"){
    const original=s.hours.slice(0,3),originalSource={url:v.url,checkedAt:supplement.checkedAt};
    if(s.hours.length!==5||!original.every(g=>same(g.source,originalSource))||
      editionHash(original,s.exceptions,supplement)!==v.legacy)return false;
    const expected=danishP1Programme(v.id,s,old);
    return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions);
  }
  return s.hours.every(g=>same(g.source,old))&&editionHash(s.hours,s.exceptions,supplement)===v.revised&&
    (v.id!=="dk-stoevring-svoemmehal"||supplement.checkedAt===old.checkedAt);
}
export function danishP1ResumptionRoute(f,now){
  const v=venues.find(t=>t.id===f.id);
  if(!v||+now<Date.parse(v.checkedAt)||local.format(now)>through)return;
  const matches=(f,s)=>f.id===v.id&&f.sections.length===1&&f.sections[0]===s&&s.id===v.id&&
    s.website===v.website&&matchesNordicReviewPin(f,s,v.pin)&&!s.closure&&!s.reservationOnly&&
    !s.memberSwimming&&!s.nonPublicAccess&&!s.holidays?.length&&!s.notices?.length&&!s.sources?.specialHours&&ownership(v,s,now);
  return {id:v.id,url:v.url,through,matches,
    async collect({facility,section,source,fetchImpl}){
      if(!matches(facility,section)||source.url!==v.url||Date.parse(source.checkedAt)<Date.parse(v.checkedAt))throw Error("Unowned Danish public resumption");
      for(const [url,digest] of [[v.url,v.digest],...(v.second?[[v.second,v.secondDigest]]:[])]){
        const article=reviewedArticleFingerprint(await fetchNordicSource(url,{fetchImpl}),url);
        if(article.digest!==digest)throw Error("Official Danish resumption evidence changed");
      }
      return danishP1Programme(v.id,section,source);
    }};
}
