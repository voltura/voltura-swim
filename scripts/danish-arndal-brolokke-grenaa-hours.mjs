import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {grenaaProgrammeFingerprint,grenaaUrl} from "./danish-grenaa-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"}),from="2026-12-31",through="2027-01-31";
const arndal="https://arndalspa.dk/spa/",contact="https://arndalspa.dk/kontakt/",brolokke="https://brolokke.dk/ophold/dagsspa/";
const venues=[
 {id:"dk-arndal-spa",site:"https://arndalspa.dk/",url:arndal,checkedAt:"2026-12-31T11:36:08.886Z",pin:["Arndal Spa","Arndal","101","Arndal Spa","Store Kongensgade 21, 1264 København K","indoor",true]},
 {id:"dk-brolokke",site:brolokke,url:brolokke,checkedAt:"2026-12-31T11:35:56.646Z",pin:["Broløkke Spa & Wellness","Broløkke Herregård","482","Broløkke Spa & Wellness","Hedevejen 33, 5932 Humble","indoor",false]},
 {id:"dk-grenaa-svoemmehal",site:grenaaUrl,url:grenaaUrl,checkedAt:"2026-12-31T11:37:45.574Z",pin:["Grenå Svømmehal","","707","Grenå Svømmehal","Ydesvej 2, 8500 Grenå","indoor",false]}
];
const plain=s=>s.replace(/\s+/gu," ").trim(),hidden="[hidden],[inert],[aria-hidden=true i],template,script,style";
export function arndalHoursDigest(html){
  const $=load(html),title=$("strong").filter((_,n)=>plain($(n).text())==="Fra 1. januar 2027");
  const col=title.parent("p.wp-block-paragraph").parent("div.col");
  if(title.length!==1||col.length!==1||col.closest(hidden).length||col.find(hidden).length||
    !plain(col.text()).startsWith("Åbningstider Fra 1. januar 2027Vintertider til og med 30. april")||
    [col,...col.parents().toArray().map(n=>$(n))].some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(n.attr("style")??"")))throw Error("Arndal spa opening panel changed");
  return createHash("sha256").update(plain(col.text())).digest("hex");
}
const span=(start,end,note)=>({start,end,...(note?{restricted:true,note}:{})});
const unconfirmed=(a,b=a,label)=>({kind:"swim",...(label?{label}:{}),from:a,to:b,unconfirmed:true});
const closed=(a,b=a)=>({kind:"swim",from:a,to:b,intervals:[]});
export function danishArndalBrolokkeGrenaaProgramme(id,source){
 const base={source,kind:"swim",validFrom:from,validTo:through};
 if(id==="dk-arndal-spa"){
   const note="Kun efter aftale og booking; tjek ledige tider.",label="Spaens åbningstid (booking)";
   const slot=(a,b)=>span(a,b,note);
   return {hours:[{...base,label,facilityOnly:true,week:[...Array.from({length:4},()=>[slot(450,1260)]),[slot(450,1200)],[slot(480,1140)],[slot(480,1140)]],
       notes:[note,"Fra 1. januar 2027 åbner spaen kl. 07.30 på hverdage; fitness kl. 06.30."]}],
      exceptions:[{kind:"swim",label,from,to:from,intervals:[slot(480,840)]},closed("2027-01-01")]};
 }
 if(id==="dk-brolokke"){
   const note="Dagspas bookes; fra 15 år. Grupper på over 6 personer skal kontakte spaen.";
   return {hours:[{...base,label:"Dagspas (booking)",facilityOnly:true,
     week:[[],[span(900,1140,note)],[span(900,1140,note)],[span(900,1140,note)],null,null,[span(540,780,note)]],
     notes:[note,"Fredag og lørdag: begge oversigter angiver åbning kl. 09.00, men henholdsvis lukning kl. 19.00 og 22.00. Tjek åbning og ledige tider." ]}],
     exceptions:[unconfirmed(from,"2027-01-01")]};
 }
 if(id!=="dk-grenaa-svoemmehal")throw Error("Unexpected spa/pool venue");
 const main="Svømmehal",warm="Varmtvandsbassin",ordinary="2027-01-04",holiday="2026-12-31";
 const group=(label,week,notes=[])=>({...base,label,validFrom:ordinary,week:week.map(([a,b])=>[span(a,b)]),notes});
 return {hours:[group(main,[[360,960],[480,1260],[360,960],[480,1260],[360,960],[420,960],[600,960]],
     ["Gælder i skoleperioden 10. august 2026 – 25. juni 2027. Se særlige tider i skoleferier."]),
   {...group(warm,[[360,600],[900,1260],[360,600],[900,1260],[360,960],[420,960],[600,960]],
     ["Offentlig vandgymnastik fredag kl. 09.00–10.00; bassinet er samtidigt åbent for alle."]),poolName:warm,poolKind:"leisure"},
   {...base,label:main,validFrom:holiday,validTo:"2027-01-03",week:Array(7).fill(null),notes:[]},
   {...base,label:warm,poolName:warm,poolKind:"leisure",validFrom:holiday,validTo:"2027-01-03",week:Array(7).fill(null),notes:["Varmtvandsbassinets særskilte juleprogram er ikke oplyst."]}],
   exceptions:[closed(holiday,"2027-01-01"),
      {kind:"swim",label:main,from:"2027-01-02",to:"2027-01-03",intervals:[span(600,960)]},
      unconfirmed("2027-01-02","2027-01-03",warm)]};
}
export function danishArndalBrolokkeGrenaaRoute(f,now){
 const v=venues.find(x=>x.id===f.id);if(!v||+now<Date.parse(v.checkedAt)||local.format(now)>through)return;
 const matches=(f,s)=>{
   const old=s.sources?.hours;
   if(f.id!==v.id||f.sections.length!==1||f.sections[0]!==s||s.id!==v.id||s.website!==v.site||
      !matchesNordicReviewPin(f,s,v.pin)||s.closure||s.memberSwimming||s.nonPublicAccess||
      s.holidays?.length||s.notices?.length||s.sources?.specialHours||s.sources?.hoursSupplement)return false;
   if(same(old,{url:v.site,checkedAt:""})&&!s.hours.length&&!s.exceptions.length)return true;
   if(old?.url!==v.url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+now)return false;
   const p=danishArndalBrolokkeGrenaaProgramme(v.id,old);
   return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions);
 };
 return {id:v.id,url:v.url,through,matches,async collect({facility,section,source,fetchImpl}){
   if(!matches(facility,section)||source.url!==v.url||Date.parse(source.checkedAt)<Date.parse(v.checkedAt))
      throw Error("Danish opening ownership changed");
   const h=await fetchNordicSource(v.url,{fetchImpl});
   if(v.id==="dk-arndal-spa"){
     if(reviewedArticleFingerprint(h,v.url).digest!=="664e9ff757931b8589447dc1c315ee91aa02cbdba838b7fe0220272aa0b9210b"||
       arndalHoursDigest(h)!=="98b0be69d175b6f6863aa085684acbc5eb40fd2088247c5dc46cbde572687b6a"||
       arndalHoursDigest(await fetchNordicSource(contact,{fetchImpl}))!=="98b0be69d175b6f6863aa085684acbc5eb40fd2088247c5dc46cbde572687b6a")
       throw Error("Arndal spa-specific hours changed");
   }else if(v.id==="dk-brolokke"){
     if(reviewedArticleFingerprint(h,v.url).digest!=="c59c77b43f3fb9f20d2d537969cba230427799fda9920dfb64e083cd4d0beff4")
       throw Error("Broløkke public day spa changed");
   }else{
     if(grenaaProgrammeFingerprint(h).digest!=="31037f2fba29067ff5d3af0e812c82fc51b45fcb5d19a0a9eabdc6858b23c6a3")
       throw Error("Grenaa pool programme changed");
     const $=load(await fetchNordicSource("https://www.grenaaic.dk/kontakt",{fetchImpl}));
     const c=$("h2").filter((_,n)=>plain($(n).text())==="Djurslands Bank GRENAA ARENA").parent();
     if(c.length!==1||c.closest(hidden).length||!plain(c.text()).includes("Ydesvej 2Grenå8500 DK")||
       !plain(c.text()).includes("Svømmehallen (direkte):"))throw Error("Grenaa physical venue identity changed");
     return {...danishArndalBrolokkeGrenaaProgramme(v.id,source),identity:{name:"Grenå Svømmehal",address:"Ydesvej 2, 8500 Grenå"}};
   }
   return danishArndalBrolokkeGrenaaProgramme(v.id,source);
 }};
}
