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

// Gjesdal's current official organiser event names the school and exact
// street address. GeoNorge confirms the sole matching municipality/address.
const oltedalId="no-oltedal-svommehall";
const oltedalWebsite="https://www.gjesdal.kommune.no/aktuelt/algard-svommehall-pusses-opp.533783.aspx";
const oltedalPoint=[58.82645345414391,6.034775607867379];
const oltedalLocation={url:"https://ws.geonorge.no/adresser/v1/sok?sok=Bygdaveien%2056&kommunenummer=1122&treffPerSide=10",checkedAt:"2026-12-31T12:43:26.772Z"};
const oltedalEvent="https://gjesdal.friskus.com/events/ca792295-3d3c-4151-a18f-0218811a57bf";
const oltedalVisit={url:oltedalEvent,checkedAt:"2026-12-31T12:43:36.282Z"};
// The public event digest is the exact current January–June 2027 edition:
// 85d23bf4f86aebf2573d6239407a7498af051f2790d6a1cca435fe5eb740bca5.
const oldOltedalNote="Arrangøren oppgir familiebading 15. og 17. desember 2026, men klokkeslettene spriker. Sjekk arrangementet før besøket.";
const newOltedalNote="Arrangøren oppgir familiebading tirsdag og torsdag fra 5. januar til 17. juni 2027. Kalenderen og beskrivelsen viser ulike klokkeslett. Sjekk arrangementet før besøket.";
const oldOltedalTitle="Arrangørens familiebading høsten 2026",newOltedalTitle="Arrangørens familiebading våren 2027";
function isOltedal(facility,section) {
  return facility?.id===oltedalId&&facility.name==="Oltedal svømmehall"&&facility.operator==="Gjesdal kommune"&&
    facility.municipalityCode==="1122"&&facility.municipality==="Gjesdal"&&facility.sections.length===1&&
    section?.id===oltedalId&&section.name===facility.name&&section.website===oltedalWebsite&&
    section.address==="Bygdaveien 56, 4333 Oltedal"&&section.environment==="indoor"&&!section.reservationOnly;
}
export function applyOltedalContext(facility,section,entry,checkedAt) {
  if(!isOltedal(facility,section)||!isOltedal(entry?.facility,entry?.section))return false;
  const reviewed=entry.section;
  let changed=false;
  if(Date.parse(checkedAt)>=Date.parse(oltedalLocation.checkedAt)&&section.location==null&&section.sources.location==null&&
    reviewed.location?.length===2&&oltedalPoint.every((x,i)=>reviewed.location[i]===x)&&
    reviewed.sources.location?.url===oltedalLocation.url&&reviewed.sources.location.checkedAt===oltedalLocation.checkedAt){
    section.location=[...oltedalPoint];section.sources.location={...oltedalLocation};changed=true;
  }
  if(Date.parse(checkedAt)>=Date.parse(oltedalVisit.checkedAt)&&section.sources.visit?.url===oltedalEvent&&
    section.sources.visit.checkedAt==="2026-12-10T21:46:19.214Z"&&reviewed.sources.visit?.url===oltedalEvent&&
    reviewed.sources.visit.checkedAt===oltedalVisit.checkedAt&&reviewed.visit?.notes.includes(newOltedalNote)&&
    reviewed.visit.links.some(x=>x.title===newOltedalTitle&&x.url===oltedalEvent)&&
    section.visit?.notes.filter(x=>x===oldOltedalNote).length===1&&
    section.visit.links.filter(x=>x.title===oldOltedalTitle&&x.url===oltedalEvent).length===1){
    section.visit.notes=section.visit.notes.map(x=>x===oldOltedalNote?newOltedalNote:x);
    section.visit.links=section.visit.links.map(x=>x.title===oldOltedalTitle&&x.url===oltedalEvent?{...x,title:newOltedalTitle}:x);
    section.sources.visit={...oltedalVisit};changed=true;
  }
  return changed;
}

// The municipality's visitor-address register explicitly distinguishes
// Fyresdal symjehall (Fyresdalsvegen 2235) from municipal HQ
// (Klokkarhamaren 6). GeoNorge confirms the sole matching street address.
// https://www.fyresdal.kommune.no/kontakt-oss/besokadresser-bygg-og-tenester
const fyresdalOld="Klokkarhamaren 6, 3870 Fyresdal",fyresdalOldPoint=[59.1829365,8.0850892];
const fyresdalNew="Fyresdalsvegen 2235, 3870 Fyresdal",fyresdalNewPoint=[59.18646025590251,8.08797552334578];
const fyresdalProof={url:"https://ws.geonorge.no/adresser/v1/sok?sok=Fyresdalsvegen%202235&kommunenummer=4032&treffPerSide=10",checkedAt:"2027-01-01T00:44:53.974Z"};
function fyresdalPlace(facility,section,address,point) {
  return facility?.id==="no-fyresdal-symjehall"&&facility.name==="Fyresdal Symjehall"&&
    facility.operator==="Fyresdal kommune"&&facility.municipalityCode==="4032"&&facility.municipality==="Fyresdal"&&
    facility.sections.length===1&&section?.id===facility.id&&section.name===facility.name&&section.environment==="indoor"&&
    section.website==="https://www.fyresdal.kommune.no/tenester/kultur-idrett-og-fritid/symjehall"&&section.address===address&&
    section.location?.length===2&&point.every((x,i)=>section.location[i]===x)&&!section.reservationOnly;
}
export function correctedFyresdalDestination(facility,section,priorAddress) {
  return priorAddress===fyresdalOld&&fyresdalPlace(facility,section,fyresdalNew,fyresdalNewPoint)&&
    section.sources.location?.url===fyresdalProof.url&&section.sources.location.checkedAt===fyresdalProof.checkedAt;
}
export function applyFyresdalLocation(facility,section,entry,checkedAt) {
  if(!(Date.parse(checkedAt)>=Date.parse(fyresdalProof.checkedAt))||
    !fyresdalPlace(facility,section,fyresdalOld,fyresdalOldPoint)||section.sources.location||
    !(fyresdalPlace(entry?.facility,entry?.section,fyresdalOld,fyresdalOldPoint)&&!entry.section.sources.location||
      correctedFyresdalDestination(entry?.facility,entry?.section,fyresdalOld)))return false;
  section.location=[...fyresdalNewPoint];section.address=fyresdalNew;section.sources.location={...fyresdalProof};
  return true;
}

// Bergen's 29 Dec 2026 public-bathing page explicitly names Garnesstølen
// 63, beside Garnes ungdomsskule. The municipality's completed-project
// opening report confirms that the adjoining sports building was retained
// and renovated for the new 25m swimming pool; see also:
// https://www.bergen.kommune.no/hvaskjer/opningsfest-pa-nye-garnes-ungdomsskule
// https://www.skanska.com/no/nb/ekspertiseogprosjekter/bygg/garnes-ungdomskule
// GeoNorge returns the exact sole civic address, not a surveyed pool door.
// The older sports registry point is deliberately not used.
const garnesOld=[60.4271,5.4662],garnesNew=[60.44588940081247,5.465044591283907];
const garnesWebsite="https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller";
const garnesProof={url:"https://ws.geonorge.no/adresser/v1/sok?sok=Garnesst%C3%B8len%2063&kommunenummer=4601&treffPerSide=10",checkedAt:"2027-01-02T02:57:38.179Z"};
const garnesNote="Kartnålen viser den offisielle besøksadressen Garnesstølen 63 ved Garnes ungdomsskule, ikke en kontrollmålt inngang til svømmehallen.";
function garnesPlace(f,s) {
  return f?.id==="no-garnes"&&f.name==="Garnes svømmehall"&&f.operator==="Bergen kommune"&&f.municipality==="Bergen"&&f.municipalityCode==="4601"&&f.sections.length===1&&s?.id===f.id&&s.name===f.name&&s.website===garnesWebsite&&s.address==="Garnesstølen 63"&&s.environment==="indoor"&&!s.reservationOnly;
}
function exactPoint(s,point){return s.location?.length===2&&point.every((v,i)=>s.location[i]===v);}
export function applyGarnesLocation(f,s,entry,checkedAt) {
  if(!(Date.parse(checkedAt)>=Date.parse(garnesProof.checkedAt))||!garnesPlace(f,s)||!garnesPlace(entry?.facility,entry?.section)||
    !exactPoint(entry.section,garnesOld)||entry.section.sources.location||!s.visit?.notes||!s.visit?.links)return false;
  if(exactPoint(s,garnesOld)&&!s.sources.location){
    s.location=[...garnesNew];s.sources.location={...garnesProof};
  }else if(!exactPoint(s,garnesNew)||s.sources.location?.url!==garnesProof.url||s.sources.location.checkedAt!==garnesProof.checkedAt)return false;
  else if(s.visit.notes.includes(garnesNote))return false;
  if(!s.visit.notes.includes(garnesNote))s.visit.notes.push(garnesNote);
  return true;
}

// Current Gaustadbadet municipal page explicitly names Lervikveien 9,
// 1626 Fredrikstad. GeoNorge identifies the exact postal locality Manstad,
// and both its civic point and national registered Gaustadhallen pool
// (facility 5230) lie on same parcel3107-115/43. Native municipality body
// Jan2 04:28:04.582Z e148cc20fe4cd4ef25ff9e56fd8d9729f1401e8218368a1cd83bd5e1c797e77c;
// civic result 04:27:42.609Z aec7c2b6d0bef47f7997f54df51d906bd12a76168044f8ee326c61f0af619065;
// Kartverket cadastral point checks 04:27:42.918Z and 04:28:04.773Z.
// No inference of physical pool inventory or surveyed entrance.
const gaustadOld="Lervikveien 9, 1626 Fredrikstad",gaustadNew="Lervikveien 9, 1626 Manstad";
const gaustadOldPoint=[59.2229,10.9419],gaustadNewPoint=[59.26612205849393,10.773155623684769];
const gaustadProof={url:"https://ws.geonorge.no/adresser/v1/sok?sok=Lervikveien%209&kommunenummer=3107&treffPerSide=3",checkedAt:"2027-01-02T04:27:42.609Z"};
const gaustadWebsite="https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/gaustadbadet-svoemmehall/";
const gaustadNote="Kartnålen viser Kartverkets offisielle besøksadresse Lervikveien 9, 1626 Manstad i Fredrikstad kommune, ikke en kontrollmålt inngang til svømmehallen.";
function gaustadPlace(f,s,address,point){
 return f?.id==="no-gaustadbadet"&&f.name==="Gaustadbadet"&&f.operator==="Fredrikstad kommune"&&f.municipality==="Fredrikstad"&&
  f.municipalityCode==="3107"&&f.directory==="https://svom.no/svommehaller"&&f.sections.length===1&&s?.id===f.id&&s.name===f.name&&
  s.website===gaustadWebsite&&s.address===address&&s.environment==="indoor"&&!s.reservationOnly&&exactPoint(s,point);
}
export function correctedGaustadDestination(f,s,priorAddress){
 return priorAddress===gaustadOld&&gaustadPlace(f,s,gaustadNew,gaustadNewPoint)&&
   s.sources.location?.url===gaustadProof.url&&s.sources.location.checkedAt===gaustadProof.checkedAt;
}
export function applyGaustadLocation139(f,s,entry,checkedAt){
 if(!(Date.parse(checkedAt)>=Date.parse("2027-01-02T04:28:04.773Z"))||!s.visit?.notes||!s.visit?.links||
  !(gaustadPlace(entry?.facility,entry?.section,gaustadOld,gaustadOldPoint)&&!entry.section.sources.location||
    correctedGaustadDestination(entry?.facility,entry?.section,gaustadOld)))return false;
 let changed=false;
 if(gaustadPlace(f,s,gaustadOld,gaustadOldPoint)&&!s.sources.location){
   s.address=gaustadNew;s.location=[...gaustadNewPoint];s.sources.location={...gaustadProof};changed=true;
 }else if(!correctedGaustadDestination(f,s,gaustadOld))return false;
 if(!s.visit.notes.includes(gaustadNote)){s.visit.notes.push(gaustadNote);changed=true;}
 if(!s.visit.links.some(x=>x.url===gaustadProof.url)){s.visit.links.push({title:"Kartverket – offisiell besøksadresse",url:gaustadProof.url});changed=true;}
 return changed;
}
