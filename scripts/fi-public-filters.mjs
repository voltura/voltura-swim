// Distinct pages supply timetable and filter evidence. Each match is limited to
// the registered facility and the exact canonical page and heading(s).
export const publicFilters = [
  ["fi-kihnion-terapia-allas", {
    name:"Kihniön terapia-allas", operator:"", code:"250", h1:"Sisäliikuntapaikat",
    url:"https://www.kihnio.fi/fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat",
    amenities:{classes:[/Terveyskeskuksen terapia-allas/u,
      /Altaalla on virtuaalinen vesijumppanäyttö, joka on vapaasti käytettävissä allasvuorolla oleville/u]},
  }],
  ["fi-loviisan-esplanadin-uimahalli", {
    name:"Loviisan Esplanadin uimahalli", operator:"Loviisan seudun palvelutalosäätiö", code:"434", h1:"Allasosasto",
    website:"https://loviisanseudunpalvelutalosaatio.fi/palvelut/",
    url:"https://loviisanseudunpalvelutalosaatio.fi/palvelut/allasosasto/",
    amenities:{sauna:/Naisille ja miehille on omat saunansa ja pukutilansa/u, gym:/voit treenata Esplanadin ilmaisella kuntosalilla/u},
  }],
  ["fi-ratevan-allasosasto", {
    name:"Ratevan allasosasto", operator:"Palveluyhdistys Rateva", code:"489", headings:["Palveluyhdistys Rateva ry","allasosasto"],
    url:"https://www.rateva.fi/Allasosasto-k%C3%A4yt%C3%B6ss%C3%A4/",
    amenities:{gym:[/Yleisten vuorojen aukioloajat/u,/Lippujen hinnat \(sis\. ALV [\d,]+ %\): \(sis\. kuntosalin käytön\)/u]},
  }],
  ["fi-saaren-uimahalli", {
    name:"Saaren uimahalli", operator:"Parikkala", code:"580", h1:"Saaren uimahalli ja kuntosali",
    url:"https://parikkala.fi/vapaa-aika/liikunta-ja-hyvinvointipalvelut/liikuntapaikat/saaren-uimahalli-ja-kuntosali/",
    amenities:{gym:/kuntosali Saaren uimahallin yhteydessä/u,
      sauna:[/HUOMIOITHAN, ETTÄ UIMAHALLI, SAUNA- JA PESUTILAT SIIVOTAAN/u,/Saunassa käytettävä omaa laudeliinaa/u]},
  }],
  ["fi-yrjonkatu", {
    name:"Yrjönkadun uimahalli", operator:"Helsingin kaupunki", code:"091", h1:"Opening hours and contact info",
    website:"https://www.hel.fi/en/culture-and-leisure/sports/yrjonkatu-swimming-hall",
    url:"https://www.hel.fi/en/culture-and-leisure/sports/yrjonkatu-swimming-hall/opening-hours-and-contact-info",
    amenities:{gym:/swimming hall gym also provides independent exercise time slots/u,
      classes:/We provide guided exercise, such as water exercise/u, sauna:/wood-heated sauna and infrared sauna/u},
  }],
  ["fi-ikaalisten-kylpyla", {
    name:"Ikaalisten kylpylä", operator:"", code:"143", h1:"Kylpylän lämpöön Pirkan\u00admaalla", environment:"mixed",
    website:"https://ikaalinenspa.fi/", url:"https://ikaalinenspa.fi/uinti-saunat/vesitropiikki",
    amenities:{sauna:/useita saunoja/u,hotTub:/kaksi isoa poreallasta/u},
  }],
];
