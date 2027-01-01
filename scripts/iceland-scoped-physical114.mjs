import {isDeepStrictEqual} from "node:util";

const old=(url,date="2026-12-10T21:30:00.000Z")=>({available:null,source:{url,checkedAt:date}});
const blank={available:null};
const review=(sectionId,destination,website,url,checkedAt,digest,poolNames,prior,proof,scope)=>({
  sectionId,destination,website,url,checkedAt,digest,poolNames,prior,
  scopedPhysical114:true,validTo:"2027-06-30",until:"2027-07-01T00:00:00Z",
  absent:Object.keys(prior),amenities:Object.fromEntries(Object.keys(prior).map(key=>[key,proof])),
  amenityGuidance:Object.fromEntries(Object.keys(prior).map(key=>[key,scope+" "+({
    gym:"Enginn sérstakur líkamsræktarsalur er hluti af þessari baðaðstöðu.",
    cafe:"Ekkert sérstakt kaffihús er hluti af þessari baðaðstöðu.",
    sauna:"Engin sérstök sána er hluti af þessari baðaðstöðu.",
  })[key]])),
});

export const icelandScopedPhysical114Reviews=[
  // Entire completed site: current operator visitor services plus
  // independent architecture/interior/landscape and engineering:
  // https://www.basalt.is/projects/geosea
  // 2027-01-01T18:35:02.087Z a9b64799883b48796da9324219b70716711c9308ee2043578fe522f861733122
  // https://verkis.com/projects/buildings/sea-bath-in-husavik/
  // 2027-01-01T18:35:02.658Z 2b5f9ead571b2773d718daa6877f1e33a6c62a8b2d5412dc99269682f2092bf6
  // Built 600m² service building and 500m² outdoor bathing area.
  review("is-geosea",["GeoSea Sjóböð","","6100","GeoSea Sjóböð","Vitaslóð 1, 640 Húsavík","indoor",false],
    "https://www.geosea.is/","https://www.geosea.is/en","2027-01-01T18:35:01.903Z","479ad3c07da43217f199bc9abe6a82993172eb232b6b7e35ea1f6c6729ba8283",
    ["Sjóböð"],{gym:old("https://www.geosea.is/")},"We also have a special dining area where you can enjoy refreshments in a cozy bathrobe.",
    "GeoSea er sjóbaðstaður á Húsavíkurhöfða, með baðlaugum, gufubaði, búnings- og sturtuaðstöðu, lónsbar og veitingaaðstöðu. Þetta á aðeins við byggða og auglýsta baðaðstöðuna, ekki aðra útivist í Húsavík."),
  // Current owner complete FAQ corroborated by the actual completed spa
  // consultant's post-opening description of its dedicated spaces:
  // https://europeanspamagazine.com/reykjabod-hot-springs-opens-with-new-thermal-journey/
  // 2027-01-01T18:35:05.598Z 9294287cac25863bda88fb533be5eca32daef617e6f79286f880a51026b494b6
  review("is-reykjabod",["Reykjaböð","Reykjaböð","8717","Reykjaböð","Reykjadalur, 810 Hveragerði","mixed",false],
    "https://reykjabod.is/","https://reykjabod.is/faq","2027-01-01T18:35:04.629Z","83e768cdff7a7cb70464ac486a8b6288e03f87ea0fe1ec44b26081f1031adf0e",
    ["Baðlón (~900 m²)","Kaldur pottur (~12 °C)","Kaldur pottur (~5 °C)"],{gym:old("https://reykjabod.is/about","2026-12-10T22:30:00.000Z")},
    "What facilities are available at the lagoon",
    "Reykjaböð við upphaf Reykjadals eru baðlón, sánur, kaldir pottar og Kneipp laug, búningsaðstaða, veitingastaður og sérstakt baðhús með meðferðar- og hvíldarrýmum. Þetta á aðeins við auglýsta baðaðstöðuna, ekki göngusvæðið, nærliggjandi þjónustu eða framtíðarhúsnæði."),
  // Explicit current hotel operator and architect place the gym in the
  // separate planned hotel, not existing day baths. Hotel opening late2027
  // is a plan only. The currently completed baths are independently
  // described by their entire landscape/interior architect and regional DMO:
  // https://www.basalt.is/projects/forest-lagoon-hotel
  // 2027-01-01T18:36:02.741Z df8f1482c25145f847dabce1c2854add5ab10ec78182b0d53534a27afe062eb2
  // https://www.basalt.is/projects/forest-lagoon
  // 2027-01-01T18:36:03.221Z 4a2bb31d5ac13147ff5215870ba8f91e1905464a27fc98099beea05ce9888265
  // https://www.northiceland.is/en/experiences/bathing-wellness/wellness-spa/forest-lagoon
  // 2027-01-01T18:36:03.512Z aeaaf73af8b0508e9cc56c094b5ee7afdd8aa4d7bc02e7b09288baade0029314
  review("is-skogarbod",["Skógarböðin","","6513","Skógarböðin","Skógarböðum, 605 Akureyri (dreifbýli)","mixed",false],
    "https://www.forestlagoon.is/","https://www.forestlagoon.is/hotel","2027-01-01T18:36:02.960Z","965c48abe8e8e66cd9337991997e529fad844ce5e1459c50f966aeceee058b09",
    ["Stærri laug (530 m²)","Minni laug (330 m²)","Kaldur pottur"],{gym:old("https://www.forestlagoon.is/")},
    "Opening in late 2027, Forest Lagoon Hotel will bring together",
    "Í núverandi almennum Skógarböðum eru baðlón, kaldur pottur, sána og veitingaaðstaða. Fyrirhugað nýtt Forest Lagoon Hotel, sem rekstraraðili áætlar að opni seint 2027, er auglýst með sérstakri líkamsræktaraðstöðu. Opnun hótelsins og aðgangur að þeirri aðstöðu eru ekki staðfest; þetta á aðeins við núverandi baðstað."),
  // Current owner explicitly describes all three pools and visitor
  // service building. Independent authorized destination/physical record:
  // https://www.ferdalag.is/is/thjonusta/secret-lagoon
  // 2027-01-01T18:36:22.142Z e57e02de1161e98ccde5d01506dbd0134f762f44ce0876db68104b3c839ea347
  // https://laug.is/laug/secret-lagoon
  // 2027-01-01T18:36:22.360Z adc565e4899a6865ee701789efc15c70e996fdf1e947514d5a9016623cc6bd06
  // https://guidetoiceland.is/travel-iceland/drive/secret-lagoon
  // 2027-01-01T18:36:22.504Z 5aaa50d21bf4e551b21f5e61717af374098bfd515ac7228c88d0f3e8b8b6354e
  review("is-secret-lagoon",["Secret Lagoon","","8710","Secret Lagoon","Hvammsvegi, 845 Flúðum","outdoor",false],
    "https://secretlagoon.is/","https://secretlagoon.is/contact-us/","2027-01-01T18:36:21.799Z","e6e456212efcc0f4e7de72601a109c5bcf88c5578dba14f144c84e128307ea69",
    ["Main pool (Gamla Laugin, 1891, 38-40 °C)","Warm paddling pool","Cold pool"],{gym:old("https://secretlagoon.is/","2026-12-10T22:30:00.000Z")},
    "Secret Lagoon provides indoor changing rooms with lockers and keys.",
    "Gamla laugin við Flúðir er náttúrubaðstaður með þremur laugum, þjónustuhúsi með búnings- og sturtuaðstöðu og kaffiaðstöðu. Nálæg gisting er sérstök þjónusta. Þetta á aðeins við almennu baðaðstöðuna."),
  // Current municipal exact two baths and current independent Oct9 2026
  // profile explicitly states the facilities are minimal apart from the
  // changing room. Independent historic physical record matches location
  // and small changing hut, not a homonymous spring on Strandir.
  // https://www.vesturbyggd.is/mannlif/utivist/heitar-laugar/
  // 2027-01-01T18:37:25.164Z 43462baf0938c1bfafdcf059687d6b17cac9971cd6acebdb374681e09697f07d
  // https://www.islandihnotskurn.is/place/reykjafjardarlaug-steypt
  // 2027-01-01T18:37:28.222Z e5b90b8c8eb6a856acbb50f481a6294af2b98f524994941fccacecea0a4981f0
  review("is-reykjafjardarlaug",["Reykjafjarðarlaug","","4604","Reykjafjarðarlaug","Bíldudalsvegur, 465 Bíldudal","outdoor",false],
    "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/sumarid-i-vesturbyggd/","https://guidetoiceland.is/travel-iceland/drive/reykjafjardarlaug",
    "2027-01-01T18:37:27.676Z","fbcf126d2920b6bde46b301b58760fc1dde5b3156afc460fd996f0f11217e324",
    ["20 m laug","Náttúrulaugin ofan við sundlaugina"],{gym:blank,cafe:undefined,sauna:blank},
    "Facilities are minimal besides the changing room next to the pool.",
    "Í Reykjafirði við Arnarfjörð er steinsteypt sundlaug og náttúrulaug ofan við hana, með einföldum búningskofa við laugina. Þetta á aðeins við þennan afskekkta baðstað, ekki aðra þjónustu, og staðfestir ekki aðgengi, veður, opnun eða öryggi."),
];
const byId=new Map(icelandScopedPhysical114Reviews.map(r=>[r.sectionId,r]));
export function recordIcelandScopedPhysical114(section,review,source){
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
