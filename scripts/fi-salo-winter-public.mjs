import {createHash} from "node:crypto";
import {load} from "cheerio";
import {saunaHours} from "./fi-sauna-hours.mjs";
const usual="https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/";
const event="https://salo.fi/avantoralli/";
const usualProof="a227c86c79e9c11dabca49c7b2bb83d1e83dd931805a0c2e8abb00a091d39f20";
const eventProof="309d954b0a47cd93fc98d51ceea889dd796ffbbffd0ba3fc05dcdaa63737b794";
const empty="f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895";
export const saloNewSpecs=[
  {id:"fi-harjanvatsan-talviuintipaikka-salo",name:"Härjänvatsan talviuintipaikka",address:"Silvantie 2, 25390 Kiikala",lipas:510764,point:[60.432344978127496,23.59474302773553],
    operator:"Salon kaupungin talviuintipaikka",times:"- 15-20 - - 14-20 - -",eventHead:"Härjänvatsa, Silvantie 2, Kiikala",
    eventHash:"f324eb5001cbc29d4d814f5fd0a5603f35e4c473dbbf920b7d749dece739c37d",eventSat:"10-20",eventSun:"10-18",
    prices:["Aikuinen 5 €","Nuoret alle 18 v puoleen hintaan; alle 10 v maksutta","Syyskausi 50 €, kevätkausi 60 €, talvikausi 100 €"],eventPrices:["5 €"]},
  {id:"fi-marynummen-talviuintipaikka-salo",name:"Märynummen talviuintipaikka",address:"Hirvitie 92, 25250 Märynummi",lipas:510768,point:[60.44529798332107,23.049739102634224],
    operator:"Märynummen kyläyhdistys ry",times:"- - - - 16.30-20.30 - -",eventHead:"Märynummi, Hirvitie 92, Märynummi, Halikko",
    eventHash:"a6b441b3eaddf4ee9888c6cd82511a8f03e938839cf9a9594072b38e8c48a9ae",eventSat:"9-15",eventSun:"10-16",
    prices:["Kertamaksu 5 €"],eventPrices:["6 €"]},
  {id:"fi-naarjarven-talviuintipaikka-salo",name:"Naarjärven talviuintipaikka",address:"Uimarannantie 245, 25540 Knaapila",lipas:510770,point:[60.25558667146661,23.29839385343447],
    operator:"Salon kaupungin talviuintipaikka",times:"- - - 16.30-20 - - 9.30-12",eventHead:"Naarjärvi, Uimarannantie 245, Knaapila",
    eventHash:"da1cfd1b143e9d6759d8bbebb1518cedc1c5b25a8aae01c097be0bb0bd80e439",eventSat:"10-16",eventSun:"10-16",
    prices:["Kertamaksu 6 €"],eventPrices:["6 €"]},
  {id:"fi-niksaaren-talviuintipaikka-salo",name:"Niksaaren talviuintipaikka",address:"Niksaarentie 340, 25640 Förby",lipas:612271,point:[60.068244608290364,22.871658484880438],
    operator:"Temp ry",times:"- 17-20 - - 17-21 - 15-18",eventHead:"Niksaari, Nixor, Niksaarentie (Björkgrundet), Särkisalo",
    eventHash:"d5a929af5a0d039dbd8f85ffa8b8a5c5a6e20b0c1237fde5f1afc55a2a9a7dae",eventSat:"12-20",eventSun:"12-20",
    prices:["Kertamaksu 5 €","Alle 12 v maksavan aikuisen kanssa maksutta","10 kerran kortti 42 €"],eventPrices:["Saunalippu 5 €","Alle 16 v maksutta"]},
];
const priorSpecs=[
  {id:"fi-kuusjoen-sauna-salo",name:"Kuusjoen sauna",environment:"indoor",times:"- - - - 16-21.30 - -",
    prior:"018e4a9520d924cde0dda1d96cc2188fe48644430925fb7efe5e2fb8a1439150",additionalPrior:["5cf8813dae863624985cc94a46176f3a5a6d12dfdc04360c5998401e19771134"],
    eventHead:"Nummijärvi, Järvitie 91, Kanunki, Kuusjoki",eventHash:"8282ff405a8e2dfd91589ee2c0dd175fb2ce33d14957a195993694d237207f00",eventSat:"17-21",eventSun:"17-21"},
  {id:"fi-varvojarven-uimarannan-sauna-ja-kokoustila-salo",name:"Varvojärven uimarannan sauna- ja kokoustila",environment:"indoor",times:"- 17-20 - - 17-21 - 15-19",
    prior:"82437d707bff871ae5ce63297588bc4fab6a85cc91e1c74455c8d7c5327c70a0",additionalPrior:["7f1c067e9a7e75c8955cb3e223b24569d0a40c30c22f7c0c2b981fb5e00461c2"],
    eventHead:"Iisakin Pirtti, Varvontie 478, Pertteli",eventHash:"bc7bdcfdcb198e28c3dab25affae93df799d201502f0abfbd7e3106952c5870e",eventSat:"17-21",eventSun:"15-19"},
];
export function saloWinterPool(spec,proofs={main:usualProof,event:eventProof,hidden:spec.eventHash}){
  const base=saunaHours({...spec,code:"734",environment:spec.environment??"mixed",url:usual,proof:proofs.main,
    supplement:{url:event,proof:proofs.event},prior:spec.prior??empty,through:"2027-02-28",
    sessions:[{label:"Talviuinti ja sauna",times:spec.times,waterOpen:true,
      notes:["Salon kaupungin julkaisema talviuintivuoro. Talviuintikausi lokakuusta huhtikuuhun; tarkista seuraavan kauden ja pyhäpäivien poikkeukset. Avantorallin 13.–14.2.2027 erilliset ajat ilmoitettu."]}],
    changes:{"2027-02-13":spec.eventSat,"2027-02-14":spec.eventSun}});
  return {...base,matches(f,s){
    if(!base.matches(f,s))return false;
    return !spec.lipas||f.operator===spec.operator&&s.address===spec.address&&s.sources?.facts?.url==="https://api.lipas.fi/v2/sports-sites/"+spec.lipas&&
      s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-spec.point[i])<0.000001);
  },parse(html,source,key,extra){
    const $=load(extra??""),head=$("h3.c-accordion-item__title[role=button][aria-expanded=false]").filter((_,el)=>$(el).text().trim()===spec.eventHead);
    const item=head.parent(".c-accordion-item").parent(".l-accordion__item.js-accordion-toggle");
    const detail=head.parent().children(".c-accordion-item__content.js-accordion-content[aria-hidden=true]");
    if(head.length!==1||item.length!==1||detail.length!==1||
      createHash("sha256").update(item.text().replace(/\s+/gu," ").trim()).digest("hex")!==proofs.hidden)
      throw Error("Salon Avantoralli named hidden programme needs review");
    const result=base.parse(html,source,key,extra);
    for(const row of result.exceptions)if(row.from==="2027-02-13"||row.from==="2027-02-14")row.source={url:event,checkedAt:source.checkedAt};
    return result;
  }};
}
export const saloWinterProgrammes=[...saloNewSpecs,...priorSpecs].map(spec=>saloWinterPool(spec));
