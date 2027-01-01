const url="https://www.ronola.fi/viikkoaktiviteetit/";
const shared={
  section:"fi-panoraamasauna-kolari",code:"273",website:"https://www.ronola.fi/",environment:"indoor",
  url,checkedAt:"2027-01-01T02:05:36.320Z",
  digest:"b742e11fa2f790bd2b03021919982ea44c7e145ccb56e13eabe4abd5ee01fd7d",
  // The operator names winter 2026–27 but gives no last operating date.
  // Stop renewing at the conservative end-January review window until
  // a fresh current edition is reviewed; this is not the season end.
  through:"2027-01-31",
  evidence:[
    "Talvi 26/27 viikkoaikataulu TO klo 19-21 | Lempeä jooga & Savottasauna",
    "Tapahtuman kesto: 2h. Tapahtuman ohjaa ja emännöi AAVA Lapland Hinta: 45€",
    "Varaukset: AAVA Laplandin varauskalenterista www.varaaheti.fi/aavalapland",
    "sauna on sekasauna, erilliset pukutilat löytyvät kyllä",
  ],
  initialAdmission:[],initialAdmissionMayBeAbsent:true,offers:[],
  updated:[{
    title:"Jooga ja Savottasauna – yleinen yhdistelmävuoro",
    scope:"Rönölän avoin jooga- ja saunapaketti, ei pelkän saunan sisäänpääsymaksu",
    prices:["Jooga + sauna 45 € / henkilö (2 h)"],
    terms:[
      "Talven 2026–2027 yleinen vuoro to klo 19–21, mahdollinen lisävuoro klo 16–18. Varaa paikka AAVA Laplandin varauskalenterista; varmista vapaa aika.",
      "Hintaan kuuluvat ohjattu jooga, saunavuoro, joogamatto ja viltti sekä lainapyyhe ja -crocsit. Ota mukaan uima-asu. Sekasauna, erilliset pukutilat.",
      "Kyseessä yhdistelmäpaketti, ei tavallinen saunan kertalippu tai yksityissaunan vuokra.",
    ],
  }],
};
// The reviewed catalogue names the actual operator. Its deployed predecessor
// still carries the old Panoraamasauna label but the identical exact venue
// ID, municipality, environment and official website; neither matches any
// different destination. Keep the two identities separate, not a fuzzy match.
export const ronolaYogaTickets=[
  {...shared,owner:"Rönölän savotta- ja savusauna",operator:"Rönölä",
    name:"Rönölän savotta- ja savusauna",address:"Rönöläntie 2, 95980 Ylläsjärvi"},
  {...shared,owner:"Panoraamasauna",operator:"",name:"Panoraamasauna",address:null},
];
