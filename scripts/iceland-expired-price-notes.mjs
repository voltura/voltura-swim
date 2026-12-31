import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// The operator explicitly announced that prices change at the new year.
// Preserve the historical structured ticket and independently sourced
// admission/window notes; retire only the exact legacy price prose.
const forest={
 sectionId:"is-skogarbod",
 website:"https://www.forestlagoon.is/",
 url:"https://www.forestlagoon.is/is",
 destination:["Skógarböðin","","6513","Skógarböðin","Skógarböðum, 605 Akureyri (dreifbýli)","mixed",false],
 checkedAt:"2026-12-31T12:43:05.397Z",
 digest:"c12244b3e89dbd69d21dc53bfd4ccbf72b90ea70713b126765d75409135a4a76",
 from:"2027-01-01T00:00:00Z",
 proof:"Þrátt fyrir skattahækkunina mun verðskrá okkar um áramót taka lítillegum breytingum, en einungis í samræmi við áður áætlaða vísitöluhækkun.",
 visitSource:{url:"https://www.forestlagoon.is/is/terms-and-conditions",checkedAt:"2026-12-11T12:00:34.028Z"},
};
const replacements=new Map([
 ["Opið daglega 10:00-24:00, úr vatni 23:30; handklæðaleiga 1.400 kr.","Opið daglega 10:00-24:00, úr vatni 23:30; handklæði eru til leigu."],
 ["Warm single admission is 7,490 ISK. Towel rental is 1,400 ISK. Calm and Delight are separate packages.","Calm and Delight are separate packages."],
]);
export function retireExpiredIcelandicPriceNotes(market,facility,section,entry,checkedAt){
 if(market!=="is"||!(Date.parse(checkedAt)>=Date.parse(forest.from))||
   !isNordicReviewDestination(market,facility,section,entry,forest,checkedAt)||
   !same(section.sources?.visit,forest.visitSource)||!Array.isArray(section.visit?.notes))return false;
 let changed=false;
 section.visit.notes=section.visit.notes.map(note=>{
  const replacement=replacements.get(note);if(replacement){changed=true;return replacement;}return note;
 });
 return changed;
}
