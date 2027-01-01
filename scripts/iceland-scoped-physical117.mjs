import {isDeepStrictEqual} from "node:util";
import {icelandScopedPhysical109Reviews} from "./iceland-scoped-physical109.mjs";
import {icelandScopedPhysical110Reviews} from "./iceland-scoped-physical110.mjs";

const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
const towerScopes={
  "is-hrunalaug":"Hrunalaug er þrjár náttúrulaugar með eldra blygðunarhúsi og nýrri búnings- og sturtuaðstöðu. Þetta á eingöngu við þessa baðaðstöðu, ekki nærliggjandi land.",
  "is-hveravellir":"Heita náttúrulaugin á Hveravöllum er afmörkuð baðaðstaða við þjónustusvæðið. Þetta á ekki við skála, tjaldsvæði eða aðra starfsemi á hálendinu.",
  "is-giljabodin":"Giljaböðin eru tvær jarðhitalaugar í gljúfri með litlu búningshúsi. Þetta á aðeins við bókuðu baðaðstöðuna, ekki Húsafell eða náttúru umhverfis.",
  "is-hoffellsbod":"Hoffellsböð eru jarðhitapottar í sérstakri baðaðstöðu. Þetta á ekki við aðra aðstöðu gistiheimilisins eða útivist.",
  "is-gudlaug":"Guðlaug er á þremur hæðum: útsýnispallur efst, heit setlaug á miðhæð og grunn laug neðst. Útsýnispallurinn er ekki sérstakur stökkturn. Þetta á aðeins við Guðlaug, ekki fjöruna.",
};
const guidance=scope=>scope+" Enginn fastur stökkturn eða stökkpallur er hluti af þessari baðaðstöðu. Þetta staðfestir ekki aðgengi eða öryggi við sund eða köfun.";
const tower=(sectionId,destination,website,url,checkedAt,digest,poolNames,proof,scope)=>({
  sectionId,destination,website,url,checkedAt,digest,poolNames,scopedPhysical117:true,
  validTo,until,absent:["divingTower"],amenities:{divingTower:proof},
  amenityGuidance:{divingTower:guidance(scope)},
});
export const icelandScopedPhysical117Reviews=[
  // Reuse the exact current owner and independently corroborated complete
  // physical inventories already reviewed on January 1; never restamp them.
  ...[...icelandScopedPhysical109Reviews,...icelandScopedPhysical110Reviews]
    .filter(r=>Object.hasOwn(towerScopes,r.sectionId))
    .map(r=>tower(r.sectionId,r.destination,r.website,r.url,r.checkedAt,r.digest,r.poolNames,
      Object.values(r.amenities)[0],towerScopes[r.sectionId])),
  // Current owner 2027-01-01T19:23:11.369Z ec8e7c775b7a1655dc66618185e13a7e0ce80bd5eabc38c702658a5148c1c8bb;
  // independently British Airways exact same address complete two-tub scope
  // https://www.britishairways.com/en-us/destinations/hotel-information/Reykjavik/CenterHotel-Midgardur/IS-REK-9585821
  // 19:23:11.627Z 0c44f421f9c788537bc71557561120f5e22bd48c4126631ffed698579aa318ed.
  // Municipal visitor listing independently describes the two tubs and exact spa.
  tower("is-midgardur-spa",["Miðgarður Spa","Center Hotels","0000","Miðgarður Spa","Laugavegur 120, 105 Reykjavík","mixed",true],
    "https://www.centerhotels.com/en/hotel-midgardur-reykjavik-midgardur-spa","https://visitreykjavik.is/service/midgardur-spa",
    "2027-01-01T19:23:11.811Z","5c0cc6204e7d8be23fb2519e9609857a58c4f0ee83540ba4e5491e55ab75b7ef",[],
    "it boasts an indoor hot tub, sauna, cold shower","Miðgarður Spa er heilsulind með tveimur heitum pottum, innandyra og í lokuðum garði, og saunu og líkamsrækt. Þetta á eingöngu við heilsulindina."),
  // Current exact owner and two independently published same Ísafold
  // Spa inventories. https://visitorsguide.is/isafold-spa/ 19:23:50.163Z
  // fdcfd1ed6f32619041d70859b7303d8b6bcd98e104017b4af40ee763686af9a5;
  // https://www.spaclub.co/spas/isafold-spa-at-thingholt-by-center-hotels/16184/about
  // 19:23:50.449Z 447501bec9b395389c1a5e09bf7c0ae029a5e7491c3ebc6dec3f956472107f61.
  tower("is-thingholt-spa",["Þingholt Spa","Center Hotels","0000","Þingholt Spa","Þingholtsstræti 3–5, 101 Reykjavík","indoor",false],
    "https://www.centerhotels.com/is/hotel-thingholt-reykjavik-thingholt-spa","https://www.centerhotels.com/is/hotel-thingholt-reykjavik-thingholt-spa",
    "2027-01-01T19:23:39.743Z","c44bb2242cfe1c92fec02d37159e1a7e2068b1f42293e08a909e22fbf46ba18b",[],
    "Rúmgóður heitur pottur ásamt gufubaði","Þingholt Spa (Ísafold Spa) er með einum rúmgóðum heitum potti, gufubaði, hvíldarrými og meðferðaraðstöðu. Þetta á eingöngu við heilsulindina."),
  // Current owner and independent exact spa visitor inventory:
  // https://emergingdestinations.com/pamper-your-mind-body-soul-in-reykjavik/
  // 19:23:42.599Z bf2eead65b06257033cbd884872524a05192f729bcb986bdcda94bd0db915660.
  tower("is-silfra-spa",["Silfra Spa","Hótel Ísland","0000","Silfra Spa","Ármúli 9, 108 Reykjavík","indoor",false],
    "https://www.hotelisland.is/hours-prices-silfraspa","https://www.hotelisland.is/hours-prices-silfraspa",
    "2027-01-01T19:23:41.109Z","5defa14b876c17091ccf6a80f352dabc6570cf2d94950406215528762b0a567f",["Flotlaug"],
    "hot tub, a cold tub and a floating pool","Silfra Spa er með heitum potti, köldum potti og flotlaug, auk saunu og líkamsræktar. Þetta á eingöngu við Silfra Spa en ekki aðrar sundlaugar í nágrenninu."),
  // Issued licence 27 March 2025 valid 12 years, exact same Ennisbraut 11
  // already pinned in iceland-operator-reviews. Municipal 2020 brochure p29
  // names upper floor of pool building. Municipal June 2026 active event:
  // https://www.snb.is/is/frettir/kraftur-i-snaefellsbae-um-helgina-tvo-aflraunamot-i-olafsvik
  // 19:34:09.906Z f0ddb1515a39f2ee89d4171b75e829b917601f8bee2aec554e2043cff3419679.
  // September 2026 municipal equipment-room activity further confirms
  // physical continuity; the specific teaching dates are past.
  {
    sectionId:"is-sundlaug-olafsvikur",destination:["Sundlaug Ólafsvíkur","","3714","Sundlaug Ólafsvíkur","Ennisbraut 11, 355 Ólafsvík","mixed",false],
    website:"https://www.snb.is/is/thjonusta/ithrottir-og-tomstundir/sundlaugar/sundlaug-snaefellsbaejar",
    url:"https://www.snb.is/static/files/ymislegt/ithrottavika-evropu-snaefellsbaer-2026-3-.pdf",
    checkedAt:"2027-01-01T19:35:15.842Z",digest:"8f5bef0ca3e157e7803e1db548fa29704b0788cbf4f1cfad220ee08b08b5dea3",pdfPage:1,
    poolNames:["25 m innilaug","Vaðlaug með barnarennibraut"],scopedPhysical117:true,validTo,until,
    prior:{gym:{available:null}},amenities:{gym:"Sólarsport verður með fría kennslu í tækjasal"},
    amenityGuidance:{gym:"Sjálfstæða líkamsræktarstöðin Sólarsport er skráð á Ennisbraut 11 í sama húsi og sundlaugin; útgefið starfsleyfi 2025 og tækjasalur nefndur í dagskrá sveitarfélagsins í september 2026. Staðfestið opnun og gjald hjá Sólarsport; aðgangur í sundmiða eða framboð hóptíma er ekki staðfest."},
  },
];
const byId=new Map(icelandScopedPhysical117Reviews.map(r=>[r.sectionId,r]));
export function recordIcelandScopedPhysical117(section,review,source){
  const pin=byId.get(section.id);
  if(!pin||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||
      Boolean(section.reservationOnly)!==pin.destination[6]||section.website!==pin.website||
      section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(pin.until)))return false;
  const [field]=Object.keys(pin.amenities);
  if(!isDeepStrictEqual(section.amenities[field],pin.prior?.[field]))return false;
  section.amenities[field]={available:!pin.absent?.includes(field),source:{url:pin.url,checkedAt:pin.checkedAt},
    validTo:pin.validTo,guidance:pin.amenityGuidance[field]};
  return true;
}

// This current exact municipality wording documents possible coffee or
// juice in the hot pot, not a dedicated cafe. Retire only the two linked
// former source-owned receipt shapes; preserve independent cafe evidence.
const stokk="https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundlaug-stokkseyrar";
export const stokkseyriCafeCorrection117={
  sectionId:"is-sundlaugin-stokkseyri",destination:["Sundlaugin Stokkseyri","","8200","Sundlaugin Stokkseyri","Stjörnusteinum 1a, 825 Stokkseyri","outdoor",false],
  website:stokk,url:stokk,checkedAt:"2027-01-01T19:36:15.488Z",
  digest:"e1a2d784d14ef298509a3979242b8030c95aa07167347f22fffe833345b444ab",
  poolNames:["18 m útilaug","Vaðlaug"],scopedCorrection117:true,
  visitLinkTitle:"Drykkir fyrir sundlaugargesti",
  visitProof:"fá heitt kaffi eða djús í pottinn",
  note:"Sveitarfélagið lýsir því að sundlaugargestir geti átt von á heitu kaffi eða djús í heita pottinum (1. janúar 2027). Sérstakt kaffihús og veitingar við hverja heimsókn eru ekki staðfest.",
};
export function recordStokkseyriCafeCorrection117(section,review,source){
  const pin=stokkseyriCafeCorrection117;
  if(section.id!==pin.sectionId||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||
      Boolean(section.reservationOnly)!==pin.destination[6]||section.website!==pin.website||
      section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt)))return false;
  let changed=false;
  const old=section.amenities.cafe;
  if(old?.source?.url===pin.url&&Date.parse(old.source.checkedAt)>=Date.parse("2026-12-31T15:57:30.000Z")&&
      Date.parse(old.source.checkedAt)<=Date.parse(pin.checkedAt)){
    const expected={available:true,source:{url:pin.url,checkedAt:old.source.checkedAt}};
    const withGuidance={...expected,guidance:"Drykkir/veitingar í boði samkvæmt rekstraraðila; sérstakt kaffihús er ekki staðfest."};
    if(isDeepStrictEqual(old,expected)||isDeepStrictEqual(old,withGuidance)){section.amenities.cafe={available:null};changed=true;}
  }
  if(Array.isArray(section.visit?.notes)&&!section.visit.notes.includes(pin.note)){section.visit.notes.push(pin.note);changed=true;}
  if(Array.isArray(section.visit?.links)&&!section.visit.links.some(l=>l.url===pin.url&&l.title===pin.visitLinkTitle)){
    section.visit.links.push({url:pin.url,title:pin.visitLinkTitle});changed=true;
  }
  return changed;
}
