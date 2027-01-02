import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const lillesand="https://www.lillesand.kommune.no/svommehall.html";
const sandefjord="https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/sandefjord-svommehall.1064.aspx";
export const threePoolAbsence136=[
 {sectionId:"no-jorekstad-fritidsbad",website:"https://jorekstad.no/",url:"https://jorekstad.no/bassengomradene/",checkedAt:"2027-01-02T03:04:31.590Z",sha256:"e3ba57c4abf736143c4594a60f766f610a6c330336d2ac1ced492927bce89cb8",
  independent:{url:"https://oyer.kommune.no/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrettsanlegg-og-idrettshaller/svommehaller/",checkedAt:"2027-01-02T03:04:32.035Z",sha256:"bc1f21ba4fbbf1a0fdbdceba760f1fda58e73dcc288ff8f77ba0b7e99237ffa6",title:"Øyer kommune – regional bassengoversikt"},
  destination:["Jorekstad Fritidsbad","Jorekstad Fritidsbad","3405","Jorekstad Fritidsbad","Jørstadmoveien 690, 2625 Fåberg","indoor",false],location:[61.156,10.392],directory:"https://badelandene.no/badeland/",
  poolNames:[["Innendørs svømmebasseng",25],["Terapibasseng",12.5],["Lekebasseng",null]],
  guidance:"Jorekstad oppgir tre innendørsbasseng – 25 m, terapi og lek – og et eget sesongåpent utebasseng. Øyer kommunes regionale anleggsbeskrivelse bekrefter tre om vinteren og fire om sommeren. Eget varmt boblekar eller boblebasseng inngår ikke i det dokumenterte ordinære innendørstilbudet. Ingen påstand om vanlige massasjedyser, temperatur eller dagens drift. Ny kontroll senest 30. juni 2027."},
 {sectionId:"no-lillesand-svommehall",website:lillesand,url:lillesand,checkedAt:"2027-01-02T03:05:32.747Z",sha256:"d1bf92f4e14c4e111344e0be3d450673ea615d1cf5fbbd4ce9f70a5bb4cfad82",
  independent:{url:"https://www.idrettsarena.no/9-fylke/aust-agder/150-moglestuhallen.html",checkedAt:"2027-01-02T03:05:33.087Z",sha256:"53c478bbc2cfc71ffc266d22e40a307f9be082f960eed2a48316602cd207feaa",title:"Idrettsarena – Møglestuhallen"},
  destination:["Lillesand svømmehall","Lillesand kommune","4215","Lillesand svømmehall","Prestholt 30, 4790 Lillesand","indoor",false],location:[58.26122157611291,8.364394528873373],directory:lillesand,
  poolNames:[["Hovedbasseng",25],["Varmtvannsbasseng",7.5]],
  guidance:"Lillesand kommunes komplette bassengoversikt oppgir hovedbasseng og eget varmtvannsbasseng. Idrettsarena bekrefter begge i Møglestuhallen. Eget varmt boblekar eller boblebasseng inngår ikke i det dokumenterte ordinære anlegget. Varmtvannsbassenget beholdes som eget basseng; ingen påstand om vanlige massasjedyser eller dagens drift. Ny kontroll senest 30. juni 2027."},
 {sectionId:"no-sandefjord-svommehall",website:sandefjord,url:sandefjord,checkedAt:"2027-01-02T03:05:33.688Z",sha256:"e15a0da0b38fa158c8074c4de34af80bcf3d2368493d4c1534cbeaa10ceaaf07",
  independent:{url:"https://www.visitvestfold.com/no/aktivitet/sandefjord-svommehall",checkedAt:"2027-01-02T03:05:34.693Z",sha256:"715f9b52e073f9ee337f9dfb6e98604538e933571d749e6390942329f1ddc7fd",title:"Visit Vestfold – bassenger og aktiviteter"},
  destination:["Sandefjord svømmehall","Sandefjord kommune","3907","Sandefjord svømmehall","Stadionveien 15, Sandefjord","indoor",false],location:[59.134500699835364,10.192968914599124],directory:sandefjord,
  poolNames:[["Hovedbasseng",25],["Varmtvannsbasseng",12.5],["Stupebasseng",null],["Plaskebasseng",null]],
  guidance:"Sandefjord kommunes komplette bassengoversikt oppgir hovedbasseng, varmtvannsbasseng, stupebasseng og plaskebasseng. Visit Vestfold bekrefter det samme anlegget og bassengene. Eget varmt boblekar eller boblebasseng inngår ikke i det dokumenterte ordinære anlegget. Varmtvannsbassenget beholdes; ingen påstand om vanlige massasjedyser eller dagens drift. Ny kontroll senest 30. juni 2027."},
 {sectionId:"no-kongsberg-svommehall",website:"https://kongsberg.kommune.no/artikkel/idretts--og-svoemmehall",url:"https://kongsberg.kommune.no/artikkel/idretts--og-svoemmehall",checkedAt:"2027-01-02T03:08:37.259Z",sha256:"7537d2a9d6f4b35c5c40d8da14dafbbcf11b673702e5128b38658bee2bedcc46",
  independent:{url:"https://livetiming.medley.no/ltdok/lt3549/Arealplan%20Kongsberg%20Idretts-%20og%20%20Sv%C3%B8mmehall.pdf",checkedAt:"2027-01-02T03:09:11.470Z",sha256:"d2981582468f199743578c9335b16cbab7644b6db64c944118e97b28ea268b20",title:"BK-Svømming – eksisterende arealplan, 2021"},
  corroboration:[{url:"https://www.medley.no/stevne.aspx?stevneid=6243",checkedAt:"2027-01-02T03:09:25.779Z",sha256:"c3c8da31acba833f69a343e83c870b6238a6ec7dc80b04e40dde579e150f96a5",title:"Norges Svømmeforbund – stevne desember 2026"}],
  destination:["Kongsberg svømmehall","Kongsberg kommune","3303","Kongsberg svømmehall","Glabak 14, 3611 Kongsberg","indoor",false],location:[59.6715924,9.6420318],directory:"https://kongsberg.kommune.no/artikkel/idretts--og-svoemmehall",
  poolNames:[["Svømmebasseng",25]],
  guidance:"Kongsberg kommune oppgir ett 25 × 12,5 m svømmebasseng i Glabak og badstue ved begge garderobene. BK-Svømmings arealplan fra 2021 viser det eksisterende bassengområdet; desemberstevnet 2026 bekrefter samme basseng. Eget varmt boblekar/boblebasseng inngår ikke i det dokumenterte ordinære anlegget. Gjelder ikke Skinnarberga eller fremtidige byggeprosjekt; ingen påstand om vanlige massasjedyser eller dagens drift. Ny kontroll senest 30. juni 2027."},
 {sectionId:"no-lier-svommehall",website:"https://www.lier.kommune.no/kultur-og-fritid/lierhallen/",url:"https://www.lier.kommune.no/politikk-og-samfunnsutvikling/samfunnsutvikling/anleggsplan-fysisk-aktivitet-friluftsliv-idrett/",checkedAt:"2027-01-02T03:09:41.850Z",sha256:"a1107cf4ee10c903141d6084a5190a4a61788893cf634ee11b69636dd44b7784",
  independent:{url:"https://www.naturist.no/event/naturistbading-i-lier/2027-02-27/",checkedAt:"2027-01-02T03:08:38.202Z",sha256:"6e66179822d2d330fe79792593ca615f2663f296914fc1e5bb552551fdedbcf5",title:"Norsk Naturistforbund – arrangement i Lierhallen februar 2027"},
  corroboration:[{url:"https://www.lier.kommune.no/kultur-og-fritid/lierhallen/",checkedAt:"2027-01-02T03:08:38.604Z",sha256:"292600c120b198f0e2bbd0f06112c7b84cc06bb45330b6e12d3c115bf8bed33f",title:"Lier kommune – samme svømmehall"},{url:"https://www.liersvommeklubb.no/programs",checkedAt:"2027-01-02T03:09:42.793Z",sha256:"e53666393da97506775dd084e9e765530fea6dc1cc1c644abc2798042289ca39",title:"Lier Svømmeklubb – anleggsbeskrivelse"}],
  destination:["Lier svømmehall","Lier kommune","3312","Lier svømmehall","Jensvollveien 44, 3400 Lier, Norge","indoor",false],location:[59.7598463,10.2377353],directory:"https://svom.no/svommehaller",
  poolNames:[["Svømmebasseng",25]],emptyReviewedPool:"https://www.lier.kommune.no/contentassets/5a114756af5c4781952309b500752d58/vedtatt-anleggsplan-2022-26.pdf",
  guidance:"Kommunens anleggsplan 2022–26 beskriver eksisterende 25-metersbasseng i Lierhallen, som også varmes til terapi i helgene; nytt eget varmebasseng var foreslått annet sted. Lier Svømmeklubb og februarprogrammet 2027 bekrefter samme svømmehall. Eget varmt boblekar/boblebasseng inngår ikke i det dokumenterte ordinære anlegget. Ingen påstand om vanlige massasjedyser, dagens temperatur eller drift. Ny kontroll senest 30. juni 2027."}
];
function samePools(s,r){return isDeepStrictEqual(s.pools.map(p=>[p.name,p.length??null]),r.poolNames);}
export function applyThreePoolAbsence136(market,f,s,entry,checkedAt){
 const r=threePoolAbsence136.find(x=>x.sectionId===s.id),at=Date.parse(checkedAt);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Math.max(Date.parse(r.checkedAt),Date.parse(r.independent.checkedAt),...(r.corroboration??[]).map(x=>Date.parse(x.checkedAt)))||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!==r.directory||entry.facility.directory!==r.directory||f.sections.length!==1||entry.facility.sections.length!==1||
   s.poolCount!==undefined||!samePools(s,r)||!(r.emptyReviewedPool?entry.section.pools.length===0&&s.sources.poolMeasurements?.url===r.emptyReviewedPool:samePools(entry.section,r))||!isDeepStrictEqual(s.amenities.hotTub,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 for(const link of [{title:"Anleggets komplette bassengoversikt",url:r.url},{title:r.independent.title,url:r.independent.url},...(r.corroboration??[]).map(x=>({title:x.title,url:x.url}))])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
