import {isDeepStrictEqual} from "node:util";

const review=(sectionId,destination,website,url,checkedAt,digest,poolNames,prior,proof,scope)=>({
  sectionId,destination,website,url,checkedAt,digest,poolNames,prior:{gym:prior},
  scopedPhysical113:true,validTo:"2027-06-30",until:"2027-07-01T00:00:00Z",
  absent:["gym"],amenities:{gym:proof},
  amenityGuidance:{gym:scope+" Enginn sérstakur líkamsræktarsalur er hluti af þessari baðaðstöðu."},
});

export const icelandScopedPhysical113Reviews=[
  // Current owner complete advertised wet/visitor facilities plus whole
  // completed architectural and interior design scope:
  // https://www.designgroupitalia.com/project/vok-baths/
  // 2027-01-01T18:29:25.840Z 7124b90438274570795f4270219a022c1289d6e4c39290fbac59d8db8ca40cab
  // https://www.basalt.is/projects/vok-baths
  // 2027-01-01T18:29:26.012Z 11fbfd855034643d82ec97ded05620b3ff69d6b1444a529b10a7575c00292a39
  review("is-vok-baths",["Vök Baths","","7400","Vök Baths","Vök, við Urriðavatn, 701 Egilsstöðum (dreifbýli)","outdoor",false],
    "https://www.vokbaths.is/","https://www.vokbaths.is/","2027-01-01T18:29:24.892Z","76fcf4f003eba8ffbc589a79795236a6fc17fe9714bc33ab9fb7ff1c26416214",
    ["Floating geothermal pools","On-shore hot pools"],{available:null,source:{url:"https://www.vokbaths.is/",checkedAt:"2026-12-10T21:30:00Z"}},
    "two on shore hot pools, a sauna, cold water spray tunnel, cold plunge",
    "Vök eru baðlaugar við vatnið, með sánu, kaldri aðstöðu, börum og veitingastað. Þetta á aðeins við auglýsta baðaðstöðu, ekki útivist við Urriðavatn."),
  // Current native official complete visitor facility scope and completed
  // expanded July2026 whole project (not prospective construction):
  // https://www.basalt.is/news/earth-lagoon-m%C3%BDvatn-opens-its-expanded-geothermal-spa
  // 2027-01-01T18:30:05.787Z 9b86d49d596560b5289d30d278f7e26d1df353f1ddbe93ad735aa05b6b2ed501
  // https://www.basalt.is/projects/earth-lagoon-myvatn
  // 2027-01-01T18:30:06.034Z b6859e5db201635abea37b13028341ea3c66bd1a2ef48ee859595a5928b6e952
  // https://www.visiticeland.com/things-to-do/earth-lagoon/
  // 2027-01-01T18:30:06.370Z d6c4e518eb6a753fb7af9bb31dbea4508ad16b4268f33cbbefa31a9089bfc1c8
  review("is-myvatn-nature-baths",["Earth Lagoon Mývatn","","6613","Earth Lagoon Mývatn","Jarðbaðshólum, 660 Mývatni","mixed",false],
    "https://www.earthlagoon.is/is","https://www.earthlagoon.is/contact","2027-01-01T18:30:05.472Z","dd668aa8065f82ba7c4552c4bd5b7250faacb9e58c3f77a7c22cf18a7c186e8c",
    ["Lón"],{available:null,source:{url:"https://www.earthlagoon.is/is",checkedAt:"2026-12-10T21:30:00.000Z"}},
    "Our Facilities Everything available to make your visit relaxing and easy.",
    "Í Earth Lagoon eru jarðhitalaugar og ný baðþjónustubygging frá 2026 með búningsklefum, gufu- og hvíldaraðstöðu og veitingaþjónustu. Þetta á aðeins við auglýsta baðaðstöðuna, ekki aðra útivist við Mývatn."),
  // Current owner explicitly completed Aug2026 public bath reconstruction;
  // whole construction confirmed by contractor, separate municipal gym
  // Hverabraut 2 is not private Fontana Hverabraut 1.
  // https://www.esigurdsson.is/frettir/umfangsmiklum-framkvmdum-e-sigursson-vi-laugarvatn-fontana-lokinbsp
  // 2027-01-01T18:31:01.189Z c7344426006f8dd07248c7b536dabbd4451cc7f46fda5be0579dfa2bae72de59
  // https://www.blaskogabyggd.is/is/thjonusta/ithrottir-og-utivist/ithrottamidstodvar-og-sundlaugar-1
  // 2027-01-01T18:31:26.198Z 3145fc81588074be74e9b3d81855fde7178bceef54011d972519a25280cbd07c
  review("is-laugarvatn-fontana",["Laugarvatn Fontana","","8721","Laugarvatn Fontana","Hverabraut 1 Fontana, 840 Laugarvatni","mixed",false],
    "https://fontana.is/","https://fontana.is/is/fontana-reconstruction","2027-01-01T18:31:00.875Z","b41c20e60e470fee88afdde6f46a565449961e63198e837173b78f920d01bb3e",
    ["Baths extending into Laugarvatn lake (interconnected, varied depth/temp)"],{available:null,source:{url:"https://fontana.is/hours-and-prices",checkedAt:"2026-12-10T22:30:00.000Z"}},
    "Ný og endurbætt aðstaða opnaði 1.ágúst.2026",
    "Fontana baðaðstaðan við Hverabraut 1 var endurbyggð og opnuð í ágúst 2026, með laugum, gufu- og sánuaðstöðu, búningsklefum og baðbar. Líkamsrækt Íþróttamiðstöðvar Laugarvatns við Hverabraut 2 er sérstök önnur aðstaða."),
];

const byId=new Map(icelandScopedPhysical113Reviews.map(r=>[r.sectionId,r]));
export function recordIcelandScopedPhysical113(section,review,source){
  const pin=byId.get(section.id);
  if(!pin||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||
      Boolean(section.reservationOnly)!==pin.destination[6]||section.website!==pin.website||
      section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(pin.until)))return false;
  let changed=false;
  for(const key of pin.absent){
    if(!isDeepStrictEqual(section.amenities[key],pin.prior[key]))continue;
    section.amenities[key]={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},
      validTo:pin.validTo,guidance:pin.amenityGuidance[key]};
    changed=true;
  }
  return changed;
}
