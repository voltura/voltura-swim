// A different physical facility succeeded Aars Svømmehal in 2024. The catalogue
// id is a compatibility key for saved facilities, pictures and public URLs.
export const aarsId = "dk-aars-svoemmehal";
export const aarsContactUrl = "https://www.svommecenter.vesthimmerland.dk/kontakt";
export const aarsPinUrl = "https://www.visithimmerland.dk/himmerland/planlaeg-din-tur/svoemmecenter-vesthimmerland-gdk1148557";
export const aarsHoursUrl = "https://www.svommecenter.vesthimmerland.dk/aabningstider-og-priser";
const directoryUrl = "https://vesthimmerland.dk/oplev-vesthimmerland/svoemmehaller-og-friluftsbade";
const successor = {
  name: "Svømmecenter Vesthimmerland", address: "Løgstørvej 65, 9600 Aars",
  position: [56.797434399616, 9.4910824011539], environment: "indoor", website: aarsHoursUrl,
};
const legacy = {
  name: "Aars Svømmehal og Friluftsbad", address: "Himmerlandsgade 25, 9600 Aars",
  position: [56.8018241, 9.525758], environment: "mixed", website: directoryUrl,
};
function matches(facility, identity) {
  const section = facility?.sections?.[0];
  return facility?.id === aarsId && facility.municipalityCode === "820" && facility.municipality === "Vesthimmerlands" &&
    facility.name === identity.name && facility.sections.length === 1 && section.id === aarsId &&
    section.name === identity.name && section.address === identity.address && section.environment === identity.environment &&
    section.website === identity.website && section.location?.length === 2 &&
    section.location.every((coordinate, i) => coordinate === identity.position[i]);
}
export const isAarsSuccessor = facility => matches(facility, successor);

export function migrateAarsSuccessor(candidate, reviewedSeed) {
  if (candidate.market !== "dk") return false;
  const reviewed = reviewedSeed.facilities.find(facility => facility.id === aarsId);
  const position = candidate.facilities.findIndex(facility => facility.id === aarsId);
  if (position === -1 || !isAarsSuccessor(reviewed) || !matches(candidate.facilities[position], legacy)) return false;
  // Use only reviewed successor data, never old basin, access or appearance
  // metadata. Other records and root-level assets remain byte-for-byte intact.
  const previousPhotos = candidate.facilities[position].sections[0].photos ?? [];
  const reviewedPhotos = reviewed.sections[0].photos ?? [];
  const cover = photos => photos.find(photo => photo.cover)?.url ?? photos[0]?.url;
  if (previousPhotos.some(photo => !reviewedPhotos.some(known => known.url === photo.url)) ||
      (cover(previousPhotos) && cover(previousPhotos) !== cover(reviewedPhotos))) return false;
  candidate.facilities[position] = structuredClone(reviewed);
  return true;
}
