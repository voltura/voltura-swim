// Reykjavík building commissioner, 2024-08-13, case USK24060304, item 45:
// the service house and sitting pool at Ylströnd are on Nauthólsvegur 102.
// The municipal Blueprint Archive independently lists the same approved
// case as land number 188806, Nauthólsvegur 102. Nauthóll restaurant is 106
// (https://nautholl.is/en/). The latter is not the bathing facility.
// This review establishes the street address only. The existing beach
// destination point is retained; no entrance-coordinate or construction
// completion claim is made from the approved drawings.
const id="is-nautholsvik";
const name="Ylströndin í Nauthólsvík";
const oldAddress="Nauthólsvegi 106, 102 Reykjavík";
const newAddress="Nauthólsvegi 102, 102 Reykjavík";
const point=[64.1215105,-21.930204];
const proof={url:"https://fundur.reykjavik.is/sites/default/files/agenda-items/Afgrei%C3%B0slufundur_byggingarfulltr%C3%BAa_13._%C3%A1g%C3%BAst_2024.pdf",checkedAt:"2027-01-01T07:04:00.000Z"};
function samePlace(f,s,address){
  return f?.id===id&&f.name===name&&f.operator===""&&f.municipality==="Reykjavík"&&
    f.municipalityCode==="0000"&&f.directory==="https://laug.is/allar"&&f.sections?.length===1&&
    s?.id===id&&s.name===name&&s.website==="https://reykjavik.is/ylstrondin"&&
    s.environment==="outdoor"&&!s.reservationOnly&&s.address===address&&
    s.location?.length===2&&point.every((value,i)=>s.location[i]===value);
}
export function correctedNautholsvikDestination(f,s,priorAddress){
  return priorAddress===oldAddress&&samePlace(f,s,newAddress)&&s.sources?.location?.url===proof.url&&
    s.sources.location.checkedAt===proof.checkedAt;
}
export function needsNautholsvikAddressCorrection(catalogue,checkedAt){
  if(catalogue?.market!=="is"||!(Date.parse(checkedAt)>=Date.parse(proof.checkedAt)))return false;
  const f=catalogue.facilities.find(f=>f.id===id),s=f?.sections?.[0];
  return samePlace(f,s,oldAddress)&&!s.sources.location;
}
export function migrateNautholsvikAddress(catalogue,checkedAt){
  if(!needsNautholsvikAddressCorrection(catalogue,checkedAt))return false;
  const s=catalogue.facilities.find(f=>f.id===id).sections[0];
  s.address=newAddress;
  s.sources.location={...proof};
  return true;
}
