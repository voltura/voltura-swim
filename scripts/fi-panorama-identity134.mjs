import { retiredRonolaYogaTickets } from "./fi-ronola-yoga-ticket.mjs";

// A firsthand 2019 interview explicitly identifies three separate saunas:
// Rustic (Savotta), smoke and Panorama. The current operator's named Savotta
// and smoke premises and current exact package are not proof for Panorama.
export const panoramaIdentityEvidence={
  reviewedAt:"2027-01-02T02:14:04.567Z",
  operator:{url:"https://www.ronola.fi/tilat/",checkedAt:"2027-01-02T02:14:01.202Z",digest:"11e00dc252b8288081d9c79b96d893c3b095c3db491fb6878201d5ff06c53f76"},
  interview:{url:"https://www.kuukkeli.com/paikallisia-uutisia/sauna-is-a-place-of-mindfulness-6.153.28609.335eafa7d4",checkedAt:"2027-01-02T02:14:02.810Z",digest:"8b4874e10819f14bdea218d878eaaa1783b243bbf74de8ec107f463eab881de7"},
  region:{url:"https://yllas.fi/en/activity/sauna-and-swimming/",checkedAt:"2027-01-02T02:14:04.567Z",digest:"396c61950cd0496faef7496ec3b1edf638687e97d28de1d403ebadaffd7275d3"},
};
const id="fi-panoraamasauna-kolari";
const home="https://www.ronola.fi/";
const programme=retiredRonolaYogaTickets[0];
const previousClass={available:true,source:{url:home,checkedAt:"2026-12-13T12:00:00.000Z"}};
const note="Rönölän ilmoittama Jooga & Savottasauna -yhdistelmävuoro koskee erillistä Savottasaunaa; Panoraamasaunan tämänhetkistä yleisövuoroa, joogaa tai hintaa ei ole vahvistettu. Tarkista Panoraamasaunan käyntimahdollisuus erikseen ylläpitäjältä.";
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function exactPanorama(f,s){
  if(f.id!==id||f.municipalityCode!=="273"||s.id!==id||s.website!==home||s.environment!=="indoor"||
      !same(s.location,[67.52864,24.12846]))return false;
  return (f.name==="Panoraamasauna"&&f.operator===""&&s.name===f.name&&!s.address)||
    (f.name==="Rönölän savotta- ja savusauna"&&f.operator==="Rönölä"&&s.name===f.name&&s.address==="Rönöläntie 2, 95980 Ylläsjärvi");
}
export function retirePanoramaSavottaProgramme(catalogue,checkedAt){
  if(catalogue.market!=="fi"||!(Date.parse(checkedAt)>=Date.parse(panoramaIdentityEvidence.reviewedAt)))return false;
  let changed=false;
  for(const f of catalogue.facilities)for(const s of f.sections){
    if(!exactPanorama(f,s))continue;
    let withdrawn=false;
    const c=s.amenities.classes;
    if(same(c,previousClass)){s.amenities.classes={available:null};withdrawn=true;}
    if(Array.isArray(s.admission)){
      const retained=s.admission.filter(o=>!(o.url===programme.url&&
        Date.parse(o.checkedAt)>=Date.parse(programme.checkedAt)&&Date.parse(o.checkedAt)<=Date.parse(panoramaIdentityEvidence.reviewedAt)&&
        same(o,{...programme.updated[0],url:programme.url,checkedAt:o.checkedAt})));
      if(retained.length!==s.admission.length){s.admission=retained;withdrawn=true;}
    }
    if(withdrawn){
      s.visit={...s.visit,notes:[...(s.visit?.notes||[]).filter(n=>n!==note),note]};
      changed=true;
    }
  }
  return changed;
}

// Correct only the exact old renamed seed alias at the known Panorama point.
// The separate Savottasauna name and generic reservation instruction were
// transferred to this ID without verifying the distinct Panorama service.
// Leave independently changed address, names, booking links or notes alone.
const legacyBooking={title:"Varaa sauna",url:home};
const legacyVisit="Puulämmitteiset savotta- ja savusauna Luosujärven rannalla. Yksityisvuorot varattavissa; avoimia yleisövuoroja (mm. Jooga & Sauna torstaisin) kauden mukaan, paikka varataan kalenterista. Aukioloaikoja ei ole julkaistu.";
export function restorePanoramaLabel(catalogue,checkedAt){
  if(catalogue.market!=="fi"||!(Date.parse(checkedAt)>=Date.parse(panoramaIdentityEvidence.reviewedAt)))return false;
  let changed=false;
  for(const f of catalogue.facilities)for(const s of f.sections){
    if(f.sections.length!==1||!exactPanorama(f,s)||f.name!=="Rönölän savotta- ja savusauna")continue;
    f.name=s.name="Panoraamasauna";f.operator="";
    delete s.address;
    if(Array.isArray(s.booking))s.booking=s.booking.filter(b=>!same(b,legacyBooking));
    if(s.visit?.notes?.includes(legacyVisit)){
      s.visit.notes=s.visit.notes.filter(n=>n!==legacyVisit);
      if(!s.visit.notes.includes(note))s.visit.notes.push(note);
    }
    changed=true;
  }
  return changed;
}
