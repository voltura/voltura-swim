import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const url="https://tatu.myclub.fi/flow/events/11837345";
const article="https://tatu.fi/uimakoulut/uimarikoulu-6-12-v/";
const checkedAt="2026-12-31T16:07:00Z";
const title="Uimarikoulu - Viola-koti - Ma klo 18.15 (K2027)";
const tariff="Kausi: Kevät 2027 Ryhmä: Uimarikoulu Opetuskerran kesto: 45 min Aika: Ma klo 18.15-19.00 Paikka: Viola-koti Aloitus pvm: 11.1.2027 Lopetus pvm: 26.4.2027 Ryhmä kokoontuu 15 kertaa (uinteja ei järjestetä pääsiäisenä 29.3.) Hinta: 215 € (sis. jäsenmaksun kevätkaudelle 2027)";
export function violaCourseProof(html){
  const p=nordicPageFingerprint(html,url);
  return p.title===title&&p.headings.includes("TaTU Tampere Ry myClub")&&p.text.includes(tariff)&&
    p.text.includes("8.1.2027 23:30")&&p.text.includes("Uimarikoulu on tarkoitettu 6-10-vuotiaille vesirohkeille lapsille.")&&
    p.text.includes("Kurssin hinta sisältää opetuksen, jäsenmaksun, vakuutuksen ja uimahallin sisäänpääsyn uintiharjoituksen ajalle.");
}
export function violaOperatorProof(html){
  const p=nordicPageFingerprint(html,article);
  return p.canonical===article&&p.title==="(Uimakoulut) Uimarikoulu 6–10 v | TaTU Tampere"&&
    p.text.includes("Uimarikouluun tullessa ensimmäistä kertaa hyvä vaihtoehto on Tampereen Portin ja Viola-Kodin ryhmät.");
}
async function read({url:requested,html,checkedAt:at,ordinaryDownload,canStartSource,readPage}){
  if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||!canStartSource()||!violaCourseProof(html))
    throw Error("Unexpected TaTU Viola course offer");
  if(!violaOperatorProof(await readPage(article)))throw Error("TaTU Viola course operator changed");
  return {at,verified:true};
}
export const violaCourseTicket={
  section:"fi-viola-kodin-uima-allas",owner:"Viola-kodin uima-allas",operator:"Viola-kotiyhdistys ry",code:"837",name:"Viola-kodin uima-allas",
  website:"https://api.lipas.fi/v1/sports-places/525517",address:"Juhlatalonkatu 4, 33100 Tampere",environment:"indoor",reservationOnly:true,
  url,checkedAt,through:"2027-01-08",initialAdmission:[],initialAdmissionMayBeAbsent:true,offers:[],read,
  verify(p,at){return p?.at===at&&p.verified===true;},
  updated:[{title:"TaTU Tampereen uimarikoulu",scope:"Viola-kodin ohjattu maanantairyhmä, kevät 2027",
    prices:["15 opetuskertaa (45 min) 215 €"],
    terms:["11.1.–26.4.2027; ei uintia pääsiäisenä 29.3. Sisältää opetuksen, jäsenmaksun, vakuutuksen ja altaan käytön opetuksen aikana.",
      "6–10-vuotiaille vesirohkeille lapsille. Ilmoittaudu viimeistään 8.1.2027; tarkista vapaat paikat. Kyseessä kurssimaksu, ei tavallinen yleisöuintilippu."]}],
};
