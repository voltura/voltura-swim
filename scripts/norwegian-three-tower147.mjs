import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// Current exact ordinary facility plus independently completed whole
// pool inventory. The complementary native public gallery views were
// inspected for the actual installed wet perimeter, not used to infer
// anything from depth or simple omission. No claim about diving rules.
export const threeTower147=[
 {sectionId:"no-gamlingen",website:"https://www.stavanger.kommune.no/gamlingen/",
  directory:"https://www.stavanger.kommune.no/gratissvomming",
  destination:["Gamlingen","Stavanger kommune","1103","Gamlingen","Mosvangen 18, 4021 Stavanger","outdoor",false],
  url:"https://www.godeidrettsanlegg.no/forbildeanlegg/nye-gamlingen",checkedAt:"2027-01-02T08:03:09.922Z",articleCheckedAt:"2027-01-02T08:02:14.053Z",digest:"eed50630e462ddc55a55d5594d639bbfb96f9cc1bd12ea41a3bd6ca593228be5",
  current:{checkedAt:"2027-01-02T08:02:27.013Z",digest:"c6fb080cb3e835c8e86f3f0951e5093d9b829cabb2901eae0bcffb34ea9e3468",proof:"25-meters utendørsbasseng: 2,0 meter dypt, 27-28 grader i vannet Barnebasseng: 32-33 grader i vannet Plaskebasseng: 32-33 grader i vannet"},
  gallery:[
   {url:"https://www.stavanger.kommune.no/siteassets/kultur-og-fritid/svommehaller/gamlingen/gamlingen-ovenfra-kvadrat-nett.jpg",bytes:84354,sha256:"9c309f4d8e6cca1661cfe4bdefec15fe03a5ed5744b59ae6b9bbe414424d7887"},
   {url:"https://www.godeidrettsanlegg.no/sites/default/files/bilder/DJI_0120.jpg",bytes:767719,sha256:"09cd75bdd2fcf95f6ce808949bfacba659d0bfe2d1a0040217e3fcaeaa4f85c2"},
   {url:"https://www.godeidrettsanlegg.no/sites/default/files/bilder/PT6A2002%20kopi.jpg",bytes:137609,sha256:"70a7c601c3cdfc3b080108ec57f7813948b7ec447c5be7c8aa545debf8822b0b"},
   {url:"https://www.godeidrettsanlegg.no/sites/default/files/bilder/PT6A9196%20kopi.jpg",bytes:103255,sha256:"b39f33e717593fd03aed104f5ea66a8f9612ea0e4f89dc52ceb7b8c58cd890d1"}],
  pools:[["Hovedbasseng","lap",25],["Barnebasseng","leisure",undefined],["Plaskebasseng","leisure",undefined]],
  guidance:"Kommunen og fagbeskrivelsen av ferdige Nye Gamlingen dokumenterer de tre utebassengene. Kommunens oversiktsfoto og bilder av hele ferdige anlegget viser ingen fast hevet stupestruktur i badeanlegget. Lave startpaller er ikke stupetårn. Gjelder bare Gamlingen, ikke omkringliggende badeplasser, regler, tillatelse eller sikkerhet ved stuping og hopping, eller dagens drift. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-dalebadet",website:"https://www.vaksdal.kommune.no/artikkel/dalebadet-paa-dale-skule",
  directory:"https://www.vaksdal.kommune.no/artikkel/dalebadet-paa-dale-skule",
  destination:["Dalebadet","Vaksdal kommune","4628","Dalebadet","Dalseidvegen 7, 5722 Dalekvam","indoor",false],
  location:[60.591451499794175,5.819219855350192],
  url:"https://pooltech.no/dale-svommehall/",checkedAt:"2027-01-02T08:02:40.770Z",articleCheckedAt:"2027-01-02T08:02:12.873Z",digest:"8a6138444aac44b56c86edba6725f480e66e1580a3349e89967962a6dce78666",
  proof:"Bassenget er 25×8,5 meter samt en rampe for enkel adgang til bassenget i tillegg.",
  current:{checkedAt:"2027-01-02T08:02:28.261Z",digest:"deb1e358a0cd1805f2cff5faf5a2f4905e8c5841e038e7dc02f3396320873955",proof:"Dalebadet på Dale skule"},
  gallery:[
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Dale-1.jpg",bytes:257632,sha256:"1110d361d85337470b607839e68f32f91b483e1c34ceb6f7329a76653a92dc58"},
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Dale-2.jpg",bytes:329640,sha256:"8580683122f02afd13649d3d5335c8b059c091b8f4a58dd10c6437aebc62201b"}],
  pools:[["Svømmebasseng","lap",25]],basinSource:"https://pooltech.no/dale-svommehall/",
  guidance:"Bassengleverandøren viser det ferdige, ordinære 25-metersbassenget ved Dale skule frå fleire vinklar. Kommunen stadfestar at det same Dalebadet er i bruk. Dokumentasjonen viser symjehallen utan eige fast heva stupetårn. Dette seier ikkje noko om reglar, løyve eller tryggleik ved hopping og stup, eller dagens drift. Ny kontroll seinast 30. juni 2027."
 },
 {sectionId:"no-kjolnesbadet",website:"https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/idrett/svoemmehall/",
  directory:"https://svom.no/svommehaller",
  destination:["Kjølnesbadet","Porsgrunn kommune","4001","Kjølnesbadet","Kjølnes Ring 60","indoor",false],
  location:[59.1396488,9.6701569],
  url:"https://pooltech.no/porsgrunn-svommehall/",checkedAt:"2027-01-02T08:04:02.064Z",articleCheckedAt:"2027-01-02T08:02:13.508Z",digest:"60e232e893dd39bc7ed8d66bea4425e19676a240fd4d2e06148604fc3569d65c",
  proof:"Anlegget har et 25×25,5 meteres basseng fra Myrtha Pool, med 2 stk hev/senk gulv fra Variopool",
  current:{checkedAt:"2027-01-02T08:02:28.630Z",digest:"c8638529299202cd51c131c47a33a193da6cfb19845588d1d0e908f517c3068b"},
  dmo:{url:"https://www.visittelemark.no/produkter/kjolnesbadet",checkedAt:"2027-01-02T08:04:02.064Z",digest:"6e122d5037f12044fcb53d8e6888c5c6b43fbefd76bbb746be612abdabbca8ab",proof:"Hovedbassenget måler 25 x 25 meter og har hele 10 svømmebaner."},
  gallery:[
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Porsgunn-1.jpg",bytes:430895,sha256:"93cfd7b2d73f2492685a61b5bd30083e7624036c8b8b650a939090df2efcbdd1"},
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Porsgrunn-2.jpg",bytes:357878,sha256:"726141b1c482fd51597a1ac318e6cfd0d7946ccbb0150184931d04b89af603b4"},
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Porsgrunn-3.jpg",bytes:250319,sha256:"168fbedffe1d4fbdbcaf3ba35be00a8a8727d6ab6f7167445e4a17665d250dd2"}],
  pools:[["Hovedbasseng","lap",25]],basinSource:"https://www.visittelemark.no/produkter/kjolnesbadet",emptyReviewedPool:true,receiptAt:"2026-12-30T07:25:41.777Z",
  guidance:"Kjølnesbadet har ett fysisk hovedbasseng med hev-/senkegulv og bevegelig skillevegg for opplæring. Den komplette bassenginstallasjonen og leverandørens bilder av det ferdige anlegget fra flere vinkler viser ikke eget fast hevet stupetårn. Lave startpaller er ikke stupetårn. Gjelder ikke Stridsklevhallen, tillatelse, sikkerhet ved hopping og stup eller dagens drift. Ny kontroll senest 30. juni 2027."
 }
];
function exactPools(s,r){
 if(s.poolCount!==undefined||s.pools?.length!==r.pools.length||!r.pools.every(([name,kind,length])=>s.pools.some(p=>p.name===name&&p.kind===kind&&p.length===length)))return false;
 if(r.sectionId==="no-dalebadet")return s.pools[0].width===8.5&&same(s.pools[0].depth,[0.9,1.6]);
 if(r.sectionId==="no-kjolnesbadet")return s.pools[0].width===25&&s.pools[0].lanes===10&&same(s.pools[0].lanesSource,{url:r.basinSource,checkedAt:r.receiptAt});
 return true;
}
export function applyThreeTower147(market,f,s,entry,time){
 const r=threeTower147.find(v=>v.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
    !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
    f.directory!==r.directory||entry.facility.directory!==r.directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
    !exactPools(s,r)||!(r.emptyReviewedPool&&entry.section.pools.length===0||exactPools(entry.section,r))||
    (r.basinSource?s.sources.poolMeasurements?.url!==r.basinSource:s.sources.poolMeasurements!==undefined)||
    r.receiptAt&&s.sources.poolMeasurements?.checkedAt!==r.receiptAt||
    s.amenities.divingTower!==undefined&&!same(s.amenities.divingTower,{available:null})||
    entry.section.amenities.divingTower!==undefined&&!same(entry.section.amenities.divingTower,{available:null}))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 return true;
}
