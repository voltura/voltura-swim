import {createHash} from "node:crypto";
import {load} from "cheerio";
import {finnishTicketArticle} from "./fi-ticket-articles.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const url="https://ii.oncloudos.com/cgi/DREQUEST.PHP?id=2025635-7&page=meetingitem";
const search="https://ii.oncloudos.com/cgi/DREQUEST.PHP?alo=1&page=meeting_search&kas=&koh=2&siv=100&dir=1&jar=1&txt=";
const venueIndex=search+"Vihkosaaren",feeIndex=search+"avantouint";
const notice="https://www.ii.fi/ajankohtaista/vihkosaaren-avantouintipaikan-pukukoppi-kaytettavissa";
const checkedAt="2027-01-01T00:02:48.830Z";
const decisionProof="4ebb23dc4db13090b68bd56209bf094005427cdbc8f7c803e9b90c01079987ae";
const venueIndexProof="c647abcef2dafae31b93c662209f6525bb98cff34c23b7443e7489c77025e245";
const feeIndexProof="86d56a379b438460b039b8c601d63cb2f0c3910561b8bee76dbf1d6bff58bf29";
const noticeProof="763d87560564cf5c9029ab3c0a16dc48c0e373d48b01d918663df9e8d4b76cc4";
const normalize=t=>t.normalize("NFC").replace(/\s+/gu," ").trim();
const digest=t=>createHash("sha256").update(t).digest("hex");

// The public decision history has older prices and a draft. Only the
// adopted September 2025 §108 (including the added family price) is valid;
// it is open-ended and explicitly covers next-season key reactivation.
// Check both exact official archive searches for newer venue/fee decisions
// and the subsequent municipal notice confirming the continuing annual fee.
export function vihkosaariDecision(html){
  const p=finnishTicketArticle(html,url);
  return p.digest===decisionProof&&
    p.title==="Yhdyskuntalautakunta Pöytäkirja 23.09.2025/Pykälä 108 | Dynasty tietopalvelu : Iin kunta"&&
    ["Yhdltk 23.09.2025 § 108","Kausimaksu yhdeltä henkilöltä kulkutunnisteineen 30 €",
      "Kausimaksu ryhmälippu (maksimissaan 5 henkilölle) kulkutunnisteineen 75 €",
      "Kausimaksu aleryhmiin kuuluvilta henkilöiltä kulkutunnisteineen",
      "Päätösesitys hyväksyttiin yksimielisesti lisäyksellä; kausimaksu perhelippu 60 euroa.",
      "Kulkutunniste voidaan uudelleenaktivoida seuraavalla kaudella, jolloin yllä mainituista maksuista vähennetään 5 €."].every(t=>p.text.includes(t));
}
export function vihkosaariIndex(html,source){
  if(source!==venueIndex&&source!==feeIndex)return false;
  const p=nordicPageFingerprint(html,source),$=load(html);
  const links=$("td.filetitle a[href]").filter((_,e)=>{
    const u=new URL($(e).attr("href"),source);
    return u.origin==="https://ii.oncloudos.com"&&u.pathname==="/cgi/DREQUEST.PHP"&&
      u.searchParams.get("page")==="meetingitem"&&u.searchParams.get("id")==="2025635-7";
  });
  const expected=source===venueIndex?"Haun tulos [1-9/9]":"Haun tulos [1-5/5]";
  return p.digest===(source===venueIndex?venueIndexProof:feeIndexProof)&&
    p.title===expected+" | Dynasty tietopalvelu : Iin kunta"&&
    p.headings.includes(expected)&&links.length===1;
}
export function vihkosaariNotice(html){
  const p=nordicPageFingerprint(html,notice),$=load(html);
  const body=$(".node--id-5619 .field-name-body .field__item");
  const title="Vihkosaaren avantouintipaikan pukukoppi käytettävissä";
  return p.title===title+" | Iin kunta"&&p.headings.includes(title)&&body.length===1&&
    p.canonical==="http://www.ii.fi/ajankohtaista/vihkosaaren-avantouintipaikan-pukukoppi-kaytettavissa"&&
    digest(normalize(body.text()))===noticeProof&&
    p.text.includes("rannekkeilla viimekauden maksulla")&&p.text.includes("Uusia rannekkeita voi ostaa Iisi-areenan palvelutiskiltä.")&&
    p.text.includes("Aktivoimattomat käyttö-oikeudet suljetaan lokakuun 1. päivä, muistathan maksaa vuosimaksun.");
}
async function read({url:requested,html,checkedAt:at,ordinaryDownload,canStartSource,readPage}){
  if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||Date.parse(at)<Date.parse(checkedAt)||!vihkosaariDecision(html))
    throw Error("Unexpected Vihkosaari tariff decision");
  if(!canStartSource()||!vihkosaariIndex(await readPage(venueIndex),venueIndex)||
     !canStartSource()||!vihkosaariIndex(await readPage(feeIndex),feeIndex))
    throw Error("Vihkosaari decision register changed");
  if(!canStartSource()||!vihkosaariNotice(await readPage(notice)))
    throw Error("Vihkosaari annual-fee notice changed");
  return {at,decisionProof,venueIndexProof,feeIndexProof,noticeProof};
}

export const vihkosaariSwimTicket={
  section:"fi-vihkosaaren-talviuintipaikka",owner:"Vihkosaaren talviuintipaikka",operator:"Iin kunta",code:"139",
  name:"Vihkosaaren talviuintipaikka",website:"https://ii.fi/liikunta-leikkipaikat-ja-luontokohteet",
  address:"Illinsaarentie 18, 91100 Ii",environment:"outdoor",
  previousUrl:"https://ii.fi/ajankohtaista/vihkosaaren-talviuintipaikka-avattu-1102025-kausimaksu-ja-kulkulatka-iisi-areenalta",
  url,checkedAt,read,
  verify(p,at){return p?.at===at&&p.decisionProof===decisionProof&&p.venueIndexProof===venueIndexProof&&
    p.feeIndexProof===feeIndexProof&&p.noticeProof===noticeProof;},
  offers:[{title:"Kausimaksu 2025–2026",prices:["Kausimaksu 30 €","Alennettu 20 €","Perhe 60 €","Ryhmä (enint. 5) 75 €"],
    terms:["Hinnat kaudelle 2025–2026 — tarkista kauden 2026–2027 hinta ennen käyntiä."]}],
  updated:[{title:"Talviuintipaikan kausimaksut (viimeisin julkaistu päätös)",scope:"Talviuintipaikka ja lämmitetty pukukoppi, kulkutunniste",
    prices:["Henkilö 30 €","Alennusryhmät 20 €","Perhe 60 €","Ryhmä enintään 5 henkilöä 75 €"],
    terms:["Yhdyskuntalautakunnan päätös 23.9.2025 § 108, jossa ei ole hinnaston voimassaolon päättymispäivää; seuraavan kauden uudelleenaktivoinnista vähennetään 5 €.",
      "Kunnan myöhemmän tiedotteen mukaan vuosimaksu ja kulkutunniste lunastetaan tai aktivoidaan Iisi-areenalla. Varmista ajantasainen kausimaksu palvelutiskiltä.",
      "Kertalippu on ollut selvityksessä, mutta käyttöönottoa ei ole vahvistettu. Erillinen vuokrasauna ei sisälly kausimaksuun."]}],
};
