import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const url="https://www.lonna.fi/saaren-palvelut/sauna/";
const shop="https://reservations.lonna.online/shop";
const info="https://www.lonna.fi/info/";
const checkedAt="2026-12-31T16:01:00Z";
const digest="9956a8613ed3edc6094894acb4cb33feeca7a58f2f231ae8e15b093b91047376";
export function lonnaSaunaProof(html){
  const p=nordicPageFingerprint(html,url);
  return p.canonical===url&&p.title==="Sauna | Lonna"&&p.digest===digest&&
    p.text.includes("Saunavuoro on 23 euroa / vieras ja vuoron pituus on kokonaisuudessaan 2 tuntia.")&&
    p.text.includes("Alle 12-vuotiaat saunovat veloituksetta")&&
    load(html)('a[href="'+shop+'"]').length>0;
}
export function lonnaShopProof(html){
  const p=nordicPageFingerprint(html,shop);
  return p.title==="Lonna"&&p.headings.length===1&&p.headings[0]==="Lonnan lahjakorttikauppa"&&
    p.text.includes("Lonnan saunan lahjakortti 23€ / vieras Lahjakortti on voimassa vuoden ostopäivästä")&&
    p.text.includes("Lonna Moments Oy")&&p.text.includes("saunan varausjärjestelmän ja lahjakorttikaupan käyttöön");
}
export function lonnaSeasonProof(html){
  const p=nordicPageFingerprint(html,info);
  return p.canonical===info&&p.title==="Ota yhteyttä / aukioloajat | Lonna"&&
    p.text.includes("Lonnan saari avautuu taas toukokuussa 2027, tervetuloa!")&&
    p.text.includes("SAUNA Suljettu talveksi");
}
async function read({url:requested,html,checkedAt:at,ordinaryDownload,canStartSource,readPage}){
  if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||Date.parse(at)<Date.parse(checkedAt)||!canStartSource()||!lonnaSaunaProof(html))
    throw Error("Unexpected Lonna sauna tariff");
  if(!lonnaShopProof(await readPage(shop))||!canStartSource())throw Error("Lonna gift card tariff changed");
  if(!lonnaSeasonProof(await readPage(info)))throw Error("Lonna seasonal closure changed; review dates");
  return {at,digest,shop:true,season:true};
}
export const lonnaSeasonTicket={
  section:"fi-lonnan-sauna",owner:"Lonnan sauna",operator:"",code:"091",name:"Lonnan sauna",
  website:url,address:"Lonnan saari, Helsinki",environment:"indoor",reservationOnly:true,url,checkedAt,read,
  verify(p,at){return p?.at===at&&p.digest===digest&&p.shop===true&&p.season===true;},
  offers:[{title:"Saunavuoro",prices:["Saunavuoro 23 €/vieras","Alle 12-vuotiaat veloituksetta"],terms:["Vuoron pituus 2 h; hintaan sisältyvät pesuaineet ja laudeliina.","Ennakkovaraus suositeltava; pyyhevuokra 9 €."]}],
  updated:[
    {title:"Julkaistu saunavuoron hinta",scope:"Lonnan kesäkauden vuoro, sauna suljettu talveksi",
      prices:["Saunavuoro 23 €/vieras","Alle 12-vuotiaat veloituksetta"],terms:["Vuoron pituus 2 h; hintaan sisältyvät pesuaineet ja laudeliina.","Ennakkovaraus suositeltava; pyyhevuokra 9 €.",
        "Lonna ilmoittaa avaavansa toukokuussa 2027. Varmista tarkka päivämäärä ja hinta varatessasi."]},
    {title:"Lonnan saunan lahjakortti",scope:"Verkkokaupassa myytävä lahjakortti, ei avoin saunavuoro talvella",prices:["Saunan lahjakortti 23 €/vieras"],
      terms:["Lahjakortti on voimassa vuoden ostopäivästä. Sauna on suljettu talveksi."]}],
};
