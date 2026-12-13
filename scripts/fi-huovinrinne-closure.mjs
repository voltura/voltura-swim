// Huovinrinteen uimahalli (Säkylä garrison) — closed for renovation.
// Owner notice (Senaatti / Puolustuskiinteistöt, published 27.11.2025):
// public and school sessions at the kuntotalo pool pause from
// 14.12.2025 for the renovation; the project completes during 2027 and
// no reopening date is confirmed. The older municipal timetable is
// historical only and must never infer public opening. The former
// Retkikohteet garrison tourist page is not an hours/access source and
// is scrubbed from website, sources and visit links on every refresh.
import { hoursEntry, mainLines, normalized } from "./finnish-pool-hours-shared.mjs";

export const huovinrinneId = "fi-huovinrinteen-uimahalli";
export const huovinrinneClosureUrl =
  "https://www.senaatti.fi/ajankohtaista/uutiset/sakylan-varuskunnan-kuntotalo-peruskorjataan/";
export const huovinrinneThrough = "2027-12-31";
export const huovinrinneClosureText =
  "Uimahalli on suljettu peruskorjauksen vuoksi. Kuntalaisten yleisövuorot " +
  "jäivät tauolle 14.12.2025 alkaen; peruskorjauksen arvioidaan valmistuvan " +
  "vuoden 2027 aikana, mutta tarkkaa avauspäivää ei ole vahvistettu.";
const tourismHost = "retkikohteet.fi";
const formerSessionNote = "Yleisövuoroja järjestetään ajoittain. Tarkista vuorot ja kulkuohjeet ennen käyntiä.";
const genericNote = /tarkista ennen käyntiä/iu;

export function huovinrinnePoolUrl(id) {
  return id === huovinrinneId ? huovinrinneClosureUrl : undefined;
}

export function parseHuovinrinneClosure(html, source, id) {
  if (!huovinrinnePoolUrl(id) || source.url !== huovinrinneClosureUrl)
    throw new Error(`Not the Huovinrinne closure notice: ${id}`);
  const text = normalized(mainLines(html).join(" "));
  for (const phrase of [
    "Säkylän varuskunnan kuntotalo peruskorjataan",
    "Hanke valmistuu vuoden 2027 aikana.",
    "Kuntotalo on peruskorjauksen ajan pois käytöstä.",
    "kuntalaisille avoimia yleisövuoroja sekä koululaisvuoroja. " +
      "Ne jäävät rakennustöiden vuoksi tauolle 14.12.2025 alkaen.",
  ]) {
    if (!text.includes(normalized(phrase)))
      throw new Error("Huovinrinne closure notice changed near " + phrase.slice(0, 42));
  }
  // Fail closed if the owner ever publishes a reopening/public sessions:
  // that needs a reviewed timetable, not this closed programme.
  if (/yleisövuorot (?:jatkuvat|alkavat|avautuvat)|uimahalli avataan|avataan yleisölle/iu.test(text))
    throw new Error("Huovinrinne public sessions may have resumed; review before publishing");
  return {
    // Explicitly closed swim programme: no public opening is inferred
    // from the historical municipal timetable.
    hours: [hoursEntry("Yleisöuinti", "swim", Array.from({ length: 7 }, () => []),
      "2025-12-14", huovinrinneThrough, source)],
    exceptions: [],
    closure: { from: "2025-12-14", text: huovinrinneClosureText, url: huovinrinneClosureUrl },
  };
}

// Visitor correction applied by the FI refresh branch (visitor hook):
// replace the generic check-before-visiting note and every Retkikohteet
// reference, preserving LIPAS facts and unrelated links.
export function huovinrinneVisitor(section, source) {
  const links = (section.visit?.links ?? []).filter(link =>
    !link.url.includes(tourismHost) && link.url !== huovinrinneClosureUrl);
  return {
    fields: {
      website: huovinrinneClosureUrl,
      closure: { from: "2025-12-14", text: huovinrinneClosureText, url: huovinrinneClosureUrl },
      visit: {
        notes: [
          ...new Set([
            ...(section.visit?.notes ?? []).filter(note => note !== formerSessionNote && !genericNote.test(note) &&
              !note.includes(tourismHost)),
            huovinrinneClosureText,
          ]),
        ],
        links: [
          { title: "Sulkemisen lähde: Senaatti", url: huovinrinneClosureUrl },
          ...links,
        ],
      },
    },
    sources: { status: source, visit: source },
  };
}

export const huovinrinnePool = {
  id: huovinrinneId,
  url: huovinrinneClosureUrl,
  through: huovinrinneThrough,
  parse: parseHuovinrinneClosure,
  visitor: huovinrinneVisitor,
  // Never let a prior (historical) timetable survive as public hours.
  ownsPrevious: () => true,
};
