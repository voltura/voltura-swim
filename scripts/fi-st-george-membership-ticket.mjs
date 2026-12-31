import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const url="https://www.stgeorgehelsinki.com/care/membership";
const website="https://www.stgeorgehelsinki.com/care/spa-and-gym";
const checkedAt="2026-12-31T15:56:00Z";
const digest="60e63597913e6033441b72a8f1f2221263b0b388fe184e0f2c3ff5024bdb9454";
const previous={title:"Sisäänpääsy",prices:[],terms:["Kylpylä on hoitovieraiden ja jäsenten käytössä; sisältyy huonehintaan Cozy-huoneluokkaa lukuun ottamatta. Ikäraja 16 vuotta.","Erillistä päivälipun hintaa ei ole julkaistu; hoitojen hinnat sisältävät kylpylän käytön."]};
const offer={title:"High Performance & Recovery -jäsenyys",scope:"Jäsenyys sisältää kuntosalin sekä sauna- ja allasosaston; ei yleinen päivälippu",
  prices:["3 kuukautta 580 €","6 kuukautta 1 105 €","12 kuukautta 1 840 €"],
  terms:["Sauna ja allas käytettävissä aukioloaikoina, kuntosali 24/7. Jäsenyyden ikäraja 16 vuotta.",
    "Jäsenyyden voi tauottaa jäsenyysehtojen mukaisesti. Erillisistä yleisötapahtumista veloitetaan niiden oma hinta."]};
export function stGeorgeMembershipProof(html){
  const p=nordicPageFingerprint(html,url);
  if(p.canonical!==url||p.title!=="Membership | Hotel St. George"||!p.headings.includes("High Performance & Recovery Membership"))return false;
  const start="Your membership includes",end="Kindly note the age limit for St. George Care membership is 16 years.";
  const i=p.text.indexOf(start),j=p.text.indexOf(end);
  if(i<0||j<i||p.text.indexOf(start,i+1)>=0||p.text.indexOf(end,j+1)>=0)return false;
  return createHash("sha256").update(p.text.slice(i,j+end.length)).digest("hex")===digest&&
    p.text.includes("Access to our sauna and pool facilities during opening hours")&&
    p.text.includes("Membership options 3 months – €580 6 months – €1,105 12 months – €1,840");
}
function correctAdmission(section,at){
  // Event prices have separate ownership and may change independently.
  // Never replace, re-date or duplicate those or a manually added membership.
  const entries=section.admission??[];
  const member=entries.filter(row=>row.url===url);
  if(member.length){
    if(member.length!==1)return false;
    const {url:_url,checkedAt:oldAt,...values}=member[0];
    if(!isDeepStrictEqual(values,offer)||!(Date.parse(oldAt)<Date.parse(at)))return false;
    member[0].checkedAt=at;return true;
  }
  const access=entries.filter(row=>row.url===website);
  if(access.length!==1||entries.some(row=>/jäsenyys|membership/iu.test(row.title)))return false;
  const {url:_url,checkedAt:oldAt,...values}=access[0];
  if(!isDeepStrictEqual(values,previous)||!(Date.parse(oldAt)<Date.parse(at)))return false;
  entries.push({...structuredClone(offer),url,checkedAt:at});return true;
}
export const stGeorgeMembershipTicket={
  section:"fi-st-george-care",owner:"St. George Care",operator:"Hotel St. George",code:"091",name:"St. George Care",
  website,address:"Lönnrotinkatu 4, 00120 Helsinki",environment:"indoor",reservationOnly:true,url,checkedAt,
  offers:[offer],verify:stGeorgeMembershipProof,correctAdmission,
};
