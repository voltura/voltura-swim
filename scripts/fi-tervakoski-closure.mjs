// Tervakosken uimahalli (Janakkala) — closed until further notice.
// Municipal news 13.11.2026: the hall was closed 13.11.2026 for safety
// reasons after cracks were found in the pool-area structures; it
// reopens only after the cracks are repaired and no reopening date is
// confirmed. The hall page still prints the ordinary season timetable,
// so that page must never publish as open hours while this notice
// stands. Modelled on fi-huovinrinne-closure.mjs: an explicitly closed
// swim programme, a closure record via the visitor hook, ownsPrevious
// so no stale timetable survives, and a parser that fails closed if
// the municipality publishes a reopening — that needs a reviewed
// timetable, not this programme.
import { hoursEntry, mainLines, normalized } from "./finnish-pool-hours-shared.mjs";

export const tervakoskiId = "fi-tervakosken-uimahalli";
export const tervakoskiClosureUrl =
  "https://www.janakkala.fi/uutiset/tervakosken-uimahalli-avataan-halkeamien-korjaamisen-jalkeen/";
export const tervakoskiThrough = "2027-02-28";
export const tervakoskiClosureText =
  "Uimahalli on suljettu 13.11.2026 alkaen toistaiseksi allasalueen " +
  "rakenteissa havaittujen halkeamien vuoksi. Halli avataan jälleen, kun " +
  "halkeamat on korjattu; tarkkaa avaamisajankohtaa ei ole vahvistettu.";

export function tervakoskiClosurePoolUrl(id) {
  return id === tervakoskiId ? tervakoskiClosureUrl : undefined;
}

export function parseTervakoskiClosure(html, source, id) {
  if (!tervakoskiClosurePoolUrl(id) || source.url !== tervakoskiClosureUrl)
    throw new Error(`Not the Tervakoski closure notice: ${id}`);
  const checked = new Date(source.checkedAt ?? "");
  const day = Number.isFinite(checked.getTime())
    ? new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(checked)
    : "";
  if (!day || day < "2026-11-13" || day > tervakoskiThrough)
    throw new Error("Tervakoski closure edition expired; re-review before publishing");
  const text = normalized(mainLines(html).join(" "));
  for (const phrase of [
    "Tervakosken uimahalli suljettiin 13.11.2026 turvallisuussyistä allasalueen rakenteissa havaittujen halkeamien vuoksi.",
    "Uimahalli avataan jälleen asiakkaiden käyttöön, kun havaitut halkeamat on korjattu.",
    "Uimahallin tarkemmasta avaamisajankohdasta ja aukioloajoista tiedotetaan, kun korjaukset on tehty.",
  ]) {
    if (!text.includes(normalized(phrase)))
      throw new Error("Tervakoski closure notice changed near " + phrase.slice(0, 42));
  }
  // Fail closed if a reopening date/hours are ever published here: that
  // needs a reviewed timetable, not this closed programme.
  if (/uimahalli (?:on avattu|avautuu|avataan) \d|avataan (?:ma|ti|ke|to|pe|la|su) \d/iu.test(text))
    throw new Error("Tervakoski may have reopened; review before publishing");
  return {
    hours: [hoursEntry("Yleisöuinti", "swim", Array.from({ length: 7 }, () => []),
      "2026-11-13", tervakoskiThrough, source)],
    exceptions: [],
    closure: { from: "2026-11-13", text: tervakoskiClosureText, url: tervakoskiClosureUrl },
  };
}

export function tervakoskiVisitor(section, source) {
  return {
    fields: {
      closure: { from: "2026-11-13", text: tervakoskiClosureText, url: tervakoskiClosureUrl },
      visit: {
        notes: [tervakoskiClosureText],
        links: [
          { title: "Sulkemisen lähde: Janakkalan kunta", url: tervakoskiClosureUrl },
          ...(section.visit?.links ?? []).filter(link => link.url !== tervakoskiClosureUrl),
        ],
      },
    },
    sources: { status: source, visit: source },
  };
}

export const tervakoskiPool = {
  id: tervakoskiId,
  url: tervakoskiClosureUrl,
  through: tervakoskiThrough,
  parse: parseTervakoskiClosure,
  visitor: tervakoskiVisitor,
  // Never let the printed season timetable survive as public hours.
  ownsPrevious: () => true,
};
