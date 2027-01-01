import {load} from "cheerio";
import {finnishTicketArticle} from "./fi-ticket-articles.mjs";

const website="https://saunahuone.fi/aloitussivu/sauna-1";
const url="https://saunahuone.fi/aloitussivu/hinnasto";
const venueDigest="d3b01420b4f4032ce0936104b723cdc029cfd21f48ad732f001a07318ec8f580";
const priceDigest="c84bfe16144212f0c7cc5aacd3aeb06d4f3657fc8daac3e652b3ebd7612eb93e";
const publicOffer={title:"Yleiset sauna-/talviuintivuorot 2026–2027",
 prices:["Kertakävijä 15 €","Lapset 5–15 v. maksavan aikuisen seurassa 5 €","Lapset 0–4 v. maksutta","Kausimaksu 175 € (syksy tai kevät 90 €)"],
 terms:["Vuorot 31.8.–15.12.2026 ja 11.1.–27.4.2027: ma 19.30–21 miehet, ti 19.30–21 naiset; kertakävijän paikka varattava etukäteen. Hintaan sisältyvät laudeliina ja shampoot. Tarkista ennen kautta 2027–2028."]};
const springPublic={...publicOffer,terms:["Vuorot on tarkoitettu Rovaniemellä tai lähikunnissa asuville tai työskenteleville.","Kevätkausi 11.1.–27.4.2027: ma 19.30–21 miehet, ti 19.30–21 naiset. Kertakävijän on varattava paikka etukäteen. Hintaan sisältyvät laudeliina ja shampoot."]};
export function sinetanPrivateProof({venue,tariff}={}){
 if(typeof venue!=="string"||typeof tariff!=="string")return false;
 const a=finnishTicketArticle(venue,website),b=finnishTicketArticle(tariff,url),$=load(venue);
 const linked=$('a[href="'+url+'"],a[href="/aloitussivu/hinnasto"]').toArray().some(el=>$(el).text().trim()==="Hinnasto"&&
  !$(el).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length);
 return linked&&a.canonical===website&&a.title==="Sauna | Sinetän Saunahuone"&&a.digest===venueDigest&&
  a.text.includes("Rentouttava yksittäinen saunavuoro kenelle tahansa.")&&
  a.text.includes("Kylmäaltaan käyttö sisältyy aina saunavarauksiin talvikaudella 1.9.-30.4.")&&
  b.canonical===url&&b.title==="Hinnasto | Sinetän Saunahuone"&&b.digest===priceDigest&&
  ["Yksityissauna alkaen 70€ / h, sis. 1-2hlöä","Vakiovuoro 60€ / h tai esim. 90€ / 2h",
   "Yksityisvarauksissa emme veloita alle 10-vuotiaista lapsista","Voit peruuttaa yksityisvarauksen maksutta yli 7 päivää ennen varausta"].every(s=>b.text.includes(s));
}
export const sinetanPrivateTicket={
 section:"fi-sinetan-saunahuone-rovaniemi",name:"Sinetän Saunahuone",owner:"Sinetän Saunahuone",operator:"RiikoSa Oy",code:"698",
 website,address:"Jaarasenharjuntie 5, 97220 Sinettä",environment:"indoor",url,checkedAt:"2027-01-01T01:14:35.829Z",
 supplementalAdmission:{url:website,offers:[publicOffer]},
 alternateSupplementalAdmissions:[{url:website,offers:[springPublic]}],
 offers:[{title:"Yksityinen saunavuoro",scope:"Erikseen varattava sauna kenelle tahansa, ei yleisövuoron sisäänpääsymaksu",
  prices:["Alkaen 70 € / tunti (1–2 henkilöä)","Alle 10-vuotiaat lapset maksutta yksityisvarauksessa",
  "Vakiovuoro 60 € / tunti tai esimerkiksi 90 € / 2 tuntia"],
  terms:["Kylmäaltaan käyttö sisältyy saunavaraukseen talvikaudella 1.9.–30.4. Kesällä varmista erikseen.",
   "Yksityisvarauksen voi peruuttaa maksutta yli 7 päivää ennen varausta. Kysy vapaat ajat ja ryhmähinta."]}],
 async read({url:address,html,readPage,canStartSource}){
  if(address!==url||typeof html!=="string"||!canStartSource())throw Error("Sinetän sauna scope unavailable");
  return {tariff:html,venue:await readPage(website)};
 },
 verify:sinetanPrivateProof,
};
