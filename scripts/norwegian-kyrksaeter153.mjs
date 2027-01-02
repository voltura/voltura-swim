// Exact existing Kyrksæterøra pool, dated physical review and resumed operation.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const owner="https://www.heim.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/svommehall-kyrksaeterora";
const report="https://www.heim.kommune.no/download/18.2f0d98ca1961de7c2d016d9b/1745317081309/24_00740-25%20Vedlegg%201_Skolebeskrivelser%20med%20kapasitets-%20og%20egnethetsanalyse_Heim%20kommune%20705630_1_1.PDF";
const club="https://www.heimsvommeklubb.no/aktiviteter";
const checkedAt="2027-01-02T11:02:25.080Z",validTo="2027-06-30";
const measure={url:report+"#page=20",checkedAt:"2027-01-02T11:02:04.599Z"};
export const kyrksaeter153={
 sectionId:"no-kyrksaeterora-svommehall",website:owner,directory:owner,checkedAt,
 destination:["Svømmehall Kyrksæterøra","Heim kommune","5055","Svømmehall Kyrksæterøra","Trondheimsveien 22B, 7200 Kyrksæterøra","indoor",false],
 location:[63.290384864504325,9.076492433274797],
 witnesses:[
 {url:report+"#page=20",checkedAt:measure.checkedAt,digest:"902477e287c8b87d7402f3ceccb3676d3301793e0d1477e4d3b7fc52f711ee51",proof:"Norconsult school capacity assessment 6 March 2025, Sodin school existing exact 12.5m pool at Hemne samfunnshus; independently repeated p33 by Ven school."},
 {url:report+"#page=33",checkedAt:measure.checkedAt,digest:"902477e287c8b87d7402f3ceccb3676d3301793e0d1477e4d3b7fc52f711ee51",proof:"Ven school assessment explicitly documents separate universally-designed changing room on the same level as the pool; ordinary changing-room access has stairs. Changing rooms/douches need improvement."},
 {url:"https://www.heim.kommune.no/download/18.52c6e51a19ed47b4cbd261b/1782132585586/Tertialrapport%201-2026.pdf#page=44",checkedAt:"2027-01-02T11:02:04.904Z",digest:"03d3e05a37d34940cb12693c68cc10a820d7c1a544d067bb132c14973d9dc8de",proof:"Municipal decision and 2026 project: minimal necessary improvements and maintenance to existing public building and swimming hall, no new pool project; p40 scheduled Oct2026 completion, not claimed actually completed."},
 {url:owner,checkedAt:"2027-01-02T10:45:25.612Z",digest:"515a364b423959e16836362e2994ddc38c1e9b3610303618eca2bfddbab345ba",proof:"Current municipal public pool programme and exact site photo; 33°C only adult Wednesday sessions, not general pool temperature."},
 {url:"https://www.heimsvommeklubb.no/apningstider",checkedAt:"2027-01-02T11:02:04.742Z",digest:"bb0cb6ba654725a2ef667c35c453e11eb798d9eaac9a271d078359b5a8c618b3",proof:"Current exact public family swim programme."},
 {url:"https://visitheim.no/forening?id=347979",checkedAt:"2027-01-02T11:02:04.739Z",digest:"fd5a297d569982c912fe940cffbf130f33ea40afa229c447b09680badb76e7ce",proof:"Current club event calendar 6–7 January 2027 confirms returning ordinary operations at exact site."},
 {url:club,checkedAt:"2027-01-02T10:46:51.188Z",digest:"7f769094243f1d91452239e3d2a9e2ea600f6e893020a325348c10522d5cb68e",proof:"Current co-host illustrates matching distinctive wall mural and ordinary 12.5m basin from additional angles: low room, small children's slide, no separate raised platform or second pool."}
 ],
 gallery:[
 {url:"https://www.heim.kommune.no/images/18.53ba96b0196c4355226d53/1747209384302/Basseng+p%C3%A5+Kyrks%C3%A6ter%C3%B8ra.png",source:owner,bytes:488004,sha256:"1af0c591720ac168862db5f973ab579c2f7ec8f6dc9629ef2dd251b24cd2fd9a"},
 {url:"https://images.squarespace-cdn.com/content/v1/66ebf88cb4e30522cbda1f15/c34416b6-acf3-4ec9-878a-38425a0cd2b6/IMG_6221.jpeg?format=1000w",source:club,bytes:194190,sha256:"e157ec8d0ca7d166f15a20130a6fda7b3d33dcc7224a0e7d6af5ea44a68d2c2b"},
 {url:"https://images.squarespace-cdn.com/content/v1/66ebf88cb4e30522cbda1f15/da413a31-f87e-4130-8e13-1d5bfd60eb16/IMG_4085.jpeg?format=1000w",source:club,bytes:253654,sha256:"8c45be89d54bd671ce5c54ceb0448afe2d85f06e24478e2fe7c532c89c7301f0"}
 ],
 facts:{
  accessible:{available:true,url:report+"#page=33",guidance:"Kommunens skoleutredning fra mars 2025 dokumenterer egen universelt utformet garderobe på samme etasje som bassenget, mens vanlig garderobe har trapp til bassengrommet. Det var planlagt vedlikehold i 2026; konkret tilgang til garderoben etter arbeidene, bassengheis og trinnfri nedstigning er ikke bekreftet. Avklar behov før besøk."},
  divingTower:{available:false,url:club,guidance:"Det dokumenterte 12,5 m-bassenget i Hemne samfunnshus er vist på kommunens og svømmeklubbens bilder med ordinære bassengkanter, lave startpaller og liten barnesklie, ikke fast hevet stupetårn. Gjelder ikke løyve til stuping eller andre badeanlegg. Ny kontroll senest 30. juni 2027."},
  hotTub:{available:false,url:report+"#page=20",guidance:"Utredningen dokumenterer ett ordinært 12,5 m-basseng i Hemne samfunnshus; kommunens og svømmeklubbens bilder viser det eksisterende ordinære bassengrommet. Eget varmt boblekar eller boblebasseng inngår ikke i dokumentert offentlige badetilbudet. Gjelder ikke eventuelle vanlige massasjedyser eller andre anlegg. Ny kontroll senest 30. juni 2027."}
 }
};
const unknown=v=>v===undefined||same(v,{available:null});
const geom=(s,seed)=>same(s.location,kyrksaeter153.location)&&s.pools?.length===1&&(s.poolCount==null||s.poolCount===1)&&s.pools[0].name==="Basseng"&&s.pools[0].kind==="leisure"&&(s.pools[0].length===undefined||!seed&&s.pools[0].length===12.5)&&s.pools[0].width===undefined&&s.pools[0].depth===undefined&&s.pools[0].depthMaximum===undefined;
export function applyKyrksaeter153(market,f,s,entry,time){
 const r=kyrksaeter153,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==owner||entry.facility.directory!==owner||!geom(s,false)||!geom(entry.section,true))return false;
 let changed=false;
 if(s.pools[0].length===undefined&&s.sources.poolMeasurements===undefined&&entry.section.sources.poolMeasurements===undefined){
  s.pools[0].length=12.5;s.sources.poolMeasurements={...measure};changed=true;
 }
 for(const [field,g] of Object.entries(r.facts)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:g.available,source:{url:g.url,checkedAt},validTo,guidance:g.guidance};changed=true;
 }
 return changed;
}
