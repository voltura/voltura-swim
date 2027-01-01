import {winterDocument} from "./nordic-winter-document.mjs";

export const saariselkaRenovationUrl="https://www.holidayclubresorts.com/fi/etusivu/uutiset/Saariselankylpylaremontti/";
export const saariselkaRenovationDigest="9d5f918c0ca4cb21ecd0962cef88df2deb71b914d5c7b6bab62ddcc34795ea14";
// Newest dated notice explicitly reopened only the hotel guest sauna facilities.
// A historical November 13 paragraph still says both sauna and spa are closed.
const latestGuestNotice="28.12.2026 Saariselän sauna-, pesu- ja pukuhuonetilat on avattu 18.12.2026. Saunat ovat avoinna päivittäin klo 16–21 hotellivieraillemme hintaan 10 €/hlö. Käytössä ovat naisten ja miesten suomalaiset saunat sekä yhteiskäytössä oleva suolasauna.";
const currentPoolClosure="Kylpylän uudistustyöt jatkuvat, ja kylpylä on toistaiseksi suljettu. Tiedotamme kylpylän avautumisajankohdasta, kun aikataulu tarkentuu.";
const historicalDate="13.11.2026";
const historicalClosure="Kylpylä ja saunat ovat edelleen suljettuina remontin vuoksi.";
export const saariselkaGuestEvidence=[latestGuestNotice,currentPoolClosure,historicalDate,historicalClosure];
export function saariselkaGuestSaunaProof(html){
 const p=winterDocument(html);
 if(p.canonical!==saariselkaRenovationUrl||p.title!=="Holiday Club Saariselän peruskorjaus etenee | Holiday Club"||
    p.digest!==saariselkaRenovationDigest)return false;
 const locations=saariselkaGuestEvidence.map(phrase=>p.text.indexOf(phrase));
 return locations.every((n,i)=>n>=0&&(i===0||n>locations[i-1]));
}
const guestOffer={
 title:"Hotellivieraiden saunavuoro (ei uintia)",
 scope:"Vain hotellivieraille: sauna, pesu- ja pukutilat. Kylpylän altaat ovat edelleen suljettuina.",
 prices:["10 € / henkilö"],
 terms:["Saunat päivittäin klo 16–21. Naisten ja miesten suomalaiset saunat sekä yhteinen suolasauna.",
  "Kylpylän uudistustöiden aikana yleisöuinnin tai ulkopuolisten saunavuorojen hintaa tai saatavuutta ei ole vahvistettu."],
};
export const saariselkaHotelSaunaTicket={
 section:"fi-holiday-club-saariselan-kylpyla",owner:"Holiday Club Saariselän kylpylä",operator:"",code:"148",
 name:"Holiday Club Saariselän kylpylä",website:saariselkaRenovationUrl,address:"Saariseläntie 7, 99830 Saariselkä",environment:"indoor",
 url:saariselkaRenovationUrl,checkedAt:"2027-01-01T00:43:31.571Z",through:"2027-01-31",
 initialAdmission:[],initialAdmissionMayBeAbsent:true,
 offers:[],updated:[guestOffer],verify:saariselkaGuestSaunaProof,
};
