import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://solrod.dk/fritidsliv/solroed-svoemmehal",url="https://svomforsjov.dk/om-babysvoemning";
export const solroed159={sectionId:"dk-solroed-svoemmehal",website,url,checkedAt:"2027-01-02T13:26:42.612Z",verifiedAt:"2027-01-02T13:26:44Z",digest:"de6a82a97d063786c88e98bd34937e604852b8135c7aa201b90f4092d61c83ae",
 destination:["Solrød Svømmehal","Solrød Kommune","269","Solrød Svømmehal","Tingsryds Alle 27, 2680 Solrød Strand","indoor",false],
 operator:{url:website,checkedAt:"2027-01-02T13:25:11.550Z",digest:"23eab5145b018f591afe02186b4db107151ec9c46a68fe0097529f2e75fcef4f"},
 programme:{url:"https://svomforsjov.dk/cms/TeamOverviewProgramList.aspx",checkedAt:"2027-01-02T13:26:43.006Z",digest:"44df4fd3c6c19a475e33a9f7a4a964c5adf583f8731aaf4d5038abdc6801f9c6",period:"21.08.2026 – 25.06.2027",scope:"Solrød Svømmehal, Varmvandtbassinet"},
 note:"Svøm for Sjov i Solrød angiver 33 °C i baby-/varmtvandsbassinet til foreningens særskilt tilmeldte babysvømning i sæsonen 2026/27 (til 25. juni 2027). Temperaturen ved øvrige badetider er ikke særskilt bekræftet. Kontrollér aktuelle forhold hos hallen.",
};
const shape=[["25 m bassin","lap",25],["Baby- og varmtvandsbassin","leisure",null],["Øvebassin","teaching",null]];
function pin(s){return same(s.location,[55.5293167,12.2127521])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),shape)&&s.pools[0].lanes===6&&s.pools[0].lanesSource?.url===website&&s.pools.every(p=>!p.restricted);}
function vacant(p){return ["temperature","temperatureSource","temperatureMinimum","temperatureMinimumSource","temperatureApproximate","temperatureRangeApproximate"].every(k=>p[k]===undefined);}
export function applySolroed159(market,f,s,entry,time){
 const r=solroed159,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-06-26T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==website+"/priser"||entry.facility.directory!==f.directory||!pin(s)||!pin(entry.section)||!vacant(s.pools[1])||!vacant(entry.section.pools[1]))return false;
 // Keep the separately owned municipal visit/tariff lifecycle intact. The
 // source's annual facts must be recorded before appending this extra note.
 if(s.sources.visit?.url!==website||!Array.isArray(s.visit?.notes)||!Array.isArray(s.visit?.links)||!s.visit.links.some(x=>x.url===website+"/nye-takster-pr-01012027"))return false;
 s.pools[1].temperature=[33,33];s.pools[1].temperatureSource={url:r.url,checkedAt:r.checkedAt};
 if(!s.visit.notes.includes(r.note))s.visit.notes.push(r.note);
 if(!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({url:r.url,title:"Vandtemperatur ved Svøm for Sjovs babyhold"});
 return true;
}
