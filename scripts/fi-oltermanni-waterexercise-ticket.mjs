import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const url="https://fysiotreenari.com/fysiotreenari/kuntoutuspalvelut-2/";
const location="https://fysiotreenari.com/kuntoutuspalvelut/";
const website="https://oltermanni.fi/tilat/";
const checkedAt="2026-12-31T15:47:00Z";
const priceDigest="c85fbc1e680a141c1be55de51b37c20f8fcb30ca62fb9112c4323dd113eec124";
const locationDigest="4a7bad5bdf7f4b3e6a5cc6da21c7ee0a834cfc31619809a6a4af7b6d95289a58";
function scope(text,regex,digest){
  const found=[...text.matchAll(regex)];
  return found.length===1&&createHash("sha256").update(found[0][0]).digest("hex")===digest;
}
export function oltermanniPriceProof(html){
  const p=nordicPageFingerprint(html,url);
  return p.canonical===url&&p.title==="Kuntoutuspalvelut hinnasto - FYSIOTREENARI"&&p.headings.includes("Kuntoutuspalvelut hinnasto")&&
    load(html)('a[href="'+location+'"]').length>0&&scope(p.text,/Allasterapia, Vesijumppa.+?(?= Jalkaterapia)/gu,priceDigest);
}
export function oltermanniLocationProof(html){
  const p=nordicPageFingerprint(html,location);
  return p.canonical===location&&p.headings.includes("Kuntoutuspalvelut")&&
    load(html)('a[href="'+url+'"]').length>0&&
    scope(p.text,/Allasterapia, vesijumppa.+?(?= Jalkaterapia)/gu,locationDigest)&&p.text.includes("Oulunkylässä Oltermannintie 8.");
}
async function read({url:requested,html,checkedAt:at,ordinaryDownload,canStartSource,readPage}){
  if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||Date.parse(at)<Date.parse(checkedAt)||!canStartSource()||!oltermanniPriceProof(html))
    throw Error("Unexpected Oltermanni water exercise tariff");
  if(!oltermanniLocationProof(await readPage(location)))throw Error("Oltermanni water exercise venue changed");
  return {at,priceDigest,locationDigest};
}
export const oltermanniExerciseTicket={
  section:"fi-oltermannikeskuksen-uima-allas",owner:"Oltermannikeskuksen uima-allas",operator:"Kiinteistö Oy Oltermannintie 8",code:"091",
  name:"Oltermannikeskuksen uima-allas",website,address:"Oltermannintie 8, 00620 Helsinki",environment:"indoor",reservationOnly:true,
  url,checkedAt,read,verify(p,at){return p?.at===at&&p.priceDigest===priceDigest&&p.locationDigest===locationDigest;},
  supplementalAdmission:{url:website,offers:[{title:"Sisäänpääsy",prices:[],terms:["Uima-allasta voi käyttää vain, jos paikalla on henkilö, jolla on sekä ensiapu- että vesipelastuskoulutus.","Liikuntatilat varataan erikseen; yksittäistä sisäänpääsyä tai hintaa ei ole julkaistu."]}]},
  offers:[{title:"Fysiotreenarin ohjattu vesijumppa",scope:"Fysioterapeutin ryhmä Oltermannintiellä, ei omatoiminen yleisöuinti",
    prices:["45 min 16 €","Tiistain vesijumppa (45 min + 15 min uima-aika) 17,50 €"],
    terms:["Ilmoittaudu ja varmista vapaat paikat Fysiotreenarilta. Ryhmään voi liittyä kesken kauden; ryhmässä enintään 13 osallistujaa.",
      "Hinta koskee ohjattua vesijumppaa, ei altaan vuokrausta tai tavallista uintilippua."]}],
};
