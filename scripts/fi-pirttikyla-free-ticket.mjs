const website="https://www.narpes.fi/kultur-fritid-och-unga/idrott/portom-utomhusbassang/";
const url="https://www.narpes.fi/fi/kulttuuri-vapaa-aika-ja-nuoriso/liikunta-ja-ulkoilu/pirttikylan-maauimala/";
const formerOffer={title:"Sisäänpääsy",prices:["Maksuton sisäänpääsy"],terms:["Avoinna yleisölle kesäkuukausina (2026: 8.6.–7.8.)."]};
const reviewedSeedOffer={...formerOffer,terms:[...formerOffer.terms,
  "2026: 8.6.–23.6. ma–pe klo 9.30–17.30 (suljettu 13–13.30, 19.6. suljettu); 24.6.–7.8. ma–pe klo 11–19 (suljettu 15–15.30, to 17–19 aikuisten uinti).",
  "Lämmitetty kloorivesi; lämpötilaa ei ole julkaistu.",
  "Talvikaudella suljettu — joulunajan vuoroja ei ole. Tarkista kesän 2027 ajat keväällä.",
]};
const shared={
  section:"fi-pirttikylan-maauimala",owner:"Pirttikylän maauimala",code:"545",
  name:"Pirttikylän maauimala",website,address:"Skolvägen 2, 66270 Pörtom",environment:"outdoor",
  previousUrl:website,url,checkedAt:"2027-01-01T02:26:44.851Z",
  digest:"1fde7ea0a10c2b24512b83338d7ec4c1fabac12be7859aebc0f750f8c98beb78",
  evidence:["Pirttikylän maauimala on avoinna yleisölle kesäkuukausina.","Uiminen on maksutonta. Maauimalan aukioloajat kesällä 2026:",
    "Oleskelu altaassa ja allasalueella kaupungin ilmoittamien aukioloaikojen ulkopuolella on kielletty."],
  offers:[formerOffer],seedOffers:[reviewedSeedOffer],
  updated:[{
    title:"Kaupungin yleinen sisäänpääsymaksu",
    scope:"Yleisöuinti kesäkaudella uimalan ollessa avoinna",
    prices:["Maksuton sisäänpääsy"],
    terms:["Kaupunki ilmoittaa yleisöuinnin olevan maksutonta. Uimala on avoinna vain kaupungin ilmoittamina kesäajan aukiolotunteina.",
      "Sivulla on viimeksi julkaistu kesän 2026 aukioloaikataulu. Tarkista kesän 2027 aukiolo ja mahdolliset muutokset kaupungilta ennen käyntiä."],
  }],
};
// The current municipal Finnish and Swedish venue pages both state the
// general free policy separately from the explicitly dated prior timetable.
// The city's undated-policy leisure brochure also confirms fee-free summer
// use. No 2026 opening dates are carried forward as a 2027 schedule.
export const pirttikylaFreeTickets=[
  {...shared,operator:"Närpiön kaupunki"},
  {...shared,operator:""},
];
