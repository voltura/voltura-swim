// Import reviewed operator map pins only for the same physical Danish venue.
// These are destination points, including resort sites, not pool entrances.
export function applyDanishLocation(facility, section, entry, checkedAt) {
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
