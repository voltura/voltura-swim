import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const bardu = "https://www.bardu.kommune.no/tjenester/kultur-idrett-og-fritid/barduhallen/";
const moves = new Map([
  ["no-kippermoen-idrettssenter", {
    destination: ["Kippermoen folkebad","Vefsn kommune","1824","Kippermoen folkebad","Kippermovegen 30, 8661 Mosjøen","indoor",false],
    previous: "https://www.fritidivefsn.no/aktivitet/svommehall/",
    // The retired activity URL now leads to the municipality homepage.
    // The operator home offers both the verified opening and pool-ticket menus.
    current: "https://kippermoen.no/",
    visit: new Map([["https://www.fritidivefsn.no/aktivitet/svommehall/", "https://kippermoen.no/"]]),
    location: [65.8291804,13.2256478],
    verified: "2026-12-31T18:14:00.000Z",
  }],
  ["no-barduhallen-svommehall", {
    destination: ["Barduhallen svømmehall", "Bardu kommune", "5520", "Barduhallen svømmehall", "Altevannsveien 16", "indoor", false],
    previous: "https://www.bardu.kommune.no/barduhallen.533378.no.html",
    current: bardu,
    visit: new Map([
      ["https://www.bardu.kommune.no/barduhallen.533378.no.html", bardu + "offentlig-bading/"],
      ["https://www.bardu.kommune.no/fasiliteter.543617.no.html", bardu + "fasiliteter/"],
    ]),
    verified: "2026-12-30T08:10:38.968Z",
  }],
  ["dk-jetsmark-svoemmehal", {
    destination: ["Jetsmark Svømmehal", "Jetsmark Idrætscenter", "849", "Jetsmark Svømmehal", "Bredgade 140, 9490 Pandrup", "indoor", false],
    previous: "https://jic.dk/aabningstid/",
    current: "https://jic.dk/svoemmehal.html",
    visit: new Map([["https://jic.dk/aabningstid/", "https://jic.dk/aabningstider.html"]]),
    verified: "2026-12-30T08:11:00.000Z",
  }],
]);

// Redirect navigation only. An earlier price or schedule remains tied to
// its original evidence until a collector verifies the new source.
export function migrateNordicSite(market, facility, section, seed, checkedAt) {
  const move = moves.get(section.id);
  if (!move || !seed || !section.id.startsWith(market + "-") ||
      !(Date.parse(move.verified) <= Date.parse(checkedAt))) return false;
  const matches = (owner, place) => owner.id === section.id && place.id === section.id &&
    [move.previous, move.current].includes(place.website) && matchesNordicReviewPin(owner, place, move.destination) &&
    (!move.location || owner.sections?.length === 1 && Array.isArray(place.location) &&
      place.location.length === move.location.length && move.location.every((value,i) => place.location[i] === value));
  if (!matches(facility, section) || !matches(seed.facility, seed.section)) return false;
  let changed = section.website !== move.current;
  section.website = move.current;
  for (const link of section.visit?.links ?? []) {
    const destination = move.visit.get(link.url);
    if (!destination) continue;
    link.url = destination;
    changed = true;
  }
  return changed;
}
