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
  guidance:"Sandefjord kommunes komplette bassengoversikt oppgir hovedbasseng, varmtvannsbasseng, stupebasseng og plaskebasseng. Visit Vestfold bekrefter det samme anlegget og bassengene. Eget varmt boblekar eller boblebasseng inngår ikke i det dokumenterte ordinære anlegget. Varmtvannsbassenget beholdes; ingen påstand om vanlige massasjedyser eller dagens drift. Ny kontroll senest 30. juni 2027."}
];
function samePools(s,r){return isDeepStrictEqual(s.pools.map(p=>[p.name,p.length??null]),r.poolNames);}
export function applyThreePoolAbsence136(market,f,s,entry,checkedAt){
 const r=threePoolAbsence136.find(x=>x.sectionId===s.id),at=Date.parse(checkedAt);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.independent.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!==r.directory||entry.facility.directory!==r.directory||f.sections.length!==1||entry.facility.sections.length!==1||
   s.poolCount!==undefined||!samePools(s,r)||!samePools(entry.section,r)||!isDeepStrictEqual(s.amenities.hotTub,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 for(const link of [{title:"Anleggets komplette bassengoversikt",url:r.url},{title:r.independent.title,url:r.independent.url}])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
