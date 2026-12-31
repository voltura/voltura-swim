// The operator and the current swimming club identify the pool's entrance
// street, Moseskovvej 49. Campusvej 55 is the university's general address.
// https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-universitetet
// https://www.h2odense.dk/page/universitetssvoemmehallen
// https://www.h2odense.dk/page/hca-swim-cup
// The organiser's named destination link (not map viewport) is also printed
// next to Moseskovvej 49 in their event information:
// https://solovensvommeklub.dk/cms/clubsolovensvommeklub/ClubImages/PraktiskInformationHCA2025.pdf
const id="dk-universitetet-svoemmehal";
const url="https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-universitetet";
const oldAddress="Campusvej 55, 5230 Odense M",newAddress="Moseskovvej 49, 5230 Odense M";
const oldPoint=[55.3700317,10.4301453],newPoint=[55.3700044,10.4300991];
const proof={url:"https://goo.gl/maps/ydC32NWLZwHLy9Gd9",checkedAt:"2026-12-31T13:27:05.942Z"};
function samePlace(facility,section,address,point){
  return facility?.id===id&&facility.name==="Universitetets Svømmehal"&&facility.operator==="Odense Idrætspark"&&
    facility.municipality==="Odense"&&facility.municipalityCode==="461"&&facility.directory===url&&facility.sections?.length===1&&
    section?.id===id&&section.name===facility.name&&section.website===url&&section.environment==="indoor"&&
    !section.reservationOnly&&section.address===address&&section.location?.length===2&&point.every((v,i)=>section.location[i]===v);
}
export function correctedOdenseUniversityDestination(facility,section,priorAddress){
  return priorAddress===oldAddress&&samePlace(facility,section,newAddress,newPoint)&&
    section.sources.location?.url===proof.url&&section.sources.location.checkedAt===proof.checkedAt;
}
export function applyOdenseUniversityLocation(facility,section,entry,checkedAt){
  if(!(Date.parse(checkedAt)>=Date.parse(proof.checkedAt))||
    !samePlace(facility,section,oldAddress,oldPoint)||section.sources.location||
    !samePlace(entry?.facility,entry?.section,oldAddress,oldPoint)||entry.section.sources.location)return false;
  section.address=newAddress;section.location=[...newPoint];section.sources.location={...proof};
  return true;
}
