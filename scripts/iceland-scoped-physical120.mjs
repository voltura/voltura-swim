import {isDeepStrictEqual} from "node:util";
const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
const tower=(sectionId,destination,url,checkedAt,digest,proof,scope)=>({
  sectionId,destination,url,website:url,checkedAt,digest,poolNames:[],scopedPhysical120:true,validTo,until,
  absent:["divingTower"],amenities:{divingTower:proof},
  amenityGuidance:{divingTower:scope+" Enginn sérstakur fastur stökkturn eða stökkpallur er hluti af þessari afmörkuðu heilsulind. Þetta staðfestir ekki aðgengi eða öryggi við sund eða köfun."},
});
export const icelandScopedPhysical120Reviews=[
  // Current owner describes indoor relaxation/hot tub and the complete
  // outdoor terrace with two warm tubs, one cold tub, sauna and steam.
  // Independent exact landlord https://glaesibaer.is/fyrirtaeki/hreyfing-spa/
  // 20:18:00.897Z digest04d236c3feef827100a59de440293799d65aba0a97f94b5809e2a93cf3f869f4.
  // Current independent exact spa at Álfheimum 74:
  // https://guidetoiceland.is/reykjavik-guide/top-spas-in-reykjavik-for-ultimate-relaxation
  // 20:18:01.041Z digestab15e9dfa45db5943a120d4c86786b961279f5f770895fa8ef06e4177afd2bcc.
  tower("is-hreyfing-spa",["Hreyfing Spa","Hreyfing","0000","Hreyfing Spa","Álfheimum 74, 104 Reykjavík","mixed",false],
    "https://www.hreyfing.is/gjafakort/spa-adgangur/","2027-01-01T20:17:59.958Z","02af0e8dd53f64c45351b27a95a47402ae004e18fe3b2f57bec920cdf01d0da5",
    "Úti á veröndinni eru tveir heitir pottar, kaldur pottur, sauna og blautgufa.",
    "Í Hreyfing Spa er slökunarrými, heitur pottur innandyra og tveir heitir pottar og kaldur pottur á veröndinni. Þetta á eingöngu við heilsulindina, ekki líkamsræktarstöðina eða önnur rými Glæsibæjar."),
  // Exact completed spa project independently documented by the architect:
  // https://www.basalt.is/projects/fosshotel-reykholt
  // 20:18:43.233Z digest4878780dafab777e05e9dd1a43c7c72199b5e2fe5f70f6bdc264ec674b06b8aa.
  tower("is-fosshotel-reykholt-spa",["Fosshotel Reykholt – heilsulind","Íslandshótel","3609","Fosshotel Reykholt – heilsulind","Hálsasveitarvegur, 320 Reykholt","mixed",false],
    "https://www.islandshotel.is/hotels-in-iceland/fosshotel-reykholt/spa/","2027-01-01T20:18:43.504Z","7c4f57dcb32bf0ef1fe41e49711d489a942d2fd2f8aa4b3b1d976a0b2f5fe2d7",
    "spa equipped with outdoor hot and cold tubs, a relaxation room, a sauna, a steam bath, a lounge, and a changing room.",
    "Heilsulind Fosshótels Reykholts er með heitum og köldum útipottum, saunu, eimbaði, hvíldarrýmum og búningsklefum. Þetta á eingöngu við heilsulindina, ekki aðra starfsemi hótelsins eða náttúrulaugar á svæðinu."),
];
const byId=new Map(icelandScopedPhysical120Reviews.map(r=>[r.sectionId,r]));
export function recordIcelandScopedPhysical120(section,review,source){
  const pin=byId.get(section.id);
  if(!pin||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||Boolean(section.reservationOnly)!==pin.destination[6]||
      section.website!==pin.website||section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||source.url!==pin.url||
      !(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(pin.until))||
      section.amenities.divingTower!==undefined)return false;
  section.amenities.divingTower={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},validTo:pin.validTo,
    guidance:pin.amenityGuidance.divingTower};
  return true;
}
