import reviewedPhotos from "../data/reviewed-photos.json" with { type: "json" };

// Gallery-only licensed images must not fill an empty card cover. Legacy
// collections keep their current cover precedence and empty-section fallback.
const coverEligible = photo => !photo.license || photo.cover !== false;

// The operator's shared gallery places this exact old image under Mantereenpaa,
// not Pitkajarvi. Keep this single correction pinned to both venues' identities
// and to the exact old and correct image URLs; do not strip unrelated photos.
const raumaSaunaSource = "https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/";
const wrongPitkajarviUrl = "https://www.rauma.fi/wp-content/uploads/2024/06/mantereenpaan_sauna_rantaan.jpg";
const correctPitkajarviUrl = "https://www.rauma.fi/wp-content/uploads/2024/06/pitkajarvi-saunasivusta.jpg";

function correctRaumaSaunaPhoto(facility, section, photos, additions) {
  const fix = additions.find(photo => photo.url === correctPitkajarviUrl && photo.source === raumaSaunaSource);
  const wrong = photo => photo.url === wrongPitkajarviUrl && photo.source === raumaSaunaSource;
  if (!fix || facility.municipalityCode !== "684" || facility.id !== "fi-pitkajarven-rantasauna-rauma" ||
      section.id !== facility.id || !photos.some(wrong)) return photos;
  const hasCorrect = photos.some(photo => photo.url === fix.url);
  const hasGoodCover = photos.some(photo => !wrong(photo) && photo.cover);
  const moveCover = !hasGoodCover && photos.some(photo => wrong(photo) && photo.cover);
  if (hasCorrect) return photos.filter(photo => !wrong(photo)).map(photo =>
    moveCover && photo.url === fix.url ? { ...photo, cover: true } : photo);
  let replaced = false;
  return photos.flatMap(photo => {
    if (!wrong(photo)) return [photo];
    if (replaced) return [];
    replaced = true;
    return [{ ...fix, cover: moveCover }];
  });
}

// The municipality's shared sauna page explicitly labels each independent
// photograph with its exact venue and address. The Hietajärvi picture is
// not an alternative view of Himoisten. Keep the separately reviewed cover.
const vehmaaSaunaSource = "https://www.vehmaa.fi/hyvinvointi-ja-vapaa-aika/saunat-ja-uimarannat/";
const wrongHimoistenUrl = "https://www.vehmaa.fi/client/vehmaa/userfiles/hietajarvi-vedesta-kuvattuna-.jpeg";
const correctHimoistenUrl = "https://www.vehmaa.fi/client/vehmaa/userfiles/himoisten-sauna-5.jpeg";
function correctVehmaaSaunaPhoto(facility, section, photos, additions) {
  if (facility.id !== "fi-himoisten-rantasauna-vehmaa" || facility.municipalityCode !== "918" ||
      facility.name !== "Himoisten rantasauna" || facility.operator !== "Himoisten kyläyhdistys ry" ||
      section.id !== facility.id || section.name !== facility.name ||
      section.address !== "Laituritie 27, Vehmaa" || section.website !== vehmaaSaunaSource) return photos;
  const fixed = additions.find(photo => photo.url === correctHimoistenUrl && photo.source === vehmaaSaunaSource);
  const wrong = photo => photo.url === wrongHimoistenUrl && photo.source === vehmaaSaunaSource;
  if (!fixed || !photos.some(wrong)) return photos;
  if (photos.some(photo => photo.url === fixed.url)) return photos.filter(photo => !wrong(photo));
  return [...photos.filter(photo => !wrong(photo)), {...fixed}];
}

// Covers rejected in Leo's 2026-12-13 PR #148 provenance review: the exact
// files do not appear on their claimed source pages, so they must not return
// from a published baseline on refresh. Pinned to section id + exact URL.
const rejectedCoverUrls = new Map([
  ["fi-saariselan-sauna", "https://3efa8cf074.clvaw-cdnwnd.com/95907b044271236e1ca02ad04e9fd0e6/200000444-18f4018f42/700/Sauna-9.jpeg?ph=3efa8cf074"],
  ["fi-kalikan-talviuintipaikka", "https://www.ylane.fi/wp-content/uploads/2020/02/kalikka.jpg"],
  ["fi-kallijarven-avantouintipaikka", "https://www.keminmaa.fi/wp-content/uploads/2026/07/kallijarvi-2.jpg"],
  ["fi-ojutjarven-avantouintipaikka", "https://kauhava.fi/wp-content/uploads/2025/08/Ojutjarvi_juhannus2023.jpg"],
]);

// The shared operator price-page social image depicts Esbjerg, not
// Bramming. The current Destination Vadehavskysten exact venue article
// credits and explicitly labels the verified replacement "Vippe i Bramming
// Svømmehal". Native image read Jan2 reviewed 1024x576, SHA256
// ff4277689c9a999f4a7403571fd48d513ea00c70f068982f44a53853fafa75d4.
// The new sourced image does not replace an independent existing cover.
function matchesBrammingPhoto(facility, section){
  return facility.id === "dk-bramming-svoemmehal" && facility.municipalityCode === "561" &&
      facility.name === "Bramming Svømmehal" && facility.operator === "Svømmestadion Danmark" &&
      section.id === facility.id && section.name === facility.name &&
      section.address === "Idræts Allé 10, 6740 Bramming" &&
      section.website === "https://svdk.dk/priser-bramming/";
}
function stripBrammingCover(facility, section, photos) {
  if (!matchesBrammingPhoto(facility,section)) return photos;
  const rejected = photo => photo.url === "https://svdk.dk/wp-content/uploads/2026/02/486748164_28944603351821424_2974522925731005710_n.jpg" &&
    photo.source === "https://svdk.dk/priser-bramming/";
  return photos.some(rejected) ? photos.filter(photo => !rejected(photo)) : photos;
}

// Exact municipal source pages currently display these named pool photographs.
// Native bytes visually reviewed Jan2 (no generic/advertising image).
// no-revetal-svommehall 768x512 SHA256 864b4178ce3abf308b359ec42d5eaaeb61b9d3ae371ecc9a419dfa25c00de5ac
// no-engerdal-svommehall 700x467 SHA256 24747fe3effd138da844c13f1329d194475d4c04b898c6f84ee90fd372ff492e
// no-as-svommehall 1170x658 SHA256 1976ee4f816106099ff520783c4b240abb1df89c9e918c97f1ae6d404ed371bf
// no-haraldshallen-svommehall 1200x900 SHA256 ea8d8628e652ca4165ab39c3e16cd81d33327cacf407f949c8d295039d50bf0e
// Additional native direct source images visually reviewed Jan2; school exterior explicitly labelled for Lundamo.
// no-nordby-svommehall 1170x658 SHA256 63b553e26ba3aa038b344695472f4d480950cb0496163937ffebf20d47d88353
// no-smola-svommehall 1227x1520 SHA256 ed1f6990a0fc91355eb1963b247f42007337a53feb3acfe446f97414bf9bbf3a
// no-borkenes-svommehall 1170x783 SHA256 820896d171e7c38df597e190bf59492c17e40ec28b702ca92997177b8f5d00a2
// no-lillesand-svommehall 1024x651 SHA256 5516fd3da9e577689f555d3d0e6a479d41acabf4fba4743970e4136bcb80c6ce
// no-bokemoa-svommehall 1500x998 SHA256 ef680d52293e80468dfd272faad733022d7cf64995f1e653313a5aa6762a2ab3
// no-naerbo-symjehall 762x796 SHA256 38ad5d5871cb45f24f23a404f3931fbac3fb8fe2e14084ba5620d922b7103a06
// no-stampen-terapibasseng 1200x800 SHA256 a72473becec0e604f2c472a0d0a3382be1e285f2077fd89e34facb35c7ecf835
// no-lundamo-svommehall 1169x657 SHA256 798c4ace0cc5022a5453936a28f0d1d549043a1672ddcda71f70316118f0aa02
// Nine native direct Finnish owner photos visually checked Jan2.
// fi-santtion-talviuintipaikka-uusikaupunki 800x420 SHA256 5aab3b2dbc1776bb9147ce76814be311ab1324d2b191eb30142ce9fda290c3df
// fi-vasatokan-avantosauna-inari 1600x600 SHA256 d9d1d63cae38a9555315975dfbf50dab4d8d08ee5f48e147d9bfd42e1686a47b
// fi-zoolandian-savusauna-lieto 644x402 SHA256 9a9ac96820d80f218f7c3867a5f5221e0eb39e3c568bcbbb604933735ab488f1
// fi-kallvikin-talviuintipaikka-espoo 4000x2966 SHA256 426cabeaa05fd589c10825b53c36b8896415dfdc47f39ffdc3363cb725d32acf
// fi-haukilahden-talviuintipaikka-espoo 4000x3000 SHA256 9b1adde0b4946b8d392be6c65eb343ef84ec88068daa84e9832927862edef71b
// fi-westendin-talviuintipaikka-espoo 4000x3000 SHA256 fcf78f762a8886cb934250959ea4a060cf92b125ca09edaddb25fb431fa71323
// fi-oittaan-talviuintipaikka-espoo 2667x1620 SHA256 e210d725bc2ef69d42f6fd7a28529eb4fcde8225a79b74c92dccabf3f8eb36de
// fi-matinkylan-talviuintipaikka-espoo 3000x1853 SHA256 1a42ebf175088ffafcae4ac002a99ef8f0e1e66d8813d5febcdbedfe3b347c83
// fi-kuusijarven-talviuimapaikka 1200x630 SHA256 a4ebf90ab7d05feaf02ed71bf9c60fd7824acc3e35e02c5729a58ecc036eccb1
// Höyry operator homepage 800x600 SHA256 e16f7c1d203433967476a863d7751bf92294ec6fbcB301d780619398bd73b4eb; same exact sauna photo on Visit Uusikaupunki.
const exactPoolPhotoDestinations = {
  // Current municipal single named winter bathing site, actual image:
  // 1154x768 SHA256 3cc88f019275675c52786bf503c4bec8671aba6072a4be1141c8d0c467ec496e.
  "fi-stallorenin-avantouintipaikka-raasepori":["Stallörenin avantouintipaikka","Raaseporin kaupunki","710","Stallörenin avantouintipaikka","Rantapuistikko, 10600 Tammisaari","mixed",false,"https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/talviuinti/"],
  // Operator smoke-sauna gallery: verified exact pond and interior photos
  // with native 1500x630 files; SHA256 cb6adcc45bf9586d4d71181d9e0ead7666d15ee14520664da88fcbd2c4cfad03
  // and 83976af47abcbd28ad0645b552df526db4ff0876dd2bc4e9b3b5bb8e1849457f.
  "fi-kavalton-tilan-savusauna-kaarina":["Kavalton tilan savusauna ja avanto","Kavalton Tila Oy","202","Kavalton tilan savusauna ja avanto","Saapumisreitin piste: Kavaltontie 11, 21500 Piikkiö (savusauna noin 700 m eteenpäin)","mixed",true,"https://www.kavaltontila.com/avoimet-savusauna-avantouinti-illat-talvi-2027/"],
  // Exact municipal article photo showing the light adjustable-floor
  // section in the new Våler hall. Native 586x330 SHA256
  // 0ab9ffc872429421f001120631b428d00b567e068050dec7a384d1a8914b4038.
  "no-valer-ostfold-svommehall":["Våler svømmehall","Vansjø/Svinndal IL","3114","Våler svømmehall","Skoleveien 1, 1592 Våler i Østfold","indoor",false,"https://www.valer.kommune.no/aktuelt/na-apnes-svommehallen-pa-valer-ungdomsskole"],
  // Current municipal Service Map exact named unit photos, Jan2 visual review:
  // Hanikka 4000x3000 SHA256 eb2cd62c2847b4749848d36b4541e3760999e4b091c2c473642feca6f22b5cb5
  // Kivenlahti 4000x3012 SHA256 cdd8efb68f4e7695ccba86f45a04c5306fd9b14a20d5a2b1eb2c65907c8d28cb
  // Laajalahti 4000x3012 SHA256 db33a6069c5cd907046cdf10f0c3fae8924e9b1de2766a9f0aadb7b91115db5b
  "fi-hanikan-talviuintipaikka-espoo":["Hanikan talviuintipaikka","Espoon kaupunki","049","Hanikan talviuintipaikka","Suvisaarentie 9, 02380 Espoo","outdoor",false,"https://www.espoo.fi/fi/toimipisteet/73337"],
  "fi-kivenlahden-talviuintipaikka-espoo":["Kivenlahden talviuintipaikka","Espoon kaupunki","049","Kivenlahden talviuintipaikka","Merivalkama 11, 02320 Espoo","outdoor",false,"https://www.espoo.fi/fi/toimipisteet/44545"],
  "fi-laajalahden-talviuintipaikka-espoo":["Laajalahden talviuintipaikka","Espoon kaupunki","049","Laajalahden talviuintipaikka","Ruukinrannantie 29, 02600 Espoo","outdoor",false,"https://www.espoo.fi/fi/toimipisteet/39627"],
  // The municipal article's exact lead photo, 1200x675 SHA256
  // 4fb029bfe85c747cea618add0be84f750fd8f7c7c6deb513174717869b1bcee8.
  // Distinctive wall lighting matches the municipality's safety booklet.
  "no-kongsberg-svommehall":["Kongsberg svømmehall","Kongsberg kommune","3303","Kongsberg svømmehall","Glabak 14, 3611 Kongsberg","indoor",false,"https://kongsberg.kommune.no/artikkel/idretts--og-svoemmehall"],
  // Exact Visit Salo destination photos, native and visually reviewed Jan2:
  // Märynummi 1366x768 SHA256 6addd651cb68b6c77e24ff99df60cbaa5f5078f45cb45d2e5112e428308694f6
  // Naarjärvi 1024x768 SHA256 77d3a015cd4feb70560d5c014e9e98e363e6e10071797f6a71b526e5ba158956
  // Niksaari 1024x768 SHA256 0a5cb177ad2a4327179b6f5007fe301175521bda836fa62d930558b5934db1d5
  "fi-marynummen-talviuintipaikka-salo":["Märynummen talviuintipaikka","Märynummen kyläyhdistys ry","734","Märynummen talviuintipaikka","Hirvitie 92, 25250 Märynummi","mixed",false,"https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/"],
  "fi-naarjarven-talviuintipaikka-salo":["Naarjärven talviuintipaikka","Salon kaupungin talviuintipaikka","734","Naarjärven talviuintipaikka","Uimarannantie 245, 25540 Knaapila","mixed",false,"https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/"],
  "fi-niksaaren-talviuintipaikka-salo":["Niksaaren talviuintipaikka","Temp ry","734","Niksaaren talviuintipaikka","Niksaarentie 340, 25640 Förby","mixed",false,"https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/"],
  // Exact Helsinki city listing image: winter jetty, native JPEG 1920×1080.
  // SHA256 9ccf43fddc70bc60b72415982f81d2b263affbabdcf2ff66eb14710d6aaad5a0.
  "fi-stansvikin-kartanon-rantasauna-helsinki":["Stansvikin kartanon rantasauna","Stansvikin kartano","091","Stansvikin kartanon rantasauna","Stansvikintie 1, 00590 Helsinki","mixed",false,"https://stansvikinkartano.fi/rantasauna/talvikausi"],
  "fi-harjanvatsan-talviuintipaikka-salo":["Härjänvatsan talviuintipaikka","Salon kaupungin talviuintipaikka","734","Härjänvatsan talviuintipaikka","Silvantie 2, 25390 Kiikala","mixed",false,"https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/"],
  // Exact named destination cards, native reviewed January 2. Seasonal
  // outdoor photographs describe the real site, not live conditions.
  "fi-kiperin-talviuintipaikka-eura":["Kiperin talviuintipaikka","Euran Pallo ry","050","Kiperin talviuintipaikka","Kiperintie 83, Eura","mixed",false,"https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/"],
  "fi-turarannan-rantasauna-eura":["Turarannan rantasauna","Länsi-Euran Palloilijat ry","050","Turarannan rantasauna","Etelärannantie 239, Turajärvi","mixed",false,"https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/"],
  // Haram kommune's Dec 11 renovation article shows this exact pool.
  // Native January 2 JPEG 1200×734 sha256 0762313fceb80b8a2b36c8591f1f436cafa271591f303aead8c878c3a945fc75.
  "no-brattvag-svommehall": ["Brattvåg svømmehall","Brattvåg Svømmeklubb","1508","Brattvåg svømmehall","Dalevegen, 6270 Brattvåg","indoor",false,"https://bra-svom.com/"],
  "fi-saunalaituri-hoyry-uusikaupunki": [
    "Saunalaituri Höyry",
    "Saunalaituri Höyry",
    "895",
    "Saunalaituri Höyry",
    "Pilssitie 23, 23500 Uusikaupunki",
    "mixed",
    true,
    "https://saunalaiturihoyry.fi/hinnasto/"
  ],
  "fi-santtion-talviuintipaikka-uusikaupunki": [
    "Santtion talviuintipaikka",
    "Uudenkaupungin kaupunki",
    "895",
    "Santtion talviuintipaikka",
    "Kalalokkikuja 14, 23500 Uusikaupunki",
    "outdoor",
    false,
    "https://uudenkaupunginvesi.fi/fi/kohteet/santtion-laiturin-avanto"
  ],
  "fi-vasatokan-avantosauna-inari": [
    "Vasatokan avantosauna",
    "Nuoriso- ja luontomatkailukeskus Vasatokka",
    "148",
    "Vasatokan avantosauna",
    "Angelintie 696, 99870 Inari",
    "mixed",
    true,
    "https://vasatokka.fi/ajankohtaista/vasatokan-avanto-ja-sauna/"
  ],
  "fi-zoolandian-savusauna-lieto": [
    "Zoolandian savusauna ja lankkusauna",
    "Eläinmaa Zoolandia Oy",
    "423",
    "Zoolandian savusauna ja lankkusauna",
    "Eläintarhantie 51, 21360 Lieto as.",
    "mixed",
    false,
    "https://zoolandia.fi/savusauna/"
  ],
  "fi-kallvikin-talviuintipaikka-espoo": [
    "Kallvikin talviuintipaikka",
    "Espoon kaupunki",
    "049",
    "Kallvikin talviuintipaikka",
    "Makasiinitie 25, 02780 Espoo",
    "outdoor",
    false,
    "https://www.espoo.fi/fi/toimipisteet/44510"
  ],
  "fi-haukilahden-talviuintipaikka-espoo": [
    "Haukilahden talviuintipaikka (Mellsten)",
    "Espoon kaupunki",
    "049",
    "Haukilahden talviuintipaikka (Mellsten)",
    "Mellstenintie 6, 02170 Espoo",
    "outdoor",
    false,
    "https://www.espoo.fi/fi/toimipisteet/44522"
  ],
  "fi-westendin-talviuintipaikka-espoo": [
    "Westendin talviuintipaikka",
    "Espoon kaupunki",
    "049",
    "Westendin talviuintipaikka",
    "Westendintie 4, 02160 Espoo",
    "outdoor",
    false,
    "https://www.espoo.fi/fi/toimipisteet/67840"
  ],
  "fi-oittaan-talviuintipaikka-espoo": [
    "Oittaan talviuintipaikka",
    "Espoon kaupunki",
    "049",
    "Oittaan talviuintipaikka",
    "Kunnarlantie 33-39, 02740 Espoo",
    "outdoor",
    false,
    "https://www.espoo.fi/fi/toimipisteet/44524"
  ],
  "fi-matinkylan-talviuintipaikka-espoo": [
    "Matinkylän talviuintipaikka",
    "Espoon kaupunki",
    "049",
    "Matinkylän talviuintipaikka",
    "Koukkuniementie 1, 02230 Espoo",
    "outdoor",
    false,
    "https://www.espoo.fi/fi/toimipisteet/44523"
  ],
  "fi-kuusijarven-talviuimapaikka": [
    "Kuusijärven talviuimapaikka",
    "Vantaan kaupunki",
    "092",
    "Kuusijärven talviuimapaikka",
    "Kuusijärventie 3, 01260 Vantaa",
    "outdoor",
    false,
    "https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/kuusijarven-talviuimapaikka"
  ],
  "no-revetal-svommehall": [
    "Revetal svømmehall",
    "Tønsberg kommune",
    "3905",
    "Revetal svømmehall",
    "Kåpeveien 24, 3174 Revetal",
    "indoor",
    false,
    "https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/revetal-svommehall/"
  ],
  "no-engerdal-svommehall": [
    "Engerdal svømmehall",
    "Engerdal kommune",
    "3425",
    "Engerdal svømmehall",
    "Skoleveien 17, 2440 Engerdal",
    "indoor",
    false,
    "https://www.engerdal.kommune.no/kultur/tjenester/engerdalshallen-og-svommehallen/svommehallen/"
  ],
  "no-as-svommehall": [
    "Ås svømmehall",
    "Ås kommune",
    "3218",
    "Ås svømmehall",
    "Langbakken 45, 1434 Ås",
    "indoor",
    false,
    "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall"
  ],
  "no-haraldshallen-svommehall": [
    "Haraldshallen svømmehall",
    "Haugesund kommune",
    "1106",
    "Haraldshallen svømmehall",
    "Hanne Hauglands veg 8, 5519 Haugesund",
    "indoor",
    false,
    "https://www.haugesund.kommune.no/kultur-og-fritid/fritid/svommehall/"
  ],
  "no-nordby-svommehall": [
    "Nordby svømmehall",
    "Ås kommune",
    "3218",
    "Nordby svømmehall",
    "Emily Kirkeruds vei 6, 1407 Vinterbro",
    "indoor",
    false,
    "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/nordby-svommehall"
  ],
  "no-smola-svommehall": [
    "Smøla svømmehall",
    "Smøla kommune",
    "1573",
    "Smøla svømmehall",
    "Vestsideveien 2565, 6570 Smøla",
    "indoor",
    false,
    "https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/"
  ],
  "no-borkenes-svommehall": [
    "Borkenes svømmehall",
    "Kvæfjord kommune",
    "5510",
    "Borkenes svømmehall",
    "Husbyveien 3, 9475 Borkenes",
    "indoor",
    false,
    "https://www.kvafjord.kommune.no/tjenester/kultur-og-fritid/borkenes-svommehall"
  ],
  "no-lillesand-svommehall": [
    "Lillesand svømmehall",
    "Lillesand kommune",
    "4215",
    "Lillesand svømmehall",
    "Prestholt 30, 4790 Lillesand",
    "indoor",
    false,
    "https://www.lillesand.kommune.no/svommehall.html"
  ],
  "no-bokemoa-svommehall": [
    "Bokemoa svømmehall",
    "Stokke IL",
    "3907",
    "Bokemoa svømmehall",
    "Frydenbergveien 14, 3160 Stokke",
    "indoor",
    false,
    "https://stokkeil.no/bokemoa-svommehall"
  ],
  "no-naerbo-symjehall": [
    "Nærbø symjehall",
    "Hå kommune",
    "1119",
    "Nærbø symjehall",
    "Torlandsvegen 2, 4365 Nærbø",
    "indoor",
    false,
    "https://www.ha.no/kultur-og-fritid/fritid/symjehallar/symjehallen-pa-narbo/"
  ],
  "no-stampen-terapibasseng": [
    "Stampen terapibasseng",
    "Hå kommune",
    "1119",
    "Stampen terapibasseng",
    "Lyngvegen 14, 4365 Nærbø",
    "indoor",
    true,
    "https://www.ha.no/kultur-og-fritid/fritid/symjehallar/stampen-terapibasseng/"
  ],
  "no-lundamo-svommehall": [
    "Lundamo svømmehall",
    "Melhus kommune",
    "5028",
    "Lundamo svømmehall",
    "Horghallvegen 10, 7232 Lundamo",
    "indoor",
    false,
    "https://www.melhus.kommune.no/tjenester/kultur-og-fritidsaktiviteter/haller-og-samfunnshus/svommehaller/lundamo-svommehall"
  ]
};
// Two separately scoped venue sections whose source photographs were
// confirmed by native content and visual review on January 2. Åkerbo 980×400
// b1b45d2f461e9a9b2185e14dc673225b8fd42b45f369645d423aab8a68dbcd37;
// Kalmar 1024×1024 288c8430770d39e710d6aa2d1909af5321e670cb08061149836d1a5ae0bedaa0.
const exactScopedSectionPhotoDestinations={
  // Owner-labelled Paanu separate spa photo (2048x1365
  // c1124f2de2841a814ef37680cff65e54f436fcb132c3632947006734e7b23f27)
  // and actual walking bath (1080x1080
  // 5d38ff826718be56dfa0dc39fdbeb8db6213735432e4bcb9f7aaa403ff0ffabf).
  "fi-paanu-relax-spa":["fi-harman-kylpyla","Härmän kylpylä","","233","Paanu Relax Spa","Vaasantie 22, 62375 Ylihärmä","indoor",false,"https://harmankylpyla.fi/paanu/"],
  "akerbobadet-utomhus":["akerbobadet","Åkerbobadet","Borgholms kommun","0885","Åkerbobadets utomhusbad","Badringen 8","outdoor",false,"https://www.borgholm.se/akerbobadet/"],
  "vattnets-hus-kalmar-vattenlandet":["vattnets-hus-kalmar","Vattnets Hus Kalmar","Kunskapsporten AB","0880","Vattenlandet","Lotusvägen 11","indoor",false,"https://vattnetshuskalmar.se/simhall/"],
};
function matchesExactPoolPhoto(facility,section){
  const scoped=exactScopedSectionPhotoDestinations[section.id];
  if(scoped)return facility.sections.some(s=>s.id===facility.id)&&
    JSON.stringify([facility.id,facility.name,facility.operator,facility.municipalityCode,section.name,section.address,
      section.environment,Boolean(section.reservationOnly),section.website])===JSON.stringify(scoped);
  const destination=exactPoolPhotoDestinations[section.id];
  if(!destination)return true;
  return facility.id===section.id&&facility.sections.length===1&&JSON.stringify([
    facility.name,facility.operator,facility.municipalityCode,section.name,section.address,
    section.environment,Boolean(section.reservationOnly),section.website
  ])===JSON.stringify(destination);
}

// The named gallery changed its pool image in December 2026. Preserve the
// existing thumbnail cache key while exposing the new live gallery preview.
// Native current publisher photo reviewed January 2, SHA256
// 8d0972cc324ae17ef282784e0ccec4b78fc38f98c80735e02a2159ec6f667308.
const seydisOldPhoto="https://sundlaugar.is/wp-content/uploads/2016/11/Seydisfjordur-2021.jpg";
const seydisCurrentPhoto="https://sundlaugar.is/wp-content/uploads/2026/12/Seydisfjordur-Custom.jpg";
const seydisPhotoSource="https://sundlaugar.is/sundlaugasafn/sundholl-seydisfjardar-2/";
function matchesSeydisPhoto(facility,section){
  return facility.id==="is-sundholl-seydisfjardar" && facility.sections.length===1 &&
    facility.name==="Sundhöll Seyðisfjarðar" && facility.operator==="" && facility.municipalityCode==="7400" &&
    section.id===facility.id && section.name===facility.name &&
    section.address==="Suðurgötu 5, 710 Seyðisfjörður" && section.environment==="mixed" &&
    !section.reservationOnly && section.website==="https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod/crc32";
}
function repairSeydisPhoto(photos, additions){
  if (!additions.some(p=>p.url===seydisOldPhoto && p.preview===seydisCurrentPhoto && p.source===seydisPhotoSource && p.publisher==="sundlaugar.is")) return photos;
  if (photos.some(p=>p.url===seydisCurrentPhoto)) return photos;
  let changed=false;
  const repaired=photos.map(p=>{
    if(p.url!==seydisOldPhoto || p.source!==seydisPhotoSource || p.publisher!=="sundlaugar.is" ||
       (p.preview && p.preview!==seydisOldPhoto)) return p;
    changed=true;
    return {...p, preview:seydisCurrentPhoto};
  });
  return changed?repaired:photos;
}

function stripRejectedCover(section, photos) {
  const rejected = rejectedCoverUrls.get(section.id);
  if (!rejected || !photos.some(photo => photo.url === rejected)) return photos;
  return photos.filter(photo => photo.url !== rejected);
}

export function applyReviewedPhotos(facilities, sources = reviewedPhotos, destinationPolicy = () => "normal") {
  let changed = 0;
  for (const facility of facilities) for (const section of facility.sections) {
    const baselinePhotos = section.photos ?? [];
    const stripped = stripBrammingCover(facility, section, stripRejectedCover(section, baselinePhotos));
    if (stripped !== baselinePhotos) { section.photos = stripped; changed++; }
    const additions = sources[section.id];
    if (!Array.isArray(additions) || !additions.length ||
        (section.id==="dk-bramming-svoemmehal"&&!matchesBrammingPhoto(facility,section))||
        !matchesExactPoolPhoto(facility,section) ||
        (section.id==="is-sundholl-seydisfjardar" && !matchesSeydisPhoto(facility,section))) continue;

    const policy = destinationPolicy(facility,section);
    if (policy === "skip") continue;
    let baseline = section.photos ?? [];
    if (section.id==="is-sundholl-seydisfjardar") {
      const repaired=repairSeydisPhoto(baseline,additions);
      if(repaired!==baseline){ section.photos=repaired; baseline=repaired; changed++; }
    }
    if (policy === "append-only") {
      const known = new Set(baseline.flatMap(photo => [photo.url,photo.preview].filter(Boolean)));
      const newPhotos = [];
      for (const photo of additions) {
        if (known.has(photo.url) || (photo.preview && known.has(photo.preview))) continue;
        known.add(photo.url);
        if (photo.preview) known.add(photo.preview);
        newPhotos.push({...photo,cover:baseline.length===0 && coverEligible(photo) && !newPhotos.some(existing => existing.cover)});
      }
      if (newPhotos.length) section.photos = [...baseline,...newPhotos];
      changed += newPhotos.length;
      continue;
    }
    const previousPhotos = correctVehmaaSaunaPhoto(facility, section, correctRaumaSaunaPhoto(facility, section, baseline, additions), additions);
    const previews = new Map(additions.filter(photo => photo.preview).map(photo => [photo.url, photo.preview]));
    const licensed = new Map(additions.filter(photo => photo.license).map(photo => [photo.url, photo]));
    let attributionChanged = false;
    const photos = previousPhotos.map(photo => {
      const preview = previews.get(photo.url);
      const review = licensed.get(photo.url);
      // Yle retired this host. Its article now embeds the same photograph at a new URL.
      if (section.id === "fi-isonkyron-uimahalli" &&
          photo.url === "https://img.yle-cdn.fi/image/upload/c_crop,f_auto,h_628,w_1200/13-8713001" &&
          preview === "https://img.img-cdn.yle.fi/crop_fill,w_1200,h_628/f_auto/13-3-8713001") {
        attributionChanged = true;
        return { ...photo, url: preview };
      }
      const changes = {};
      if (!photo.preview && preview) changes.preview = preview;
      if (review && (photo.license?.name !== review.license.name || photo.license?.url !== review.license.url ||
          photo.caption !== review.caption || photo.publisher !== review.publisher || photo.source !== review.source ||
          review.credit && photo.credit !== review.credit ||
          review.cover === false && photo.cover !== false)) {
        Object.assign(changes, { license: review.license, caption: review.caption, publisher: review.publisher, source: review.source,
          ...(review.credit && { credit: review.credit }), ...(review.cover === false && { cover: false }) });
      }
      if (!Object.keys(changes).length) return photo;
      attributionChanged = true;
      return { ...photo, ...changes };
    });
    const preferredCover = additions.find(photo => photo.cover === true)?.url;
    const known = new Set(photos.flatMap(photo => [photo.url, photo.preview].filter(Boolean)));
    const extra = [];
    for (const photo of additions) {
      if (known.has(photo.url) || (photo.preview && known.has(photo.preview))) continue;
      known.add(photo.url);
      if (photo.preview) known.add(photo.preview);
      extra.push({ ...photo, cover: photo.cover !== false && coverEligible(photo) && !preferredCover && !photos.some(coverEligible) && !extra.some(coverEligible) });
    }
    let updated = [...photos, ...extra];
    let coverChanged = false;
    if (preferredCover && updated.some(photo => photo.url === preferredCover)) {
      updated = updated.map(photo => {
        const cover = photo.url === preferredCover;
        if (cover === Boolean(photo.cover)) return photo;
        coverChanged = true;
        return { ...photo, cover };
      });
    }
    if (previousPhotos === baseline && !extra.length && !coverChanged && !attributionChanged) continue;
    section.photos = updated;
    changed += extra.length || 1;
  }
  return changed;
}
