import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// Exact actual completed Stovner wet hall. Municipality's current
// photograph shows the permanent elevated platform and stairs at the
// separately named diving basin. Architect specifies a tower, while
// current operator gives 1/3 m diving and technical engineer describes
// a 3m board; avoid choosing heights or specifying platform/board count.
export const stovnerTower147={
 sectionId:"no-stovner-bad",website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/stovner-bad/",
 directory:"https://www.oslo.kommune.no/english/leisure-activities-and-nature/swimming-pools/",
 destination:["Stovner bad","Oslo kommune","0301","Stovner bad","Aastatunet 12 A og B","indoor",false],
 location:[59.96251163,10.92029946],
 url:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/stovner-bad/",
 checkedAt:"2027-01-02T07:58:02.102Z",articleCheckedAt:"2027-01-02T07:57:25.874Z",digest:"8975a4229e4ac2c846481e1aa0aad7dca9ef8a8400b53be9e47342acd222ec21",
 proof:"Stupebasseng 1 og 3 meter 11,5",
 photo:{url:"https://www.oslo.kommune.no/get-image/2053052/191-1_1200/0/0/6a6d8c4ed77e8ad9bde2bcc612b36b6f5a569ac571c5156b0a404d85aebdd0af",bytes:155315,sha256:"167be6ca3744688d39a8cf4854815eebd76b108ef36b8b18d4782ba357f07241"},
 architect:{url:"https://nunoarkitektur.no/prosjekter/bad/Stovner-bad",checkedAt:"2027-01-02T07:57:25.992Z",digest:"388fac3f168c6ad983914cef5a58fb017658bcad2b5bc9db3f7b52708f00bfbe",proof:"stupetårn (1+3m)"},
 opening:{url:"https://www.ncc.no/om-ncc/media/nyheter/apning-av-stovner-bad/",checkedAt:"2027-01-02T07:57:26.394Z",digest:"8056287fda0bbf63a6ab926d7868f26d82bec4e9454faa5a73a1478739db9eca"},
 engineering:{url:"https://norconsult.no/prosjekter/stovner-bad/",checkedAt:"2027-01-02T07:57:26.201Z",digest:"423a7ca56d584ab7aea6f4b2e7ee09b2a86b9a16b0f78897154383f6a07ac795",proof:"Stupebasseng med stupebrett på 3m høyde"},
 guidance:"Stovner bad har et eget stupebasseng. Kommunens aktuelle bilde viser en fast hevet stupestruktur med trapp ved stupebassenget, og anleggets arkitekt beskriver stupetårn. Gjelder fysisk installasjon, ikke høydene på plattformer og sviktbrett, adgang, tillatelse, sikkerhet eller dagens drift. Ny kontroll senest 30. juni 2027."
};
const r=stovnerTower147;
const inventory=[["25-metersbasseng","lap",25],["Stupebasseng","diving",11.5],["Opplæringsbasseng","teaching",12.5],["Familiebasseng","leisure",15.5],["Barnebasseng","leisure",10],["Varmkulp","leisure",undefined],["Kaldkulp","leisure",undefined],["Boblebad","leisure",undefined]];
function exactPools(s){return s.poolCount===undefined&&s.pools?.length===inventory.length&&inventory.every(([name,kind,length])=>s.pools.some(p=>p.name===name&&p.kind===kind&&p.length===length));}
export function applyStovnerTower147(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
    !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
    f.directory!==r.directory||entry.facility.directory!==r.directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
    !exactPools(s)||!exactPools(entry.section)||s.sources.poolMeasurements?.url!==r.url||
    s.amenities.divingTower!==undefined&&!same(s.amenities.divingTower,{available:null})||
    entry.section.amenities.divingTower!==undefined&&!same(entry.section.amenities.divingTower,{available:null}))return false;
 s.amenities.divingTower={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 return true;
}
