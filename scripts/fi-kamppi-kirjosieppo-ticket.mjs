import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const url="https://holvi.com/shop/Kirjosieppo/product/246ce1885adba085c96ceb1ad68cc532/";
const article="https://www.kirjosieppo.fi/kerhot-ja-toiminta/uintiryhmat/";
const checkedAt="2026-12-31T16:24:00Z";
export const kamppiCityUrl="https://liikunta.hel.fi/fi/pages/ohjattu-liikunta/soveltavat-ryhmat";
export const kamppiCityOffers=[{
  title:"Sovellettu vesiliikunta – kevät 2027",
  scope:"Vain ilmoittautumista edellyttävä Helsingin kaupungin ohjattu kurssi 11.1.–14.5.2027.",
  prices:["Kausimaksu 47 € (alennusryhmän hinta huomioitu)"],
  terms:["Kurssi on tarkoitettu henkilöille, joilla on pitkäaikaissairaus, vamma tai muu liikunta- tai toimintarajoite. Avustajan tai liikkumisen apuvälineen kanssa voi osallistua.",
    "Ilmoittaudu kaupungin liikuntakaupassa. Tunteja ei järjestetä viikolla 8 eikä arkipyhinä.",
    "Allasalue ei ole vapaassa käytössä; yksittäistä yleisöuintilippua ei myydä. Sauna on käytettävissä liikuntakurssien aikana."],
}];
export const kirjosieppoOffers=[{
  title:"Kirjosieppo ry – Kuikat, aistiesteetön uinti",scope:"Varattava uintiryhmä Kampin liikuntakeskuksessa, kevät 2027",
  prices:["9 uintikertaa 80 € / lapsi"],
  terms:["Peruskouluikäisille neurokirjon lapsille ja nuorille. Mukana oleva aikuinen maksutta. Lapsi ui oman aikuisen valvonnassa; uimataidottomalla aikuinen mukana altaassa.",
    "Omaehtoista uintia, ei uimakoulu eikä yleisöuinnin kertalippu. Sunnuntaisin klo 10–12; alkamisajasta ristiriitaiset tiedot, tarkista päivät ja vapaat paikat varatessasi."],
}];
export const kirjosieppoUrl=url;
export function kirjosieppoProductProof(html){
  const p=nordicPageFingerprint(html,url);
  return p.title==="Kuikat - Aistiesteetön uinti, kevät 2027 — Kirjosiepon kauppa"&&
    p.headings[0]==="Kuikat - Aistiesteetön uinti, kevät 2027"&&
    /Uinti 80\.00 EUR [1-9]\d* in stock Product description/u.test(p.text)&&
    p.text.includes("Helsingissä Kampin liikuntakeskuksessa.")&&p.text.includes("Ryhmässä on 9 uintikertaa kevään 2027 aikana.")&&
    p.text.includes("Ryhmä on suunnattu peruskouluikäisille neurokirjon lapsille ja nuorille.")&&
    p.text.includes("Ryhmä ei ole uimakoulu. Kun ostat paikan lapselle, voit aikuisena tulla itse mukaan maksutta.")&&
    p.text.includes("Uimataidottomilla tulee aina olla oma vanhempi tai turvallinen aikuinen mukana altaassa.");
}
export function kirjosieppoOperatorProof(html){
  const p=nordicPageFingerprint(html,article),$=load(html);
  return p.title==="Uintiryhmät - Kirjosieppo ry"&&p.canonical===article&&
    p.text.includes("Uintihetket toteutuvat sunnuntaisin Helsingissä Kampin liikuntakeskuksessa Ilmoittautuminen kevään 2027 uintiryhmiin on nyt auki!")&&
    p.text.includes("9 uintikertaa kevään 2027 aikana. ✨ 80€ / lapsi.")&&
    $('a[href="https://holvi.com/shop/Kirjosieppo/"]').length>0;
}
async function read({url:requested,html,checkedAt:at,ordinaryDownload,canStartSource,readPage}){
  if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||!canStartSource()||!kirjosieppoProductProof(html))throw Error("Kirjosieppo course sale changed");
  if(!kirjosieppoOperatorProof(await readPage(article)))throw Error("Kirjosieppo operator course changed");
  return {at,verified:true};
}
export const kamppiInitialAdmission=[{
  url:"https://www.suomi.fi/palvelut/palvelupiste/kampin-liikuntakeskus-uima-allas-helsingin-kaupunki-kulttuurin-ja-vapaa-ajan-toimiala/27921436-39de-4561-bd3d-8eebc9ea2ef1",
  checkedAt:"2026-12-12T10:34:00.000Z",title:"Sisäänpääsy",prices:[],
  terms:["Allasalue ei ole vapaassa käytössä — ainoastaan varattuja vuoroja; yksittäistä sisäänpääsyä tai vapaaharjoittelumahdollisuutta ei ole.",
    "Sauna käytettävissä liikuntakurssien aikana.",
    "Liikuntakeskuksessa vain varattuja vuoroja ma-su 8-21; joulu: 23.12 8-15 varauksella, 24.-26.12 suljettu, 31.12 8-15 varauksella, 1.1 suljettu (suomi.fi, paivitetty 29.11.2026)."],
}];
export const kirjosieppoTicket={
  section:"fi-kampin-liikuntakeskuksen-uima-allas",owner:"Kampin liikuntakeskuksen uima-allas",operator:"Helsingin kaupunki",name:"Kampin liikuntakeskuksen uima-allas",code:"091",
  website:"https://palvelukartta.hel.fi/fi/unit/45928",address:"Malminkatu 3, 00100 Helsinki",environment:"indoor",reservationOnly:true,
  url,checkedAt,through:"2027-01-16",read,initialAdmission:kamppiInitialAdmission,
  offers:kirjosieppoOffers,updated:kirjosieppoOffers,supplementalAdmission:{url:kamppiCityUrl,offers:kamppiCityOffers},
  verify(p,at){return p?.at===at&&p.verified===true;},
};
