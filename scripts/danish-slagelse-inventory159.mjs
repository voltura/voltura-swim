import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://svoemmehal.slagelse.dk/",url="https://www.slagelse.dk/da/fritid-og-faellesskab/fritidsaktiviteter-og-faciliteter/svoemmehaller/";
const checkedAt="2027-01-02T13:23:04.533Z", verifiedAt="2027-01-02T13:23:30Z",digest="5fbfc5e77c2a4de43bb4820da0722074575ea59f361c2a22ba353109b63b849a";
export const slagelse159=[
 {sectionId:"dk-korsoer-svoemmehal",website,url,checkedAt,verifiedAt,digest,location:[55.3271486,11.1668944],destination:["Korsør Svømmehal","Slagelse Kommune","330","Korsør Svømmehal","Nor Alleen 1, 4220 Korsør","indoor",false],corroborating:{url:"https://korsoerbykontor.dk/oplevkorsor/",checkedAt:"2027-01-02T13:23:22.472Z",digest:"6f29d00186617d3750c735be9b6e9eaef25c4bf876c4b83ce04b76cbf2478991"},
 additions:[{name:"Springbassin",kind:"diving"},{name:"Undervisningsbassin",kind:"teaching"},{name:"Babybassin",kind:"leisure"}],
 note:"Kommunens fælles facilitetsoversigt og Korsør Bykontor bekræfter et særskilt springbassin, undervisningsbassin og babybassin ud over 25-meterbassinet. Mål og vandtemperaturer i de ekstra bassiner er ikke bekræftet. Et babybassin er ikke i sig selv et bekræftet undervist babysvømmetilbud."},
 {sectionId:"dk-slagelse-svoemmehal",website,url,checkedAt,verifiedAt,digest,location:[55.3945065,11.3567061],destination:["Slagelse Svømmehal","Slagelse Kommune","330","Slagelse Svømmehal","Antvorskov Alle 133, 4200 Slagelse","indoor",false],corroborating:{url:"https://www.visitdenmark.dk/danmark/explore/slagelse-svoemmehal-25-meterbassin-springbassin-og-varmtvandsbassin-gdk1158887",checkedAt:"2027-01-02T13:23:29.325Z",digest:"2a96861994333bfeba3ad6c1fcdc90060e73adadec9db366ed02e208b809bbdd"},
 additions:[{name:"Springbassin",kind:"diving"},{name:"Øvebassin",kind:"teaching"}],
 note:"Destination Sjællands oversigt bekræfter fire separate bassiner ved Slagelse Svømmehal: 25-meterbassinet, springbassinet, øvebassinet og varmtvandsbassinet. Mål og temperaturer for spring- og øvebassinet er ikke bekræftet. Temperaturangivelsen for varmtvandsbassinet gælder den særskilt tilmeldte Aqua-baby undervisning; den er ikke dokumenteret for alle besøg."}
];
const main=["25 m bassin","lap",25,null],warm=["Varmtvandsbassin (Aqua-baby, tilmeldt babysvømning)","teaching",null,true];
function shape(s){return s.pools?.map(p=>[p.name,p.kind??null,p.length??null,p.restricted??null]);}
function validInventory(s,r,seed){const prior=r.sectionId==="dk-korsoer-svoemmehal"?[main]:[main,warm],full=[...prior,...r.additions.map(p=>[p.name,p.kind,null,null])];return same(s.location,r.location)&&s.website===website&&s.poolCount===undefined&&s.sources?.facts?.url===website&&(seed&&same(shape(s),[])||same(shape(s),prior)||same(shape(s),full));}
export function applySlagelse159(market,f,s,entry,time){
 const r=slagelse159.find(r=>r.sectionId===s.id),at=Date.parse(time);
 if(market!=="dk"||!r||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==website||entry.facility.directory!==website||!validInventory(s,r,false)||!validInventory(entry.section,r,true))return false;
 const source={url:r.corroborating.url,checkedAt:r.corroborating.checkedAt};if(s.sources.poolInventory&&!same(s.sources.poolInventory,source))return false;
 let changed=false;
 if(s.pools.length===(r.sectionId==="dk-korsoer-svoemmehal"?1:2)){s.pools.push(...structuredClone(r.additions));s.sources.poolInventory=source;changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===source.url&&x.title==="Svømmehallens bassiner")){s.visit.links.push({url:source.url,title:"Svømmehallens bassiner"});changed=true;}
 return changed;
}
