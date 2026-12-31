import { load } from "cheerio";

const root = "https://frederiksbergbadene.frederiksberg.dk";
const holidayPath = "/om-os/nyheder/julens-aabningstider-2026";
export const frederiksbergHoursUrl = root + "/aabningstider";
export const frederiksbergHolidayUrl = root + holidayPath;
export const frederiksbergThrough = "2027-01-17";
const from = "2026-12-10";
const local = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const clean = value => value.replace(/\s+/gu, " ").trim();
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const clock = value => { const [h, m] = value.split(".").map(Number); return 60 * h + (m ?? 0); };
const slot = (a, b) => ({ start: clock(a), end: clock(b) });
const ticketNote = "Særskilt kurbadsbillet. Tjek ledige tider. De sene tider skal bookes online.";
const familyRule = "I Familieområdet i Flintholm Svømmehal er der 1-timesbegrænsning alle åbningsdage i skolernes juleferie og mulighed for at booke plads i bookingsystemet (21. december-4. januar, begge inkl.)";
const restrictions = [
  "Begge typer onlinebilletter med 40 % rabat: Kan ikke benyttes",
  "Onlinebillet ”25 meter (15 %)”: Kan godt bruges i Flintholm Svømmehal. Kan ikke bruges i Frederiksberg Svømmehal",
  "Gamle klippekort fra før 1. oktober 2025, som gælder mandag-fredag før kl. 15: Kan ikke benyttes",
];
const descriptors = [
  {
    id: "dk-frederiksberg-svoemmehal", name: "Frederiksberg Svømmehal", short: "Frederiksberg", slug: "frederiksberg-svoemmehal",
    spaSite: root + "/wellness-og-saunagus-2",
    familyTitle: "Familiehallen", lapPool: "Motionsbassin",
    familyNotes: [
      "Familiehallen: normalt hverdage 15:00–17:00, weekend og helligdage 09:00–16:00.",
      "Familiehallen i julen 2026: 24. december 10:00–14:00 (seneste indgang 13:15), 27.–30. december 09:00–16:00. Lukket 25.–26. og 31. december samt 1. januar.",
    ],
    rows: [
      ["kl. 6.15-20.30 - seneste indgang kl. 19.45", "kl. 8.00-18.00 - seneste indgang kl. 17.15"],
      ["15.00-17.00", "9.00-16.00"], ["kl. 9.00-22.05", "kl. 9.00-22.05"],
    ],
    ordinary: [["6.15", "20.30", "8", "18"], ["6.15", "19.45", "8", "17.15"]],
    holiday: [
      ["24. december:", ["25 meter-hal: 9-14", "Familiehal: 10-14", "Kurbad: 10-13.50", "Omklædninger 8.45-14.20", "Seneste indgang kl. 13.15"]],
      ["25.-26. december: lukket"],
      ["27. december:", ["25 meter-hal: 8-18", "Familiehal: 9-16", "Kurbad: 9-22.05", "Almindelig omklædning 7.45-18.25",
        "Luksusomklædning 8.30-18.25 (herefter kun åben for kurbadsgæster)", "Seneste indgang for gæster til 25 meter-hal/Familiehal kl. 17.15"]],
      ["28.-30. december:", ["25 meter-hal: 6.15-20.30", "Familiehal: 9-16", "Kurbad: 9-22.05", "Almindelig omklædning: 6.15-20.55",
        "Luksusomklædning: 8.30-20.55 (herefter kun åben for kurbadsgæster)", "Seneste indgang for gæster til 25 meter-hal/Familiehal kl. 19.45"]],
      ["31. december:", ["Svømmehal og almindelig omklædning lukket", "Kurbad: 10-13.50", "Luksusomklædning: 9.30-14.20"]],
      ["1. januar: lukket"],
    ],
  },
  {
    id: "dk-flintholm-svoemmehal", name: "Flintholm Svømmehal", short: "Flintholm", slug: "flintholm-svoemmehal", spaSite: frederiksbergHoursUrl,
    familyTitle: "Familieområde", lapPool: "25 m bassin",
    familyNotes: [
      "Familieområdet: normalt hverdage 08:00–19:00, weekend og helligdage 08:30–17:30.",
      "Familieområdet i julen 2026: 27., 29. og 30. december 08:30–17:30; 28. december 08:30–16:30. Lukket 24.–26. og 31. december samt 1. januar.",
      familyRule,
    ],
    rows: [["kl. 6.15-21.00", "kl. 8.00-18.00"], ["kl. 8.00-19.00", "kl. 8.30-17.30"], ["kl. 13.00-20.50", "kl. 9.00-20.50"]],
    ordinary: [["6.15", "21", "8", "18"]],
    holiday: [
      ["24.-26. december: lukket"], ["27.-30. december:", ["25 meter-bassin: 8-18",
        "Familieområde: 8.30-17.30 (28/12 dog kun til 16.30)", "Omklædning: 7.45-21.30", "Kurbad: 9-20.50"]],
      ["31. december: lukket"], ["1. januar: lukket"],
    ],
  },
];

export function frederiksbergVenue(facility) {
  const descriptor = descriptors.find(x => x.id === facility.id);
  if (!descriptor || facility.sections.length !== 2) return undefined;
  const publicSection = facility.sections.find(s => s.id === descriptor.id && s.name === descriptor.name && s.website === root + "/" + descriptor.slug &&
    s.pools.some(p => p.name === descriptor.lapPool && p.length === 25 && p.kind === "lap"));
  const spaSection = facility.sections.find(s => s.id === descriptor.id + "-kurbad" && s.name === descriptor.short + " Kurbad" && s.website === descriptor.spaSite);
  return publicSection && spaSection ? { descriptor, publicSection, spaSection } : undefined;
}

const one = (scope, selector, name, $) => {
  const found = scope.find(selector).filter((_, node) => clean($(node).text()) === name);
  if (found.length !== 1) throw new Error("Unverified Frederiksberg Badene scope: " + name);
  return found;
};
function verifyPages(normal, holiday, descriptor, source) {
  const instant = new Date(source.checkedAt);
  const day = Number.isFinite(instant.getTime()) ? local.format(instant) : "";
  if (source.url !== frederiksbergHoursUrl || day < from || day > frederiksbergThrough) throw new Error("Frederiksberg Badene edition requires review");
  const $ = load(normal);
  const link = one($("main"), "h2", "Åbningstider jul/nytår 2026", $).next("p").find("a");
  if (link.length !== 1 || link.attr("href") !== holidayPath) throw new Error("Frederiksberg Badene holiday link changed");
  const hall = one($("main"), "h2", descriptor.name, $).closest(".js-accordion");
  const headings = ["25 meter-bassin", descriptor.familyTitle, "Kurbad"].map(label => one(hall, "h3", label, $));
  const scopes = headings.map(heading => heading.next("table"));
  const tables = scopes.map(table => table.find("tr").toArray().map(tr => $(tr).children().toArray().map(td => clean($(td).text()))));
  if (tables.some((rows, i) => !same(rows, [["Mandag-fredag", descriptor.rows[i][0]], ["Weekend og helligdage", descriptor.rows[i][1]]]))) {
    throw new Error("Frederiksberg Badene ordinary programme changed");
  }
  const spaPolicy = clean(scopes[2].next("p").text());
  if (spaPolicy !== "Adgang kun med særlig billet. Vi anbefaler, at du på forhånd køber en tid, hvis du ønsker at benytte " +
    descriptor.short + " Kurbad. Til de sene kurbadstider skal billetten bookes online. Læs mere om online booking her") {
    throw new Error("Frederiksberg Badene spa ticket policy changed");
  }
  const h = load(holiday);
  one(h("main"), "h1", "Julens åbningstider", h);
  const programme = one(h("main"), "h3", descriptor.name, h).nextUntil("h3").filter("h4").toArray();
  const holidays = programme.map(node => {
    const heading = clean(h(node).text());
    const list = h(node).next("ul");
    return list.length ? [heading, list.children("li").toArray().map(li => clean(h(li).text()))] : [heading];
  });
  const rules = h("main li").toArray().map(node => clean(h(node).text()));
  // The municipality expanded the changing-room labels in the current
  // Christmas article. The swim, family hall, spa, entry and closure
  // clocks are unchanged. Accept only the exact newly reviewed rows.
  const currentFrederiksberg = descriptor.short === "Frederiksberg" && day >= "2026-12-31"
    ? descriptor.holiday.map(([heading, lines]) => lines ? [heading, lines.flatMap(line =>
      heading === "24. december:" && line === "Omklædninger 8.45-14.20"
        ? ["Almindelig omklædning: 8.45-14.20", "Luksusomklædning: 8.45-14.20"]
        : heading === "27. december:" && line === "Almindelig omklædning 7.45-18.25"
          ? ["Almindelig omklædning: 7.45-18.25"]
          : heading === "27. december:" && line === "Luksusomklædning 8.30-18.25 (herefter kun åben for kurbadsgæster)"
            ? ["Luksusomklædning: 8.30-18.25 (herefter kun åben for kurbadsgæster)"] : [line])] : [heading])
    : undefined;
  if ((!same(holidays, descriptor.holiday) && !same(holidays, currentFrederiksberg)) ||
      !rules.includes(familyRule) || !restrictions.every(rule => rules.includes(rule))) {
    throw new Error("Frederiksberg Badene holiday programme or restrictions changed");
  }
}

export function parseFrederiksbergBadene(normal, holiday, source, venue) {
  const { descriptor, publicSection, spaSection } = venue;
  verifyPages(normal, holiday, descriptor, source);
  const styles = [["swim", "25 m bassin"], ["entry", "Sidste indgang"]];
  // Family zones publish operation, not a lane or a guaranteed admission
  // window. In particular the 60-minute Flintholm cap cannot be represented
  // as a planner duration, so keep these visitor facts as visible notes.
  const swimHours = descriptor.ordinary.map(([a, b, c, d], i) => ({ kind: styles[i][0], label: styles[i][1], source,
    validFrom: from, validTo: frederiksbergThrough, week: [a, a, a, a, a, c, c].map((start, day) => [slot(start, day < 5 ? b : d)]),
    ...(!i && { poolLength: 25, poolName: descriptor.lapPool }),
    notes: i === 0 ? [...descriptor.familyNotes] : [] }));
  const ordinarySpa = descriptor.short === "Flintholm" ? "Hverdage 13:00–20:50, weekend og helligdage 09:00–20:50." : "Alle dage 09:00–22:05.";
  const holidaySpa = descriptor.short === "Flintholm"
    ? "Kurbadets juleåbningstider: 27.–30. december 2026 kl. 09:00–20:50; lukket 24.–26. og 31. december samt 1. januar."
    : "Kurbadets juleåbningstider: 24. og 31. december 2026 kl. 10:00–13:50, 27.–30. december kl. 09:00–22:05; lukket 25.–26. december og 1. januar.";
  const spaHours = [{ kind: "swim", label: "Kurbad", source, validFrom: from, validTo: frederiksbergThrough, week: Array(7).fill(null),
    notes: ["Ordinære åbningstider for kurbadet: " + ordinarySpa, holidaySpa, ticketNote] }];
  const publicExceptions = [], spaExceptions = [];
  const add = (target, f, t, intervals, fields = {}) => target.push({ from: f, to: t, intervals, ...fields });
  const pool = (f, t, ranges) => ranges.forEach((range, i) => add(publicExceptions, f, t, [slot(...range)], { kind: styles[i][0], label: styles[i][1] }));
  const spa = (f, t, a, b) => add(spaExceptions, f, t,
    [{ ...slot(a, b), restricted: true, note: ticketNote }], { kind: "swim", unconfirmed: true });
  if (descriptor.short === "Frederiksberg") {
    pool("2026-12-24", "2026-12-24", [["9", "14"], ["9", "13.15"]]);
    pool("2026-12-27", "2026-12-27", [["8", "18"], ["8", "17.15"]]);
    pool("2026-12-28", "2026-12-30", [["6.15", "20.30"], ["6.15", "19.45"]]);
    add(publicExceptions, "2026-12-31", "2026-12-31", []);
    spa("2026-12-24", "2026-12-24", "10", "13.50");
    spa("2026-12-27", "2026-12-30", "9", "22.05");
    spa("2026-12-31", "2026-12-31", "10", "13.50");
    for (const target of [publicExceptions, spaExceptions]) add(target, "2026-12-25", "2026-12-26", []);
  } else {
    pool("2026-12-27", "2026-12-30", [["8", "18"]]);
    spa("2026-12-27", "2026-12-30", "9", "20.50");
    for (const target of [publicExceptions, spaExceptions]) {
      add(target, "2026-12-24", "2026-12-26", []);
      add(target, "2026-12-31", "2026-12-31", []);
    }
  }
  for (const target of [publicExceptions, spaExceptions]) add(target, "2027-01-01", "2027-01-01", []);
  const warning = "21. december 2026–4. januar 2027: 40 %-onlinebilletter og visse ældre klippekort gælder ikke. 15 %-onlinebillet til 25 m gælder kun i Flintholm.";
  swimHours[0].notes.push(warning);
  return [[publicSection, swimHours, publicExceptions], [spaSection, spaHours, spaExceptions]];
}
