import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const registry="https://backoffice.anleggsregisteret.no/map-search";
const stordal="https://www.fjord.kommune.no/sjolvbetening/betalingssatsar/barnehage-og-skule/stordal-skule-leigeprisar.64991.aspx";
const tingvoll="https://www.tingvoll.kommune.no/tjenester/natur-kultur-og-fritid/idrettshaller-og-svommehall/tingvoll-svommehall/";
export const twoSchoolInventories139=[
 {sectionId:"no-stordal-skule-symjebasseng",website:stordal,
  destination:["Stordal skule symjebasseng","Fjord kommune","1578","Stordal skule symjebasseng","Stordal skule, 6250 Stordal","indoor",false],
  url:"https://www.fjord.kommune.no/_f/p51/id618947b-f341-4e25-904a-0a95bb442ed4/fjord-kommune-budsjett-2026-okonomiplan-2026-2029-v3-vedteke-i-komstyre-11122025.pdf#page=55",checkedAt:"2027-01-02T04:30:24.234Z",sha256:"d4d63d32b8345589e42a86610b17f4ae92cd2e34f933e3f82be7ee7f7c6fc1c1",
  independent:{url:registry,checkedAt:"2027-01-02T01:05:29.874Z",sha256:"32fd996d7d6f96146c4d21bd74b908644801d307968d2fb3cb8e875d8535b33e",title:"Anleggsregisteret – Stordal skule, anlegg 35483"},
  current:{url:stordal,checkedAt:"2027-01-02T04:31:04.714Z",sha256:"99392a77a267e05debb0b8950589054d8247ac190b6bace483d87f40f0579baa"},
  priorSeed:[{name:"Symjebasseng",kind:"leisure"}],prior:[{name:"Symjebasseng",kind:"leisure",length:12,width:8}],
  guidance:"Fjord kommunes vedtatte økonomiplan 2026–2029 omtaler to separate skolebasseng: Valldal og Stordal. Stordals basseng, garderober og tekniske rom er særskilt beskrevet. Anleggsregisteret bekrefter dette aktive bassenget, og kommunen tilbyr separat leie av basseng og badstove. Eige varmt boblekar eller boblebasseng inngår ikkje i det dokumenterte anlegget. Ingen påstand om vanlige massasjedyser eller dagens drift. Ny kontroll seinast 30. juni 2027."},
 {sectionId:"no-tingvoll-svommehall",website:tingvoll,
  destination:["Tingvoll svømmehall","Tingvoll Røde Kors","1560","Tingvoll svømmehall","Skolevegen 28, Tingvoll","indoor",false],
  url:"https://www.tingvoll.kommune.no/tjenester/skole-og-utdanning/strukturkartlegginga/rapport-vurdering-av-skolebyggene/#page=10",checkedAt:"2027-01-02T04:30:26.248Z",sha256:"028169938f0200d0a8e62dd457b03638c2bc2fe8414107def2ed6167e9b7dccf",
  independent:{url:registry,checkedAt:"2027-01-02T00:38:29.110Z",sha256:"a0fc1c6767c9413acf2af5a61b15a201b4cb38b2b6db56f3c375e4f80c350f00",title:"Anleggsregisteret – Tingvoll skolebasseng, anlegg 36290"},
  current:{url:tingvoll,checkedAt:"2027-01-02T04:31:04.477Z",sha256:"05e91a2c2b25db9c4754a8d0a7b2419b9885893658b59b1a151d969a4bbf30d5"},
  priorSeed:[],prior:[{name:"Opplæringsbasseng",kind:"teaching",length:17,width:8}],
  guidance:"Kommunens omfattende byggtekniske rapport (2022) beskriver hele kjelleren ved Tingvoll skole med ett svømmebasseng, dusjanlegg, toaletter, garderober, tekniske rom og lager. Kommunens gjeldende folkebadside bekrefter samme skoleadresse, og Anleggsregisteret bekrefter dette bassenget. Eget varmt boblekar eller boblebasseng inngår ikke i dokumentert anlegg. Ingen påstand om vanlige massasjedyser eller at det stengte anlegget har gjenåpnet. Ny kontroll senest 30. juni 2027."}
];
export function applyTwoSchoolInventories139(market,f,s,entry,checkedAt){
 const r=twoSchoolInventories139.find(x=>x.sectionId===s.id),at=Date.parse(checkedAt);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Math.max(Date.parse(r.checkedAt),Date.parse(r.current.checkedAt),Date.parse(r.independent.checkedAt))||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||f.directory!==r.website||entry.facility.directory!==r.website||
   f.sections.length!==1||entry.facility.sections.length!==1||s.location!==undefined||entry.section.location!==undefined||
   s.poolCount!==undefined||!same(s.pools,r.prior)||!same(entry.section.pools,r.priorSeed)||entry.section.sources.poolMeasurements||
   !same(s.sources.poolMeasurements,{url:registry,checkedAt:r.independent.checkedAt})||!same(s.amenities.hotTub,{available:null})||!s.visit?.links)return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 for(const link of [{title:"Kommunens komplette fysiske anleggsbeskrivelse",url:r.url},{title:r.independent.title,url:registry},{title:"Kommunens gjeldende tilbud",url:r.website}]){
  if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 }
 return true;
}
