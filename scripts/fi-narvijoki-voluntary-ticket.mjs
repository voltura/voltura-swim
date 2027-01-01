import { load } from "cheerio";
import { finnishTicketArticle } from "./fi-ticket-articles.mjs";
const url="https://www.narvijoki.com/hinnasto/",venue="https://www.narvijoki.com/vapaa-ajanalue/";
const at="2027-01-01T02:28:22.984Z";
const tariffProof="a2f4367c7c6ac73f6a7fd93fe50f7053f103dd18026fc4adcb861c641d938ea2";
const venueProof="99542dd511b0de1c2a9f0e8d309050765c7006255e5b0681a2f55457565bc6b9";

export function narvijokiVenue(html){
  const article=finnishTicketArticle(html,venue),$=load(html);
  if(article.digest!==venueProof||article.canonical!==venue)return false;
  return $('a[href="/hinnasto/"]').toArray().filter(a=>
    $(a).text().trim()==="HINNASTO"&&$(a).closest(".ez-c").find("h1").text().trim()==="MAAUIMALA"
  ).length===1;
}
export function narvijokiTariff(html){
  const article=finnishTicketArticle(html,url);
  return article.digest===tariffProof&&article.canonical===url&&
    article.text.includes("Tiedot päivitetty: 4/2025")&&article.text.includes("Vapaaehtoinen kannatusmaksu");
}
// The venue's own linked tariff states a voluntary contribution for the
// outdoor pool. Its revision is explicitly April 2025, not a 2027 season
// announcement. Only the deployed ordinary pool offer is migrated, never
// the separate sauna/cottage rentals in the other existing seed offer.
export const narvijokiVoluntaryTicket={
  section:"fi-narvijoen-maauimala",owner:"Närvijoen maauimala",operator:"",code:"301",
  name:"Närvijoen maauimala",website:"https://api.lipas.fi/v1/sports-places/98169",
  address:"Mäntylänkuja 36, 66370 Närvijoki",environment:"outdoor",
  previousUrl:"https://www.narvijoki.com/",url,checkedAt:at,
  offers:[{title:"Maauimala",prices:["Vapaaehtoinen kannatusmaksu (ei kiinteää pääsymaksua)"],
    terms:["Avoinna kesän jokaisena päivänä.","Närvijoen kyläseura ry ylläpitää aluetta talkoovoimin.","Recheck before summer 2027."]}],
  updated:[{title:"Maauimalan julkaistu maksuperiaate",scope:"Yleisöuinti maauimalan ollessa avoinna",
    prices:["Vapaaehtoinen kannatusmaksu (ei kiinteää pääsymaksua)"],
    terms:["Kyläseuran maauimalasivulta linkitetty hinnasto, viimeksi päivitetty 4/2025. Maksuperiaate koskee maauimalaa, ei erikseen vuokrattavaa saunaa.",
      "Kesän 2027 aukioloa tai mahdollisia maksumuutoksia ei ole vielä julkaistu; varmista ne kyläseuralta ennen käyntiä."]}],
  async read({url:requested,html,checkedAt,ordinaryDownload,readPage,canStartSource}){
    if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||Date.parse(checkedAt)<Date.parse(at)||!narvijokiTariff(html))
      throw Error("Unexpected Närvijoki pool tariff");
    if(!canStartSource()||!narvijokiVenue(await readPage(venue)))throw Error("Närvijoki venue tariff link changed");
    return {checkedAt,tariffProof,venueProof};
  },
  verify(proof,checkedAt){return proof?.checkedAt===checkedAt&&proof.tariffProof===tariffProof&&proof.venueProof===venueProof;},
};
