// Venue identity gate for the Danish 42-venue audit cohort (PR #102,
// Isaac review: "require a venue identity match before applying hours,
// facts or prices").
//
// Two application paths in prepare-nordic-catalogue.mjs are gated, both
// restricted to this cohort so no other Danish/Nordic venue changes:
//
// 1. Live refresh (the 24 wired adapters in danish-42-pool-hours.mjs):
//    the fetched HTML itself must prove it is THIS venue before the
//    adapter result is applied. The adapter's own check (first word of
//    the venue name anywhere on the page) is not identity proof: a
//    parent/operator page, a sister venue in the same town, or a page
//    that merely mentions the town would pass it. Here the page must
//    carry the full venue name, or the distinctive part of the name
//    together with the venue's own address (street + number, or
//    postcode + town) or the generic programme word from its name
//    (svømmehal / svømmecenter / ...), or the operator together with
//    the address. Anything else throws inside the per-venue
//    tryNordicSource isolation: nothing is applied and the last-good
//    section keeps its original checkedAt.
//
// 2. Reviewed-seed merge (hours, pools/facts, visit, amenities and
//    admission prices for all 42): the seed facility carrying the data
//    must be the same venue as the catalogue facility it would be
//    applied to — normalised name or section address equal, and no
//    municipality conflict. Data filed under the wrong venue id (name
//    and address both different) applies nothing. A legitimate rename
//    with the same address still passes; a rename plus a move is an
//    identity change and needs a reseed, as addReviewedVenues already
//    requires for section identity changes.
//
// Adapter contract (optional, for future collect-style adapters that
// fetch pages the collector never sees): return
//   identity: { name?, address?, operator? }
// with the values as printed on the fetched page. The collector then
// requires name or address to match the catalogue entry; operator
// alone never proves identity (operators run many venues). Current
// danish-42 adapters return no identity field and need no change: the
// collector checks the fetched HTML centrally.
export const danish42CohortIds = new Set([
  "dk-floeng-svoemmehal", "dk-taastrup-svoemmehal", "dk-helle-hallen", "dk-noerre-nebel-svoemmehal",
  "dk-oelgod-svoemmehal", "dk-sportium-svoemmehal", "dk-sportspark-blaavandshuk", "dk-herning-svoemmehal",
  "dk-snejbjerg-svoemmehal", "dk-vildbjerg-sports-og-kulturcenter", "dk-holstebro-svoemmecenter",
  "dk-ulfborg-svoemmehal", "dk-vinderup-svoemmehal", "dk-brande-svoemmecenter", "dk-ikast-svoemmecenter",
  "dk-lemvig-idraets-kulturcenter", "dk-struer-svoemmehal", "dk-snedsted-hallen", "dk-sydthy-svoemmebad",
  "dk-thyhallens-svoemmecenter", "dk-bjerringbro-svoemmehal", "dk-skals-idraetscenter", "dk-hammel-svoemmehal",
  "dk-hinnerupbadet", "dk-egelund-svoemmehal", "dk-lystrup-svoemmehal", "dk-tilst-skole-svoemmehal",
  "dk-kjellerup-svoemmehal", "dk-them-svoemmehal", "dk-aqua-forum", "dk-braedstrup-svoemmehal",
  "dk-bramming-svoemmehal", "dk-ribe-fritidscenter", "dk-roedding-centret", "dk-sportscenter-danmark",
  "dk-billund-bad", "dk-grindsted-svoemmehal", "dk-vorbasse-svoemmehal", "dk-agerskov-ungdomsskoles-svoemmehal",
  "dk-arrild-svoemmehal", "dk-skaerbaekcentret-svoemmehal", "dk-toender-svoemmehal",
]);

const entities = {
  amp: "&", nbsp: " ", aring: "å", oslash: "ø", aelig: "æ", ouml: "ö", auml: "ä",
  eacute: "é", quot: "\"", apos: "'", lt: "<", gt: ">",
};
const decode = text => String(text ?? "")
  .replace(/&#x([0-9a-f]+);/giu, (_, code) => String.fromCodePoint(parseInt(code, 16)))
  .replace(/&#(\d+);/gu, (_, code) => String.fromCodePoint(+code))
  .replace(/&([a-z]+);/giu, (match, name) => entities[name.toLowerCase()] ?? match);

// Identity often lives in <title>, og:title or a logo alt, not body text.
export const pageIdentityText = html => normalizeIdentityText(decode(String(html ?? "")
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/giu, " ")
  .replace(/<(?:meta|img)\b[^>]*>/giu, tag => {
    const kept = [...tag.matchAll(/\b(?:content|alt|title)\s*=\s*"([^"]*)"|\b(?:content|alt|title)\s*=\s*'([^']*)'/giu)]
      .map(match => match[1] ?? match[2]);
    return ` ${kept.join(" ")} `;
  })
  .replace(/<[^>]+>/gu, " ")));

export const normalizeIdentityText = text => decode(text).toLowerCase()
  .replace(/[–—]/gu, "-").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/gu, " ");

// ASCII-folded twin (æ->ae, ø->oe, å->aa) so a page that prints
// "Toender Svoemmehal" still matches "Tønder Svømmehal".
const fold = text => text.replace(/æ/gu, "ae").replace(/ø/gu, "oe").replace(/å/gu, "aa")
  .replace(/ö/gu, "oe").replace(/ä/gu, "ae").replace(/é/gu, "e");
const variants = text => {
  const normalized = normalizeIdentityText(text);
  return normalized ? [...new Set([normalized, fold(normalized)])] : [];
};
const squashed = text => text.replace(/ /gu, "");
const contains = (page, needle) => variants(needle).some(form =>
  page.includes(form) || squashed(page).includes(squashed(form)) ||
  fold(page).includes(form) || squashed(fold(page)).includes(squashed(form)));

// Generic programme words prove nothing alone; as stems they also match
// inflected forms (svømmehallen, idrætscentret).
const genericStems = ["svømmehal", "svømmecentr", "svømmebad", "idrætscentr", "sportscentr",
  "fritidscentr", "kulturcentr", "centr", "hallen", "badet", "bad", "aqua", "forum"];
const genericTokens = new Set(["svømmehal", "svømmecenter", "svømmebad", "idrætscenter",
  "sportscenter", "fritidscenter", "kulturcenter", "centret", "center", "hallen", "bad",
  "aqua", "forum", "svoemmehal", "svoemmecenter", "danmark", "dansk"]);

// "Vrenderupvej 40C, 6818 Årre" -> street evidence + postcode/town evidence.
const addressEvidence = address => {
  const parts = String(address ?? "").split(",").map(part => part.trim()).filter(Boolean);
  const evidence = [];
  if (parts[0] && /\d/u.test(parts[0])) evidence.push(parts[0]);
  for (const part of parts.slice(1)) {
    const postcode = part.match(/^(\d{4})\s+(.+)$/u);
    if (postcode) evidence.push(`${postcode[1]} ${postcode[2]}`);
  }
  return evidence;
};

const distinctiveToken = name => {
  const token = normalizeIdentityText(name).split(" ")
    .find(word => word.length >= 4 && !genericTokens.has(word) && !genericTokens.has(fold(word)));
  if (!token) return undefined;
  // Possessive venue names print without the -s on the operator page
  // (Thyhallens Svømmecenter on thyhallen.dk).
  return token.length > 5 && token.endsWith("s") ? token.slice(0, -1) : token;
};

// Returns the evidence tier that matched, or undefined: the page does
// not prove it is this venue.
export function pageVenueIdentity(html, facility) {
  const page = pageIdentityText(html);
  if (!page) return undefined;
  const section = facility.sections?.[0] ?? {};
  const names = [...new Set([facility.name, section.name].filter(Boolean))];
  for (const name of names) if (contains(page, name)) return "full venue name on page";
  const address = addressEvidence(section.address ?? facility.address)
    .some(evidence => contains(page, evidence));
  const token = distinctiveToken(facility.name ?? section.name ?? "");
  if (token && contains(page, token)) {
    if (address) return "venue name + address on page";
    const programme = normalizeIdentityText(facility.name ?? "").split(" ").slice(1)
      .some(word => genericStems.some(stem => word.startsWith(stem) && contains(page, stem)));
    if (programme) return "venue name + programme word on page";
  }
  const operator = normalizeIdentityText(facility.operator ?? "");
  if (operator.length >= 4 && !genericTokens.has(operator) && address && contains(page, operator)) {
    return "operator + address on page";
  }
  return undefined;
}

export function assertPageVenueIdentity(html, facility, url) {
  if (!pageVenueIdentity(html, facility)) {
    throw new Error(`${facility.id}: venue identity not proven on source page ${url}; ` +
      "refusing to apply hours/facts/prices, keeping last-good");
  }
}

// Seed-merge identity: same venue, not merely the same id.
export function reviewedVenueIdentityMatches(reviewedFacility, reviewedSection, facility, section) {
  if (!reviewedFacility) return false;
  if (reviewedFacility.municipalityCode && facility.municipalityCode &&
    reviewedFacility.municipalityCode !== facility.municipalityCode) return false;
  const nameMatches = [reviewedFacility.name, reviewedSection?.name].filter(Boolean)
    .some(name => variants(name).some(form =>
      [facility.name, section?.name].filter(Boolean)
        .some(own => variants(own).includes(form))));
  const reviewedAddress = normalizeIdentityText(reviewedSection?.address ?? reviewedFacility.address ?? "");
  const ownAddress = normalizeIdentityText(section?.address ?? facility.address ?? "");
  const addressMatches = Boolean(reviewedAddress && ownAddress &&
    (reviewedAddress === ownAddress || fold(reviewedAddress) === fold(ownAddress)));
  return nameMatches || addressMatches;
}

// These five one-way address witnesses bind exact published strings to an
// unchanged, known site and incumbent point. They are NOT general postal
// aliases and must not mutate the active address or the navigation pin.
// Source pairs: docs/danish-42-address-evidence.md.
const danish42AddressWitnesses = {
  "dk-snejbjerg-svoemmehal": ["Skolesvinget 1, 7400 Herning", "Skolesvinget 3, Snejbjerg, 7400 Herning",
    "https://www.snejbjergsvoemmehal.dk/", [56.1308595,8.8923255]],
  "dk-lystrup-svoemmehal": ["Lystrup Centervej 256, 8520 Lystrup", "Lystrup Centervej 47b, 8520 Lystrup",
    "https://www.lystrupsvoemning.dk/offentlig-svoemning/", [56.2373759,10.2311683]],
  "dk-braedstrup-svoemmehal": ["Rådhusgade 1, 8740 Brædstrup", "Rådhusgade 1-3, 8740 Brædstrup",
    "https://sportshallerne.dk/", [55.9746087,9.6085846]],
  "dk-grindsted-svoemmehal": ["Tinghusgade 11A, 7200 Grindsted", "Tinghusgade 15, 7200 Grindsted",
    "https://www.magion.dk/svoemmehallen/", [55.7513724,8.9218318]],
  "dk-skaerbaekcentret-svoemmehal": ["Storegade 46, 6780 Skærbæk", "Storegade 46-48, 6780 Skærbæk",
    "https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen", [55.1586465,8.7598399]],
};
function knownIncumbentAddress(section,reviewed) {
  const match=danish42AddressWitnesses[section.id];
  if (!match) return false;
  const [incumbent, proposed, website, point]=match;
  const atPinnedPoint = p => Array.isArray(p) && p.length === point.length && point.every((x,i) => x === p[i]);
  return section.address === incumbent && reviewed.address === proposed &&
    section.website === website && reviewed.website === website &&
    atPinnedPoint(section.location) && atPinnedPoint(reviewed.location);
}

// Reviewed-seed writes include permanent measurements, admission and photos.
// A weaker text match remains useful for parsing an official page, but cannot
// authorize any of these writes to a catalogue destination on its own.
export function exactReviewedDanish42Destination(reviewedFacility, reviewedSection, facility, section) {
  if (!reviewedFacility || !reviewedSection || !facility || !section ||
      !danish42CohortIds.has(facility.id) || reviewedFacility.id !== facility.id ||
      section.id !== facility.id || reviewedSection.id !== section.id ||
      facility.sections.length !== 1 || reviewedFacility.sections.length !== 1) return false;
  const sameNamed = (a,b) => Boolean(a && b && variants(a).some(value => variants(b).includes(value)));
  const sameAddress = sameNamed(reviewedSection.address,section.address) || knownIncumbentAddress(section,reviewedSection);
  const a = reviewedSection.location, b = section.location;
  const sameLocation = a == null && b == null || Array.isArray(a) && Array.isArray(b) &&
    a.length === 2 && b.length === 2 && a.every(Number.isFinite) && b.every(Number.isFinite) &&
    a.every((value,i) => Math.abs(value-b[i]) <= 0.00025);
  return Boolean(facility.municipalityCode && reviewedFacility.municipalityCode === facility.municipalityCode &&
    sameNamed(reviewedFacility.name,facility.name) && sameNamed(reviewedSection.name,section.name) &&
    sameNamed(reviewedFacility.municipality,facility.municipality) && sameAddress && sameLocation &&
    (reviewedFacility.operator ?? "") === (facility.operator ?? "") &&
    reviewedFacility.directory === facility.directory && !!section.website && reviewedSection.website === section.website &&
    reviewedSection.environment === section.environment &&
    ["memberSwimming","reservationOnly","statusRequired","outdoorStatusRequired"].every(key =>
      Boolean(reviewedSection[key]) === Boolean(section[key])) &&
    ["upcoming","hotel"].every(key => Boolean(reviewedFacility[key]) === Boolean(facility[key])));
}

// Optional adapter-returned identity (see contract above).
export function adapterVenueIdentityMatches(identity, facility) {
  if (!identity || typeof identity !== "object") return false;
  const section = facility.sections?.[0] ?? {};
  return reviewedVenueIdentityMatches(
    { name: identity.name, municipalityCode: facility.municipalityCode },
    { name: identity.name, address: identity.address },
    facility, section);
}
