import {collectDeclaredBuildingAccess} from "./swedish-vana-building-access.mjs";
// The property is independently confirmed by the operator's standing location statement,
// its current contact page and separate public booking. The expired autumn 2026 promotion
// on the location page is never parsed or published.
export const viitalizeBuildingRule={
 id:"viitalize-spa-ulriksdal",name:"Viitalize Spa & Wellness",operator:"Viitalize",city:"Solna",municipalityCode:"0184",address:"Kolonnvägen 41",environment:"indoor",
 hotel:"AC by Marriott Stockholm Ulriksdal",contractId:"23.3-15031-2024-164",contractAddress:"Kolonnvägen 41 170 67 Solna",contractHeading:"Stockholms län - Solna - Postort övrig",category:4,
 regional:"https://www.avropa.se/ramavtal/ramavtalsomraden/rese--och-motestjanster/hotelltjanster/stockholms-lan/solna/solna-postort-ovrig---behovskategori-4/",printId:1073936,url:"https://www.avropa.se/HotelConferenceAgreementPage/ShowAccessibility/1073936/false/",
 site:"https://www.viitalize.se/",spaTitle:"viitalize.se",spaHeading:{primary:"Welcome to Viitalize Wellnes & Spa",optionalPrefix:"Schedule for grouptraining "},spaEvidence:["Bokning av Spa-entré sker via vårt bokningssystem på hemsidan eller via receptionen"],
 hotelUrl:"https://www.viitalize.se/automatiskt-utkast/",hotelTitle:"Whats new – viitalize.se",hotelHeading:["Whats new","VIITALIZE – mer än ett gym. En livsstil."],hotelEvidence:["Allt detta finns i den vackra och moderna miljön på AC Hotel by Marriott Ulriksdal."],
 extraPages:[{url:"https://www.viitalize.se/contact/",title:"Contact – viitalize.se",heading:"Contact",evidence:["KOLONNVÄGEN 41 | 170 67 SOLNA","Bokning av spa-entré samt behandling sker via hemsidan"]}]
};
export function collectViitalizeBuildingAccess(f,previous,stamp,fetchOfficial,trySource){return collectDeclaredBuildingAccess(f,previous,stamp,fetchOfficial,trySource,viitalizeBuildingRule);}
