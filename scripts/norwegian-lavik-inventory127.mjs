import {isDeepStrictEqual} from "node:util";
import {recordLavikOrdinary130,lavikOrdinaryUrl} from "./norwegian-lavik-ordinary130.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

export const lavikId="no-lavik-symjehall";
const name="Lavik symjehall",operator="Høyanger kommune",address="Kvamsvegen 7, 6947 Lavik",pin=[61.10380540342125,5.513848681240201];
const event="https://hoyanger.friskus.com/events/c294b2c3-b7b9-481e-8ce9-cc380195e274";
const directory="https://www.hoyanger.kommune.no/tenester/helse-og-omsorg/frisklivssentralen-hoyanger/treningstilbod/";
const location="https://ws.geonorge.no/adresser/v1/sok?sok=Kvamsvegen%207&kommunenummer=4638&treffPerSide=10";
const validTo="2027-06-15";
export const lavikSources={
 event:{url:event,checkedAt:"2027-01-01T22:49:35.833Z",digest:"37273901a2013204a8b676cedea60c4defdfe09f122cbe5f87689a9cf1798570"},
 directory:{url:directory,checkedAt:"2027-01-01T22:49:36.655Z",digest:"788973b7edde24cf8627ad99e98b1a7179b20773e44e926462ffbde092be0592"}
};
const src=(k,at=lavikSources[k].checkedAt)=>({url:lavikSources[k].url,checkedAt:at});
const guidance="Frisklivssentralen Høyanger tilbyr organisert styrke- og kondisjonstrening i terapibassenget i Lavik. Vårprogrammet 2027 gjeld vaksne frå 18 år og kostar 50 kr per gong. Sjekk aktuell dato og eventuelle vilkår med arrangøren; ordinær publikumsbading utanom gruppa er ikkje stadfesta.";
const note="Berre organisert bassengtrening i regi av Frisklivssentralen er stadfesta. Arrangøren oppgir tysdagar til 15. juni 2027 og at ein møter 12.30 for å vera klar i bassenget 12.45. Sjekk aktuell aktivitetskalender; dette er ikkje ordinær opningstid for fri bading.";
const ticket=(at=lavikSources.event.checkedAt,ordinary=false)=>({...src("event",at),title:"Bassengtrening – Lavik",scope:"Organisert vaksengruppe, vårprogram fram til 15. juni 2027",prices:["50 kr per deltakar per gong"],terms:[ordinary?"Frå 18 år etter arrangementet. Sjekk dato og eventuelle vilkår hos Frisklivssentralen. Dette er betaling for den organiserte gruppa; ordinær badebillett og timebasert gruppetrening er separate tilbod.":"Frå 18 år etter arrangementet. Sjekk dato og eventuelle vilkår hos Frisklivssentralen. Ingen ordinær badebillett eller utleige stadfesta."]});
const amenity=(at=lavikSources.event.checkedAt,ordinary=false)=>({available:true,source:src("event",at),validTo,guidance:ordinary?guidance.replace("; ordinær publikumsbading utanom gruppa er ikkje stadfesta.","."):guidance});
const schedule=(at=lavikSources.event.checkedAt)=>({title:"Frisklivssentralen – bassengtrening i Lavik",url:event,validFrom:"2027-01-05",validTo,checkedAt:at});
export function lavikReviewedSeed(){
 const blank=Object.fromEntries(["sauna","hotTub","gym","classes","divingTower","cafe","babysim","accessible","relaxArea"].map(k=>[k,{available:null}]));
 const s={id:lavikId,name,environment:"indoor",website:event,address,location:[...pin],hours:[],holidays:[],exceptions:[],notices:[],
  pools:[{name:"Terapibasseng",kind:"leisure"}],amenities:{...blank,classes:amenity()},schedules:[schedule()],booking:[],admission:[ticket()],
  sources:{facts:src("event"),directory:src("directory"),location:{url:location,checkedAt:"2027-01-01T22:49:19.768Z"},hours:{url:event,checkedAt:""},visit:src("event")},
  visit:{notes:[guidance,note],links:[{title:"Aktuell organisert bassengtrening",url:event},{title:"Kommunens Frisklivstilbod",url:directory}]}};
 const facility={id:lavikId,name,operator,municipality:"Høyanger",municipalityCode:"4638",directory,sections:[s]};
 recordLavikOrdinary130(facility);
 return facility;
}
export function lavikVenue(market,f){
 const s=f?.sections?.[0];
 return market==="no"&&f?.id===lavikId&&f.name===name&&f.operator===operator&&f.municipality==="Høyanger"&&f.municipalityCode==="4638"&&f.directory===directory&&f.sections.length===1&&s.id===lavikId&&s.name===name&&s.website===event&&s.address===address&&s.environment==="indoor"&&s.reservationOnly===undefined&&s.nonPublicAccess===undefined&&isDeepStrictEqual(s.location,pin);
}
export function lavikDue(at){return Date.parse(at)>=Date.parse(lavikSources.directory.checkedAt)&&at.slice(0,10)<=validTo;}
export function verifyLavik(key,html){const r=lavikSources[key];return r&&reviewedArticleFingerprint(html,r.url).digest===r.digest;}
// Recheck the exact two public owner sources together. Renew only our
// unchanged group programme and admission receipts; no regular clock or
// private membership/booking requirements inferred from this event.
export function applyLavikReceipt(f,at,eventHtml,directoryHtml){
 if(!lavikVenue("no",f)||!lavikDue(at)||!verifyLavik("event",eventHtml)||!verifyLavik("directory",directoryHtml))return false;
 const s=f.sections[0];let changed=false;
 const ordinary=s.hours.some(x=>x.source?.url===lavikOrdinaryUrl);
 const prior=s.admission?.find(x=>x.url===event&&x.title==="Bassengtrening – Lavik");
 if(prior&&Date.parse(prior.checkedAt)<=Date.parse(at)&&[false,true].some(mode=>isDeepStrictEqual(prior,ticket(prior.checkedAt,mode)))){s.admission=s.admission.map(x=>x===prior?ticket(at,ordinary):x);changed=true;}
 const cls=s.amenities.classes;
 if(cls?.source&&Date.parse(cls.source.checkedAt)<=Date.parse(at)&&[false,true].some(mode=>isDeepStrictEqual(cls,amenity(cls.source.checkedAt,mode)))){s.amenities.classes=amenity(at,ordinary);changed=true;}
 const sch=s.schedules.find(x=>x.url===event&&x.title==="Frisklivssentralen – bassengtrening i Lavik");
 if(sch&&Date.parse(sch.checkedAt)<=Date.parse(at)&&isDeepStrictEqual(sch,schedule(sch.checkedAt))){s.schedules=s.schedules.map(x=>x===sch?schedule(at):x);changed=true;}
 return changed;
}
