import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller";
// Current municipal complete single named pool, February 2026 reopening by
// independent Bergen Idrettsråd, completed Skanska steel basin and technical
// installation, and complementary actual municipal/Idrettsråd pool photos.
export const garnesPhysical149={
 sectionId:"no-garnes",website,directory:"https://svom.no/svommehaller",
 destination:["Garnes svømmehall","Bergen kommune","4601","Garnes svømmehall","Garnesstølen 63","indoor",false],
 location:[60.44588940081247,5.465044591283907],seedLocation:[60.4271,5.4662],
 url:"https://www.xn--idrettsrd-d3a.no/vestland/bergen/nyheter/apning-av-garnes-svommebasseng/",
 checkedAt:"2027-01-02T09:02:31.732Z",articleCheckedAt:"2027-01-02T09:00:19.510Z",digest:"dfbbe5d18be42d8a34a52d1c812be93fab484a395cb33a135a90301fb808d0e8",
 proof:"Bergen kommune åpnet i helgen Garnes ungdomsskole med et nytt og praktfullt 25 meters-svømmebasseng.",
 current:{url:website,checkedAt:"2027-01-02T09:00:19.338Z",digest:"4c07d7efe13cbb83cc0c4343d0ac441dafcf8fbd61ba1ee1b90e17b37359d7cd"},
 contractor:{url:"https://www.skanska.com/no/nb/ekspertiseogprosjekter/bygg/garnes-ungdomskule",checkedAt:"2027-01-02T09:00:19.634Z",digest:"e33c35fc9afadafff25f4740703dcb29dce6b4b80bcbc27f1b2465efd3c07cc5",proof:"Svømmehallen er oppgradert med nytt stålbasseng og nye tekniske anlegg."},
 municipality:{url:"https://www.bergen.kommune.no/hvaskjer/opningsfest-pa-nye-garnes-ungdomsskule",checkedAt:"2027-01-02T09:00:21.615Z",digest:"1561812354c9b431afc5a47eb6813b47c1cc3b6b5618e30df3f39e497fa88be7"},
 gallery:[
  {url:"https://www.bergen.kommune.no/api/rest/bilder/V63475819?scaleWidth=1400",bytes:175614,sha256:"ad226b0819a7e147839f58381c44236b1c2c343cd437a5de56ab2abb33f7fad1"},
  {url:"https://www.xn--idrettsrd-d3a.no/contentassets/c326a71e3bc245b5b8fc2909ff2e192c/image492pc.png",bytes:10547057,sha256:"325f8aff087b3477cc1ce982b775d9f7841be5494903d97c2957736d3e37094e"}],
 guidance:{
  divingTower:"Bergen kommune og Idrettsrådet dokumenterer eitt ferdig 25-meters stålbasseng ved Garnes ungdomsskule. Foto av bassengrommet før og ved gjenopninga i februar 2026 viser ingen eige fast heva stupestruktur. Låge startpallar er ikkje stupetårn. Gjelder ikkje andre bad, reglar for stuping, løyve, tryggleik eller dagens drift. Ny kontroll seinast 30. juni 2027.",
  hotTub:"Kommunen, totalentreprenøren og Idrettsrådet dokumenterer eitt nytt 25-meters stålbasseng og det ordinære ferdige bassengrommet ved Garnes ungdomsskule utan eige varmt boblekar eller boblebasseng. Dette seier ikkje om eventuelle vanlege massasjedyser finst eller dagens temperatur og drift. Ny kontroll seinast 30. juni 2027."
 }
};
function exact(s,seed=false){
 const p=s.pools?.[0],source=s.sources?.poolMeasurements;
 return s.poolCount===undefined&&s.pools?.length===1&&p.name==="Hovedbasseng"&&p.kind==="lap"&&p.length===25&&source?.url===website&&(
  seed&&same(source,{url:website,checkedAt:"2026-12-07T18:50:06.463Z"})&&p.width===undefined&&p.depth===undefined||
  ["2027-01-01T22:15:52.018Z","2027-01-01T11:18:01.519Z"].includes(source.checkedAt)&&p.width===8&&same(p.depth,[1,3.1]));
}
const unknown=value=>value===undefined||same(value,{available:null});
export function applyGarnesPhysical149(market,f,s,entry,time){
 const r=garnesPhysical149,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
   f.directory!==r.directory||entry.facility.directory!==r.directory||![r.location,r.seedLocation].some(p=>same(s.location,p))||![r.location,r.seedLocation].some(p=>same(entry.section.location,p))||
   !exact(s,true)||!exact(entry.section,true))return false;
 let changed=false;
 for(const [field,guidance] of Object.entries(r.guidance)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance};changed=true;
 }
 return changed;
}
