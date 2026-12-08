import { load } from "cheerio";

const osloClock = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Oslo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const isoDate = value => {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/u.exec(value);
  if (!match) throw new Error("Unrecognised Oslo pool calendar date");
  const stamp = `${match[3]}-${match[2]}-${match[1]}`;
  if (!Number.isFinite(Date.parse(stamp)) || new Date(stamp).toISOString().slice(0, 10) !== stamp) throw new Error("Invalid Oslo pool calendar date");
  return stamp;
};
const minute = value => {
  if (!value || !value.endsWith("Z") || !Number.isFinite(Date.parse(value))) throw new Error("Invalid Oslo pool timestamp");
  const [hour, mins] = osloClock.format(new Date(value)).split(":").map(Number);
  return hour * 60 + mins;
};

export function parseOsloPool(html, source) {
  const $ = load(html);
  const title = $("main .io-openinghours__title").filter((_, element) => /Åpningstid[—–-]billettsalg/iu.test($(element).text()));
  const closedCalendar = !title.length && $("main .io-openinghours__title")
    .filter((_, element) => $(element).text().trim() === "Åpningstid");
  const closedOnly = closedCalendar?.length === 1;
  const context = (closedOnly ? closedCalendar : title).parent();
  if (!closedOnly && (title.length !== 1 || !/Bassenget stenger 30 minutter etter billettsalget/u.test(context.text()))) {
    throw new Error("Oslo pool ticket counter and swim closing terms changed");
  }
  const panels = context.find("[role=tabpanel]").toArray();
  if (panels.length !== 3) throw new Error("Incomplete Oslo pool calendar");
  const hours = [];
  let previousEnd = "";
  for (const element of panels) {
    const panel = $(element);
    const [from, to] = panel.find(".io-openinghours__datespan").text().trim().split(/\s*[–—-]\s*/u).map(isoDate);
    const rows = panel.find(".io-openinghours__day").toArray();
    const dayMs = 86400000;
    if (!from || !to || rows.length !== 7 || new Date(from).getUTCDay() !== 1 ||
      Date.parse(to) - Date.parse(from) !== 6 * dayMs || previousEnd && Date.parse(from) - Date.parse(previousEnd) !== dayMs) {
      throw new Error("Non-contiguous Oslo pool calendar");
    }
    const week = rows.map((row, index) => {
      const current = $(row);
      if (current.find(".io-openinghours__day_title").text().trim() !== days[index]) throw new Error("Unexpected Oslo pool weekday");
      const entries = current.find("time");
      if (!entries.length && !/\bStengt\b/iu.test(current.text())) throw new Error("Unknown Oslo pool opening hours");
      if (closedOnly && entries.length) throw new Error("Oslo opening calendar is missing ticket and swim closing terms");
      return entries.map((_, entry) => {
        const start = minute($(entry).attr("data-ods-dat-from")), end = minute($(entry).attr("data-ods-dat-to"));
        if (start >= end || end + 30 > 1440) throw new Error("Invalid Oslo pool time range");
        return { start, end };
      }).get();
    });
    if (!closedOnly) hours.push({ label: "Billettsalg", kind: "entry", source, notes: [], week, validFrom: from, validTo: to });
    hours.push({ label: "Publikumsbading", kind: "swim", source, notes: [], validFrom: from, validTo: to,
      week: week.map(day => day.map(interval => ({ ...interval, end: interval.end + 30 }))) });
    previousEnd = to;
  }
  return hours;
}
