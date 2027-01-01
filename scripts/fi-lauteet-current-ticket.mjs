import {finnishTicketArticle} from "./fi-ticket-articles.mjs";
const url="https://lauteethameenlinna.fi/",guide=url+"ohjeet-saunomaan-tulijalle/";
const at="2027-01-01T00:18:50.992Z";
const homeProof="ed419dec222a00d921b82132b5a1515b54e9b5e0460a4c716cef0f9e68a37834";
const guideProof="217f9f55340806849b4be4c446b2e5c78db53079277d03fe5d9b476332e9dd38";

export function lauteetHome(html){
 const p=finnishTicketArticle(html,url);
 return p.digest===homeProof&&[
  "Lauteet Hämeenlinna on Tervaniemen uimarannalla sijaitseva yleinen sauna ja avantouintipaikka",
  "Hinnasto: Kertakäynti 12.50€ / Lasten lippu 6-15v 7,5€ / 10-kortti 95€ / Yksityisvuoro 252€ (1.5 h)",
  "Lastenlipun hinta on 7,5€ ja sen voi ostaa aikuisen seurassa saunovalle 6-15 vuotiaalle.",
  "Alle 6-vuotiaat saunovat edelleen maksutta maksavan aikuisen seurassa (1 lapsi / aikuinen).",
 ].every(t=>p.text.includes(t));
}
export function lauteetGuide(html){
 const p=finnishTicketArticle(html,guide);
 return p.digest===guideProof&&[
  "Yksi saunavuoro on 1,5h pituinen. Saunavuoro varataan ja maksetaan varausjärjestelmässä.",
  "Lastenlippu Lauteille maksaa 7,5€ ja sen voi ostaa 6-15 -vuotiaalle lapselle",
  "Hinnat ja aukioloajat Kertalippu 12,50€ / aikuinen tai 7,5€ / 6-15-vuotias 10-kerran kortti 95€ Yksityisvuoro 1,5h 248€",
 ].every(t=>p.text.includes(t));
}

// The operator advertises 252 EUR on the Finnish front page and 248 EUR
// in the Finnish user guide (also the former English page). The linked
// booking shop currently returns an empty JS shell to ordinary GET, so the
// actual private booking price cannot be confirmed. Verify the shared
// public prices and explicitly communicate that private price conflict.
export const lauteetCurrentTicket={
 section:"fi-lauteet-hameenlinna",owner:"Lauteet Hämeenlinna",operator:"",code:"109",
 name:"Lauteet Hämeenlinna",website:"https://lauteethameenlinna.fi/en/",
 address:"Loimalahdentie 80, 13500 Hämeenlinna",environment:"indoor",reservationOnly:true,
 previousUrl:"https://lauteethameenlinna.fi/en/",url,checkedAt:at,
 offers:[{title:"Hinnasto",prices:["Kertakäynti 12,50 €","10 kerran sarjakortti 95 €","Yksityisvuoro 248 € (1,5 h)"],terms:["Lippu ja vuoro varataan verkkokaupasta."]}],
 updated:[{title:"Yleisösaunan hinnat",scope:"1,5 tunnin saunavuoro ennakkovarauksella",prices:[
  "Aikuiset 12,50 €","Lapset 6–15 v. 7,50 €","10 kerran sarjalippu 95 €","Alle 6-vuotias maksutta maksavan aikuisen seurassa (1 lapsi / aikuinen)",
 ],terms:[
  "Lippu ja vuoro varataan ja maksetaan verkkokaupassa. Lastenlippu aikuisen kertalipun yhteydessä.",
  "Myös yksityisvuoroja (1,5 h). Operaattorin etusivulla 252 €, ohjeessa 248 €; varmista yksityisvuoron lopullinen hinta verkkokaupasta.",
 ]}],
 async read({url:requested,html,checkedAt,ordinaryDownload,readPage,canStartSource}){
  if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||Date.parse(checkedAt)<Date.parse(at)||!lauteetHome(html))
    throw Error("Unexpected Lauteet public sauna tariff");
  if(!canStartSource()||!lauteetGuide(await readPage(guide)))throw Error("Lauteet published prices changed");
  return {checkedAt,homeProof,guideProof};
 },
 verify(p,checkedAt){return p?.checkedAt===checkedAt&&p.homeProof===homeProof&&p.guideProof===guideProof;},
};
