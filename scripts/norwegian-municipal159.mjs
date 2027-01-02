import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const from="2027-01-04",through="2027-01-31",checkedAt="2027-01-02T13:36:07.558Z";
const valle="https://www.valle.kommune.no/tenester/kultur-og-fritid/fritidsbading-og-badstova/";
const change="https://www.valle.kommune.no/aktuelt/badedag-i-valle-endra-fra-onsdagar-til-tysdagar.8345.aspx";
const froya="https://www.froya.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/froyahallene/svommehall/";
export const municipal159=[
 {id:"no-valle-kultursenter-symjehall",url:valle,extraUrl:change,location:[59.19938133087565,7.531447325338759],
 destination:["Valle kultursenter symjehall","Valle kommune","4221","Valle kultursenter symjehall","Harstadvegen 67, 4747 Valle","indoor",false],
 article:{title:"Fritidsbading og badstove - Valle kommune",digest:"1001e7b00a16fc33dbe689e013ee4739b41a1457ab47af8d07cd4e27ce8f1724",rawDigest:"8769f33ddd648777a6b708a96a0957849992b1af31ed5fd525cc16fe90651618",proof:["Fom. veke 41 skal fritidsbading vere på TYSDAGAR.","Bassenget Tid Badstova Tid Familiebading kl. 16.00 - 18.00 Familiar kl. 16.00 - 18.00","8. klasse tom. vgs. kl. 18.00 - 19.00 8. klasse tom. vgs. kl. 18.00 - 19.00","Vaksne kl. 19.00 - 21.00 Menn Kl. 19.00 - 20.00 Kvinner Kl. 20.00 - 21.00"]},
 extra:{title:"Badedag i Valle endra frå onsdagar til tysdagar - Valle kommune",digest:"7539d967ce2d22491041b9c0f68de11da46a50cb3df72b8a64604464777f012b",rawDigest:"690f40005ccffa37f3a25c14cc02862c8f4500db21d7fc7f529e9c144eb70d65",proof:["Frå no av er det tysdagar som er den store badedagen i Valle! Tidspunkta er som før både i basseng og badstoge.","Sist endra 08.10.2026","ungdom frå 8. klasse og til og med vidaregåande skule si eiga gruppe"]}},
 {id:"no-froya-svommehall",url:froya,location:[63.73018743472496,8.82725304866931],
 destination:["Frøya svømmehall","Frøya kommune","5014","Frøya svømmehall","Rådhusgata 15, 7260 Sistranda","indoor",false],
 article:{title:"Frøya svømmehall - Frøya kommune",digest:"6adeb8f8a715ca48b7462b8a85c1702e19b7f831a2e17be97d7a1c36748bd5e3",rawDigest:"1feb531b447059ace996634e026f9239500e5096b8617e58db746db320357a1b",proof:["Partallsuker Tirsdag: kl. 17.00–19.00 Torsdag: kl. 17.00–19.00 Oddetallsuker Tirsdag: kl. 17.00–19.00 Torsdag: kl. 17.00–20.00 Fredag: kl. 17.00–19.00 Søndag: kl. 15.00–17.00","Fra 01.01.26 er billettprisene fjernet","Terapi badet er for tiden stengt på ubestemt tid, men hoved bassenget er åpent.","Sist endret 09.12.2026"]}}
];
const norm=s=>s.replace(/\s+/gu," ").trim();
export function municipal159Fingerprint(html,url){
 if(url!==froya)return reviewedArticleFingerprint(html,url);
 const $=load(html),control=$("button.js-toggle-faq-button[aria-controls]").filter((_,a)=>norm($(a).text())==="Ordinære åpningstider");
 const id="faq_f2c29398-4ed4-40e4-a071-e7b161d90b80_svar_1";
 const panel=$("div#"+id);
 if(control.length!==1||control.attr("aria-controls")!==id||control.attr("aria-expanded")!=="false"||
 panel.length!==1||panel.attr("aria-hidden")!=="true"||panel.attr("class")!=="divFaqSvar"||panel.parent().attr("data-id")!=="faqsporsmal-349"||
 control.closest(".faq").get(0)!==panel.parent().get(0)||panel.is("[hidden],[inert],[style]")||panel.parents("[hidden],[inert],[aria-hidden=true i]").length)throw Error("Frøya public schedule accordion changed");
 panel.removeAttr("aria-hidden");
 return reviewedArticleFingerprint($.html(),url);
}
function prove(html,url,a){
 const f=municipal159Fingerprint(html,url);
 if(f.title!==a.title||f.digest!==a.digest||a.proof.some(x=>!f.text.includes(x)))throw Error("Municipal public swimming programme changed");
}
const slot=(start,end,note,restricted=false)=>({start,end,...note&&{note},...restricted&&{restricted:true}});
export function municipal159Programme(r,source){
 if(r.id==="no-valle-kultursenter-symjehall"){
  const notes=["Kommunen endra badedag frå onsdag til tysdag frå veke 41 i 2026. Familiebading kl. 16–18, ungdom frå 8. klasse til og med vidaregåande kl. 18–19, vaksenbading kl. 19–21. Barn under 12 år må ha ansvarleg følgje på minst 16 år, og maks 25 i bassenget. Ved kø maksimalt 30 minutt bassengtid. Sjekk kommunen ved ferie og ekstra endringar.","Badstova har eigne grupper: familiar kl. 16–18, ungdom kl. 18–19, menn kl. 19–20 og kvinner kl. 20–21. Dette er ikkje eigne bassengtider."];
  return {hours:[{kind:"swim",label:"Fritidsbading",facilityOnly:true,source,validFrom:from,validTo:through,notes,
   week:[[],[slot(960,1080,"Familiebading",true),slot(1080,1140,"8. klasse til og med vidaregåande",true),slot(1140,1260,"Vaksne",true)],[],[],[],[],[]]}],exceptions:[],hoursSupplement:{url:r.extraUrl,checkedAt:source.checkedAt}};
 }
 const notes=["Ordinær offentleg opningstid for hovudbassenget: partalsveker tysdag/torsdag kl. 17–19; oddetalsveker tysdag kl. 17–19, torsdag kl. 17–20, fredag kl. 17–19 og søndag kl. 15–17. Terapibassenget er stengt på ubestemt tid. Gratis inngang; kommunen lenkjer til gratis billettbestilling. Sjekk eventuelle ferieendringar og billettilgjenge."];
 const exceptions=[];
 for(const [thu,fri,sun] of [["2027-01-07","2027-01-08","2027-01-10"],["2027-01-21","2027-01-22","2027-01-24"]]){
  exceptions.push(...[[thu,1020,1200],[fri,1020,1140],[sun,900,1020]].map(([date,start,end])=>({kind:"swim",from:date,to:date,intervals:[slot(start,end)]})));
 }
 return {hours:[{kind:"swim",label:"Offentlig bading – hovedbassenget",facilityOnly:true,source,validFrom:from,validTo:through,notes,
 week:[[],[slot(1020,1140)],[],[slot(1020,1140)],[],[],[]]}],exceptions};
}
export function parseMunicipal159(r,html,source,id,extra){
 const at=Date.parse(source?.checkedAt);
 if(r.id!==id||source?.url!==r.url||!Number.isFinite(at)||at<Date.parse(checkedAt)||local.format(at)>through)throw Error("Wrong municipal venue/edition");
 prove(html,r.url,r.article);if(r.extra)prove(extra,r.extraUrl,r.extra);
 return municipal159Programme(r,source);
}
function matches(r,f,s,at){
 if(f.id!==r.id||f.sections.length!==1||f.sections[0]!==s||s.id!==r.id||f.directory!==r.url||s.website!==r.url||s.reservationOnly||s.nonPublicAccess||
 !matchesNordicReviewPin(f,s,r.destination)||!same(s.location??null,r.location)||s.closure||s.notices?.length||s.holidays?.length||s.statusRequired||s.outdoorStatusRequired||s.sources?.specialHours)return false;
 const source=s.sources?.hours;
 if(source?.url!==r.url)return false;
 if(!source.checkedAt&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
 if(!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>at)return false;
 const p=municipal159Programme(r,source);
 return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions)&&same(s.sources.hoursSupplement,p.hoursSupplement);
}
export function norwegianMunicipal159Route(f,now){
 const r=municipal159.find(x=>x.id===f.id),at=now.getTime();
 if(!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||local.format(at)>through)return;
 return {id:r.id,url:id=>id===r.id?r.url:undefined,extraUrl:r.extraUrl,through,
 matches:(f,s)=>matches(r,f,s,at),parse:(html,source,id,extra)=>parseMunicipal159(r,html,source,id,extra)};
}
export function applyMunicipal159Receipt(candidate,reviewedSeed,at){
 const t=Date.parse(at),age=t-Date.parse(checkedAt);
 if(candidate.market!=="no"||reviewedSeed?.market!=="no"||!Number.isFinite(age)||age<0||age>3*3600000||local.format(t)>through)return false;
 let changed=false;
 for(const r of municipal159){const f=candidate.facilities.find(x=>x.id===r.id),seed=reviewedSeed.facilities.find(x=>x.id===r.id);
  if(!f||!seed||!matches(r,f,f.sections[0],t)||!matches(r,seed,seed.sections[0],t))continue;
  const s=f.sections[0];if(s.hours.length||s.sources.hours.checkedAt)continue;
  const source={url:r.url,checkedAt},p=municipal159Programme(r,source);
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,...p.hoursSupplement&&{hoursSupplement:p.hoursSupplement}}});
  changed=true;
 }
 return changed;
}
