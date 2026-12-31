import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const url="https://www.rantakirppu.fi/uimakoulut";
const checkedAt="2026-12-31T15:29:30Z";
const digest="be3f830a5aa4398a22b235a94eea2c972641d3b9c6911a5c91259a2945927ac1";
export function solbackaCourseProof(html){
  const source=nordicPageFingerprint(html,url);
  if(source.canonical!==url||source.title!=="Uimakoulut Sipoo - Rantakirppu - Rantakirppu Oy"||
      source.headings.length!==1||source.headings[0]!=="Uimakoulut Sipoo")return false;
  // Enrollment availability changes independently of the already published
  // spring course tariff. Pin the complete tariff, age conditions, dates
  // and specific pool address up to the start of the dynamic group list.
  const scopes=[...source.text.matchAll(/Lasten uimakoulut.+?(?= Tiistai \/ Söderkulla)/gu)];
  if(scopes.length!==1)return false;
  const [scope]=scopes[0],rest=source.text.slice(scopes[0].index+scope.length);
  return createHash("sha256").update(scope).digest("hex")===digest&&
    scope.includes("1. laskutuskausi on 8.1.-21.3.2027 (hinta 175 euroa pe ja su, sisältäen 10 uintikertaa, ti ja ke uimakoulu sisältää 9 uintikertaa ja hinta on 157,50 euroa).")&&
    scope.includes("Vesipedot 19.50 euroa / kerta, laskutus kuukausittain.")&&
    scope.includes("Ingman Solbacka, Sipoo. Massbyntie 101, 01150 Söderkulla.")&&
    !/(?:€|\beuro[at]?\b|\bhinta\b|\bmaksu\b)/iu.test(rest);
}
export const solbackaCourseTicket={
  section:"fi-solbackan-uima-allas",owner:"Solbackan uima-allas",operator:"Fastighets Ab Sibbo Solbacka",code:"753",name:"Solbackan uima-allas",
  website:"https://www.solbacka.fi/",address:"Massbyntie 101, 01150 Söderkulla",environment:"indoor",reservationOnly:true,
  url,checkedAt,through:"2027-03-21",initialAdmission:[],initialAdmissionMayBeAbsent:true,offers:[],verify:solbackaCourseProof,
  updated:[{title:"Rantakirpun lasten uimakoulu – kevät 2027",scope:"Ohjattu kurssi Ingman Solbackassa, 1. laskutuskausi 8.1.–21.3.2027",
    prices:["Perjantain tai sunnuntain 10 uintikertaa 175 €","Tiistain tai keskiviikon 9 uintikertaa 157,50 €","Vesipedot 19,50 € / kerta (laskutus kuukausittain)"],
    terms:["Ilmoittaudu kurssille; tarkista ryhmän vapaat paikat. Aloittavalta Vesikirppu-lapselta edellytetään vähintään 3 vuoden ikää ja itsenäistä liikkumista uimapötkön avulla.",
      "Hiihtolomaviikolla 8 ei ole uinteja. Kyseessä kurssimaksu, ei tavallinen yleisöuintilippu."]}],
};
