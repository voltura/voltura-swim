import {isDeepStrictEqual} from "node:util";

// Complete municipal school-pool census, verified 2027-01-01. The
// current public hall operator page (17:33:20.318Z, digest 5e5855ddf13fa15dde5889a51b80e113a25f852c4011920d5d2b0a8dde51c212)
// and the August 31 season announcement (17:33:20.503Z, digest fd4f7c2f250711f3ecc7623f664ee35d4efdf2d29d4e1faffe47447e48bd68cf)
// identify the same three ordinary halls separately. Active national
// Anleggsregisteret records checked 17:33:05Z: Hatlestrand 26679,
// Rosendal 6050, Øyatun 38036, all municipal owner/drifter, type
// Opplæringsbasseng (inne). Dated municipal regulation page 3 identifies
// exactly four school pools (the separate Undarheim pool is not revised).
// No dimensions asserted: the registry's rounded observations differ in
// precision and Hatlestrand does not publish dimensions there.
const website="https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar";
const url="https://www.kvinnherad.kommune.no/download/18.790e625d194d84c07a2153/1739189700392/Reglar_og_rutinar_i_symjebassenga_2024.pdf";
const checkedAt="2027-01-01T17:33:20.837Z",digest="7da0066fb917f8250db316270fc11e3c75cbb605602a6235453f359087a4d22a";
const proof="I Kvinnherad kommune har me fire symjebasseng. Bassenga er å finna ved Hatlestrand skule, Rosendal ungdomsskule, Undarheim skule og Øyatun skule. Reglementet gjeld for desse fire symjebassenga i kommunen.";
const rows=[
  ["no-hatlestrand-svommehall","Hatlestrand symjehall","Tongavegen 20, 5635 Hatlestrand",true],
  ["no-rosendal-svommehall","Rosendal symjehall","Øyro 20, 5470 Rosendal",false],
  ["no-oyatun-svommehall","Øyatun svømmehall","Steinavegen 5",false],
];
const basin={name:"Opplæringsbasseng",kind:"teaching"};
const destination=([,name,address,reservationOnly])=>[name,"Kvinnherad kommune","4617",name,address,"indoor",reservationOnly];
export const kvinnheradPhysicalReviews=rows.map(row=>({
  sectionId:row[0],website,destination:destination(row),url,checkedAt,digest,pdfPage:3,
  kvinnheradNamedTeaching:true,inventory:[],pools:[{...basin,add:true,proof}]
}));
export const kvinnheradAbsenceRows=rows.map(row=>({
  sectionId:row[0],website,destination:destination(row),url,checkedAt,digest,pdfPage:3,
  proof,basinSource:url,basins:[[basin.name,basin.kind,undefined,undefined,"unknown"]],
  guidance:"Kvinnherad kommune sitt reglement for dei fire kommunale skulebassenga og dagens offentlege symjetilbod dokumenterer eitt ordinært opplæringsbasseng ved dette anlegget. Det nasjonale Anleggsregisteret stadfestar dette eksisterande bassenget. Eige varmt boblekar eller boblebasseng er ikkje del av det dokumenterte anlegget. Dette seier ikkje om vanlege massasjedyser finst eller om temperatur og drift. Ny kontroll seinast 30. juni 2027."
}));
export const isKvinnheradNamedPool=id=>rows.some(row=>row[0]===id);
export function recordKvinnheradNamedPool(section,review,source){
  const pin=kvinnheradPhysicalReviews.find(row=>row.sectionId===section.id);
  if(!pin||!isDeepStrictEqual(pin,review)||section.website!==website||section.name!==pin.destination[3]||
    section.address!==pin.destination[4]||section.environment!=="indoor"||
    Boolean(section.reservationOnly)!==pin.destination[6]||section.poolCount!==undefined||
    source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(checkedAt))||
    !isDeepStrictEqual(section.pools,[])||section.sources.poolMeasurements!==undefined)return false;
  section.pools=[{...basin}];
  section.sources.poolMeasurements={url,checkedAt};
  return true;
}
