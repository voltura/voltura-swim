import { load } from "cheerio";
import { finnishTicketArticle } from "./fi-ticket-articles.mjs";
const url="https://lahjakortti.scandichotels.fi/";
const checkedAt="2027-01-01T02:40:01.641Z";
const productVenue="Scandicin kylpylähotelleissa Suomessa (Scandic Aulanko, Scandic Laajavuori ja Scandic Eden Nokia)";
const productEnd="sekä pyyhkeet vierailun ajaksi. Oikeuttaa kylpylävierailuun kaikkina viikonpäivinä kylpylän aukioloaikojen mukaisesti. Lähetämme lahjakortin PDF-muodossa sähköpostilla.";
const products=[
  {name:"Kylpyläpäivä kahdelle",price:"42 EUR",group:"kahdelle"},
  {name:"Kylpyläpäivä perhe",price:"64 EUR",group:"kahdelle aikuiselle ja 2-3 lapselle (alle 18 vuotta)"},
];
const normalize=text=>text.replace(/\s+/gu," ").trim();
// Public owner gift-card catalogue, not the checkout. Verify each product
// on its own complete visible/read-more text and reject duplicate rows,
// changed price, age, duration, venues, delivery fees or expiry. Unrelated
// restaurant/hotel gift products are deliberately not admission sources.
export function scandicSpaVoucherProof(html){
 const a=finnishTicketArticle(html,url),$=load(html);
 if(a.title!=="Scandic Hotellin lahjakortti"||a.canonical&&a.canonical!==url||
    a.headings.length!==1||a.headings[0]!=="Lahjakorttikauppa x")return false;
 for(const product of products){
    const cards=$(".wsProduct").toArray().filter(e=>normalize($(e).children(".wsProductName").text())===product.name);
    if(cards.length!==1)return false;
    const c=$(cards[0]),fields=[
      [".wsProductName",product.name],[".wsProductPrice",product.price],
      [".wsProductBody",`Ilahduta kylpyläpäivällä, johon sisältyy 3 h vierailu kylpylän allas- ja saunaosastolla ${product.group} ${productVenue} ${productEnd}`],
      [".wsProductValidityInformation","Lahjakortti on voimassa 12 kuukautta ostohetkestä."],
      [".wsDeliveryPriceContainer",""],
    ];
    if(fields.some(([selector,value])=>c.children(selector).length!==1||normalize(c.children(selector).text())!==value))return false;
 }
 return true;
}
const terms=["3 tunnin käynti allas- ja saunaosastolla; pyyhkeet sisältyvät.",
 "Voimassa 12 kuukautta ostohetkestä. Lahjakortti toimitetaan PDF-muodossa sähköpostilla.",
 "Kaikkina viikonpäivinä kylpylän aukioloaikojen mukaisesti. Tarkista käyntipäivä ja lunastusohjeet kylpylästä.",
 "Ei tavallinen yksittäinen kassalta ostettava sisäänpääsylippu eikä majoituspaketti."];
const offers=[
 {title:"Kylpyläpäivä kahdelle – ennakkoon ostettava lahjakortti",scope:"Kahden henkilön yhteinen 3 tunnin käynti (ei hinta henkilöä kohden)",prices:["Kahden henkilön lahjakortti 42 €"],terms},
 {title:"Kylpyläpäivä perheelle – ennakkoon ostettava lahjakortti",scope:"2 aikuista ja 2–3 alle 18-vuotiasta lasta, yhteinen 3 tunnin käynti",prices:["Perhelahjakortti 64 €"],terms:[...terms,"Noudata kylpylän lasten valvonta- ja ikärajoja."]},
];
const commonRules=["Alle 10-vuotias pääsee allasosastolle vain aikuisen kanssa. Yksi avustaja pääsee maksutta avustajakortilla."];
const sites=[
 {section:"fi-scandic-aulangon-kylpyla",name:"Scandic Aulangon kylpylä",code:"109",address:"Aulangontie 93, 13220 Hämeenlinna",environment:"mixed",slug:"scandic-aulanko",
  prices:["Ma–pe klo 14 asti aikuinen 19,50 €, 3–12-vuotias 12 €","Ma–to klo 14 jälkeen aikuinen 22 €, 3–12-vuotias 15 €","Pe klo 14 jälkeen, la–su, arkipyhinä ja sesonkiaikoina aikuinen 28 €, 3–12-vuotias 18 €","Alle 3-vuotiaat maksutta"],
  rules:["Sesonkihinnat ovat voimassa viikoilla 8–9 ja 42–43, pääsiäisenä torstaista maanantaihin, heinäkuussa sekä 25.12.–6.1.",...commonRules,"Lippuun sisältyvät myös kuntohuone ja virtuaaliset vesijumpat. Hotellivieraille kylpylä sisältyy majoitukseen."]},
 {section:"fi-nokian-kylpylahotelli-eden",name:"Nokian kylpylähotelli Eden",code:"536",address:"Paratiisikatu 2, 37120 Nokia",environment:"mixed",slug:"scandic-eden-nokia",
  prices:["Ma–pe klo 14 asti aikuinen 19,50 €, 3–12-vuotias 16 €","Ma–to klo 14 jälkeen aikuinen 22 €, 3–12-vuotias 17,50 €","Pe klo 14 jälkeen, la–su ja arkipyhinä aikuinen 28 €, 3–12-vuotias 20,50 €","Sesonkiaikoina aikuinen 31,50 €, 3–12-vuotias 23 €","Alle 3-vuotiaat maksutta"],
  rules:["Sesonkihinnat korvaavat muut päivähinnat viikoilla 8–9 ja 42–43, pääsiäisenä torstaista maanantaihin, heinäkuussa sekä 25.12.–6.1.",...commonRules,"Lippuun sisältyvät altaat, saunat ja vesijumpat. Hotellivieraille kylpylä sisältyy majoitukseen."]},
 {section:"fi-kylpyla-scandic-laajavuori",name:"Kylpylä Scandic Laajavuori",code:"179",address:"Laajavuorentie 30, 40740 Jyväskylä",environment:"indoor",slug:"scandic-laajavuori",
  prices:["Ma–pe klo 14 asti aikuinen 19,50 €, 3–12-vuotias 9,90 €","Ma–to klo 14 jälkeen aikuinen 21,80 €, 3–12-vuotias 13 €","Pe klo 14 jälkeen, la–su, arkipyhinä ja sesonkiaikoina aikuinen 28 €, 3–12-vuotias 16 €","Alle 3-vuotiaat maksutta"],
  rules:["Sesonkihinnat ovat voimassa viikoilla 8–9 ja 42–43, pääsiäisenä torstaista maanantaihin sekä 25.12.–6.1.",...commonRules,"Lippuun sisältyvät myös kuntosali ja vesijumpat. Hotellivieraille kylpylä sisältyy majoitukseen."]},
];
export const scandicPublicVouchers=sites.map(({slug,prices,rules,...site})=>{
 const website=`https://www.scandichotels.com/fi/hotellit/${slug}/kylpyla`;
 return {...site,owner:site.name,operator:"",website,url,checkedAt,
  offers,updated:offers,verify:scandicSpaVoucherProof,
  supplementalAdmission:{url:website,offers:[{title:"Kylpylän päiväliput",prices,terms:rules}]},
 };
});
