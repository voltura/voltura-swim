import {kavaltoProgramme} from "./fi-kavalto-public-programme.mjs";
import {mustikkamaaCurrentPool} from "./fi-mustikkamaa-current-programme.mjs";
import {tyyskaPool} from "./fi-tyyska-public-programme.mjs";
import {stansvikCurrentPool} from "./fi-stansvik-public-programme.mjs";
import {saunaHours,saunaDocument,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {hoursEntry,dateIn} from "./finnish-pool-hours-shared.mjs";
const eura="https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/";
// Re-reviewed 31 Dec 2026: only Kiperi has a stated winter week;
// Kotkaniemi is private hire outside its summer public season.
const euraProof="9d324a153485c4d9e94c3e10bf184d47a0328cef5b4dcba373c4bb3ba2ff3907";
const emptyKey="f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895";
const hoyry={
  id:"fi-saunalaituri-hoyry-uusikaupunki",name:"Saunalaituri Höyry",code:"895",environment:"mixed",
  url:"https://saunalaiturihoyry.fi/hinnasto/",proof:"f6a9bb81948aaeb4530a69f56314de724c788d1110107b305db679d0d28754a4",
  supplement:{url:"https://visituusikaupunki.fi/fi/harrastukset-ja-liikunta/saunalaituri-hoyry",proof:"104e04897f705591b0252bde4e96d1ebe2bc1b4dd382e3b2f19f191c4a016926"},
  prior:emptyKey,booking:true,bookablePublic:true,
  through:"2027-01-31",
  sessions:[{label:"Yleinen saunavuoro (1 h)",times:Array(7).fill("10-22/reserved").join(" "),waterOpen:true,
    notes:["Varaa ja maksa tunnin yleisövuoro verkossa; vuorot alkavat porrastetusti puolen tunnin välein. Enimmäiskapasiteetti 15. Tarkista vapaa paikka – yksityisvaraukset voivat viedä yleisövuoron.",
      "Sekasauna ja meriuinti ympäri vuoden. Kylmävesiallas käytössä avantokauden ulkopuolella."]}],
  normal:["2026-12-31","2027-01-01","2027-01-06"],
};
const euraSpecs=[
  {id:"fi-kiperin-talviuintipaikka-eura",name:"Kiperin talviuintipaikka",operator:"Euran Pallo ry",address:"Kiperintie 83, Eura",lipas:529934,point:[61.077483913791,22.1635628778202],
    winter:{label:"Talviuinti ja sauna",times:"16.30-20 - 16.30-20 - 16.30-20 - -",end:"2027-01-31",waterOpen:true,
      notes:["Kiperin talvikauden julkiset vuorot maanantaina, keskiviikkona ja perjantaina. Kauden tarkka päättymispäivä ja pyhien ajat tarkistettava ylläpitäjältä."]},summer:"14-20"},
  {id:"fi-kotkaniemen-rantasauna-eura",name:"Kotkaniemen rantasauna",operator:"Kiukaisten Metsästäjät ry",address:"Rantatie 920, Säkylä",lipas:607794,point:[61.076689248799646,22.24448491762845],
    winter:{label:"Talvikauden yleinen sauna",times:"- - - - - - -",end:"2027-05-31",
      notes:["Saunakauden ulkopuolella 7.9.–31.5. alue saunoineen on vuokrattavissa yksityiskäyttöön. Yleinen kesäsaunavuoro erikseen."]},summer:"14-20"},
  {id:"fi-turarannan-rantasauna-eura",name:"Turarannan rantasauna",operator:"Länsi-Euran Palloilijat ry",address:"Etelärannantie 239, Turajärvi",lipas:512521,point:[61.133997570829905,21.89963910701446],summer:"14-20"},
  {id:"fi-vahajarven-rantasauna-eura",name:"Vähäjärven rantasauna",operator:"Honkilahden Vesat ry",address:"Äimäröntie 66, Honkilahti",lipas:99336,point:[60.960403385249904,22.194666648273195],summer:"16-20"},
];
function euraReview(spec){
  return {...spec,code:"050",environment:"mixed",url:eura,proof:euraProof,prior:emptyKey,through:"2027-08-31",
    sessions:[spec.winter??{label:"Talvikauden yleisövuorot",times:"? ? ? ? ? ? ?",end:"2027-05-31",
      notes:["Tämän saunan talvikauden yleisövuoroja ei ole julkaistu. Kiperin vuoroja ei sovelleta tähän saunaan."]},
      {label:"Kesän yleinen saunavuoro",times:"17-21 17-21 17-21 17-21 17-21 "+spec.summer+" "+spec.summer,start:"2027-06-01",
        notes:["Kunnan kesäkausi 1.6.–31.8.; mahdolliset poikkeusajat tarkistettava ylläpitäjältä."]}]};
}
export const newEuraVenueSpecs=euraSpecs;
export const newHöyryVenueSpec=hoyry;
export const santtioUrl="https://uudenkaupunginvesi.fi/fi/kohteet/santtion-laiturin-avanto";
const santtioExtra="https://visituusikaupunki.fi/fi/harrastukset-ja-liikunta/talviuinti";
const santtioId="fi-santtion-talviuintipaikka-uusikaupunki";
function santtioProject(source){
  const window=[{start:480,end:1140}];
  const hours=[hoursEntry("Lämmitetyt pukukopit","entry",[window,[],window,[],window,[],[]],"2026-12-31","2027-04-16",source)];
  hours[0].notes=["Kaupunki ylläpitää lämmitettyjä pukutiloja ja kulkureittejä ma, ke ja pe klo 8–19. Pyhäpäivinä pukukopit suljettu. Tämä ei ole avannon varsinainen aukioloaika."];
  return {hours,exceptions:["2027-01-01","2027-01-06","2027-03-26","2027-03-29"].map(from=>({from,to:from,kind:"entry",intervals:[]})),
    hoursSupplement:{url:santtioExtra,checkedAt:source.checkedAt}};
}
export function santtioChangingPool(proofs={main:"634e2cd04fd26ad029760b7be7b72a9e0aa2a29d2849e8403009aa0095cb993f",extra:"0b6c851c737fe371b5f21d8b0219af46bccbe90d88a6bbb50a83f5fdc1bd5bd3"}){
  return {id:santtioId,url:santtioUrl,extraUrl:santtioExtra,through:"2027-04-16",
    matches(f,s){return f.id===santtioId&&f.name==="Santtion talviuintipaikka"&&f.operator==="Uudenkaupungin kaupunki"&&f.municipalityCode==="895"&&
      f.sections.length===1&&f.sections[0]===s&&s.id===santtioId&&s.name===f.name&&s.environment==="outdoor"&&s.address==="Kalalokkikuja 14, 23500 Uusikaupunki"&&s.website===santtioUrl&&
      s.sources?.facts?.url==="https://api.lipas.fi/v2/sports-sites/612386"&&
      s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-[60.80919832012793,21.394659247908407][i])<0.0001)&&
      !s.closure&&!s.reservationOnly&&!s.memberSwimming&&!s.nonPublicAccess&&!f.upcoming;},
    parse(html,source,key,extra){if(key!==santtioId||source.url!==santtioUrl||dateIn(source)<"2026-12-31"||dateIn(source)>"2027-04-16"||
      saunaDocument(html).digest!==proofs.main||saunaDocument(extra??"").digest!==proofs.extra)throw Error("Santtion changing-room schedule needs review");
      return santtioProject(source);},
    ownsPrevious(s,result,now){const source=s.sources?.hours,supp=s.sources?.hoursSupplement;
      return source?.url===santtioUrl&&!s.closure&&!s.holidays.length&&!s.sources?.specialHours&&
        (!source.checkedAt&&!s.hours.length&&!s.exceptions.length&&!supp||
         [source,supp,...s.hours.map(h=>h.source)].every(stamp=>Number.isFinite(Date.parse(stamp?.checkedAt))&&Date.parse(stamp.checkedAt)<=+new Date(now))&&
         supp?.url===santtioExtra&&saunaTimetableKey(s)===saunaTimetableKey(result));},
  };
}
const zoolandia={
  id:"fi-zoolandian-savusauna-lieto",name:"Zoolandian savusauna ja lankkusauna",code:"423",environment:"mixed",
  url:"https://zoolandia.fi/savusauna/",proof:"9348d80ded739ddbaa303a17fe38b254608da563d1455235320f7ea2c5e9d23c",
  prior:emptyKey,currentPrior:["2dd30f3b9363f21afc0e6fcefbd2b5ea85c321ae3c8491f644cbba154660b63f"],through:"2027-03-25",
  sessions:[{label:"Savusaunan ja lankkusaunan yleisövuorot",times:"- - 17-21 17-21 - - -",waterOpen:true,
    notes:["Talviuintikausi 4.11.2026–25.3.2027, keskiviikkoisin ja torstaisin. Savusauna ja lankkusauna, oma laituri ja avanto. Yksityisvuorot sekä kesän majoittujien perhesauna erikseen."]}],
  changes:{"2026-12-31":"?"},
};
const vasatokka={
  id:"fi-vasatokan-avantosauna-inari",name:"Vasatokan avantosauna",code:"148",environment:"mixed",
  url:"https://vasatokka.fi/ajankohtaista/vasatokan-avanto-ja-sauna/",
  proof:"2448e2f9b05373aadb2ceaf389415e7ccbd7e1046be641c8a49ce5b258e6535a",
  supplement:{url:"https://vasatokka.willba.store/event/11288-avanto-sauna",proof:"f9acdd852c38e52dbcd1f0db0be85ee72314834ac8ac418efa6d3563754712ab"},
  prior:emptyKey,through:"2027-03-28",booking:true,bookablePublic:true,
  sessions:[
    {label:"Naisten yleinen avantosaunavuoro",times:"- - - - - - 16-18.30/womenReserved",waterOpen:true,
      notes:["Naisten vuoro. Osta kertakäynti ennakkoon tai vastaanoton aukioloaikana, kirjaa käynti ovella QR-koodilla. Vain ilmoitettu sunnuntaivuoro."]},
    {label:"Miesten yleinen avantosaunavuoro",times:"- - - - - - 18.45-20.15/menReserved",waterOpen:true,
      notes:["Miesten vuoro. Osta kertakäynti ennakkoon tai vastaanoton aukioloaikana, kirjaa käynti ovella QR-koodilla. Vain ilmoitettu sunnuntaivuoro."]},
  ],
  normal:["2027-03-28"],changes:{"2027-02-14":"-"},
};
export const stalloren={
  id:"fi-stallorenin-avantouintipaikka-raasepori",name:"Stallörenin avantouintipaikka",code:"710",environment:"mixed",
  operator:"Raaseporin kaupunki",address:"Rantapuistikko, 10600 Tammisaari",point:[59.976865087013685,23.429335401313303],
  facts:"https://api.lipas.fi/v2/sports-sites/513284",
  url:"https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/talviuinti/",
  proof:"50086e6dc6ec5711ad880e04dfb4c20489cdee592f50e9d4aa24aac7e9e64299",
  prior:emptyKey,through:"2027-05-31",
  sessions:[
    {label:"Talviuinti ja sauna (rannekkeella)",times:"- 14-21 - - 14-21 - -",end:"2027-04-30",waterOpen:true,
      notes:["Talviuintikausi 1.10.–30.4. Sauna lämpimänä tiistaisin ja perjantaisin. Osta henkilökohtainen talviuintiranneke Tammisaaren uimahallista; yksi käynti oikeuttaa 2 tunnin oleskeluun."]},
    {label:"Talviuintirannekkeella pukutilat ja WC",times:"5-22 5-22 5-22 5-22 5-22 5-22 5-22",
      notes:["Ranneke ohjelmoitu päivittäiseen tiloihin pääsyyn klo 5–22. Kylmän pukuhuoneen ja WC:n tuote 1.9.–31.5.; sauna & suihku -talvikausi 1.10.–30.4. Ei vahvistettua veden aukioloaikaa."]},
  ],
  normal:["2026-12-31","2027-01-01","2027-01-06","2027-03-26","2027-03-27","2027-03-28","2027-03-29","2027-04-30","2027-05-01","2027-05-06","2027-05-16"],
  sessionChanges:{"2027-01-01":{"Talviuinti ja sauna (rannekkeella)":"?"},
    "2027-03-26":{"Talviuinti ja sauna (rannekkeella)":"?"},
    "2027-04-30":{"Talviuinti ja sauna (rannekkeella)":"?"}},
};
const stallorenBase=saunaHours(stalloren);
const stallorenProgramme={...stallorenBase,matches(f,s){return stallorenBase.matches(f,s)&&f.operator===stalloren.operator&&s.address===stalloren.address&&
  s.sources?.facts?.url===stalloren.facts&&s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-stalloren.point[i])<0.000001);}};
export const newVenueProgrammes=[
  kavaltoProgramme(),
  mustikkamaaCurrentPool(), tyyskaPool(), stallorenProgramme,
  saunaHours(vasatokka),
  stansvikCurrentPool(),
  saunaHours(zoolandia),
  saunaHours(hoyry),
  ...euraSpecs.map(spec=>{const base=saunaHours(euraReview(spec));return {...base,matches(f,s){
    return base.matches(f,s)&&f.operator===spec.operator&&s.address===spec.address&&s.sources?.facts?.url==="https://api.lipas.fi/v2/sports-sites/"+spec.lipas&&
      s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-spec.point[i])<0.0001);}};}),
  santtioChangingPool(),
];
