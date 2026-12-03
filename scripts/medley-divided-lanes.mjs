import { stockholmTime } from "./classes.mjs";

// A booking for half a divided pool only certifies a 50 m lane when the matching
// lane number on its other side independently agrees for the same minutes.
const public50 = /^(?:motions?sim|snabb-?bana) 50\s*m(?: 2,0m bredd)?\.?$/iu;
const tabyPublic = /^(?:Motionssim|Snabbana)$/iu;
const layouts = {
  jarfallabadet: [
    ["2 Simhallen Djupa 25:an", /^Bana(\d+), 25:an$/u, public50],
    ["3 Simhallen Grunda 23,5:an", /^Bana(\d+), 23\.5:an$/u, public50],
  ],
  pingvinen: [
    ["3 Pingvinen Simhall Djupa", /^Bana\s+(\d+) 25m$/u, public50],
    ["2 Pingvinen Simhall Grunda", /^Bana\s+(\d+) 23m$/u, public50],
  ],
  logarangsbadet: [
    ["2 Simhallen 50:a", /^Bana (\d+) Djupa$/u, public50],
    ["2 Simhallen 50:a", /^Bana (\d+) Grunda$/u, public50],
  ],
  "taby-simhall": [
    ["2. Simhallen 50:an", /^Bana (\d+), grund$/u, tabyPublic],
    ["2. Simhallen 50:an", /^Bana (\d+), djup$/u, tabyPublic],
  ],
  // Munktellbadet separately lists full-length resources and, for the matching
  // numbers, short-course resources carrying "Se 50 m" when the boom is open.
  munktellbadet: [
    ["4. Simhall (internet)", /^Bana (\d+), 50m$/u, /^motions?sim - (?:motion|crawl)$/iu],
    ["4. Simhall (internet)", /^Bana(\d+), 25m$/u, /^Se 50 m$/iu],
  ],
};

export function dividedGroups(slug) {
  return Object.hasOwn(layouts, slug) ? [...new Set(layouts[slug].map(([group]) => group))] : undefined;
}

export function dividedLaneWindows(slug, data, from, to) {
  const layoutsForPool = layouts[slug];
  const isTaby = slug === "taby-simhall";
  const sides = layoutsForPool.map(([name, pattern]) => {
    const group = data.get(name);
    const numbers = new Map(), ids = new Set();
    for (const item of group.resources) {
      const match = pattern.exec(item.name.trim());
      if (!match) continue;
      const number = Number(match[1]);
      if (numbers.has(number) || ids.has(item.id) || !Number.isInteger(item.id)) throw new Error("Ambiguous Medley divided lane");
      numbers.set(number, item);
      ids.add(item.id);
    }
    const first = slug === "pingvinen" ? 1 : 0;
    if (!numbers.size || ![...numbers.keys()].sort((a, b) => a - b).every((n, i) => n === i + first)) {
      throw new Error("Incomplete Medley divided lane inventory");
    }
    return { group, numbers };
  });
  const [whole, other] = sides, numbers = [...whole.numbers.keys()];
  if (!numbers.every(n => other.numbers.has(n)) || slug !== "munktellbadet" && numbers.length !== other.numbers.size) {
    throw new Error("Medley lane numbers differ across divided pool");
  }
  // Munktell's five bookable 50 m tracks form only part of its physical pool.
  const snapshot = { ...(slug !== "munktellbadet" && { lanes: numbers.length }), windows: [] };
  if (sides.some(({ group }) => !group.schedule.length)) return snapshot;
  const events = [];
  for (const [side, { numbers: items, group }] of sides.entries()) {
    const approved = layoutsForPool[side][2];
    for (const number of numbers) {
      const item = items.get(number);
      const rows = group.schedule.filter(row => row.resource?.id === item.id && row.resource.name.trim() === item.name.trim());
      if (rows.length !== 1 || !Array.isArray(rows[0].resource.bookings)) throw new Error("Incomplete Medley divided lane timetable");
      for (const booking of rows[0].resource.bookings) {
        const label = booking.product?.name?.trim().replace(/^[*.]+|\.$/gu, "").trim();
        const start = stockholmTime(booking.duration?.start), end = stockholmTime(booking.duration?.end);
        if (!label || !start || !end || start.date !== end.date || start.minute >= end.minute) throw new Error("Unrecognized Medley divided booking");
        if (start.date >= from && start.date <= to) events.push({ date: start.date, start: start.minute, end: end.minute,
          number, side, label, public: approved.test(label), order: booking.order?.id });
      }
    }
  }
  for (const date of [...new Set(events.map(event => event.date))].sort()) {
    const day = events.filter(event => event.date === date);
    const times = [...new Set(day.flatMap(event => [event.start, event.end]))].sort((a, b) => a - b);
    for (let i = 1; i < times.length; i++) {
      const start = times[i - 1], end = times[i];
      const byLane = new Map();
      for (const event of day.filter(event => event.start <= start && end <= event.end)) {
        const bookings = byLane.get(event.number) ?? [];
        bookings.push(event);
        byLane.set(event.number, bookings);
      }
      const confirmed = [...byLane.values()].filter(bookings => bookings.every(event => event.public)
        && bookings.some(event => event.side === 0) && bookings.some(event => event.side === 1)
        && (!isTaby || sameTabyBooking(bookings)));
      if (!confirmed.length) continue;
      const activities = [...new Set(confirmed.flat().filter(event => event.side === 0).map(event => event.label))].sort();
      const last = snapshot.windows.at(-1), publicLanes = confirmed.length;
      if (last?.date === date && last.end === start && last.publicLanes === publicLanes && last.activities.join("\n") === activities.join("\n")) last.end = end;
      else snapshot.windows.push({ date, start, end, publicLanes, activities });
    }
  }
  return snapshot;
}

function sameTabyBooking([first, second, extra]) {
  // Täby reuses the same activity names for short swimming. A single order for
  // both halves is required before checking the separately advertised 50 m hours.
  return !extra && Number.isInteger(first.order) && first.order > 0 && first.order === second.order
    && first.label.toLowerCase() === second.label.toLowerCase() && first.start === second.start && first.end === second.end;
}
