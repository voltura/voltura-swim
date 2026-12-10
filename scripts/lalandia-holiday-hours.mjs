import { load } from "cheerio";

const facilities = [
  ["dk-lalandia-billund", "LB", "billund"],
  ["dk-lalandia-rodby", "LL", "rodby"],
  ["dk-lalandia-sondervig", "SL", "sondervig"],
];
const verifiedWindows = {
  LB: [[570,990],[570,1170],[570,1170],[570,1200],[570,1200],[570,1200],[570,1200],[570,990],[600,1170]],
  LL: [[480,930], ...Array(6).fill([540,1110]), [480,930], [540,1110]],
  SL: [[600,930], ...Array(6).fill([600,1170]), [600,930], [600,1170]],
};
const from = "2026-12-24";
const to = "2027-01-01";
const norm = value => value.replace(/\s+/gu, " ").trim();

const calendarUrl = resortId => {
  const url = new URL("https://www.lalandia.dk/EventCalendarEvents");
  for (const [k,v] of Object.entries({
    startDate: from + "T11:00:00.000Z", getDays: "9", hideClosedDays: "false",
    resortId, languageName: "da-DK", useBookingCookie: "false", showActivities: "false", showOpeningHours: "true", activitiesOnTop: "false",
  })) url.searchParams.set(k, v);
  return url.href;
};
const dateFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const dates = Array.from({ length: 9 }, (_, i) => new Date(Date.parse(from) + 86400000 * i));
const dateLabels = dates.map(date => {
  const values = Object.fromEntries(dateFormat.formatToParts(date).map(({ type, value }) => [type, value]));
  return new Set([values.weekday + " " + values.day + ". " + values.month,
    values.weekday + " " + values.day.padStart(2, "0") + ". " + values.month]);
});
const dateInDenmark = source => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));

export function parseLalandiaHolidays(html, source, id) {
  const facility = facilities.find(([key]) => key === id);
  const localDay = dateInDenmark(source);
  const $ = load(html);
  const calendar = $("section.opening-hours-events");
  const headings = calendar.children(".oh_date").toArray();
  if (!facility || source.url !== calendarUrl(facility[1]) || localDay < "2026-12-10" || localDay > to ||
      calendar.length !== 1 || headings.length !== dates.length) throw Error("Lalandia calendar or holiday edition changed");
  const exceptions = headings.map((heading, i) => {
    const labels = $(heading).find("p.dark.manchet");
    const content = $(heading).next(".opening_hours_bg");
    if (labels.length !== 1 || !dateLabels[i].has(norm(labels.text())) || content.length !== 1) {
      throw Error("Lalandia calendar date missing or out of sequence");
    }
    const rows = content.find(".opening_hours_column_wrapper").filter((_, node) => {
      const title = $(node).children(".opening_hours_column").first().find("p").first().clone();
      title.find("sup").remove();
      return norm(title.text()).replace(/\s*™$/u, "") === "The Aquadome";
    });
    const h = rows.find(".opening_hours_right p");
    const match = /^(\d{2}):([0-5]\d) - (\d{2}):([0-5]\d)$/u.exec(norm(h.text()));
    if (rows.length !== 1 || h.length !== 1 || !match) throw Error("Lalandia Aquadome hours are missing or changed");
    const [, sh, sm, eh, em] = match;
    const start = +sh * 60 + +sm;
    const end = +eh * 60 + +em;
    const [verifiedStart, verifiedEnd] = verifiedWindows[facility[1]][i];
    if (start >= end || end > 1440 || start !== verifiedStart || end !== verifiedEnd) {
      throw Error("Lalandia interval or resort fingerprint changed");
    }
    const day = dates[i].toISOString().slice(0, 10);
    return { from: day, to: day, kind: "swim", intervals: [{ start, end, ...(facility[1] === "LB" ? { restricted: true, note: "Dagsgæster skal bestille billet før ankomst." } : {}) }] };
  });
  return { hours: [{ label: "Aquadome", kind: "swim", week: Array(7).fill(null), validFrom: from, validTo: to, notes: [], source }], exceptions };
}

export const lalandiaPools = facilities.map(([id, resort, slug]) => ({
  id, url: calendarUrl(resort), parse: parseLalandiaHolidays,
  venueUrl: "https://www.lalandia.dk/da-dk/" + slug + "/ga-pa-opdagelse/aquadome",
}));
