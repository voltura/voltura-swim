import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
// Current operator's complete two-basin physical inventory and dated
// completed works identify the same ordinary municipal pools. These are
// fixed tower scope observations, not rules permitting dives/swim safety.
export const osloTwoTower144=[
 {sectionId:"no-romsas-bad",
 website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/romsas-bad/",
 directory:"https://www.oslo.kommune.no/english/leisure-activities-and-nature/swimming-pools/",
 destination:["Romsås bad","Oslo kommune","0301","Romsås bad","Romsås Senter 1, 0970 OSLO","indoor",false],
 location:[59.9636459,10.8923173],childLength:4,
 url:"https://www.vartoslo.no/hans-bastian-borg-hele-oslo-omtaler/romsas-bad-er-en-litt-for-bortgjemt-perle/140450",
 checkedAt:"2027-01-02T06:25:25.409Z",digest:"c541d17e78566850b211e65a14ae76eac48979e4b6166502d5fde2b34c036267",
 proof:"Her har de fjerna 3-meteren. ... Slik så det tidligere stupetårnet ut i Romsås bad.", // Dated firsthand 2018 visit explicitly describes post-rehabilitation removal.
 current:{url:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/romsas-bad",checkedAt:"2027-01-02T06:25:23.650Z",digest:"53436e056636ab6cbdc8f66cddbee265caceff73a91df5908529c22cd0b9cabb",proof:"Hovedbasseng – 25 meter; plaskebasseng – 4 meter, 3 meter."},
 completed:{url:"https://kommunikasjon.ntb.no/pressemelding/16215381/romsas-bad-har-fatt-bevegelig-stalbasseng?publisherId=12550484",checkedAt:"2027-01-02T06:25:24.119Z",digest:"6e747ff40ced5c77c6a0cacb5df3e398e190ae577facf59f0489c2cf01bf5353",proof:"Hovedbassenget på 25x9 m er ferdig rehabilitert og har fått nytt stålbasseng med heve- og senkebunn. ... Rehabilitering av barnebasseng."},
 views:[
  {url:"https://kommunikasjon.ntb.no/data/images/00976/aa3817b8-6532-41d6-87e9-ccd538b108bb-w_720.jpg",checkedAt:"2027-01-02T06:27:18.970Z",bytes:74198,sha256:"fe1eca7d1c4109a38a4771fc955ea1e6e65cd119100775f2cf88028c34806efe"},
  {url:"https://kommunikasjon.ntb.no/data/images/00926/4b39a83f-6d31-462c-9a28-3c3fe2413409-w_240.jpg",checkedAt:"2027-01-02T06:27:19.401Z",bytes:9680,sha256:"28dc8794556dd820f4715262eb6659ba233b8525f2cc2319fcb8ac7ee9affe9f"}
 ],
 linkTitle:"Stupetårnet etter rehabiliteringen – besøk i 2018",
 guidance:"Det tidligere tre meter høye stupetårnet ved Romsås bad ble fjernet ved rehabiliteringen, dokumentert ved besøk i 2018. Kommunens aktuelle oversikt beskriver det samme hovedbassenget og plaskebassenget, uten eget fast stupetårn. Gjelder bare dette badet, ikke tillatelse til å stupe eller hoppe, trygghet eller drift. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-holmlia-bad",
 website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/holmlia-bad/",
 directory:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo",
 destination:["Holmlia bad","Oslo kommune","0301","Holmlia bad","Holmlia senter vei 34, 1255 Oslo","indoor",false],
 location:[59.834465,10.792403],childLength:2.15,
 url:"https://kommunikasjon.ntb.no/pressemelding/17877378/holmlia-bad-er-ferdig-rehabilitert?publisherId=12550484",
 checkedAt:"2027-01-02T06:26:41.755Z",articleCheckedAt:"2027-01-02T06:26:21.533Z",digest:"4bb7409c426ba8dc3176e3aa963aee2b8a03ac4135dd5267e2c10b0659dc43bf",
 proof:"Nytt stålbad og et lite plaskebasseng for de minste. Totalrehabilitering av garderobeanleggene.",
 current:{checkedAt:"2027-01-02T06:26:20.940Z",digest:"a5ebbd8f60302496330f0ae288644e15760ad2c369721d7c0ed479bb6d180e95",proof:"Basseng og fasiliteter – hovedbasseng 25 meter, dybde 0,9–1,8 meter; plaskebasseng."},
 completed:{url:"https://handverkskompaniet.no/referanseprosjekter-2/holmlia-bad-2019/",checkedAt:"2027-01-02T06:26:21.152Z",digest:"aa4f9ee72cfe65e8e63e89d4076c8da95cbe50e2c689d025bb1b5ba1a366ed0c",proof:"Badet har fått nytt stålbad, plaskebasseng for de minste, ny belysning, HC garderobe, totalrehabilitering av garderobeanleggene."},
 // All three public images are visibly linked, post-renovation photographs:
 // two wide complete main hall views (short end/corner) and the separate child basin.
 views:[
  {url:"https://kommunikasjon.ntb.no/data/images/00051/2a9a398b-cb15-42b2-a92c-7147c227a0ee-w_240.jpg",checkedAt:"2027-01-02T06:26:41.238Z",bytes:9966,sha256:"9b99ac8e1da2e02b663125522981fa47bd85b979da5e98e49ef7ed77e0a98e0e"},
  {url:"https://kommunikasjon.ntb.no/data/images/00393/06318dc4-9343-46b5-b1a6-b91d6e5c6faf-w_240.jpg",checkedAt:"2027-01-02T06:26:41.493Z",bytes:10039,sha256:"ce9ed1dc7a5e3345e579d0deeb18ee3a153e3f7699d515d08833a620e5c1f6e4"},
  {url:"https://kommunikasjon.ntb.no/data/images/00878/35958d41-20f9-4163-8382-3bf2dea4e6b5-w_240.jpg",checkedAt:"2027-01-02T06:26:41.755Z",bytes:8835,sha256:"4bce06ed654644cb920ac0278d4b042c514d83f481eb3a7ab040f0acb90607da"}
 ],
 linkTitle:"Eierens dokumentasjon og bilder fra ferdig rehabilitert bad",
 guidance:"Holmlia bad har et 25-meters hovedbasseng og eget lite plaskebasseng. Eierens bilder fra det ferdig rehabiliterte badet i januar 2020, entreprenørens anleggsbeskrivelse og kommunens aktuelle bassengoversikt dokumenterer denne svømmehallen uten eget fast stupetårn. Gjelder bare dette badet, ikke stupeadgang, drift eller tillatelse til å hoppe fra kanten. Ny kontroll senest 30. juni 2027."
 }
];
function exactPools(s,r){
 return s.poolCount===undefined&&s.pools.length===2&&s.pools.some(p=>p.name==="Hovedbasseng"&&p.kind==="lap"&&p.length===25)&&
 s.pools.some(p=>p.name==="Plaskebasseng"&&p.kind==="leisure"&&p.length===r.childLength);
}
export function applyOsloTwoTower144(market,f,s,entry,time){
 const r=osloTwoTower144.find(v=>v.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Math.max(...r.views.map(v=>Date.parse(v.checkedAt)))||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||
   !same(s.location,r.location)||!same(entry.section.location,r.location)||!exactPools(s,r)||!exactPools(entry.section,r)||s.sources.poolMeasurements?.url!==r.website)return false;
 const prior=s.amenities.divingTower,known=entry.section.amenities.divingTower;
 if(prior&&!same(prior,{available:null})||known&&!same(known,{available:null}))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(Array.isArray(s.visit?.links))for(const [title,url] of [[r.linkTitle,r.url],["Dokumentasjon av ferdig rehabilitert bad",r.completed.url]])
  if(!s.visit.links.some(x=>x.url===url))s.visit.links.push({title,url});
 return true;
}
