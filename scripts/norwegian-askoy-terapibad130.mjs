import {isDeepStrictEqual} from "node:util";
import {askoyVenue} from "./norwegian-askoy-inventory127.mjs";

// Individually reviewed current operator safety policy, complete original
// two-pool venue article, and the course provider's exact current public
// listing. These receipts are finite, not a recurrent timetable.
export const terapibad130Proof={
 id:"no-askoy-terapibad",
 safety:{url:"https://askoyhallene.no/praktisk-info/sikkerhets-og-baderegler/",checkedAt:"2027-01-02T00:25:47.127Z",sha256:"6b9d1558a1a037643a41370c9353bec862fac60dc9eec43a4d2ab7969f1bf7e5"},
 venue:{url:"https://askoyhallene.no/arenaer/askoy-terapibad/",checkedAt:"2027-01-01T22:55:06.351Z",digest:"9d6d2ad9d4db03398526101410ad593dabc697146e56d516c050897a2edb8b10"},
 provider:{url:"https://www.bvsk.no/babysvomming-0-2-ar/",checkedAt:"2027-01-02T00:25:49.171Z",sha256:"d7ec6f3397d193fb83c357364771a194ec3d1dd1f121e8701f520df18440aa90"},
 course:{url:"https://www.tryggivann.no/finnkursklubb.aspx?arr=4&kurstype=10",checkedAt:"2027-01-02T00:25:51.295Z",sha256:"0db90546711435922a8b5c8891a0691094a999d9a33479214e5e60a46de0d223",id:"212614"},
};
const p=terapibad130Proof;
const source=r=>({url:r.url,checkedAt:r.checkedAt});
const courseStart="2027-01-05T23:00:00Z",courseEnd="2027-02-24T23:00:00Z",towerReviewEnd="2027-06-30T22:00:00Z";
const schedule={title:"Bergen Vest Svømmeklubb – babysvømming videregående ved Askøy Terapibad",url:p.course.url,validFrom:"2027-01-06",validTo:"2027-02-24",checkedAt:p.course.checkedAt};
const courseNote="Bergen Vest Svømmeklubb har annonsert et eget påmeldingskurs i videregående babysvømming ved Askøy Terapibad, 6. januar–24. februar 2027, onsdager kl. 16.00–16.30 (kurs 212614). Kontakt klubben om nivå, pris, kapasitet og påmelding; dette er ikke ordinært publikumsbad.";
const safetyNote="Sikkerhetsreglene kontrollert 2. januar 2027: Badetid er inntil én time fra man kommer i bassenget. Barn under 3 år må bruke badebleie. For å bade uten foresatt må man være fylt 12 år og svømmedyktig; ellers må en voksen følge barnet. Sjekk operatørens gjeldende regler før besøk.";
const towerGuidance="Det dokumenterte anlegget har terapibasseng og eget barnebasseng, uten et ordinært fast stupetårn. Operatørens sikkerhetsregler sier uttrykkelig at stuping og salto ikke er tillatt i Askøy Terapibad. Følg badevaktens anvisninger; dette er ikke et generelt hoppforbud.";
const matchingPool=s=>s.pools?.length===2&&s.pools[0].name==="Terapibasseng"&&s.pools[0].length===12&&s.pools[0].width===7.5&&s.pools[1].name==="Barnebasseng"&&s.pools.every(x=>x.kind==="leisure"&&isDeepStrictEqual(x.temperature,[34,34]));
const unknown=a=>a?.available==null&&!a?.source;
export function applyAskoyTerapibad130(market,f,s,entry,checkedAt){
 const at=Date.parse(checkedAt);
 if(!Number.isFinite(at)||market!=="no"||f.id!==p.id||s!==f.sections?.[0]||
    !askoyVenue(market,f)||entry?.facility?.id!==p.id||!askoyVenue(market,entry.facility)||
    entry.section?.id!==p.id||!matchingPool(s)||!matchingPool(entry.section))return false;
 let changed=false;
 if(at>=Date.parse(p.safety.checkedAt)&&at<Date.parse(towerReviewEnd)&&unknown(s.amenities.divingTower)){
   s.amenities.divingTower={available:false,source:source(p.safety),validTo:"2027-06-30",guidance:towerGuidance};changed=true;
 }
 if(at>=Date.parse(p.safety.checkedAt)&&at<Date.parse(towerReviewEnd)){
   if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(safetyNote)){s.visit.notes.push(safetyNote);changed=true;}
   if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===p.safety.url)){
     s.visit.links.push({title:"Askøyhallene – sikkerhets- og baderegler",url:p.safety.url});changed=true;
   }
 }
 if(at>=Date.parse(p.course.checkedAt)&&at<Date.parse(courseEnd)){
   if(Array.isArray(s.schedules)&&!s.schedules.some(x=>x.url===schedule.url)){
     s.schedules.push({...schedule});changed=true;
   }
   if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(courseNote)){
     s.visit.notes.push(courseNote);changed=true;
   }
   if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===p.provider.url)){
     s.visit.links.push({title:"Bergen Vest Svømmeklubb – babysvømming",url:p.provider.url});changed=true;
   }
   if(at>=Date.parse(courseStart)&&unknown(s.amenities.babysim)){
     s.amenities.babysim={available:true,source:source(p.course),validTo:"2027-02-24",guidance:courseNote};changed=true;
   }
 }
 return changed;
}
