// Public amenity evidence checked on the municipal pages 2026-12-11.
// Use the parent page for the two halls with separate timetable pages.
export const municipalFilters = [
  ["fi-harjavallan-uimahalli", {
    name: "Harjavallan uimahalli", operator: "Harjavalta", code: "079", h1: "Liikunta- ja uimahalli",
    url: "https://www.harjavalta.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-uimahalli/",
    amenities: { cafe: /Lipunmyynti \/ kahvila p\./u },
  }],
  ["fi-isonkyron-uimahalli", {
    name: "Uimahalli Pärske", operator: "Isokyrö", code: "152",
    url: "https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/",
    amenities: {
      hotTub: /lastenallas liukumäellä, poreallas sekä iso allas/u,
      accessible: [/Aulatiloissa on esteetön WC\./u, /Allasnostin on käytössä\./u],
      classes: /Mahdollisuus vesijuoksuun sekä virtuaalivesijumppaan\./u,
    },
  }],
  ["fi-jarvenpaan-uimahalli", {
    name: "Järvenpään uimahalli", operator: "Järvenpää", code: "186", h1: "Uimahalli",
    url: "https://www.jarvenpaa.fi/vapaa-aika-ja-harrastaminen/liikunta-ja-ulkoilu/liikunta-ja-ulkoilupaikat/uimahalli",
    amenities: {
      sauna: /Saunoja on sekä miesten että naisten pukutilojen yhteydessä kaksi/u,
      gym: /Uimahallissa on myös kuntosali, joka on yli 15-vuotiaiden asiakkaiden käytössä/u,
      cafe: /Uimahallin lipunmyynnin yhteydessä on kahvio\./u,
      classes: /HydroHex-vesijumppalisenssillä, joka on asiakkaiden hyödynnettävissä/u,
    },
  }],
  ["fi-kankaanpaan-uimahalli", {
    name: "Kankaanpään uimahalli", operator: "Kankaanpää", code: "214", h1: "Uimahalli",
    url: "https://www.kankaanpaa.fi/kulttuuri-liikunta-ja-nuoriso/liikunta/uimahalli/",
    amenities: {
      sauna: /Pesutiloista \(suihku ja sauna\) on poistuttava/u,
      accessible: /tiloissa löytyy apuvälineitä esteettömään kulkuun/u,
    },
  }],
  ["fi-narpion-uimahalli", {
    name: "Närpiön uimahalli", operator: "Närpiö", code: "545", h1: "Uimahalli",
    url: "https://www.narpes.fi/fi/kulttuuri-vapaa-aika-ja-nuoriso/liikunta-ja-ulkoilu/uimahalli/",
    amenities: {
      sauna: /Tavallinen sauna \(75 astetta\) ja höyrysauna ovat käytettävissä/u,
      hotTub: /terapia-allas ja poreallas\./u,
      cafe: /Allasosasto ja kahvio suljetaan puoli tuntia ennen/u,
      gym: /samasta rakennuksesta löytyvän kuntosalin kanssa/u,
      classes: /osallistua ohjattuun vesijumppaan/u,
      accessible: /Liikuntarajoitteiset pääsevät terapia-altaaseen hissillä\./u,
    },
  }],
];
