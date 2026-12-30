import { normal } from "./stockholm.mjs";
import { addDays, weekday } from "../src/availability.ts";
import { addOverride, clockRanges, fullClock, lines, weekdays } from "./swedish-timetable.mjs";

const url = "https://www.alingsas.se/uppleva-och-gora/nolhaga-parkbad/oppettiderpriser/";
const first = "2026-12-21";
const last = "2027-01-08";
const cutoffRow = /^\*?\s*Receptionen stänger kl[.]\s*(\d{1,2}(?:[.:]\d\d)?) så hämta ut ditt armband innan dess[.]?$/iu;
const headings = /^(måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag)\s+(\d{1,2})\s+(dec|jan)$/iu;
const passRow = /^Endast för dig med årskort\/\s*klippkort(?:,\s*från 12 år| för dig mellan [\d.:-]+)[.]?$/iu;
const bookedRow = /^För att bada i kombibassängen behöver du ha bokat plats till upplevelsebadet[.]?$/iu;
const single = row => {
  const values = clockRanges(fullClock(row));
  if (values?.length !== 1) throw Error("Invalid Nolhaga holiday window: " + row);
  return values[0];
};

function scopedWindows(rows) {
  const recv = rows.filter(row => /^Reception:/iu.test(row));
  const fun = rows.filter(row => /^Upplevelsebad(?: och relax)?:/iu.test(row));
  const relax = rows.filter(row => /^Relaxavdelning:/iu.test(row));
  if (recv.length !== 1 || fun.length !== 1 || relax.length > 1) throw Error("Incomplete Nolhaga holiday reception or leisure window");
  const reception = single(recv[0]), experience = single(fun[0]);
  const cut = rows.map(row => cutoffRow.exec(row)?.[1]).filter(Boolean);
  if (cut.length !== 1 || single("0-" + cut[0]).end !== reception.end) throw Error("Missing Nolhaga public wristband cutoff");
  if (relax[0]) single(relax[0]);

  const motion = [], combining = [], entry = [reception];
  const pass = rows.find(row => passRow.test(row));
  const explicitPass = pass?.match(/mellan (.+)$/iu);
  const oldPass = explicitPass && single(explicitPass[1]);
  const passNote = pass?.includes("12 år") ? "Årskort eller klippkort, från 12 år" : "Årskort eller klippkort krävs";
  const restrict = (window, end) => {
    if (window.start >= end) return [window];
    const exclusive = { ...window, end: Math.min(end, window.end), restricted: true, note: passNote };
    return window.end > end ? [exclusive, { ...window, start: end }] : [exclusive];
  };
  let passEntry, countedPass = 0, requiresBooking = 0, bookingTerms = 0;
  let minAge;
  let classList = false;
  for (const row of rows) {
    if (/^Träningspass i kombibassängen Färgen:$/iu.test(row)) {
      classList = true;
      continue;
    }
    if (classList && /^kl[.] [\d.:]+[-–][\d.:]+ (?:Vattenträning med\/utan instruktör \(se bokning\)|Hydrohex)[.]?$/iu.test(row)) continue;
    classList = false;
    if (/^Motionssim och egen träning från 5 år$/iu.test(row)) minAge = "Från 5 år";
    if (/^Vattenpolo:|^Upplevelsebad/iu.test(row)) minAge = undefined;
    if (bookedRow.test(row)) bookingTerms++;
    const beside = /^(?:Motionssim:\s*)?(?:kl[.]\s*)?\d/iu.test(row);
    const combo = /^Kombibassängen Färgen 90 cm:/iu.test(row);
    if (!combo && !beside) continue;
    if (!combo && !/(?:stora bassängen Mjörn|kombibassängen Färgen)/iu.test(row)) {
      throw Error("Unrecognized Nolhaga basin label: " + row);
    }
    const label = /kombibassängen Färgen/iu.test(row) ? combining : motion;
    const parts = row.split(/\(\s*inpassering kl[.]\s*/iu);
    if (parts.length > 2) throw Error("Ambiguous Nolhaga early entry");
    const window = single(parts[0]);
    if (combo) {
      requiresBooking++;
      label.push({ ...window, restricted: true, publicBookable: true, note: "Boka plats till upplevelsebadet" });
      continue;
    }
    const age = /\bfrån 5 år\b/iu.test(row) ? "Från 5 år" : minAge;
    const lane = /två snabbanor/iu.test(row) ? "Två snabbanor" : undefined;
    if (age || lane) window.note = [age, lane].filter(Boolean).join(" · ");
    if (parts[1]) {
      const gate = single(parts[1]);
      if (!pass || passEntry || gate.start !== window.start || gate.end > window.end) throw Error("Invalid Nolhaga pass-only entry");
      passEntry = { ...gate, restricted: true, note: passNote };
    }
    if (pass && window.start < 8 * 60 + 30) {
      if (oldPass && oldPass.start !== window.start) throw Error("Conflicting Nolhaga pass start");
      label.push(...restrict(window, oldPass?.end ?? window.end));
      countedPass++;
    } else label.push(window);
  }
  if (bookingTerms !== requiresBooking || requiresBooking > 1 || Boolean(countedPass) !== Boolean(pass) ||
      pass && (countedPass !== 2 || !oldPass && !passEntry) || !motion.length) {
    throw Error("Incomplete Nolhaga holiday swim scope");
  }
  if (passEntry) entry.unshift(passEntry);
  const ordered = values => {
    const sorted = values.sort((a, b) => a.start - b.start);
    if (sorted.some((x, i) => i && sorted[i - 1].end > x.start)) throw Error("Overlapping Nolhaga holiday windows");
    return sorted;
  };
  return [entry, ordered(motion), ordered(combining), [experience]];
}

export function nolhagaChristmas($, source, today, hours, prior) {
  if (today > last) return [];
  const title = $("h2").filter((_, x) => normal($(x).text()).startsWith("Öppettider jul ("));
  if (!title.length) {
    if (prior?.exceptions?.some(row => row.from >= today && row.from >= first && row.to <= last && row.label === "Mjörn")) {
      throw Error("Missing Nolhaga Christmas timetable");
    }
    return [];
  }
  const stamps = $("time[datetime]").toArray().map(x => $(x).attr("datetime")).filter(x => /^2026-12-\d\dT/u.test(x));
  if (title.length !== 1 || normal(title.text()) !== "Öppettider jul (v.52–1)" ||
      source.url !== url || $('link[rel="canonical"]').attr("href") !== url || stamps.length !== 1 ||
      stamps[0].slice(0, 10) > today) throw Error("Missing Nolhaga 2026 Christmas timetable edition");
  const block = title.parent().next(".c-accordion");
  const all = lines($, block.find("h2,p,li"));
  let current;
  const dates = [];
  for (const row of all) {
    const [, name, date, month] = headings.exec(row) ?? [];
    if (!name) {
      if (current) current.rows.push(row);
      continue;
    }
    const day = (month.toLowerCase() === "dec" ? "2026-12-" : "2027-01-") + date.padStart(2, "0");
    if (day !== addDays(first, dates.length) || day > "2027-01-10" || weekdays[weekday(day)] !== name.toLowerCase()) {
      throw Error("Invalid Nolhaga holiday dates or weekday");
    }
    current = { day, rows: [] };
    dates.push(current);
  }
  // Alingsås added two headings pointing back to regular weekend hours.
  const ordinaryWeekend = dates.splice(19);
  if (ordinaryWeekend.length && (ordinaryWeekend.length !== 2 || ordinaryWeekend.some(({ rows }) =>
    rows.length !== 1 || rows[0] !== "Öppet som vanligt, se ordinarie öppettider"))) {
    throw Error("Unconfirmed Nolhaga weekend timetable");
  }
  if (dates.length !== 19 || dates.at(-1)?.day !== last) throw Error("Incomplete 19-date Nolhaga holiday timetable");
  const overrides = [];
  for (const { day, rows } of dates) {
    for (const [index, windows] of scopedWindows(rows).entries()) {
      const group = hours[index];
      if (index === 2 && !windows.length) overrides.push({ from: day, to: day, label: group.label, kind: group.kind, unconfirmed: true });
      else addOverride(overrides, group, day, windows);
    }
  }
  return overrides;
}
