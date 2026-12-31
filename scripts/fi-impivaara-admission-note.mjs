import {isDeepStrictEqual} from "node:util";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const url="https://www.turku.fi/impivaaran-uimahalli";
const checkedAt="2026-12-31T15:36:00Z";
const oldUrl="https://www.suomi.fi/services/servicepoint/impivaara-swimming-centre-city-of-turku/93d67306-539c-485a-90f5-43da9519b516";
export const oldImpivaaraOffer={title:"Sisäänpääsymaksut (sis. uinti ja kuntosali)",prices:["Kertamaksu: aikuiset 8,40 €","Kertamaksu: alennusryhmät 4,20 €","Perhelippu 17 € (1 aikuinen ja 1–4 lasta tai 2 aikuista ja 1–3 lasta)","10 kerran sarjalataus: aikuiset 65 €, alennusryhmät 32,50 €","4 kk kausilataus: aikuiset 84 €, alennusryhmät 42 €","Yli 65-vuotiaiden turkulaisten senioriranneke 4 kk 42 €","Kimmoke-ranneke 6 kk 45 €"],terms:["Allasosasto on suljettu yleisöltä remontin vuoksi vuodenvaihteeseen 2026–2027 asti; kuntosalit ja kassa ovat avoinna.","Sisäänpääsymaksulla pääsee sekä uimaan että kuntosalille.","Hinnasto kaupungin suomi.fi-palvelutiedoista (päivitetty 10.12.2026); tarkista mahdollinen vuodenvaihteen hinnankorotus tammikuussa."]};
export const correctedImpivaaraOffer={...oldImpivaaraOffer,terms:["Allasosasto on suljettu yleisöltä remontin vuoksi; tarkista avautuminen uimahallin sivulta.",...oldImpivaaraOffer.terms.slice(1)]};
export function impivaaraClosureProof(html){
  const source=nordicPageFingerprint(html,url);
  return source.title.startsWith("Impivaaran uimahalli")&&source.canonical===url&&
    source.headings.includes("Impivaaran uimahalli")&&
    source.text.includes("Allasalue on suljettu yleisöltä remontin vuoksi helmikuuhun 2027 asti.")&&
    source.text.includes("7.12. alkaen allasalue on osittain auki vain rajatuille ryhmille.")&&
    source.text.includes("Kuntosalit ovat avoinna yleisölle 22.9. alkaen. Allasosasto on suljettu yleisöltä.");
}
function correctAdmission(section,at){
  // Correct only the obsolete closure statement. A new hours reading is not
  // a price check: preserve the old price timestamp and price source exactly.
  const rows=section.admission?.filter(row=>row.url===oldUrl)??[];
  if(rows.length!==1)return false;
  const {url:_u,checkedAt:oldAt,...values}=rows[0];
  if(!(Date.parse(oldAt)<Date.parse(at))||!isDeepStrictEqual(values,oldImpivaaraOffer))return false;
  rows[0].terms=structuredClone(correctedImpivaaraOffer.terms);
  return true;
}
export const impivaaraClosureTicket={
  section:"fi-impivaaran-uimahalli",owner:"Impivaaran uimahalli",operator:"Turku",code:"853",name:"Impivaaran uimahalli",
  website:url,address:"Uimahallinpolku 4, 20320 TURKU",environment:"indoor",url,checkedAt,through:"2027-01-31",
  offers:[],verify:impivaaraClosureProof,correctAdmission,
};
