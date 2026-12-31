import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const url="https://gopark.fi/varaukset/verkkokauppa/";
const sauna="https://gopark.fi/varaus/saunakylan-viikonloppu/";
const season="https://gopark.fi/varaus/vesipuisto-touhupark-kausikortti/";
const checkedAt="2026-12-31T16:17:00Z";
const suffix=" - Elämyspuisto GoPark - Varaa verkosta!";
function product(html,link,title,price,phrases){
  const p=nordicPageFingerprint(html,link), $=load(html);
  return p.canonical===link&&p.title===title+suffix&&p.headings[0]===title&&
    $(".summary .price").text().replace(/\s+/gu," ").trim()===price&&
    $("button.single_add_to_cart_button").length===1&&!$("button.single_add_to_cart_button").is("[disabled],.disabled")&&
    phrases.every(phrase=>p.text.includes(phrase));
}
export function goparkSaunaProof(html){
  return product(html,sauna,"Saunakylälippu kahdelle (pe tai la kesällä 2027)","44,00 €",[
    "Saunakylän saunoissa saunotaan kesän tullen perjantaisin ja lauantaisin kahdessa puusaunassa ja telttasaunassa",
    "Perjantaisin ja lauantaisin saunakylässä nautitaan ihanista ohjatuista saunaelämyksistä. Nämä kaikki ihanuudet kuuluvat lipun hintaan.",
    "Saunakylävierailulle ei ole aikarajoitusta.",
  ]);
}
export function goparkSeasonProof(html){
  return product(html,season,"Vesipuisto, TouhuPark ja sauna -kausikortti, kesä 2027","149,00 €",[
    "Kausikortti oikeuttaa myös rantasaunan käyttöön kausikortin voimassaoloajan.",
    "Kausikortti on voimassa koko kesäkauden 2027 vesipuiston ja TouhuParkin avaamisesta koulujen alkuun saakka.",
    "Kausikortti on henkilökohtainen.",
  ]);
}
async function read({url:requested,html,checkedAt:at,ordinaryDownload,canStartSource,readPage}){
  if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||!canStartSource())throw Error("Unexpected GoPark ticket source");
  const p=nordicPageFingerprint(html,url),$=load(html);
  if(p.canonical!==url||p.title!=="Verkkokauppa - Elämyspuisto GoPark - Varaa verkossa!"||
    !$('a[href="'+sauna+'"]').length||!$('a[href="'+season+'"]').length)throw Error("GoPark public shop links changed");
  if(!goparkSaunaProof(await readPage(sauna))||!canStartSource())throw Error("GoPark 2027 sauna sale changed");
  if(!goparkSeasonProof(await readPage(season)))throw Error("GoPark 2027 season sale changed");
  return {at,verified:true};
}
export const goparkSummerPresale={
  section:"fi-toijalan-sataman-sauna-akaa",owner:"Toijalan sataman sauna",operator:"Elämyspuisto GoPark",name:"Toijalan sataman sauna",code:"020",
  website:"https://gopark.fi/talvisauna/",address:"Kangassaarentie 14, 37800 Akaa",environment:"indoor",url,checkedAt,through:"2027-05-31",read,
  verify(p,at){return p?.at===at&&p.verified===true;},
  supplementalAdmission:{url:"https://gopark.fi/talvisauna/",offers:[{title:"Kertakäynti",prices:["Kertakäynti, aikuinen 10 €","Kertakäynti, alle 12-vuotias 5 €","10-kortti 90 €"],terms:["Talvisauna; kevätkausi 4.1.–31.3.2027. Kausikortin kampanjahinta 99 € (norm. 190 €) ei sisällytetty."]}]},
  alternateSupplementalAdmissions:[{url:"https://gopark.fi/talvisauna/",offers:[{title:"Kertakäynti",prices:["Kertakäynti 10 €","Kertakäynti alle 15-vuotiaalle 5 €","10-kortti 90 €","Kevätkauden kausikortti 190 €, alle 15-vuotiaalle 129 €"],terms:["Talvisaunan kevätkausi on 4.1.–31.3.2027.","Kausikortti on henkilökohtainen. 10-korttia voi käyttää koko perhe."]}]}],
  offers:[
    {title:"Saunakylälippu kahdelle",scope:"Verkkokaupan ennakkomyynti, kesä 2027 (pe tai la)",prices:["Kaksi henkilöä 44 €"],terms:["Saunakylä, palju ja ohjatut saunaelämykset sisältyvät; ei käynnin aikarajoitusta. Tarkista kesäkauden aukioloajat operaattorilta."]},
    {title:"Vesipuiston, TouhuParkin ja rantasaunan kausikortti",scope:"Verkkokaupan ennakkomyynti, kesä 2027",prices:["Henkilökohtainen kausikortti 149 €"],terms:["Voimassa vesipuiston ja TouhuParkin avaamisesta koulujen alkuun, aukioloaikojen puitteissa; sisältää rantasaunan. Avaaminen sääolosuhteiden mukaan."]},
  ],
};
