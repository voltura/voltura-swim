import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar";
const poolUrl="https://www.kvinnherad.kommune.no/download/18.790e625d194d84c07a2153/1739189700392/Reglar_og_rutinar_i_symjebassenga_2024.pdf";
export const hatlestrandPhoto150={
 sectionId:"no-hatlestrand-svommehall",website,directory:website,
 destination:["Hatlestrand symjehall","Kvinnherad kommune","4617","Hatlestrand symjehall","Tongavegen 20, 5635 Hatlestrand","indoor",true],
 location:[60.05827286866517,5.917926325373733],
 url:"https://www.kvinnherad.kommune.no/artikler/aktuelt/2026-11-23-bassenget-pa-hatlestrand-ope-igjen",
 checkedAt:"2027-01-02T09:23:28.322Z",articleCheckedAt:"2027-01-02T09:23:21.729Z",digest:"de56b33efae1dda7ed1072f5bbc228e08f1d16ffd6786eb69d0cae2314ca6179",
 proof:"Bassenget ved Hatlestrand skule",
 municipal:{url:website,checkedAt:"2027-01-02T09:21:25.422Z",digest:"b9e4db06849a7f1c4ded5b358b00e3b5bbb5889ff598a08a198e56dfd6641ce6"},
 poolCensus:{url:poolUrl,checkedAt:"2027-01-01T17:33:20.837Z",digest:"7da0066fb917f8250db316270fc11e3c75cbb605602a6235453f359087a4d22a",nationalRegistryId:26679},
 photo:{url:"https://www.kvinnherad.kommune.no/images/200.3e15f8551a1f8914c2418ae/1795434898868/BAsseng%20Hatlestrand.jpg",bytes:258573,sha256:"f869cf079d68eb36c44fac976e7e93fa3f2844a4f11a95f694ab5a59f6b03e5b"},
 guidance:{
 accessible:"Kommunen sitt aktuelle dokumentasjonsfoto av Hatlestrand-bassenget ved gjenopninga i november 2026 viser ei skrånande nedgang i vatnet med doble handløparar langs den eine bassengkanten. Dette dokumenterer ikkje eignaheit for eigen rullestol, bassengheis, tilrettelagd garderobe, sjølvstendig forflytting eller tilgang i dag. Avklar behovet med badet før besøk. Ny kontroll seinast 30. juni 2027.",
 divingTower:"Kommunens bassengreglement og det nasjonale Anleggsregisteret dokumenterer eitt ordinært opplæringsbasseng ved Hatlestrand skule. Det aktuelle kommunale fotoet ved gjenopninga i november 2026 viser dette låge bassengrommet utan fast heva stupetårn. Gjelder ikkje andre bad, reglar for stuping, løyve, tryggleik eller dagens drift. Ny kontroll seinast 30. juni 2027."
 }
};
function exact(s){
 const p=s.pools?.[0];
 return s.poolCount===undefined&&(s.pools?.length===0&&s.sources?.poolMeasurements===undefined||
  s.pools?.length===1&&same(p,{name:"Opplæringsbasseng",kind:"teaching"})&&same(s.sources?.poolMeasurements,{url:poolUrl,checkedAt:"2027-01-01T17:33:20.837Z"}));
}
const unknown=value=>value===undefined||same(value,{available:null});
export function applyHatlestrandPhoto150(market,f,s,entry,time){
 const r=hatlestrandPhoto150,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
   f.directory!==r.directory||entry.facility.directory!==r.directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
   !exact(s)||!exact(entry.section))return false;
 let changed=false;
 for(const [field,guidance] of Object.entries(r.guidance)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:field==="accessible",source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance};changed=true;
 }
 return changed;
}
