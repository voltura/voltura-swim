import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const site="https://www.landal.dk/park/seawest/dagsgaester",facilities="https://www.landal.dk/park/seawest/pa-og-omkring-ferieparken";
export const seawest162={sectionId:"dk-landal-seawest",website:site,url:facilities,directory:site,location:[55.787794,8.2460973],
 destination:["Landal Seawest Badeland","Landal","573","Landal Seawest Badeland","Vesterhavsvej 81, 6830 Nørre Nebel","indoor",false],
 checkedAt:"2027-01-02T14:39:14.741Z",digest:"477e98b269d5daa9c5bd501d95cd167e14063a9b7c3e05bccc76cea85e18111b",verifiedAt:"2027-01-02T14:41:00Z",
 visitor:{url:site,checkedAt:"2027-01-02T14:39:14.522Z",digest:"0f0f09fa643f58d458dcee1053f346069703549f18c6afbf6f1c21d828e6dfff"},
 independent:{url:"https://varde.velkomstoplevelser.dk/da/landal-seawest",checkedAt:"2027-01-02T14:39:16.698Z",digest:"d4590aad2051b75fa1cc28a5efe44c06b8fe0b4baec2381c3c4349d5165dc74c"},
 photo:{url:"https://varde.velkomstoplevelser.dk/images/thumbs/000/0000191_landal-seawest_360.jpeg",sha256:"7d9a0a88a5350b018fabea71fea26707fac413c980ad54f169998da460590f89",scope:"Distinct actual round bubbling spa bath beside rockwork, not the wave pool."},
 note:"Landal Seawests aktuelle facilitetsliste identificerer tre forskellige spabade ud over bølgebassinet og børnebassinet. Nummereringen her skelner blot spabadene; deres individuelle placering, temperatur, størrelse og adgangsforhold er ikke dokumenteret. Modstrømskanalen er ikke dokumenteret som et separat bassin."};
const prior=[["Bølgebassin","leisure",null],["Børnebassin","leisure",null]],additions=[1,2,3].map(n=>({name:"Spabad "+n,kind:"leisure"})),full=[...prior,...additions.map(p=>[p.name,p.kind,null])];
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
function pin(s){return same(s.location,seawest162.location)&&s.poolCount===undefined&&s.sources?.facts?.url===site&&[prior,full].some(p=>same(shape(s),p));}
export function applySeawest162(market,f,s,entry,time){
 const r=seawest162,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==site||entry.facility.directory!==site||!pin(s)||!pin(entry.section))return false;
 const source={url:r.url,checkedAt:r.checkedAt};
 if(s.sources.poolInventory&&!same(s.sources.poolInventory,source))return false;
 let changed=false;
 if(same(shape(s),prior)){s.pools.push(...structuredClone(additions));s.sources.poolInventory=source;changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 return changed;
}
