// Exact physically observed outdoor facility and completed public pool inventory.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const taf="https://www.fjord.kommune.no/tenester/kultur-idrett-og-fritid/tafjord-friluftsbad/";
const staff="https://www.fjord.kommune.no/aktuelt/ungdomar-i-teneste-for-fjord-kommune.72793.aspx";
const tourist="https://www.fjordnorway.com/no/se-og-gjore/tafjord-friluftsbad";
const sun="https://www.valldalaktivitetspark.no/post/ting-a-finne-pa-i-valldal";
const budget="https://www.fjord.kommune.no/_f/p51/id618947b-f341-4e25-904a-0a95bb442ed4/fjord-kommune-budsjett-2026-okonomiplan-2026-2029-v3-vedteke-i-komstyre-11122025.pdf#page=56";
const kjenn="https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/";
const arch="https://www.hkark.no/prosjekter/offentlig/kjenn-folkebad";
export const tafjordKjenn153=[
 {
 sectionId:"no-tafjord-friluftsbad",website:taf,directory:"https://svom.no/svommehaller",
 destination:["Tafjord friluftsbad","Fjord kommune","1578","Tafjord friluftsbad","Fv92 1440","outdoor",false],
 location:[62.232907,7.4209927],pools:[["25 m basseng","lap",25],["Barnebasseng","leisure",8]],checkedAt:"2027-01-02T10:55:09.740Z",validTo:"2027-05-31",
 witnesses:[
 {url:taf,checkedAt:"2027-01-02T10:52:25.266Z",digest:"f13d0e83ed95b49d0b3be9932eb43523b9a315c4f6efec2953264eba4c2cf509",proof:"2026 season exact facility inventory; two pools 25×12 m depth 0.9–1.85 m and 8×8 m depth 0.3–0.5 m, slides, playground, changing and kiosk."},
 {url:staff,checkedAt:"2027-01-02T10:52:25.316Z",digest:"cc5d281cda229074373269682ed962e8301ff78a8ae4b134babf497d3ea24eb1",proof:"Municipal August 2026 firsthand staff report verifies operational kiosk selling hot dogs, ice cream, drinks and chocolate."},
 {url:tourist,checkedAt:"2027-01-02T10:52:25.385Z",digest:"7147de455eacbca4d52fb341f2066fdc9963f352d1c751458b3456bc39766191",proof:"Regional destination operator exact listing, both pools and full site photographs."},
 {url:sun,checkedAt:"2027-01-02T10:54:12.825Z",digest:"100019a17b438fa159fab5b39f82c52bb510302b3aa37dac60194e3f8e555ca6",proof:"Local activity park explicitly names the exact Tafjord outdoor facility and area for sunbathing."},
 {url:budget,checkedAt:"2027-01-02T10:55:09.740Z",digest:"ce2d12e6297f48f03b07483bc21a701b76c8082e37901b6dc92d13885dd598a1",proof:"Adopted 2026–2029 investment plan, p56, existing bath not suitably adapted for disability/universal design; accessible WC and other improvements subject to pre-project, current allocation for investigation only."}
 ],
 gallery:[
 {url:"https://res.cloudinary.com/djew0njor/image/upload/w_1000/q_auto/f_jpg/AFf3hauWK5bR1nFnTjrUH",source:tourist,bytes:92614,sha256:"6a5c1fc6f9f54bad9e83e5cf9fc01510544266d15397a9437fc09d1265b9dd36"},
 {url:"https://res.cloudinary.com/djew0njor/image/upload/w_1000/q_auto/f_jpg/7fN9ZzFrb4_dFaOKaus5k",source:tourist,bytes:105274,sha256:"ad4e476a1b1b56518bd83149ba337701b8f8a4e3fbb86aa269eff1f0e2d7ed40"},
 {url:"https://res.cloudinary.com/djew0njor/image/upload/w_1000/q_auto/f_jpg/NxQdGHE-xi5tngIHsDZdG",source:tourist,bytes:107726,sha256:"1e3a943b1247d7ac76ca171fd25fb151e66c44980830cd801fc74df96b4078bc"}
 ],
 facts:{
  cafe:{available:true,url:staff,guidance:"Kiosken var i ordinær drift sommaren 2026, med pølser i brød, is, brus og sjokolade. Kommunens gjeldande anleggsbeskriving stadfestar kiosksal. Friluftsbadet er sesongope; sjekk opningstid og tilbod før sommaren 2027."},
  relaxArea:{available:true,url:sun,guidance:"Det er eit eige uteområde for soling ved Tafjord friluftsbad; regionale anleggsfoto viser plenen rundt dei to bassenga. Dette er utandørs opphaldsområde, ikkje innandørs velværeavdeling; møblering og sesongopning er ikkje stadfesta."},
  divingTower:{available:false,url:taf,guidance:"Kommunen oppgir to basseng med største djupne 1,85 m i symjebassenget og 0,5 m i plaskebassenget. Anleggsfoto viser begge bassenga, ordinære bassengstiger og små vassklier, ikkje fast heva stupetårn. Gjelder ikkje andre badestader eller løyve til stuping. Ny kontroll før sommarsesongen."},
  accessible:{available:false,url:budget,guidance:"Kommunens vedtekne økonomiplan 2026–2029 dokumenterer at Tafjordbadet ikkje var tilrettelagt for HC/universell utforming, med behov for mellom anna HC-toalett og utgreiing av tiltak. Ferdig oppgradering er ikkje stadfesta. Avklar konkret tilrettelegging med kommunen før besøk; ny kontroll før sommarsesongen 2027."}
 }
 },
 {
 sectionId:"no-kjenn-folkebad",website:kjenn,directory:"https://svom.no/svommehaller",
 destination:["Kjenn folkebad","Lørenskog kommune","3222","Kjenn folkebad","Hasselveien 4, 1470 Lørenskog","indoor",true],
 location:[59.9309975,10.9596367],pools:[["Svømmebasseng","lap",25]],checkedAt:"2027-01-02T10:55:53.783Z",validTo:"2027-06-30",
 witnesses:[
 {url:kjenn+"nar-har-vi-apent-og-hva-koster-det/",checkedAt:"2027-01-02T10:55:53.690Z",digest:"d54997d7504b5a9755369fbad3b039d81ddc48b7de88e00ab3afcd2ce3809e80",proof:"Current operator: one 25 m training pool with a springboard, two saunas and kiosk."},
 {url:kjenn+"trivselsregler/",checkedAt:"2027-01-02T10:55:53.783Z",digest:"ea718be443a054d13c9da5d5e205f8dfbeeb1fdbb79df89ac02b1dd38194d398",proof:"Current rules: diving only from deep short side, one person at a time on the springboard."},
 {url:kjenn+"fasiliteter/",checkedAt:"2027-01-02T10:52:25.421Z",digest:"1b1df31197e4c8f078d9ffdba96900210fbd8eb20b51ede9715106295dae41df",proof:"Current exact whole 25×12 m pool, depth 0.85–3.2 m."},
 {url:arch,checkedAt:"2027-01-02T10:55:22.949Z",digest:"be7931f1c9f2924485278e9c3b287cd14a097b3dc80e765cfb79df10aceb89df",proof:"Completed rehabilitation in 2003, existing pool and full room pictures in opposite directions, no fixed raised diving platform; current operator photo corroborates same red brick/roof."},
 {url:"https://kjennfolkebad.no/omoss",checkedAt:"2027-01-02T10:52:25.202Z",digest:"6a985d2585fa563870fb4ad3aa352f194f530398f2a4cf2461c130cd4a486a55",proof:"Current booking operator lists the same complete pool and springboard."}
 ],
 gallery:[
 {url:"https://www.hkark.no/uploads/bi5Z2SLr/1479479699569_964.png",source:arch,bytes:1400121,sha256:"d04f0224e859bb886a2e97dfdeb55ebbad72753181f9c6db3919ba6dfff0667c"},
 {url:"https://www.hkark.no/uploads/YO1o3vxZ/1479479794846.png",source:arch,bytes:167535,sha256:"437e0913122df383baee02130a100c7f786811ab5032092befc9d3a9e1f0c4a5"},
 {url:"https://report2.datanova.com/KjennfolkebadWebERP//images/CMS/2.jpg",source:"https://kjennfolkebad.no/omoss",bytes:208303,sha256:"a4a6300e2ad682d155a6810e17689450cb1ed8b62f674450d171a4e0f165b1ea"}
 ],
 facts:{divingTower:{available:false,url:kjenn+"trivselsregler/",guidance:"Kjenn folkebad har et ordinært stupebrett i det eksisterende 25 m-bassenget. Arkitektens bilder av begge ender av ferdig rehabilitert bassengrom og dagens operatørbeskrivelse viser ikke et fast hevet stupetårn. Følg gjeldende regler om løyve til stuping og bruk av stupebrettet. Ny kontroll senest 30. juni 2027."}}
 }
];
const unknown=v=>v===undefined||same(v,{available:null});
const geom=(s,r)=>same(s.location,r.location)&&s.pools?.length===r.pools.length&&(s.poolCount==null||s.poolCount===r.pools.length)&&same(s.pools.map(p=>[p.name,p.kind,p.length]),r.pools)&&s.pools.every(p=>p.depth===undefined&&p.depthMaximum===undefined);
export function applyTafjordKjenn153(market,f,s,entry,time){
 const r=tafjordKjenn153.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse(r.validTo+"T22:00:00Z")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r)||!geom(entry.section,r))return false;
 let changed=false;
 for(const [field,g] of Object.entries(r.facts)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:g.available,source:{url:g.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:g.guidance};changed=true;
 }
 return changed;
}
