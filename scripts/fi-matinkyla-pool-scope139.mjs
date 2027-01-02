import {isDeepStrictEqual} from "node:util";
import {dateIn} from "./finnish-pool-hours-shared.mjs";

const id="fi-matinkylan-uimahalli";
const url="https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/matinkylan-uimahalli";
const ref=(url,checkedAt)=>({url,checkedAt});
const source=ref(url,"2027-01-02T04:33:07.685Z");
const entry={sectionId:id,...source,digest:"439a701d688854ab6641f18acbc5dd74129cc42d00b4d68364a2ff991213d779",matinkylaPoolScope139:true,positiveProofThrough:"2027-06-30"};
// The current owner and completed 2022 technical account name exactly five.
// LIPAS606243 native 2 Jan 04:34:37.246Z SHA
// b8dce54f03b8d17fcf5ba02f0f78d6a085a21880100fe43f30c05dd8904512e6
// lists those same five in infoFi, but its administrative count is four
// and its second length metadata is 6m without a named mapping. Do not
// assign those dimensions or manufacture a sixth basin. Keep the prior
// LIPAS facts receipt and the current main-basin independent lane/temp proof.
const formerFacts=ref("https://api.lipas.fi/v1/sports-places/606243","2026-12-07T17:43:22.149Z");
const priorMainProof=ref(url,"2026-12-30T04:21:31.854Z");
const formerPools=[
  {name:"Pääallas",length:50,kind:"lap",lanes:8,lanesSource:priorMainProof,temperature:[27,27],temperatureSource:priorMainProof},
  {name:"Allas 2",length:6}
];
const note="Espoon kaupungin nykyisessä allasluettelossa on viisi allasta. LIPASin aiempaa nimeämätöntä 6 metrin allasmerkintää ei ole yksiselitteisesti kohdistettu kaupungin nimeämiin altaisiin; merkinnästä ei ole päätelty erillistä kuudetta allasta. Kahluu- ja kylmävesialtaan pituutta ei ole vahvistettu.";

export function withMatinkylaPoolScope139(review){
  return review.section===id?{...review,entries:[...review.entries,entry]}:review;
}
export function recordMatinkylaPoolScope139(section,review,checkedAt){
  if(!isDeepStrictEqual(review,entry)||section.id!==id||section.name!=="Matinkylän uimahalli"||
      section.website!==url||section.address!=="Tynnyritie 6, 02230 Espoo"||section.environment!=="indoor"||
      Boolean(section.reservationOnly)||section.poolCount!==undefined||
      !isDeepStrictEqual(section.sources?.facts,formerFacts)||
      (section.sources?.poolMeasurements&&!isDeepStrictEqual(section.sources.poolMeasurements,source))||
      !isDeepStrictEqual(section.pools,formerPools)||
      !(Date.parse(checkedAt)>=Date.parse(source.checkedAt))||dateIn({checkedAt})>"2027-06-30")return false;
  section.pools=[
    {...structuredClone(section.pools[0]),name:"Iso allas"},
    {name:"Opetusallas 14×10 m",kind:"teaching",length:14,temperature:[31,31],temperatureSource:structuredClone(source)},
    {name:"Monitoimi- ja kuntoutusallas 15×10 m",kind:"leisure",length:15,temperature:[32,33],temperatureSource:structuredClone(source)},
    {name:"Kahluuallas",kind:"leisure",temperature:[31,31],temperatureSource:structuredClone(source)},
    {name:"Kylmävesiallas",kind:"leisure",temperature:[8,8],temperatureSource:structuredClone(source)}
  ];
  section.sources.poolMeasurements=structuredClone(source);
  if(Array.isArray(section.visit?.notes)&&!section.visit.notes.includes(note))section.visit.notes.push(note);
  return true;
}
