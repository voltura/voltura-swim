const website="https://www.sokoshotels.fi/hotellit/nurmes/break-sokos-hotel-bomba/kylpyla";
const url="https://www.sokoshotels.fi/hotellit/nurmes/break-sokos-hotel-bomba/s-card-edut";
const publicOffer={title:"Kylpylähinnat 2026",prices:[
 "Aikuinen 29 €, S-Etukortilla 25 €","Lapsi 4–14 v 19 €, S-Etukortilla 15 €","Perhe (2 aikuista + 2 lasta) 79 €, S-Etukortilla 67 €",
 "Aamu-uinti 12 €/aikuinen, 8 €/lapsi","Eläkeläinen/opiskelija/varusmies 18 € (ma–pe klo 10–17)",
],terms:["Pyyhkeen tai uimapuvun vuokra 5,10 €."]};
const lastReviewed={...publicOffer,terms:[...publicOffer.terms,"Klo 20–22 vain täysi-ikäisille."]};

// The general spa tariff is explicitly for 2026 and must not be refreshed.
// The separate S-Card operator page publishes one still-valid qualifying
// hotel guest benefit. Do not copy its comparison rate into general entry.
export const bombaScardTicket={
 section:"fi-bomba-spa",owner:"Bomba Spa",operator:"",code:"541",name:"Bomba Spa",
 website,address:"Tuulentie 10, 75500 Nurmes",environment:"indoor",url,checkedAt:"2027-01-01T00:49:12.938Z",
 digest:"4c2ef9e083a84bbe6da39a1435e4463194c30a0cf4a7f8dd59dd4dee9a54371a",
 evidence:[
  "S-Card edut: Break Sokos Hotel Bomba",
  "Kylpylälippu S-Cardilla vain 12 € (hinta majoittuville hotellivieraille normaalisti 17 €).",
  "Edut voimassa toistaiseksi. Edut saat käyttöösi, kun majoitut S-Card -etuihin oikeuttavalla hinnalla hotellissamme.",
 ],
 supplementalAdmission:{url:website,offers:[publicOffer]},
 alternateSupplementalAdmissions:[{url:website,offers:[lastReviewed]}],
 offers:[{
  title:"S-Card-kylpylälippu majoittuvalle",
  scope:"Vain Break Sokos Hotel Bombassa S-Card-etuihin oikeuttavalla hinnalla majoittuville.",
  prices:["S-Card-kylpylälippu 12 €"],
  terms:["Etu on toistaiseksi voimassa. Ei yleinen päivälippu eikä S-Etukortin yleinen asiakasetu.",
    "Vuoden 2027 yleistä päiväkäyntihintaa ei ole vahvistettu."],
 }],
};
