// The facility's route description and map link both identify Kanalvegen
// 100. Aktivitetsvegen is the bus stop, not the visitor entrance.
// https://www.jessheimbadet.no/nyheter/parkering/
// https://www.jessheimbadet.no/faq/ (the named map target, not its viewport)
const oldAddress = "Aktivitetsveien 11, 2050 Jessheim";
const newAddress = "Kanalvegen 100, 2069 Jessheim";
const oldPoint = [60.076, 11.133];
const newPoint = [60.1483297, 11.1912798];
const proof = { url: "https://www.jessheimbadet.no/faq/", checkedAt: "2026-12-30T04:34:27.812Z" };

function samePlace(facility, section, address, point) {
  return facility?.id === "no-jessheimbadet" && facility.name === "Jessheimbadet" &&
    facility.operator === "Jessheimbadet" && facility.municipalityCode === "3209" &&
    facility.municipality === "Ullensaker" && facility.sections.length === 1 &&
    section?.id === facility.id && section.name === facility.name && section.environment === "indoor" &&
    section.website === "https://www.jessheimbadet.no/" && section.address === address &&
    section.location?.length === 2 && point.every((x, i) => section.location[i] === x);
}

export function correctedJessheimDestination(facility, section, priorAddress) {
  return priorAddress === oldAddress && samePlace(facility, section, newAddress, newPoint) &&
    section.sources.location?.url === proof.url && section.sources.location.checkedAt === proof.checkedAt;
}

export function applyJessheimLocation(facility, section, entry, checkedAt) {
  if (!(Date.parse(checkedAt) >= Date.parse(proof.checkedAt)) ||
      !samePlace(entry?.facility, entry?.section, oldAddress, oldPoint) ||
      !samePlace(facility, section, oldAddress, oldPoint) ||
      entry.section.sources.location || section.sources.location) return false;
  section.location = [...newPoint];
  section.address = newAddress;
  section.sources.location = { ...proof };
  return true;
}

// Fet Svømmeklubb's current contact page and the municipal Dalen school
// both name Dalheimveien 55; GeoNorge has this address, not Kinnveien 56.
// https://www.fetsk.no/kontakt/
// https://www.lillestrom.kommune.no/skole-og-utdanning/skoler-og-skolegrenser/skolene-i-lillestrom/dalen-skole/
const dalenOld="Kinnveien 56, 1903 Gan",dalenOldPoint=[59.8765615,11.2199557];
const dalenNew="Dalheimveien 55, 1903 Gan",dalenNewPoint=[59.876773149930244,11.218512569537264];
const dalenProof={url:"https://ws.geonorge.no/adresser/v1/sok?sok=Dalheimveien%2055&kommunenummer=3205&treffPerSide=10",checkedAt:"2026-12-31T12:14:00.110Z"};
function dalenPlace(facility,section,address,point) {
  return facility?.id==="no-dalen-svommehall"&&facility.name==="Dalen svømmehall"&&
    facility.operator==="Dalen svømmehall"&&facility.municipalityCode==="3205"&&facility.municipality==="Lillestrøm"&&
    facility.sections.length===1&&section?.id===facility.id&&section.name===facility.name&&section.environment==="indoor"&&
    section.website==="https://www.fetsk.no/folkebad/"&&section.address===address&&
    section.location?.length===2&&point.every((x,i)=>section.location[i]===x)&&!section.reservationOnly;
}
export function correctedDalenDestination(facility,section,priorAddress) {
  return priorAddress===dalenOld&&dalenPlace(facility,section,dalenNew,dalenNewPoint)&&
    section.sources.location?.url===dalenProof.url&&section.sources.location.checkedAt===dalenProof.checkedAt;
}
export function applyDalenLocation(facility,section,entry,checkedAt) {
  if(!(Date.parse(checkedAt)>=Date.parse(dalenProof.checkedAt))||
    !dalenPlace(facility,section,dalenOld,dalenOldPoint)||section.sources.location||
    !(dalenPlace(entry?.facility,entry?.section,dalenOld,dalenOldPoint)&&!entry.section.sources.location||
      correctedDalenDestination(entry?.facility,entry?.section,dalenOld)))return false;
  section.location=[...dalenNewPoint];section.address=dalenNew;section.sources.location={...dalenProof};
  return true;
}
