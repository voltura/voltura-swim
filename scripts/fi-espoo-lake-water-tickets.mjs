import {isDeepStrictEqual} from "node:util";
import {espooWinterSpecs,espooWinterWaterAdmissionProof} from "./fi-espoo-winter-water-venues.mjs";

export const espooLakeWaterUrl="https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/talviuintipaikat";
export const oittaaMembershipUrl="https://oittaanupponallet.fi/jasenyydet-liittymineneroaminen/";
export const oittaaMembershipOffer={title:"Oittaan Uppo-Nallet ry – jäsenmaksut 2027",scope:"Seuran uimakoppien käyttö, ei uinnin eikä ravintolan saunan pääsymaksu",
  prices:["Henkilöjäsen 43 €","Perhejäsenyys 67 €","Rinnakkaisjäsenyys 32 €","Nuoriso- ja opiskelijajäsenyys 22 €","Uusille jäsenille liittymismaksu 25 €"],
  terms:["Liity Suomen Ladun kautta ja pyydä seuralta pukukopin ovikoodi. Saunamaksut eivät sisälly jäsenmaksuun.",
    "Kaupungin meriuimarantojen talviuintiranneke ei ole ilmoitettu tähän pukutilaan."]};

const at="2027-01-01T08:46:21.937Z";
const lakeSlugs=["laaksolahden","oittaan"];
function offer(spec){
 return {title:"Talviuinti",scope:"Veden käyttö, ei pukuhuoneen tai saunan käyttö",prices:["Maksuton (0 €)"],
   terms:["Espoon kaupunki ilmoittaa kaikkien talviuintipaikkojen olevan vapaassa käytössä. Talviuintikausi 1.9.–31.5.; ajankohtaisia olosuhteita ja mahdollisia rajoituksia on noudatettava.",
    spec.slug==="laaksolahden"?"Lämmitetyn pukutilan käyttö on erikseen maksullista; avaimen hintaa ei ole ilmoitettu.":"Rannan pukutilat ovat seuran hallinnassa. Ulkoilukeskuksen sauna ja pukutilat ovat erikseen maksullisia."]};
}
export const espooLakeWaterTickets=espooWinterSpecs.filter(s=>lakeSlugs.includes(s.slug)).map(spec=>{
 const water=offer(spec),oittaa=spec.slug==="oittaan";
 return {section:spec.id,owner:spec.name,operator:"Espoon kaupunki",code:"049",
  name:spec.name,website:"https://www.espoo.fi/fi/toimipisteet/"+spec.unit,address:spec.address,environment:"outdoor",
  url:espooLakeWaterUrl,checkedAt:at,through:"2027-05-31",
  matchesExactSection(section){return isDeepStrictEqual(section.location,spec.point)&&
    section.sources?.facts?.url==="https://api.hel.fi/servicemap/v2/unit/"+spec.unit+"/"&&
    !section.closure&&!section.nonPublicAccess&&!section.reservationOnly&&!section.memberSwimming;},
  initialAdmission:[],offers:[water],updated:[water],
  ...(oittaa?{supplementalAdmission:{url:oittaaMembershipUrl,offers:[oittaaMembershipOffer]}}:{}),
  verify(html){return espooWinterWaterAdmissionProof(html,spec);}
 };
});
export const oittaaWaterOffer=espooLakeWaterTickets.find(t=>t.section==="fi-oittaan-talviuintipaikka-espoo").updated[0];
