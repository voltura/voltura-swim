import {danishAmazingSpaceRoute} from "./danish-amazing-space-bookable.mjs";
import {danishNimatRoute} from "./danish-nimat-bookable.mjs";
import {extraDaySpaRoute} from "./danish-day-spa-extra.mjs";
import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"}),from="2026-12-31",through="2027-01-31";
const venues=[
 {id:"dk-sydthy",site:"https://www.sydthykurbad.dk/aabningstider-sydthy-kurbad",
   pin:["Sydthy Kurbad","Sydthy Kurbad","787","Sydthy Kurbad","Idrætsvej 5, 7760 Hurup Thy","mixed",false],
   checkedAt:"2026-12-31T11:23:55.388Z",pages:[
     ["https://www.sydthykurbad.dk/aabningstider-sydthy-kurbad","b84a767dd1d4ca44631e382807184ff44416f8710fe3ae0f2ff483dd25bae0b2"],
     ["https://www.sydthykurbad.dk/priser-info-sydthy-kurbad","732405d0b5b563b67097029fd5f645047e3504099822c20733bd49ce43879960"]
   ]},
 {id:"dk-fjordgaarden",site:"https://hotelfjordgaarden.dk/da/spa/dagspa",
   pin:["Fjordgaarden Kurbad","Fjordgaarden","760","Fjordgaarden Kurbad",null,"mixed",false],
   checkedAt:"2026-12-31T11:22:43.981Z",pages:[
     ["https://hotelfjordgaarden.dk/da/kurbad/kurbadsdag/kurbadsro","946af410d983f8328e457c997a5e204eb38403ea6a1c34b879a6c3c6228bffbb"],
     ["https://hotelfjordgaarden.dk/da/kurbad/om-kurbadet","5498eb37f937fc6d5f52116353ebca2655d984133c4ab7c1f38a73bf22e75814"]
   ]},
 {id:"dk-skodsborg",site:"https://skodsborg.dk/spaoplevelser-spa-day/",
   pin:["Kurhotel Skodsborg Spa","Kurhotel Skodsborg","230","Kurhotel Skodsborg Spa","Skodsborg Strandvej 139, 2942 Skodsborg","mixed",false],
   checkedAt:"2026-12-31T11:23:19.025Z",pages:[
     ["https://skodsborg.dk/kontakt/","bdf94446cd1cd33035ae380d37694ebde11b2753faf66081457875b313fc8380",
       ["collapse-accordion-1-2","Spa & Fitness","heading-accordion-1-2","00edc3ec033337c20974eaab2097e548ebc0061b894206e36f416e2e2a4d0078"]],
     ["https://skodsborg.dk/spaogfitness/","17df38f985bae37b6636754a225936f28549f105b717d7acee042d39db1de5c1",
       ["collapse-accordion-1-1","Kontakt og åbningstider","heading-accordion-1-1","9cbce14fdef0306719834517e75e13513f6161a7b6f671dab632f06d177b0330"]]
   ]},
];
const span=(start,end,note)=>({start,end,restricted:true,note});
const unconfirmed=(start,end=start)=>({kind:"swim",from:start,to:end,unconfirmed:true});
const closed=(start,end=start)=>({kind:"swim",from:start,to:end,intervals:[]});
const unknown=()=>Array(7).fill(null);
export function danishCurrentSpaProgramme(id,source){
 const v=venues.find(x=>x.id===id);
 if(!v)throw Error("Unknown Danish spa");
 const base={source,kind:"swim",facilityOnly:true,validFrom:from,validTo:through};
 const hoursSupplement={url:v.pages[1][0],checkedAt:source.checkedAt};
 if(id==="dk-sydthy"){
   const note="Book tid. Aldersgrænse 18 år.",teen="Book tid. Fra 13 år med en voksen tirsdag og onsdag.";
   const label="Sydthy Kurbad (booking)",holiday="Kurbadets juleprogram (booking)";
   const slot=(a,b,n=note)=>span(a,b,n);
   return {hours:[{...base,label,validFrom:"2027-01-04",week:[[],[slot(780,1110,teen)],[slot(780,1110,teen)],
      [slot(780,1110)],[slot(780,1110)],[slot(570,825),slot(870,1110)],[slot(600,840)]],
      notes:["På hverdage kaldes der op 30 minutter før lukketid; første torsdag i måneden åbent til kl. 22.00."]},
     {...base,label:holiday,validFrom:"2026-12-21",validTo:"2027-01-03",week:unknown(),notes:[
       "Juleprogrammets to annoncerede hold; særskilt opkald fra vandet for feriehold er ikke afklaret."]}],
     exceptions:[
       closed("2026-12-21","2026-12-26"),
       ...["2026-12-27","2026-12-28","2026-12-29","2026-12-30"].map(date=>({kind:"swim",label:holiday,from:date,to:date,
         intervals:[slot(570,825,["2026-12-29","2026-12-30"].includes(date)?teen:note),
           slot(870,1110,["2026-12-29","2026-12-30"].includes(date)?teen:note)]})),
       closed(from,"2027-01-01"),unconfirmed("2027-01-02","2027-01-03"),
       {kind:"swim",label,from:"2027-01-07",to:"2027-01-07",intervals:[slot(780,1290)]}],
     hoursSupplement};
 }
 if(id==="dk-fjordgaarden"){
   const note="KurbadsRO-pakken kan bookes; se ledige pladser. Gæster på 16–17 år med en voksen.";
   return {hours:[
      {...base,label:"KurbadsRO – dag (booking)",week:[...Array.from({length:5},()=>[span(600,1020,note)]),null,[span(720,1140,note)]],
        notes:["Kun den navngivne KurbadsRO-pakke; øvrige pakker har egne tidsrum." ]},
      {...base,label:"KurbadsRO – aften (booking)",week:[null,null,null,null,[span(960,1320,note)],[span(960,1320,note)],null],
        notes:["Fredag har både dag- og aftenpakke; det er ikke ubegrænset åbningstid for dagsgæster."]}],
      exceptions:[unconfirmed(from,"2027-01-01")],hoursSupplement};
 }
 const note="Tjek ledige dagspas og book Spa Day; åbningstid bekræfter ikke ledige billetter.";
 return {hours:[{...base,label:"Spaens åbningstid (booking)",week:[
    ...Array.from({length:4},()=>[span(420,1260,note)]),[span(420,1320,note)],[span(420,1320,note)],[span(420,1260,note)]],
    notes:[note,"06.00 er fitnessområdets åbning, ikke spaens."]}],
    exceptions:[{kind:"swim",label:"Spaens åbningstid (booking)",from,to:"2027-01-01",intervals:[span(420,1020,note)]}],
    hoursSupplement};
}
const plain=s=>s.replace(/\s+/gu," ").trim();
export function skodsborgPanelDigest(html,spec){
 const [id,heading,headerId]=spec,$=load(html),panel=$("#"+id),button=panel.parent("article.accordion-item").find("button"),body=panel.children(".accordion-body");
 // Both pages have one public Bootstrap accordion. Read only the panel
 // controlled by its exact accessible button, not other hidden content.
 if(panel.length!==1||button.length!==1||body.length!==1||plain(button.text())!==heading||
   button.attr("data-bs-target")!=="#"+id||button.attr("aria-controls")!==id||button.attr("aria-expanded")!=="false"||
   panel.attr("aria-labelledby")!==headerId||!panel.hasClass("collapse")||panel.attr("aria-hidden")!=="true"||
   button.closest("[hidden],[inert],[aria-hidden=true i],[disabled],template").length||
   panel.parents().filter("[hidden],[inert],[aria-hidden=true i],template").length||
   body.find("[hidden],[inert],[aria-hidden=true i],template,script").length)throw Error("Skodsborg public opening-hours accordion changed");
 return createHash("sha256").update(plain(body.text())).digest("hex");
}
export function danishCurrentSpaScopeRoute(f,now){
  const nimat=danishNimatRoute(f,now);if(nimat)return nimat;
  const amazing=danishAmazingSpaceRoute(f,now);if(amazing)return amazing;
 const extra=extraDaySpaRoute(f,now);if(extra)return extra;
 const v=venues.find(x=>x.id===f.id);if(!v||+now<Date.parse(v.checkedAt)||local.format(now)>through)return;
 const url=v.pages[0][0],matches=(f,s)=>{
   const old=s.sources?.hours;
   if(f.id!==v.id||f.sections.length!==1||f.sections[0]!==s||s.id!==v.id||s.website!==v.site||
     !matchesNordicReviewPin(f,s,v.pin)||s.closure||s.memberSwimming||s.nonPublicAccess||s.holidays?.length||
     s.notices?.length||s.sources?.specialHours)return false;
   if(same(old,{url:v.site,checkedAt:""})&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
   if(old?.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+now)return false;
   const p=danishCurrentSpaProgramme(v.id,old);
   return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions)&&same(s.sources.hoursSupplement,p.hoursSupplement);
 };
 return {id:v.id,url,through,matches,async collect({facility,section,source,fetchImpl}){
   if(!matches(facility,section)||source.url!==url||Date.parse(source.checkedAt)<Date.parse(v.checkedAt))
      throw Error("Danish spa programme ownership changed");
   for(const [page,digest,panel] of v.pages){
     const h=await fetchNordicSource(page,{fetchImpl});
     if(reviewedArticleFingerprint(h,page).digest!==digest||panel&&skodsborgPanelDigest(h,panel)!==panel[3])
       throw Error("Danish spa source or public opening panel changed");
   }
   return danishCurrentSpaProgramme(v.id,source);
 }};
}
