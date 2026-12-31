import { load } from "cheerio";

const base = "https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/";
const solabadet = "no-solabadet";
const tananger = "no-tananger-svommehall";
const dysjaland = "no-dysjaland-svommehall";
const urls = new Map([
  [solabadet, base + "solabadet/"],
  [tananger, base + "tananger-svommehall/"],
  [dysjaland, base + "dysjalandshallen/"],
]);
const normalize = value => value.replace(/\s+/gu, " ").trim();
const equal = (actual, expected) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error("Sola public timetable or scope changed");
};
const text = ($, selector, expected) => {
  const found = $(selector).filter((_, node) => normalize($(node).text()) === expected);
  if (!found.length) throw new Error("Missing Sola scope: " + expected);
  return found.first();
};
const dayBlock = ($, name) => text($, "main h3", name).nextUntil("h2,h3");
const named = (start, end, adult = false, ageVerified = false) => ({
  start, end, note: adult ? (ageVerified ? "Voksensvømming: svømmedyktige fra 16 år eller 10. klasse" : "Voksensvømming") : "Familiebading",
  ...(adult && { restricted: true }),
});
const hourGroup = (kind, label, week, notes, source) => ({ kind, label, week, notes, source });
const weekdayRows = [["1", "15:30–17:00", "Familie"], ["2", "17:30–19:00", "Familie"], ["3", "19:30–21:00", "Voksne"]];
const weekendRows = [["1", "10:00–11:30", "Familie"], ["2", "12:00–13:30", "Familie"], ["3", "14:00–15:30", "Familie"], ["4", "16:00–17:30", "Voksne"]];
const weekend = [named(600, 690), named(720, 810), named(840, 930), named(960, 1050, true)];
const weekdays = [named(930, 1020), named(1050, 1140), named(1170, 1260, true)];
const eveningText = ["Familiebading klokken 17.00 – 19.00. Kassen stenger 18.00.", "Voksensvømming klokken 19.00 – 21.00. Kassen stenger 20.00."];
const adultRule = "Svømmedyktige kan delta i timer for voksne fra fylte 16 år eller 10. klasse.";
const knownOldNote = "Billetter kjøpes i resepsjonen. Badingen foregår i puljer. På hverdager er to baner åpne for publikum før ettermiddagens familie- og voksenpuljer.";
const morningNote = "Mandag, onsdag og fredag kl. 06:00–14:00 er to baner oppgitt til trening, resten til skoler. Adgang uten avtale er ikke bekreftet.";

export function legacySolaProgramme(id,source) {
  if(id===solabadet) {
    return {
      hours: [hourGroup("swim", "Publikumsbading", [weekdays, [], weekdays, [], weekdays, weekend, weekend], [morningNote], source)],
      visitNoteReplacement: { before: knownOldNote, after: "Billetter kjøpes i resepsjonen. Badingen foregår i puljer. " + morningNote },
    };
  }
  const isTananger=id===tananger,day=isTananger?3:1;
  const swim = Array.from({ length: 7 }, () => []);
  const gate = Array.from({ length: 7 }, () => []);
  swim[day] = [named(1020, 1140), named(1140, 1260, true, true)];
  gate[day] = [named(1020, 1080), named(1140, 1200, true, true)];
  if (!isTananger) {
    swim[5] = [named(720, 840)];
    gate[5] = [named(720, 780)];
  }
  return { hours: [hourGroup("swim", "Publikumsbading", swim, [adultRule], source),
    hourGroup("entry", "Billettsalg", gate, [], source)] };
}

function parseSola(html, source, id) {
  if (!urls.has(id) || source?.url !== urls.get(id)) throw new Error("Not the dedicated Sola source");
  const $ = load(html);
  if (id === solabadet) {
    text($, "main h1", "Solabadet");
    const header = ["Pulje", "Tidsrom", "Hvem"];
    const table = name => {
      const tables = dayBlock($, name).find("table").toArray().map(node =>
        $(node).find("tr").toArray().map(tr => $(tr).children().toArray().map(cell => normalize($(cell).text()))));
      const sessions = tables.filter(rows => JSON.stringify(rows[0]) === JSON.stringify(header));
      if (sessions.length !== 1) throw new Error("Missing unique Sola public sessions table");
      return sessions[0];
    };
    equal(table("Mandag, onsdag og fredag"), [header, ...weekdayRows]);
    equal(table("Lørdag og søndag"), [header, ...weekendRows]);
    const mornings = dayBlock($, "Mandag, onsdag og fredag").filter("p").toArray().slice(0, 3).map(p => normalize($(p).text()));
    equal(mornings, ["Kl. 06:00–14:00", "To baner i konkurransebassenget er åpne for trening.",
      "Skolene bruker svømmehallen på dagtid, og vil bruke resten av svømmehallen i dette tidsrommet."]);
    equal(dayBlock($, "Tirsdag og torsdag").filter("p").toArray().map(p => normalize($(p).text())),
      ["Tirsdag og torsdag er stengt for publikumsbading."]);
    text($, "main p", "Billetter kjøpes i resepsjonen. Du får utdelt et armbånd som brukes både til adgangsporten og til å låse garderobeskapet.");
    return legacySolaProgramme(id,source);
  }
  const isTananger = id === tananger;
  text($, "main h1", isTananger ? "Tananger svømmehall" : "Dysjalandshallen");
  text($, "main p", isTananger ? "Tananger svømmehall har åpent for bading torsdager." : "Dysjalandshallen har åpent for bading tirsdager og lørdager.");
  text($, "main li", adultRule);
  const rows = name => dayBlock($, name).first().children("li").toArray().map(li => normalize($(li).text()));
  equal(rows(isTananger ? "Torsdag" : "Tirsdag"), eveningText);
  if (!isTananger) equal(rows("Lørdag"), ["Familiebading klokken 12.00 – 14.00. Kassen stenger 13.00."]);
  return legacySolaProgramme(id,source);
}

// These pages publish ordinary hours only. They are not evidence for changing
// separately maintained exceptions, even when the ordinary source succeeds.
export const solaPools = [...urls.keys()].map(id => ({
  id, url: key => key === id ? urls.get(id) : undefined, parse: parseSola, ordinaryOnly: true,
}));
