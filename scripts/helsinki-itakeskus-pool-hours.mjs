import { visibleServiceMap, normalizeServiceMap as normalize, reviewedServiceMapDates } from "./helsinki-service-map-dates.mjs";

export const itakeskusHoursUrl = "https://servicemap.hel.fi/en/unit/41835";
export const itakeskusPoolId = "fi-itakeskuksen-uimahalli";
const from = "2026-12-10";
// February 2027 (checked 2026-12-12, C 1117 r9): the service-map
// edition is "Valid for the time being" and February has no Finnish
// public holiday, so the
// standing week holds every February date. The cap therefore runs
// to 2027-02-28 only — open-ended validity is not a spring
// programme. The exact weekly and dated-row pins below allow elapsed
// rows to disappear but reject a changed week or unreviewed date.
// A February-date token anywhere else in the page
// paragraphs throws too, instead of publishing February on stale
// proof.
const to = "2027-02-28";
const februaryToken = /\bFeb(?:ruary)?\.?\s+\d{1,2}\b|\b\d{1,2}\s+Feb(?:ruary)?\b|\b\d{1,2}\.2\.(?:2027)?\b|\b2027-02-\d{2}\b|helmikuu/iu;
const weekly = [
  "Valid for the time being:",
  "– Mon-Wed 6.15-22.00",
  "– Thu 11.00-22.00",
  "– Fri 6.15-22.00",
  "– Sat-Sun 8.00-22.00 Entry until 8:30 pm. Swim time until 9:30 pm. Then 30 min to exit.",
].join(" ");
const dates = [
  {date:"2026-12-23",text:"Day before Christmas Eve: Dec. 23, 2026 - 6.15-15.00"},
  {date:"2026-12-24",text:"Christmas Eve: Dec. 24, 2026 closed"},
  {date:"2026-12-25",text:"Christmas Day: Dec. 25, 2026 closed"},
  {date:"2026-12-31",text:"Date period: Dec. 31, 2026 closed"},
  {date:"2027-01-01",text:"Date period: Jan. 1, 2027 closed"},
  // Hall hours only; a shortened hall day does not establish special-day
  // swim, last-entry or full-length lane end times.
  {date:"2027-01-06",text:"Epiphany: Jan. 6, 2027 - 8.00-20.30",requiredFrom:"2026-12-31"},
];
const division = "The large pool is divided in half from Monday to Friday and on Sundays at 8.00 p.m., and on Saturdays at 6.00 p.m. After these times, the deep end of the pool is reserved exclusively for swimming clubs.";

export function parseItakeskusPool(html, source) {
  const $ = visibleServiceMap(html);
  const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date(source.checkedAt));
  const title = $("h3").filter((_, node) => normalize($(node).text()) === "Itäkeskus swimming hall");
  const paragraphs = $("p").toArray().map(node => normalize($(node).text()));
  const candidates = paragraphs.filter(value => value.startsWith("Valid for the time being:"));
  if (localDay < from || localDay > to || title.length !== 1 || candidates.length !== 1 ||
      source.url !== itakeskusHoursUrl || !paragraphs.some(value => value.includes(division)) ||
      paragraphs.some(value => februaryToken.test(value))) {
    throw new Error("Itäkeskus public timetable or 50 m division rule requires review");
  }

  const published = reviewedServiceMapDates(candidates[0], weekly, dates, localDay);

  const starts = [375, 375, 375, 660, 375, 480, 480];
  const hours = [
    { label: "Yleisöuinti", kind: "swim", ends: starts.map(() => 1290) },
    { label: "Kassan aukiolo", kind: "entry", ends: starts.map(() => 1230) },
    { label: "Yleisöuinti 50 m", kind: "swim", poolLength: 50, ends: [1200, 1200, 1200, 1200, 1200, 1080, 1200] },
  ].map(({ ends, ...group }) => ({
    ...group, validFrom: from, validTo: to, source, notes: [],
    week: starts.map((start, index) => [{ start, end: ends[index] }]),
  }));

  const closed = ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"];
  // 23 Dec: hall hours only, with no special-day swim and entry cutoffs.
  // 26 Dec: the city confirms open, but doesn't give a public timetable.
  const unconfirmed = ["2026-12-23", "2026-12-26", "2027-01-06"];
  const exceptions = ["swim", "entry"].flatMap(kind => [
    ...closed.map(day => ({ kind, from: day, to: day, ...(published.has(day) ? {intervals: []} : {unconfirmed: true}) })),
    ...unconfirmed.map(day => ({ kind, from: day, to: day, unconfirmed: true })),
  ]);
  return { hours, exceptions };
}
