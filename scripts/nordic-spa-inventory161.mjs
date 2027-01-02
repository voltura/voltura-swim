import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const rox="https://roxresort.com/spa/",hvan="https://hvanndalir.is/is/",en="https://hvanndalir.is/";
const leisure=name=>({name,kind:"leisure"});
export const spaInventory161=[
 {market:"dk",sectionId:"dk-rox",website:rox,url:rox,directory:rox,location:[55.472816861319,12.195405541199],destination:["Rox Resort Pool Club & Wellness","Rox Resort","259","Rox Resort Pool Club & Wellness","Nordstranden 10, 4600 Køge","mixed",true],
 checkedAt:"2027-01-02T14:32:32.870Z",digest:"79f5e0f6ab18830be456d517581a6285ca5a9daf7caaf82c99a134deccc8e977",verifiedAt:"2027-01-02T14:34:30Z",
 alternate:{url:"https://roxresort.com/da/spa/",checkedAt:"2027-01-02T14:32:32.911Z",digest:"52b2e321ae7e4ebd4e1d853cd2317b877d7f5065879dfffd70e602c45ac7f825"},
 additions:[1,2,3].map(n=>leisure("Opvarmet pool "+n)),note:"Rox Resorts aktuelle danske og engelske spaoplysninger angiver adgang til tre opvarmede pools med Day Pass; numrene skelner blot bassinerne, ikke deres placering. Der er ikke offentliggjort et præcist vandtemperaturtal for hver pool."},
 {market:"is",sectionId:"is-hvanndalir-spa",website:hvan,url:en,directory:hvan,location:[66.07313138888888,-18.64674],destination:["Hvanndalir Lodge – heilsulind","Hvanndalir Lodge","6250","Hvanndalir Lodge – heilsulind","Aðalgata 14, 625 Ólafsfjörður","mixed",false],
 checkedAt:"2027-01-02T14:32:49.288Z",digest:"73802095497189c2084d77e1b74a16cc3ed0c442c060d3945a7b1e82bc27ffab",verifiedAt:"2027-01-02T14:34:30Z",
 alternate:{url:hvan,checkedAt:"2027-01-02T14:32:49.271Z",digest:"c35f1bd0af69f70bc92d3f9016d100f9a3b763d06c989a515fc6092019c159a0"},
 additions:[leisure("Heitur útipottur"),leisure("Kaldur pottur")],note:"Hvanndalir Lodge staðfestir heitan útipott og kaldan pott sem tvo aðskilda hluta heilsulindarinnar. Hitastig hvors potts er ekki tilgreint; aðgangur fer eftir skilmálum heilsulindarinnar."}
];
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
function pin(s,r){const full=r.additions.map(p=>[p.name,p.kind,null]);return same(s.location,r.location)&&s.poolCount===undefined&&[r.website,r.url].includes(s.sources?.facts?.url)&&[[],full].some(p=>same(shape(s),p));}
export function applySpaInventory161(market,f,s,entry,time){
 const r=spaInventory161.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(!r||market!==r.market||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s,r)||!pin(entry.section,r))return false;
 const source={url:r.url,checkedAt:r.checkedAt};
 if(s.sources.poolInventory&&!same(s.sources.poolInventory,source))return false;
 let changed=false;
 if(same(shape(s),[])){s.pools.push(...structuredClone(r.additions));s.sources.poolInventory=source;changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 return changed;
}
