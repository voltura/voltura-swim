import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://hafnarfjordur.is/sundlaug/sudurbaejarlaug/",directory="https://laug.is/allar",facts="https://laug.is/laug/sudurbaejarlaug";
export const sudur160={sectionId:"is-sudurbaejarlaug",website,directory,url:website,checkedAt:"2027-01-02T13:55:43.826Z",verifiedAt:"2027-01-02T13:56:30Z",digest:"2668d4853e0ee78389fdbad318f21e113fb7b49ba7b365865805516f6809edf3",destination:["Suðurbæjarlaug","","1400","Suðurbæjarlaug","Hringbraut 77, 220 Hafnarfirði","mixed",false],
 holiday:{url:"https://hafnarfjordur.is/komdu-i-sund-um-hatidarnar-opnunartimar/",checkedAt:"2027-01-02T13:55:45.134Z",digest:"eeb8dd885321f3f1c4df8a7df31d812de4fdacc7d41d7f6c2a7fc0d1f01b46a1"},
 renovation:{url:"https://hafnarfjordur.is/nytt-eimbad-tekid-i-notkun-i-sudurbaejarlaug/",checkedAt:"2027-01-02T13:55:44.787Z",digest:"a823ec595c0f689a7979e3c3067f9a5caca0124f2583c34bd516265161ffc0e5",published:"2024-05-31"},
 programme:{url:"https://ungbarnasunderlu.is/namskeid/",checkedAt:"2027-01-02T13:56:29.516Z",digest:"54794a7843adf7c158a172053a600fad175cc593a40f3531ead170d5fd829ece"},
 harpa:{url:"https://www.sundskolihorpu.is/adstadan",checkedAt:"2027-01-02T13:56:29.756Z",digest:"fe86ae67ba08ac4dcee307b3a67bbe86550d20242afe4043a6dc6af8e4b9fe5e"},
 schedule:{url:"https://www.sundskolihorpu.is/",checkedAt:"2027-01-02T13:56:29.837Z",digest:"4bc335c4e3f6516355592f84109ba59c05f05e8a61e39cd01cce8a83de6ee659"},
 note:"Ungbarnasund Erlu auglýsir sex vikna námskeið í innilaug Suðurbæjarlaugar 12. janúar–16. febrúar 2027, 15.990 kr. fyrir námskeið. Sundskóli Hörpu auglýsir einnig ný námskeið með upphafi 16.–17. janúar 2027. Erla tilgreinir 34–36 °C á námskeiðinu og Harpa segir kennslulaugina hitaða sérstaklega upp í um 34 °C og lokaða almenningi á kennslutímum. Þetta er ekki almennur vatnshiti laugarinnar eða staðfest pláss á námskeiði; athugið skráningu hjá viðkomandi kennara."
};
const grouped={name:"Vaðlaugar",kind:"leisure"},additions=[{name:"Vaðlaug með bunusvepp",kind:"leisure"},{name:"Önnur vaðlaug",kind:"leisure"},...["Heitur pottur 1","Heitur pottur 2","Heitur pottur 3","Kalt kar 1","Kalt kar 2"].map(name=>({name,kind:"leisure"}))];
const main=[["25 m útilaug","lap",25],["Kennslulaug / barnalaug","leisure",null]];
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
const full=[...main,...additions.map(p=>[p.name,p.kind,null])],prior=[...main,[grouped.name,grouped.kind,null]];
function pin(s){return same(s.location,[64.0600139,-21.9622122])&&s.poolCount===undefined&&[facts,website].includes(s.sources?.facts?.url)&&[prior,full].some(p=>same(shape(s),p));}
export function applySudur160(market,f,s,entry,time){
 const r=sudur160,at=Date.parse(time);
 if(market!=="is"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==directory||entry.facility.directory!==directory||!pin(s)||!pin(entry.section))return false;
 const source={url:r.url,checkedAt:r.checkedAt};
 if(s.sources.poolInventory&&!same(s.sources.poolInventory,source))return false;
 let changed=false;
 // A richer prior group may have measurements or independent provenance;
 // never replace that with these generic count labels.
 if(same(shape(s),prior)&&same(s.pools[2],grouped)&&same(entry.section.pools[2],grouped)){s.pools.splice(2,1,...structuredClone(additions));s.sources.poolInventory=source;changed=true;}
 if(at<Date.parse("2027-02-17T00:00:00Z")&&Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(at<Date.parse("2027-02-17T00:00:00Z")&&Array.isArray(s.visit?.links)){
  for(const [url,title] of [[r.programme.url,"Ungbarnasund Erlu – námskeið 2027"],[r.harpa.url,"Sundskóli Hörpu – aðstaðan"]])if(!s.visit.links.some(x=>x.url===url)){s.visit.links.push({url,title});changed=true;}
 }
 return changed;
}
