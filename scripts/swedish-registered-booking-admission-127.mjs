import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {kramforsvikenAdmission} from "./swedish-kramforsviken-127.mjs";
const products={
 "kramforsviken-bastu":{facility:"kramforsviken-bastu",url:"https://kramforsviken.se/aktiviteter/",title:"Vedeldad bastu – 3 timmar",heading:"Hela bastun, upp till fyra personer"},
 "folkbastu-castor-pollux":{facility:"folkbastu-castor-pollux",url:"https://folkbastu.se/",title:"Folkbastu – publicerade prisintervall",heading:"Castor & Pollux – gemensamt bastupass eller hel bastu"},
 "lannalodge-spa":{facility:"lannalodge",url:"https://lannalodge.se/spapaket/",title:"Spaentré – publicerat frånpris",heading:"Lannalodge Spa & Bastuvärld"},
};
export function isRegisteredBooking127(facility,section,rule){
 const p=products[section];
 return !!p&&rule.format==="registeredBooking127"&&rule.venue===section&&p.facility===facility&&p.url===rule.url&&p.title===rule.title&&p.heading===rule.heading;
}
export function parseRegisteredBooking127(html,rule){
 const p=products[rule.venue];
 if(!p||!isRegisteredBooking127(p.facility,rule.venue,rule))throw Error("Unexpected registered hire product");
 const article=nordicPageFingerprint(html,p.url);
 if(article.canonical!==p.url&&!(rule.venue==="folkbastu-castor-pollux"&&!article.canonical))throw Error("Unexpected registered hire source");
 if(rule.venue==="kramforsviken-bastu")return kramforsvikenAdmission(article);
 if(rule.venue==="folkbastu-castor-pollux"){
  const required=["Just nu står Castor & Pollux nedanför Eriksdalsbadet i Årstaviken, Södermalm, Stockholm.","Bastuvagnarna Castor & Pollux står öppna för alla att bada bastu i","154-224 kronor för bokning av en plats på ett gemensamt bastupass och 1540-2240 kronor för bokning av en hel bastu."];
  if(!required.every(x=>article.text.includes(x)))throw Error("Changed Castor & Pollux named public price range");
  return {prices:["Plats på gemensamt bastupass: 154–224 kr","Hel bastu: 1 540–2 240 kr"],terms:["Operatörens generella publicerade prisintervall för bokade pass; kontrollera pris och ledighet för det enskilda tillfället."]};
 }
 if(!["spaentré från 150 kr per person","I vår spa- och wellness avdelning hittar ni följande upplevelser","Varm pool med infinity"].every(x=>article.text.includes(x)))throw Error("Changed Lannalodge exact spa from price");
 return {prices:["Spaentré från 150 kr/person"],terms:["Frånpris; varierar med dag och tid. Kontrollera vald sittning och aktuellt pris i bokningen."]};
}
