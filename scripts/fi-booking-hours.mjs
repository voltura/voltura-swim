import { saunaHours } from "./fi-sauna-hours.mjs";
import { visitorSaunaHours } from "./fi-sauna-visitor-hours.mjs";

// The operator's profile gives daily hours. Its own resort page sets the
// winter season. Neither establishes the last admission time. Leave the two
// gaps in the public winter booking calendar unconfirmed, not closed.
const resort = "https://harriniva.fi/en/arctic-sauna-world/";
export const arcticSaunaReview = {
  id: "fi-arctic-sauna-world",
  code: "498",
  name: "Arctic Sauna World",
  operator: "Harriniva Hotels & Safaris",
  address: "Jerisjärventie 91, 99300 Muonio",
  environment: "indoor",
  website: resort,
  before: resort,
  url: "https://www.instagram.com/arcticsaunaworld/",
  proof: "1db3812a94c448729974da18719f758b57cfb960eb930fc0bee829b4f6892ec9",
  supplement: { url: resort, proof: "b3c38bc6f1dd5c66e9eb3ea63e3f271b71fddc302b4b9e1d32cec69493fc0893" },
  prior: "a748f1bb31374fcdd3a3a2b3465fcee6169f7229a1b0ddd2f2a4f804e920f880",
  through: "2027-04-11",
  sessions: [{
    label: "Arctic Sauna World",
    times: Array(7).fill("15-22").join(" "),
    notes: ["Lippu on voimassa kaksi tuntia. Ennakkovarausta suositellaan. Tarkista vuoron saatavuus varauskalenterista.",
      "Saunat ovat yhteiskäytössä. Uima-asu on pakollinen."],
  }],
  changes: {
    "2027-03-08": "?", "2027-03-09": "?", "2027-03-10": "?", "2027-03-11": "?",
    "2027-03-12": "?", "2027-03-13": "?", "2027-03-14": "?", "2027-04-11": "?",
  },
};

export const arcticSaunaHours = visitorSaunaHours(arcticSaunaReview);

// Appara publishes the days on which the sauna is heated, but not a
// recurring public time range. Keep its booking-only entry programme
// separate from swimming availability. Do not invent opening times.
const lake = {
  id: "fi-apparan-rantasauna-hameenlinna",
  code: "109",
  name: "Apparan rantasauna",
  environment: "mixed",
  booking: true,
  url: "https://www.appara.fi/ahveniston-rantasauna",
  proof: "487ef0bd60a26709184e2a63c0ea74c1f40457b86f6620d62ee1f0a85d458283",
  prior: "f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
  entry: "- - ? ? ? ? ?",
  entryLabel: "Yleiset sekasaunavuorot (varattava ennakkoon)",
  sessions: [],
};

const lakeEntry = saunaHours(lake);
const original = saunaHours({ ...lake, prior: "e82e4eaafe458f2c6bbf5af6d233c6e1d99f6260d2a971f60a47350ea1987ab0" });
export const apparaEntryDays = {
  ...lakeEntry,
  matches(facility, section) {
    return lakeEntry.matches(facility, section) && facility.name === lake.name && facility.operator === "Appara" &&
      section.address === "Olympiakatu 18-20, 13130 Hämeenlinna" && !section.sources.hoursExceptions;
  },
  ownsPrevious(section, replacement, now) {
    return lakeEntry.ownsPrevious(section, replacement, now) || original.ownsPrevious(section, replacement, now);
  },
  parse(html, source, id) {
    const result = lakeEntry.parse(html, source, id);
    result.hours[0].notes.push("Sauna lämpenee keskiviikosta sunnuntaihin. Tarkista vuoron aika varauskalenterista.");
    // Retain the seed's unresolved year-end entry exceptions.
    result.exceptions = ["2026-12-31", "2027-01-01", "2027-01-06"].map(date =>
      ({ from: date, to: date, kind: "entry", unconfirmed: true }));
    return result;
  },
};
