import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {lehtimakiProof} from "./fi-lehtimaki-public-access.mjs";

const url="https://www.lehtimaenopisto.fi/palvelut/";
const previousUrl=url+"uimahalli-ja-tilavuokrat/";
const norm=value=>value.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],[aria-disabled=true i],s,del,strike,template";
const obscured=(el,$)=>el.closest(hidden).length||el.parents().addBack().toArray().some(n=>
 /(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(n).attr("style")??""));
const expected=[
 ["1 sauna","100,00 €","Ryhmän koko max 15 henkilöä"],
 ["2 saunaa","120,00 €","Ryhmän koko max 20 henkilöä"],
];

export function lehtimakiSaunaHireProof(html){
 try{
  // Reuse the institution's existing exact current public-access proof. It
  // establishes the same facility, private sauna hire and no public swim.
  if(lehtimakiProof(html).digest!=="d9bca1b5f1785ff0401c1a09642ce9172e47e782295c9c61c3c2e531c01a15ab")return false;
  const $=load(html),scope=$("aside#palvelubannerit-wrapper > section > article > div#solu8151");
  const heading=scope.children("h2").filter((_,el)=>norm($(el).text())==="Tilavuokrat");
  // The actual second sauna price table further down belongs to school
  // swimming, not general rental. Require the exact heading and adjacent
  // private-sauna subsection, including its group limits.
  const spacer=heading.next(),label=spacer.next(),gap=label.next(),table=gap.next();
  if(scope.length!==1||heading.length!==1||!spacer.is("p")||norm(spacer.text())||
    !label.is("p")||norm(label.text())!=="Tilaussaunat (lähinnä viikonloppuisin)"||
    !gap.is("p")||norm(gap.text())||!table.is("table")||
    [scope,heading,spacer,label,gap,table].some(el=>obscured(el,$))||table.find(hidden).length)return false;
  const rows=table.find("tr");
  if(rows.length!==2||rows.toArray().some(el=>$(el).children("td").length!==3||
    $(el).children().length!==3||obscured($(el),$)))return false;
  return same(rows.toArray().map(el=>$(el).children("td").toArray().map(n=>norm($(n).text()))),expected);
 }catch{return false;}
}
const old={
 title:"Uimahallin hinnasto yleisölle",
 prices:["Aikuiset 8,00 €","Lapset (6–15 v) 5,00 €","Eläkeläiset / opiskelijat 6,50 €","Alle 6-vuotiaat aikuisen seurassa ilmaiseksi",
  "Sarjaliput: 20 kpl 144,00 €, 30 kpl 200,00 €, 50 kpl 350,00 €","Sarjaliput eläkeläiset/opiskelijat: 20 kpl 104,00 €",
  "Kuntosali sis. uinnin 13,00 €/henkilö (eläkeläiset 10,00 €)"],
 terms:["Uimahalli on tällä hetkellä lähinnä opiston omassa käytössä; yleisöuinteja ei toistaiseksi järjestetä — varmista saatavuus opistolta (040 035 3826).",
  "Hinnasto on päiväämätön; tarkista ajantasaisuus ennen käyntiä.",
  "Tilaussaunat: 1 sauna 100,00 € (max 15 hlö), 2 saunaa 120,00 € (max 20 hlö)."],
};
export const lehtimakiPrivateSaunaTicket={
 section:"fi-lehtimaen-opiston-uimahalli",owner:"Lehtimäen Opiston uimahalli",operator:"Lehtimäen Opisto",
 code:"005",name:"Lehtimäen Opiston uimahalli",website:url,address:"Opistotie 1, 63500 Lehtimäki",environment:"indoor",reservationOnly:true,
 url,previousUrl,checkedAt:"2027-01-01T01:42:11.000Z",
 // Like the existing public-access programme this is a review cap, not an
 // announced closure or opening date.
 through:"2027-01-31",
 offers:[old],
 updated:[{title:"Tilaussaunat",scope:"Opiston erikseen vuokrattava saunaosasto; ei yleisöuintilippu",
  prices:["1 sauna 100 € (enintään 15 henkilöä)","2 saunaa 120 € (enintään 20 henkilöä)"],
  terms:["Tilaussaunat lähinnä viikonloppuisin, varaaminen ja saatavuus opistolta.",
   "Yleisöuintivuoroja ei toistaiseksi ole. Hinta koskee saunavuokrausta; allaspääsyä tai vuoron kestoa ei ole vahvistettu hinnastossa."]}],
 verify:lehtimakiSaunaHireProof,
};
