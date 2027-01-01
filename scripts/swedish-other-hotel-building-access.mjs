import {collectDeclaredBuildingAccess} from "./swedish-vana-building-access.mjs";
const avropa="https://www.avropa.se/ramavtal/ramavtalsomraden/rese--och-motestjanster/hotelltjanster/",print="https://www.avropa.se/HotelConferenceAgreementPage/ShowAccessibility/";
const raw=[
 {id:"hotell-hogland-wellness",name:"Hotell Högland Wellness",operator:"Hotell Högland",city:"Nässjö",municipalityCode:"0682",address:"Esplanaden 4",environment:"indoor",hotel:"Hotell Högland",
  contractId:"23.3-15031-2024-150",contractAddress:"Esplanaden 4 571 31 Nässjö",contractHeading:"Jönköpings län - Nässjö",category:4,contractPath:"jonkopings-lan/nassjo2/nassjo---behovskategori-4/",printId:1073893,
  site:"https://www.hogland.se/spa/spa-paket/",spaTitle:"SPA paket - Hotell Högland",spaHeading:"SPA PAKET",spaEvidence:["VARDAGSMYS MED FRUKOST Entré till Wellnessavdelningen","VARDAGSMYS MED LUNCH Entré till Wellnessavdelningen"],
  hotelUrl:"https://www.hogland.se/hotell-hogland/",hotelTitle:"Prisvärt hotell nära Jönköping med fint SPA och restaurang",hotelHeading:"Hotell Högland",hotelEvidence:["Alla våra hotellgäster har fri tillgång till vår Wellness–med bubbelpooler, massagestolar och nyrenoverad bastu."],
  extraPages:[{url:"https://nassjo.se/uppleva-och-gora/aktivitet/hotell-hogland.html",title:"Hotell Högland - Nässjö kommun",heading:"Hotell Högland",evidence:["Esplanaden 4 571 31 Nässjö"]}]},
 {id:"varbergs-stadshotell-asia-spa",name:"Asia Spa – Varbergs Stadshotell",operator:"Varbergs Stadshotell & Asia Spa",city:"Varberg",municipalityCode:"1383",address:"Kungsgatan 24-26",environment:"mixed",hotel:"Varbergs Stadshotell & Asia Spa",
  contractId:"23.3-15031-2024-254",contractAddress:"Kungsgatan 24-26 432 41 Varberg",contractHeading:"Hallands län - Varberg - Zon 1",category:4,contractPath:"hallands-lan/varberg/varberg-zon-1---behovskategori-4/",printId:1073812,
  site:"https://varbergsstadshotell.com/erbjudanden/dagspa/",spaTitle:"Dagspa i Varberg från 495 kr | Varbergs Stadshotell & Asia Spa",spaHeading:"Dagspa i Varberg",spaEvidence:["Njut av en hel- eller halvdag på Asia Spa","Fyra timmar på Asia Spa"],
  hotelUrl:"https://varbergsstadshotell.com/asia-spa/",hotelTitle:"Asia Spa | Japanskt spa i Varberg | Varbergs Stadshotell & Asia Spa",hotelHeading:"asia Spa",hotelEvidence:["Asia Spa ligger högst upp i hotellet, med en spektakulär utsikt över Varbergs fästning"]},
 {id:"the-wellbox-linkoping",name:"The Wellbox",operator:"Quality Hotel The Box",city:"Linköping",municipalityCode:"0580",address:"Aspögatan 7",environment:"mixed",hotel:"Quality Hotel The Box",
  contractId:"23.3-15031-2024-105",contractAddress:"Aspögatan 7 582 78 Linköping",contractHeading:"Östergötlands län - Linköping - Postort övrig",category:4,contractPath:"ostergotlands-lan/linkoping/linkoping-postort-ovrig---behovskategori-4/",printId:1073848,
  site:"https://www.strawberry.se/spa/sverige/linkoping/the-wellbox/",spaTitle:"Utomhuspool och bastu centralt i Linköping | Strawberry",spaHeading:"The Wellbox – ett av Linköpings härligaste span",spaEvidence:["The Wellbox på Quality Hotel™ The Box att ge dig den avkoppling du behöver.","Dagspa med kärleken eller vännerna","Aspögatan 7, 582 78 Linköping"],
  hotelUrl:"https://www.strawberry.se/hotell/sverige/linkoping/quality-hotel-the-box/",hotelTitle:"Quality Hotel™ The Box | Linköping | Strawberry",hotelHeading:"Quality Hotel™ The Box",hotelEvidence:["för avkoppling på The Wellbox spa.","Aspögatan 1, 582 78, Linköping"],
  extraPages:[{url:"https://alkt.linkoping.se/alktwebbforms/Restaurants/Show/323",allowAbsentCanonical:true,title:"Quality Hotel The Box",heading:"Quality Hotel The Box",evidence:["Serveringsställe Objekt: Quality Hotel The Box Aspögatan 1 582 78 Linköping","Ägare The Box Hotel AB Aspögatan 7 58278 Linköping"]}]}
];
// The Box government/spa address 7 and operator's hotel address 1 are independently
// corroborated by the municipality's named premises/owner record; do not overwrite either.
export const otherHotelBuildingRules=raw.map(r=>({...r,regional:avropa+r.contractPath,url:print+r.printId+"/false/"}));
const byId=new Map(otherHotelBuildingRules.map(r=>[r.id,r]));
export function collectOtherHotelBuildingAccess(f,previous,stamp,fetchOfficial,trySource){
 return collectDeclaredBuildingAccess(f,previous,stamp,fetchOfficial,trySource,byId.get(f?.id));
}
