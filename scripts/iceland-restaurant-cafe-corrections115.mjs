import {isDeepStrictEqual} from "node:util";

// Restaurant/bar service elsewhere at a hotel is not proof of a café at
// the bathing destination. Keep the actual service and link in the
// visitor guidance; retire only the exact old source-owned classification.
const rule=(sectionId,destination,website,url,checkedAt,digest,priorFrom,priorGuidance,visitProof,visitLinkTitle,note)=>({
  sectionId,destination,website,url,checkedAt,digest,priorFrom,priorGuidance,
  restaurantCafeCorrection115:true,visitProof,visitLinkTitle,note,
});
export const icelandRestaurantCafeCorrections115=[
  rule("is-skalakot-spa",["Skálakot – heilsulind","Skálakot Manor Hotel","8613","Skálakot – heilsulind","Skálakoti, 861 Hvolsvöllur","indoor",false],
    "https://skalakot.is/spa/","https://skalakot.is/restaurant/","2027-01-01T18:52:09.397Z","0f4dea1dab8ee68860d27317bc44aff08dd56835878c840896105b7e207bcc88",
    "2026-12-31T23:48:28.678Z","Veitingastaður á Skálakoti birtir hádegis- og kvöldverðarmatseðil. Veitingar eru ekki staðfestar innan sjálfrar heilsulindarinnar.",
    "Lunch Menu Dinner Menu","Veitingastaður Skálakots","Skálakot birtir hádegis- og kvöldverðarmatseðil veitingastaðar hótelsins (1. janúar 2027). Sérstök kaffiaðstaða innan heilsulindarinnar er óstaðfest; athugið opnun og bókun veitingastaðar sérstaklega."),
  // The separate current hotel page confirms the winter break:
  // https://www.islandshotel.is/hotels-in-iceland/fosshotel-reykholt/
  // 2027-01-01T18:52:10.235Z 49ee489b534cf0d032bc673e7b98946cc3289e7356f5db7ffd058cb3ff4151fe
  rule("is-fosshotel-reykholt-spa",["Fosshotel Reykholt – heilsulind","Íslandshótel","3609","Fosshotel Reykholt – heilsulind","Hálsasveitarvegur, 320 Reykholt","mixed",false],
    "https://www.islandshotel.is/hotels-in-iceland/fosshotel-reykholt/spa/","https://www.islandshotel.is/hotels-in-iceland/fosshotel-reykholt/restaurant/","2027-01-01T18:52:10.110Z","aad98ad330a05ea850789385fe1650936046599cdb685cd669d3ee8b9d190296",
    "2026-12-31T23:48:17.927Z","Veitingastaður og bar eru á Fosshotel Reykholti; ekki innifalið í aðgangi að heilsulind. Hótelið hefur tilkynnt vetrarhlé til 20. janúar 2027; staðfestið opnun fyrir heimsókn.",
    "Book a table","Veitingastaður og bar hótelsins","Fosshotel Reykholt auglýsir veitingastað og bar hótelsins (1. janúar 2027), ekki innifalið í aðgangi að heilsulind. Sérstök kaffiaðstaða heilsulindarinnar er óstaðfest. Hótelið hefur tilkynnt vetrarhlé til 20. janúar 2027; staðfestið opnun fyrir heimsókn."),
  rule("is-riverside-spa-selfoss",["Riverside Spa","Hótel Selfoss","8200","Riverside Spa","Eyravegur 2, 800 Selfoss","indoor",true],
    "https://www.hotelselfoss.is/is/spa","https://www.hotelselfoss.is/food","2027-01-01T18:52:10.427Z","bb00534fe2fc8455b4e8eb9c3311f09289857d0469660117a28ae21b3cf316b3",
    "2026-12-12T10:56:12.482Z",undefined,"Ós Restaurant warmly welcomes all guests","Ós Restaurant – Hótel Selfoss","Hótel Selfoss auglýsir Ós Restaurant, opinn einnig öðrum en hótelgestum, með hádegis- og kvöldverði (1. janúar 2027). Sérstök kaffiaðstaða í heilsulindinni er óstaðfest; opnun og bókun veitingastaðar eru aðskilin frá heilsulind."),
  // 127 prior exact restaurant-only receipt came from the Icelandic
  // restaurant page. Current English owner explicitly describes seasonal
  // hotel restaurant closure and lists coffee/tea in that restaurant.
  // The bathing structure is separately described by owner natural-pools
  // and current independent visitor account (see Gvendarlaug gym127).
  {
    ...rule("is-gvendarlaug",["Gvendarlaug í Bjarnarfirði","","4902","Gvendarlaug í Bjarnarfirði","Bjarnarfirði, 510 Hólmavík","outdoor",false],
      "https://laugarholl.is/is/sundlaug","https://laugarholl.is/restaurant","2027-01-01T22:49:59.369Z","c8be16fc99b51e4daaf209b4d67165177cf91ab0ab798041a5d8a1a3f6119fbc",
      "2026-12-12T09:48:29.983Z",undefined,"The restaurant is closed throughout the off season or from 1st October to 30th April.","Veitingastaður Hótels Laugarhóls","Á Hóteli Laugarhóli er veitingastaður með morgun- og kvöldverði; kaffi, te og aðrir drykkir eru á veitingamatseðli. Ensk síða hótelsins (skoðuð 1. janúar 2027) segir veitingastað lokaðan 1. október–30. apríl. Sérstök kaffiaðstaða við Gvendarlaug er óstaðfest; staðfestið veitingaþjónustu sérstaklega."),
    priorUrl:"https://laugarholl.is/is/veitingastadur",
    poolNames:["25 m laug","Náttúrulaug og vaðlaug fyrir börn"],
  },

  // 127 exact old Icelandic restaurant-only receipt; current owner English
  // separately names meals in the converted old barn. Do not equate this
  // with dedicated cafe service in the greenhouse pool or outdoor baths.
  {
    ...rule("is-heydalur",["Heydalur","","4803","Heydalur","Mjóafirði, 401 Ísafirði (dreifbýli)","mixed",false],
      "https://www.heydalur.is/","https://www.heydalur.is/en/restaurant","2027-01-01T22:54:09.747Z","8400e6a938dcdd1af3e1be8ae5591f75e79099d632ff7a42974db6b23560e815",
      "2026-12-12T09:48:29.983Z",undefined,"The old barn has been reconstructed as a hall with a restaurant","Veitingastaður Heydals","Á Hóteli Heydal er veitingastaður í gömlu hlöðunni þar sem matseðill er birtur (skoðað 1. janúar 2027). Bar og veitingar eru aðskilin frá sundlaug í gróðurhúsi og heitum pottum. Sérstök kaffiaðstaða á baðsvæðinu er óstaðfest; staðfestið opnun og þjónustu veitingastaðar sérstaklega."),
    priorUrl:"https://www.heydalur.is/is/restaurant",
    poolNames:["Sundlaug í gróðurhúsi","Galtarhryggslaug (náttúrulaug)"],
  },

  // 131 standalone Kría: current exact operator confirms water and snacks
  // on the outdoor area, not dedicated cafe service. Preserve refreshments,
  // outdoor rest, exact standalone cabin and all independent future facts.
  rule("is-kria-fargufa",["Kría fargufa","Kría fargufa","0000","Kría fargufa","Við bryggjuna í Gufunesi, 112 Reykjavík","mixed",true],
    "https://www.kriafargufa.is/","https://www.kriafargufa.is/","2027-01-02T01:16:03.080Z","5354ba4094c4a6a6ce9e98c7b4f9dc65e6368e66fc3f4426c3bcc993db5a649d",
    "2026-12-31T23:51:38.889Z","Vatn og snarl eru í boði fyrir gesti á útisvæði Kríu fargufu. Sérstakt kaffihús er ekki staðfest.",
    "Á útisvæði Kríunnar eru útistólar og þar er vatn og snarl í boði fyrir gestina.","Upplýsingar Kríu fargufu um aðstöðu","Vatn og snarl eru í boði fyrir gesti á útisvæði Kríu fargufu samkvæmt rekstraraðila (2. janúar 2027). Sérstök kaffiaðstaða eða kaffisala er óstaðfest; þetta eru veitingar fyrir gufugesti, ekki staðfest kaffihús."),

];
const byId=new Map(icelandRestaurantCafeCorrections115.map(r=>[r.sectionId,r]));
export function recordIcelandRestaurantCafeCorrection115(section,review,source){
  const pin=byId.get(section.id);
  if(!pin||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||
      Boolean(section.reservationOnly)!==pin.destination[6]||section.website!==pin.website||
      section.poolCount!=null||!Array.isArray(section.pools)||!isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames??[])||source.url!==pin.url||
      !(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt)))return false;
  let changed=false;
  const old=section.amenities.cafe;
  const priorUrl=pin.priorUrl??pin.url;
  if(old?.source?.url===priorUrl&&Date.parse(old.source.checkedAt)>=Date.parse(pin.priorFrom)&&
      Date.parse(old.source.checkedAt)<=Date.parse(pin.checkedAt)){
    // Only the reviewed source-owned positive pattern is retired, never
    // a separate owner, newer evidence or independent contrary receipt.
    const expected={available:true,source:{url:priorUrl,checkedAt:old.source.checkedAt}};
    if(pin.priorGuidance!==undefined)expected.guidance=pin.priorGuidance;
    if(isDeepStrictEqual(old,expected)){section.amenities.cafe={available:null};changed=true;}
  }
  if(Array.isArray(section.visit?.notes)&&Array.isArray(section.visit?.links)){
    if(!section.visit.notes.includes(pin.note)){section.visit.notes.push(pin.note);changed=true;}
    if(!section.visit.links.some(l=>l.url===pin.url)){section.visit.links.push({title:pin.visitLinkTitle,url:pin.url});changed=true;}
  }
  return changed;
}
