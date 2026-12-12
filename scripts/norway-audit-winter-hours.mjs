import { createHash } from "node:crypto";
import { load } from "cheerio";

// These pages mix hours with course, sauna or other venues' schedules. Require
// the reviewed visible edition and an explicit end date before publishing.
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const from = "2026-12-12";
const time = (start, end, note) => ({ start, end, ...(note && { restricted: true, note }) });
const day = (start, end, note) => [time(start, end, note)];
const date = n => n < 10 ? "2027-01-0" + n : "2026-12-" + n;
const change = (a, b, intervals = []) => ({ from: date(a), to: date(b), intervals });
const holidayUnknown = () => [{ from: date(21), to: date(3), unconfirmed: true }];

function alta() {
  // Nordlysbadet requires bathers out 30 minutes before the building closes.
  const normal = day(480, 1200), early = day(390, 1200), weekend = day(660, 1020);
  return {
    week: [normal, early, normal, early, day(480, 1170), weekend, weekend],
    notes: ["Alle må opp av vannet 30 minutter før stengetid. Tidene viser badetid."],
    exceptions: [change(21, 23, weekend), change(24, 26), change(27, 30, weekend), change(31, 1), change(2, 3, weekend)],
  };
}

function stinta() {
  const week = [[], day(960, 1200), day(960, 1200, "Ingen familiebading på onsdager."),
    day(960, 1200), day(870, 1200), day(480, 840), []];
  const entry = week.map(row => row.map(slot => ({ ...slot, end: slot.end - 60 })));
  return { week, entry, notes: ["Én time i bassenget. Barn som bader alene må kjøpe billett minst to timer før stengetid."],
    exceptions: [change(20, 4)] };
}

function hemnes() {
  // Winter rows in Aurskog-Høland only. The Nordland municipality is unrelated.
  return { week: [[], [], [], [], [time(1050, 1110, "Barn og familier"), time(1110, 1170, "Ungdom"),
    time(1170, 1230, "Voksne")], [], []], exceptions: holidayUnknown() };
}

function bardu() {
  // Only through the Friday before the holiday break. No last-Saturday extrapolation.
  return { week: [[], day(1020, 1200), [], [], day(1020, 1200), [], []], exceptions: [] };
}

function bergen() {
  return { week: Array.from({ length: 7 }, () => day(480, 1200)), exceptions: holidayUnknown(),
    notes: ["Eksterne gjester kan bestille. Drop-in kun ved ledig kapasitet.",
      "Aldersgrense 5 år. Barn 5–15 år kun kl. 08–10 med betalende voksen. Du må være over 16 år for å gå alene."] };
}

function hovden() {
  const weekday = day(840, 1140), weekend = day(660, 1080), long = day(660, 1200);
  const early = [time(390, 480, "Morgensvømming"), ...long];
  return { week: [weekday, weekday, weekday, weekday, weekday, weekend, weekend],
    notes: ["Forhåndskjøpte billetter prioriteres ved full kapasitet."],
    exceptions: [change(24, 24, day(600, 840)), change(25, 27, long), change(28, 28, early),
      change(29, 29, long), change(30, 30, early), change(31, 1, weekend), change(2, 3, long)] };
}

function edition(id, code, name, website, title, hash, through, schedule, page = website) {
  return {
    id, through, schedule, url: key => key === id ? page : undefined,
    matches: (facility, section) => facility.id === id && facility.municipalityCode === code &&
      facility.sections.length === 1 && section.id === id && section.name === name && section.website === website,
    parse(html, source, key) {
      const stamp = oslo.format(new Date(source.checkedAt));
      const $ = load(html);
      const text = node => node.text().replace(/\s+/gu, " ").trim();
      $("script,style,noscript,template,nav,footer,[hidden],[inert],[aria-hidden=true i]").remove();
      $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(node.attribs.style)).remove();
      const body = text($("main").length ? $("main") : $("body"));
      if (key !== id || source.url !== page || stamp < from || stamp > through || text($("title")) !== title ||
        $("meta[http-equiv=refresh i]").length || text($("[role=alert]")) ||
        createHash("sha256").update(body).digest("hex") !== hash) {
        throw Error(id + " winter timetable or identity needs review");
      }
      const { week, entry, exceptions, notes = [] } = schedule();
      const period = { validFrom: from, validTo: through, notes, source };
      const hours = [{ kind: "swim", label: name, facilityOnly: true, week, ...period }];
      if (entry) hours.push({ kind: "entry", label: "Billettsalg", week: entry, ...period });
      return { hours, exceptions };
    },
  };
}

export const norwayAuditPools = [
  edition("no-nordlysbadet", "5601", "Nordlysbadet",
    "https://www.nordlysbadet.no/",
    "Hjem - Nordlysbadet",
    "c21c5b9da0a5bc46f94b5ade5804ed2411c33d8d950d4e8c412641bf2856fa5f", "2027-01-03", alta),
  edition("no-stinta-svommehall", "4203", "Stinta svømmehall",
    "https://www.arendal.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller-og-basseng/stinta-svommehall/",
    "Stinta svømmehall - Arendal kommune",
    "c40a19dfdf362df3790b6e0e05dca82633e8406fb5b6194d30d6ee31b48f7c28", "2027-01-04", stinta),
  edition("no-folkebadet-hemnes", "3226", "Folkebadet Hemnes",
    "https://www.aurskog-holand.kommune.no/innhold/kultur-idrett-fritid/folkebad/",
    "Aurskog-Høland kommune - Svømmehaller",
    "89a400b72883ad5c9d95e6f82f50a78628ddf5f2f3600f26b225a49482ce3da4", "2027-01-31", hemnes),
  edition("no-barduhallen-svommehall", "5520", "Barduhallen svømmehall",
    "https://www.bardu.kommune.no/barduhallen.533378.no.html",
    "Offentlig bading - Bardu kommune",
    "348990dbeab8db4c1117e37c468c426fc9216ecd0899d011cfc5cd5d2328d52b", "2026-12-18", bardu,
    "https://www.bardu.kommune.no/offentlig-bading.543611.no.html"),
  edition("no-hotel-norge-pool-spa", "4601", "Hotel Norge The Pool & Spa",
    "https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa",
    "The Pool & Spa | Scandic Hotels",
    "f8272b63af4ece0aa491c8ae4f4df1d689dd184e435a3ba2688059b22beae90f", "2027-01-31", bergen),
  edition("no-hovden-badeland", "4222", "Hovden Fjellbad",
    "https://hovden.com/hovden-fjellbad",
    "Hovden Fjellbad | Hovden.com",
    "4d675d841508a8f86bd19f9d6519cba36312b655818272ed8da76ed7c15370b3", "2027-01-03", hovden),
];
