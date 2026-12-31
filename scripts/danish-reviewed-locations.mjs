import {applyOdenseUniversityLocation} from "./odense-university-location.mjs";
// Import reviewed operator map pins only for the same physical Danish venue.
// These are destination points, including resort sites, not pool entrances.
export function applyDanishLocation(facility, section, entry, checkedAt) {
  if(applyOdenseUniversityLocation(facility,section,entry,checkedAt))return true;
  const reviewed = entry?.section;
  const source = reviewed?.sources?.location;
  if (!source || section.location != null || section.sources.location != null ||
      !Array.isArray(reviewed.location) || reviewed.location.length !== 2 ||
      !reviewed.location.every(Number.isFinite) || !(Date.parse(source.checkedAt) <= Date.parse(checkedAt))) return false;
  const [lat, lon] = reviewed.location;
  if (lat < 54.5 || lat > 57.8 || lon < 8 || lon > 15.3) return false;

  const owner = entry.facility;
  if (facility.id !== owner.id || facility.name !== owner.name ||
      facility.operator !== owner.operator || facility.municipalityCode !== owner.municipalityCode ||
      section.id !== reviewed.id || section.name !== reviewed.name ||
      section.environment !== reviewed.environment || section.website !== reviewed.website ||
      !reviewed.address || !URL.canParse(section.website) || !URL.canParse(source.url)) return false;
  const url = new URL(source.url);
  const venue = new URL(section.website);
  if (url.protocol !== "https:" || url.origin !== venue.origin) return false;
  // A resort may publish several parks on one host. Only accept its own
  // page or a parent path, accounting for Lalandia's translated pages.
  const path = page => page.hostname === "www.lalandia.dk"
    ? page.pathname.replace(/^\/(en|da-dk)\//u, "/")
    : page.pathname;
  if (path(url) !== path(venue) && !path(venue).startsWith(path(url).replace(/\/?$/u, "/"))) return false;

  // Seawest's operator lists the missing address alongside its resort coordinates.
  if (section.address !== reviewed.address) {
    if (section.address != null || section.id !== "dk-landal-seawest" ||
        source.url !== "https://www.landal.dk/park/seawest" ||
        reviewed.address !== "Vesterhavsvej 81, 6830 Nørre Nebel") return false;
    section.address = reviewed.address;
  }
  section.location = [...reviewed.location];
  section.sources.location = { url: source.url, checkedAt: source.checkedAt };
  return true;
}

// The pool operator and the regional/VisitDenmark destination all identify
// Ryttervej 70, not 7. The published destination point is on the same site,
// rather than a separately verified pool entrance. The old pin is a known
// directory point and is the only location eligible for this migration.
// https://www.svendborgidraetscenter.dk/da/svoemmeland/
const svendborgOld = "Ryttervej 7, 5700 Svendborg";
const svendborgNew = "Ryttervej 70, 5700 Svendborg";
const svendborgOldPoint = [55.057492,10.5769265];
const svendborgNewPoint = [55.056956,10.57663];
const svendborgProof = {url:"https://www.visitdenmark.dk/danmark/explore/svendborg-svoemmeland-gdk612700",checkedAt:"2026-12-31T13:10:25.023Z"};
function sameSvendborgDestination(facility,section,address,point) {
  return facility?.id==="dk-svendborg-svoemmeland"&&facility.name==="Svendborg Svømmeland"&&
    facility.operator===""&&facility.municipality==="Svendborg"&&facility.municipalityCode==="479"&&
    facility.directory==="https://svomning.dk/haller/"&&facility.sections?.length===1&&
    section?.id===facility.id&&section.name===facility.name&&section.website==="https://www.svendborgsvoemmeland.dk/da/"&&
    section.environment==="indoor"&&!section.reservationOnly&&section.address===address&&
    section.location?.length===2&&point.every((v,i)=>section.location[i]===v);
}
export function correctedSvendborgDestination(facility,section,priorAddress) {
  return priorAddress===svendborgOld&&sameSvendborgDestination(facility,section,svendborgNew,svendborgNewPoint)&&
    section.sources.location?.url===svendborgProof.url&&section.sources.location.checkedAt===svendborgProof.checkedAt;
}
export function applySvendborgLocation(facility,section,entry,checkedAt) {
  if(!(Date.parse(checkedAt)>=Date.parse(svendborgProof.checkedAt))||
    !sameSvendborgDestination(facility,section,svendborgOld,svendborgOldPoint)||section.sources.location||
    !sameSvendborgDestination(entry?.facility,entry?.section,svendborgOld,svendborgOldPoint)||entry.section.sources.location)return false;
  section.address=svendborgNew;
  section.location=[...svendborgNewPoint];
  section.sources.location={...svendborgProof};
  return true;
}
