import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const site="https://haarby-hallerne.dk/",url=site+"svoemmehal.aspx",directory="https://svomning.dk/haller/",fact=directory+"haller_info.php?id=169&tilf=111";
export const haarby162={sectionId:"dk-haarby-svoemmehal",website:site,url,directory,location:[55.2214473,10.1225982],
 destination:["Haarby Svømmehal","","420","Haarby Svømmehal","Svinget 1, 5683 Haarby","indoor",false],
 checkedAt:"2027-01-02T14:50:14.147Z",digest:"bd2626fbb37251b3a7dcd1f739f28b41713b2fc5f6a55f51d76ad3f58c525f57",verifiedAt:"2027-01-02T14:52:00Z",
 bilingual:{url:site+"english/swimming-pool.aspx",checkedAt:"2027-01-02T14:50:13.893Z",digest:"edb306aa113563af943f534d2f147be52ec7b8ee5d66fb5b424b5e296929fb37"},
 completedRenovation:"https://raunstrup.com/nyheder/haarby-svoemmehal-afleveret/",
 note:"Haarby-Hallernes danske og engelske beskrivelser angiver tre bassiner: 25 m med 6 baner og dybde 1,20–1,80 m, børnebassin 8 × 6 m ved 31 °C, og varmtvandsbassin 6 × 4 m ved 34 °C. Varmtvandsbassinet har massagedyser og mammutbruser; det er ikke et særskilt boblebad. Adgang følger hallens gældende program."};
const source={url,checkedAt:haarby162.checkedAt};
const prior=[["25 m bassin","lap",25]],additions=[{name:"Børnebassin",kind:"leisure",length:8,width:6,depth:[0.8,1.05],temperature:[31,31],temperatureSource:source},{name:"Varmtvandsbassin",kind:"teaching",length:6,width:4,depth:[1.3,1.3],temperature:[34,34],temperatureSource:source}],full=[...prior,...additions.map(p=>[p.name,p.kind,p.length])];
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
function pin(s){return same(s.location,haarby162.location)&&s.poolCount===undefined&&s.sources?.facts?.url===fact&&[prior,full].some(p=>same(shape(s),p));}
export function applyHaarby162(market,f,s,entry,time){
 const r=haarby162,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section))return false;
 if(s.sources.poolInventory&&!same(s.sources.poolInventory,source))return false;
 let changed=false;
 if(same(shape(s),prior)){s.pools.push(...structuredClone(additions));s.sources.poolInventory=source;changed=true;}
 if(s.pools[0].depth===undefined&&entry.section.pools[0].depth===undefined&&(!s.sources.poolMeasurements||s.sources.poolMeasurements.url===url||same(s.sources.poolMeasurements,{url:fact,checkedAt:"2026-12-07T15:38:04.198Z"}))){s.pools[0].depth=[1.2,1.8];if(s.sources.poolMeasurements?.url!==url)s.sources.poolMeasurements=source;changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 return changed;
}
