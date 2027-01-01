import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// Only the exact prior source-owned records are retired. Restaurant,
// drinks, a private yoga lesson, and ordinary school instruction remain
// available as dated visitor guidance, not unrelated filter positives.
const rule=(sectionId,destination,website,url,checkedAt,digest,poolNames,field,priorAt,priorGuidance,visitProof,visitLinkTitle,note,extras={})=>({
  sectionId,destination,website,url,checkedAt,digest,poolNames,field,priorAt,priorGuidance,
  scopedCorrection116:true,visitProof,visitLinkTitle,note,...extras,
});
const selar="https://www.vopnafjardarhreppur.is/thjonusta/ithrottir-og-tomstundir/sundlaug";
export const icelandScopedCorrections116=[
  rule("is-hvanndalir-spa",["Hvanndalir Lodge – heilsulind","Hvanndalir Lodge","6250","Hvanndalir Lodge – heilsulind","Aðalgata 14, 625 Ólafsfjörður","mixed",false],
    "https://hvanndalir.is/is/","https://hvanndalir.is/","2027-01-01T19:10:23.149Z","d579e5a31dc79f068cc468902b83b608cdc136180761ad3d069629a58f88aa19",
    [],"cafe","2026-12-31T23:48:18.530Z","Veitingastaður hótelsins býður árstíðabundinn matseðil og tekur við borðapöntunum. Veitingar eru ekki staðfestar innan sjálfrar heilsulindarinnar.",
    "At our restaurant, we offer a seasonal menu","Veitingastaður hótelsins og borðapantanir","Hvanndalir Lodge auglýsir veitingastað hótelsins með árstíðabundnum matseðli og borðapöntunum (1. janúar 2027). Sérstök kaffiaðstaða innan heilsulindarinnar er óstaðfest; athugið opnun og bókun veitingastaðar sérstaklega."),
  rule("is-thingholt-spa",["Þingholt Spa","Center Hotels","0000","Þingholt Spa","Þingholtsstræti 3–5, 101 Reykjavík","indoor",false],
    "https://www.centerhotels.com/is/hotel-thingholt-reykjavik-thingholt-spa","https://www.thingholtbar.com/","2027-01-01T19:10:23.328Z","92cfc2d7d03e74ef12105fa683e518ef11df411c64f35603ae1b5166d66af2c7",
    [],"cafe","2026-12-31T23:48:17.758Z","Þingholt Lounge & Bar er innan sama hótels og býður drykki og léttar veitingar; sérstakt kaffihús innan heilsulindarinnar er ekki staðfest.",
    "Our tasty bites on our bar snack menu","Þingholt Lounge & Bar","Þingholt Lounge & Bar er í sama hóteli og auglýsir kokteila, aðra drykki og léttar barveitingar (1. janúar 2027). Sérstök kaffiaðstaða heilsulindarinnar er óstaðfest; athugið þjónustu barsins sérstaklega."),
  rule("is-sundlaugin-skagastrond",["Sundlaugin Skagaströnd","","5609","Sundlaugin Skagaströnd","Einbúastíg 2, 545 Skagaströnd","outdoor",false],
    "https://www.skagastrond.is/is/thjonusta/sundlaug","https://www.skagastrond.is/is/thjonusta/sundlaug","2027-01-01T19:10:23.666Z","05ff1d16d977b5deee4b66e07c785ac10bf69449eca67dadbb407840c2a1adb7",
    ["Útilaug"],"cafe","2026-12-31T23:47:15.307Z","Sveitarfélagið lýsir hefð fyrir kaffiveitingum í heita pottinum; sérstakt kaffihús er ekki staðfest.",
    "gestum í heita pottinum er færður kaffisopi","Sundlaugin Skagaströnd","Sveitarfélagið lýsir hefð fyrir því að færa gestum kaffisopa í heita pottinum (1. janúar 2027). Þetta er ekki staðfest kaffihús eða trygging fyrir veitingum við hverja heimsókn."),
  rule("is-blue-lagoon-retreat-spa",["Bláa Lónið","","2300","Retreat Spa","Norðurljósavegur 11, 240 Grindavík","mixed",true],
    "https://www.bluelagoon.com/day-visit/retreat-spa","https://www.datocms-assets.com/213834/1795005962-bkl-a4-spawellnessmenu-vef-0926-v2.pdf","2027-01-01T19:10:50.995Z","876288f22f65371a7476b0b7dbcf7b0e6b63909eba223afc9be5405e3006437a",
    ["Retreat Lagoon","Kaldur pottur"],"classes","2027-01-01T01:18:55.586Z","Einkatímar í jóga eru auglýstir í Retreat Spa verðlista fyrir 2027, 60 mínútur fyrir einn eða tvo gesti; fleiri gestir eftir samkomulagi. Bóka þarf sérstaklega. Ekki staðfest almenn hóptímaáætlun eða innifalið í dagsaðgangi.",
    "Private yoga flow","Retreat Spa 2027 – einkatímar í jóga og vellíðan","Retreat Spa auglýsir 60 mínútna einkatíma í jóga fyrir einn eða tvo gesti í vellíðunarverðlista 2027 (bls. 19; staðfest 1. janúar). Fleiri gestir eftir samkomulagi; bóka þarf sérstaklega. Almennir hóptímar og innifalinn aðgangur í dagsmiða eru óstaðfestir.",
    {facilityId:"is-blue-lagoon",pdfPage:19,until:"2028-01-01T00:00:00Z"}),
  // Current municipal school identifies the exact basin and autumn/spring
  // school lessons: https://www.vopnaskoli.is/is/skolinn/husnaedi-og-kennsluskipulag
  // 2027-01-01T19:09:05.755Z ebc4e497f396e0b6e1f5c9b3382839cede361aaa4b955a7106970e1b229c5332.
  rule("is-selarlaug",["Selárlaug","","7502","Selárlaug","Selárdal, 690 Vopnafirði","outdoor",false],
    selar,selar,"2027-01-01T19:13:36.551Z","6783c338b54b50237f2ac2b2af6a912b0ba00badbdd2a22ebde58ea09e6047a2",
    [],"classes","2026-12-10T21:30:00Z",undefined,"Sundkennsla fer fram í sundlauginni að hausti og vori.",
    "Upplýsingar sveitarfélagsins um sundlaug","Sundkennsla Vopnafjarðarskóla fer fram í Selárlaug að hausti og vori samkvæmt núverandi skóla- og sveitarfélagsupplýsingum (1. janúar 2027). Þetta er skólasund, ekki staðfest sundnámskeið eða hópþjálfun fyrir almenning."),
];
const byId=new Map(icelandScopedCorrections116.map(r=>[r.sectionId,r]));
export function recordIcelandScopedCorrection116(section,review,source){
  const pin=byId.get(section.id);
  if(!pin||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||
      Boolean(section.reservationOnly)!==pin.destination[6]||section.website!==pin.website||
      section.poolCount!=null||!Array.isArray(section.pools)||
      !(isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||
        pin.sectionId==="is-selarlaug"&&isDeepStrictEqual(section.pools,[{name:"Sundlaug",length:12.5,width:6}]))||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt)))return false;
  let changed=false;
  const old=section.amenities[pin.field];
  const expected={available:true,source:{url:pin.url,checkedAt:pin.priorAt}};
  if(pin.priorGuidance!==undefined)expected.guidance=pin.priorGuidance;
  // Exact original receipt or its same-source, same-shape recheck before
  // this observed edition. A newer/different independent proof is retained.
  if(old?.source?.url===pin.url&&Date.parse(old.source.checkedAt)>=Date.parse(pin.priorAt)&&
      Date.parse(old.source.checkedAt)<=Date.parse(pin.checkedAt)){
    expected.source.checkedAt=old.source.checkedAt;
    if(isDeepStrictEqual(old,expected)){section.amenities[pin.field]={available:null};changed=true;}
  }
  if(Array.isArray(section.visit?.notes)&&Array.isArray(section.visit?.links)){
    if(!section.visit.notes.includes(pin.note)){section.visit.notes.push(pin.note);changed=true;}
    if(!section.visit.links.some(l=>l.url===pin.url)){section.visit.links.push({title:pin.visitLinkTitle,url:pin.url});changed=true;}
  }
  return changed;
}


// The reviewed seed is deliberately immutable. Do not copy its one
// obsolete school-instruction classification back over the runtime
// correction later in applyReviewedSections. Independent receipts and
// every other seeded value retain normal merge semantics.
export function skipSelarlaugSchoolSeedClass(market,facility,section,entry,key,amenity,checkedAt){
  const pin=byId.get("is-selarlaug");
  return market==="is"&&key==="classes"&&section.id===pin.sectionId&&
    isDeepStrictEqual(amenity,{available:true,source:{url:pin.url,checkedAt:pin.priorAt}})&&
    isNordicReviewDestination(market,facility,section,entry,pin,checkedAt);
}
