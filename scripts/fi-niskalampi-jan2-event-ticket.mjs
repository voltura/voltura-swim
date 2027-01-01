import { finnishTicketArticle } from "./fi-ticket-articles.mjs";
const url="https://puumala.fi/tapahtumat/koko-kansan-saunapaiva-2-1/";
const venue="https://www.sahanlahtiresort.fi/aktiviteetit/saunapaeivaet";
const at="2027-01-01T02:37:40.087Z";
const ticketProof="bb6aee353d8bc4cf9b32054dd0adb1d1c8bf4fc481c037eefdc81d653130a6ba";
const venueProof="6f6cb55db622a95601b29ac22fad7382ea1a9c484a3679b5cbed90d7a47f301c";
export function niskalampiJan2Municipal(html){
  const a=finnishTicketArticle(html,url);
  return a.canonical===url&&a.digest===ticketProof&&[
    "Koko Kansan Saunapäivä 2.1.",
    "Sahanlahdessa lauantaina 2. tammikuuta.",
    "Niskalammen saunan lauteilla.",
    "Saunaranneke 35 €/hlö",
    "klo 14:00 tai toisesta alkaen klo 16:30.",
  ].every(t=>a.text.includes(t));
}
export function niskalampiJan2Venue(html){
  const a=finnishTicketArticle(html,venue);
  return a.canonical===venue&&a.digest===venueProof&&[
    "Niskalammen sauna ovat kaikki käytössä samalla saunarannekkeella",
    "5. ja 31.12.2026 ja 2.1., 30.1., 27.2. ja 27.3.2027.",
  ].every(t=>a.text.includes(t));
}
const ordinary={title:"Lauantaisauna Niskalammella",prices:["Lauantaisauna 8 €/hlö"],terms:["Sisältyy majoituksen hintaan; muille 8 €/hlö.","Talvikauden lauantain avantosauna."]};
const event={title:"Koko Kansan Saunapäivä 2.1.2027",scope:"Yhden tapahtumapäivän usean saunan ranneke, sisältää Niskalammen saunan",
  prices:["Puumalan kunnan ilmoittama saunaranneke 35 €/henkilö"],
  terms:["Klo 14.00 tai 16.30 alkava vuoro, yhteissaunat, uima-asu ja pyyhe mukaan.",
    "Rajallinen kapasiteetti; varmista paikkasi verkkokaupasta tai järjestäjältä. Saatavuutta ei ole vahvistettu.",
    "Varmista perherannekkeen hinta järjestäjältä. Ei tavallisen lauantain erillisen avantosaunan lippu."]};
// Municipality's exact dated event page states the adult rate and the
// operator's current general programme confirms both date and venue. The
// standalone event body has older date text, and family rates conflict;
// do not extrapolate either to later dates or ordinary €8 sauna sessions.
export const niskalampiJan2EventTicket={
  section:"fi-niskalammen-rantasauna-puumala",owner:"Niskalammen rantasauna",operator:"Sahanlahti Resort",code:"623",
  name:"Niskalammen rantasauna",website:venue,address:"Lietvedentie 830, 52200 Puumala",environment:"indoor",
  url,checkedAt:at,through:"2027-01-02",offers:[event],updated:[event],
  supplementalAdmission:{url:venue,offers:[ordinary]},
  alternateSupplementalAdmissions:[{url:venue,offers:[{...ordinary,terms:[...ordinary.terms,
    "Saunalippu varattavissa verkossa (Varaa saunalippu); ennakkovarauksen pakollisuutta ei ole ilmoitettu."]}]}],
  async read({url:requested,html,checkedAt,ordinaryDownload,readPage,canStartSource}){
    if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||Date.parse(checkedAt)<Date.parse(at)||!niskalampiJan2Municipal(html))
      throw Error("Unexpected Niskalampi Jan 2 event tariff");
    if(!canStartSource()||!niskalampiJan2Venue(await readPage(venue)))throw Error("Niskalampi event participation changed");
    return {checkedAt,ticketProof,venueProof};
  },
  verify(proof,checkedAt){return proof?.checkedAt===checkedAt&&proof.ticketProof===ticketProof&&proof.venueProof===venueProof;},
};
