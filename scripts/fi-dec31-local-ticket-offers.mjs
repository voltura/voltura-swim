import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const checkedAt = "2026-12-31T15:27:00.000Z";
const oittaa = "https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/talviuintipaikat/oittaan-talviuintipaikka";
const oittaaSeed = "https://www.espoo.fi/fi/toimipisteet/44524";
const oittaaProof = "27b2a31eff9f09d49460035fd91cd3cd1ba956f989bfe0183351ae1aac3eaf1d";
const club = "https://oittaanupponallet.fi/";
const membership = club + "jasenyydet-liittymineneroaminen/";
const membershipProof = "15f39ce0fff6fb755ff899dd8bbeb8579e8f1cc7207828821b7b28298678e8f7";

async function readOittaa({url,html,checkedAt:checked,ordinaryDownload,canStartSource,readPage}){
  if(url!==membership||!ordinaryDownload||typeof readPage!=="function"||!(Date.parse(checked)>=Date.parse(checkedAt))||!canStartSource())
    throw Error("Unexpected Oittaa club admission request");
  const fees=nordicPageFingerprint(html,membership);
  if(fees.digest!==membershipProof||fees.canonical!==membership||
      !fees.text.includes("Jäsenmaksut 2027 Henkilöjäsen 43,00 € / Perhejäsenyys 67,00 € / Rinnakkaisjäsenyys 32,00 € / Nuoriso- ja opiskelijajäsenyys 22,00 € / Uusille jäsenille liittymismaksu 25 €")||
      !fees.text.includes("saada uimakopin avainkoodi.")||!fees.text.includes("Saunamaksut eivät sisälly jäsenmaksuun, ne maksetaan erikseen Oittaan Ulkoilukeskuksen ravintolan kassalle."))
    throw Error("Oittaa 2027 membership tariff changed");
  // The municipality explicitly names the club responsible for the
  // changing rooms and links to its site. Membership is a changing-room
  // access option, not a mandatory water admission or a sauna price.
  const city=await readPage(oittaa);
  const cityPage=nordicPageFingerprint(city,oittaa);
  if(cityPage.digest!==oittaaProof||!cityPage.text.includes("Oittaan Uppo-Nallet, joka vastaa rannassa olevien uimakoppien käytöstä.")||
      load(city)('a[href="'+club+'"]').length!==1||!canStartSource())throw Error("Oittaa municipal club link changed");
  const homepage=await readPage(club);
  const homePage=nordicPageFingerprint(homepage,club), $=load(homepage);
  if(homePage.canonical!==club||!homePage.headings.includes("Avantouintiseura Oittaan Uppo-Nallet")||
      $('a[href="'+membership+'"]').filter((_,e)=>$(e).text().trim()==="Jäsenyys – liity/eroa").length!==1)
    throw Error("Oittaa club membership link changed");
  return {checkedAt:checked,fees:fees.digest,city:cityPage.digest};
}

export const localTicketOffers=[
  {
    section:"fi-oittaan-talviuintipaikka-espoo",owner:"Oittaan talviuintipaikka",operator:"Espoon kaupunki",code:"049",
    name:"Oittaan talviuintipaikka",website:oittaaSeed,address:"Kunnarlantie 33-39, 02740 Espoo",environment:"outdoor",
    url:membership,checkedAt,from:"2027-01-01",through:"2027-12-31",read:readOittaa,initialAdmission:[],offers:[],
    verify(proof,checked){return proof?.checkedAt===checked&&proof.fees===membershipProof&&proof.city===oittaaProof;},
    updated:[{title:"Oittaan Uppo-Nallet ry – jäsenmaksut 2027",scope:"Seuran uimakoppien käyttö, ei uinnin eikä ravintolan saunan pääsymaksu",
      prices:["Henkilöjäsen 43 €","Perhejäsenyys 67 €","Rinnakkaisjäsenyys 32 €","Nuoriso- ja opiskelijajäsenyys 22 €","Uusille jäsenille liittymismaksu 25 €"],
      terms:["Liity Suomen Ladun kautta ja pyydä seuralta pukukopin ovikoodi. Saunamaksut eivät sisälly jäsenmaksuun.",
        "Kaupungin meriuimarantojen talviuintiranneke ei ole ilmoitettu tähän pukutilaan."]}],
  },
];
