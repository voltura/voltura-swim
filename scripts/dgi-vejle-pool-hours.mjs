import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

export const dgiVejleId = "dk-dgi-huset-vejle";
export const dgiVejleHours = "https://dgihusetvejle.dk/om-os/aabningstider/aabningstider-svoemmehallen";
export const dgiVejleTickets = "https://dgihusetvejle.dk/om-os/aabningstider/aabningstider-receptionen";
const editionStart = "2026-12-10";
const christmasEnd = "2027-01-01";
const januaryEnd = "2027-01-31";
const norm = text => text.replace(/\s+/gu, " ").trim();
const dayInDenmark = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const days = ["Mandag - torsdag", "Fredag", "Lørdag", "Søndag og helligdage"];
const ticketDays = [...days.slice(0, 3), "Søn - og helligdage"];
const groups = [
  ["Sportsbassin", "Sportsbassin"],
  ["Varmtvands- og soppebassin", "Varmtvandsbassin"],
  ["Undervisningsbassin og lille rutchebane", "Undervisningsbassin"],
  ["Springbassin og stor rutschebane", "Springbassin"],
];
const holidayDays = [
  "Torsdag d. 24. december", "Fredag d. 25. december", "Lørdag d. 26. december", "Søndag d. 27. december",
  "Mandag d. 28. december", "Tirsdag d. 29. december", "Onsdag d. 30. december", "Torsdag d. 31. december", "Fredag d. 1. januar",
];
const holidayDates = holidayDays.map((_, i) => new Date(Date.UTC(2026, 11, 24 + i)).toISOString().slice(0, 10));
const publicLabel = "Svømmehallen – jul";
const ticketsLabel = "Reception og billetsalg";
const waterExit = "Lukketidspunktet er, når du skal forlade bassinområdet og gå til omklædningen.";
const rowEntries = ($, list) => list.toArray().map(node => {
  const values = $(node).children("span").map((_, cell) => norm($(cell).text())).get();
  if (values.length !== 2 || values.some(value => !value)) throw Error("DGI Vejle timetable row changed");
  return values;
});
function unique(list, what) {
  if (list.length !== 1) throw Error("DGI Vejle missing or ambiguous " + what);
  return list;
}
const range = text => {
  const match = /^(\d{1,2})\.([0-5]\d)\s*[-–]\s*(\d{1,2})\.([0-5]\d)$/u.exec(text);
  if (!match) throw Error("DGI Vejle invalid opening window");
  const [, sh, sm, eh, em] = match;
  const start = Number(sh) * 60 + Number(sm);
  const end = Number(eh) * 60 + Number(em);
  if (start >= end || end > 1440) throw Error("DGI Vejle reversed or invalid opening window");
  return { start, end };
};
const closedOrWindow = text => text === "Lukket" ? [] : [range(text)];
const allDays = ([weekday, fri, sat, sun]) => [weekday, weekday, weekday, weekday, fri, sat, sun];
const title = ($, selector, text) => unique($(selector).filter((_, h) => norm($(h).text()) === text), text);

function holidayRows($) {
  const block = title($, "main section.openinghours-block h1", "Julen 2026").closest("section.openinghours-block");
  const rows = rowEntries($, block.find("ul > li"));
  if (rows.length !== holidayDays.length || rows.some(([label], i) => label !== holidayDays[i])) {
    throw Error("DGI Vejle holiday scope changed");
  }
  return rows.map(([, value]) => value);
}

function teachingReservations($) {
  const heading = title($, "main h4", "Undervisningsbassinet er reserveret");
  const detail = norm(heading.next("p").text());
  const scope = norm(heading.next("p").next("p").next("p").text());
  if (!detail.includes("Vejle Svømmeklub benytter hele Undervisningsbassinet") ||
      !scope.includes("ikke tilgængeligt for øvrige gæster") || !scope.includes("øvrige bassiner kan benyttes som normalt")) {
    throw Error("DGI Vejle teaching reservation scope changed");
  }
  const lines = heading.next("p").next("p").clone();
  lines.find("br").replaceWith(" ");
  const match = /^Mandag kl\. (\d{1,2}\.\d{2}\s*[-–]\s*\d{1,2}\.\d{2})\s*Fredag kl\. (\d{1,2}\.\d{2}\s*[-–]\s*\d{1,2}\.\d{2})$/u.exec(norm(lines.text()));
  if (!match) throw Error("DGI Vejle teaching reservations changed");
  return match.slice(1).map(range);
}
function removeReserved(intervals, reserved) {
  if (intervals.length !== 1 || reserved.start <= intervals[0].start || reserved.end >= intervals[0].end) {
    throw Error("DGI Vejle teaching reservation out of range");
  }
  return [{ start: intervals[0].start, end: reserved.start }, { start: reserved.end, end: intervals[0].end }];
}

export function parseDgiVejle(html, source, id, ticketsHtml) {
  const date = dayInDenmark.format(new Date(source.checkedAt));
  const winter = date >= "2026-12-30";
  const editionEnd = winter ? januaryEnd : christmasEnd;
  if (id !== dgiVejleId || source.url !== dgiVejleHours || date < editionStart || date > editionEnd ||
      typeof ticketsHtml !== "string") throw Error("DGI Vejle source or edition changed");
  const $ = load(html);
  const ticket$ = load(ticketsHtml);
  if (winter) for (const [page, url] of [[$, dgiVejleHours], [ticket$, dgiVejleTickets]]) {
    const canonical = page("head link[rel~=canonical i]");
    if (canonical.length !== 1 || canonical.attr("href") !== url || page("main").length !== 1)
      throw Error("DGI Vejle page identity or edition changed");
    // The operator uses one selected tab per weekday group. Only follow
    // hidden panels that have a matching visible timetable button.
    page("main section.openinghours-block [role=tabpanel][data-opening-hours-panel]").each((_, node) => {
      const panel = page(node);
      const button = panel.closest("section.openinghours-block").find("button[role=tab][data-opening-hours-toggle]")
        .filter((_, tab) => tab.attribs.id === panel.attr("aria-labelledby") && tab.attribs["aria-controls"] === panel.attr("id") &&
          tab.attribs["data-opening-hours-target"] === panel.attr("id"));
      const label = norm(button.text()).replace(/^Man - tor$/u, "Mandag - torsdag").replace(/^Søn- og/u, "Søndag og");
      if (panel.attr("id") && button.length === 1 && !button.is("[disabled],[hidden],[aria-hidden=true i]") &&
          label === norm(panel.find("h3").text())) panel.removeAttr("hidden").removeAttr("aria-hidden");
    });
    page("script,style,template,[hidden],[aria-hidden=true i],[style*='display:none' i],[style*='display: none' i]").remove();
    const january = page("main p,main h1,main h2,main h3,main h4,main li,[role=alert]").toArray()
      .filter(node => url !== dgiVejleTickets || norm(page(node).parent("ul").prev("h3").text()) !== "Telefonen er åben")
      .map(node => norm(page(node).text())).filter(line => /\b\d{1,2}\.\s*januar\b/iu.test(line));
    if (january.some(line => !/^Fredag d\. 1\. januar\s*Lukket$/u.test(line))) throw Error("DGI Vejle January notice changed");
  }
  title($, "main section.openinghours-block h2", "Åbningstider svømmehallen");
  const weekly = days.map(day => {
    const heading = title($, "main section.openinghours-block h3", day);
    if (!norm(heading.next("p").text()).startsWith(waterExit)) throw Error("DGI Vejle pool-exit meaning changed");
    const rows = rowEntries($, heading.nextAll("ul").first().children("li"));
    return groups.map(([name]) => {
      const match = rows.filter(([label]) => label.split(" | ")[0] === name);
      if (match.length !== 1) throw Error("DGI Vejle basin row missing or ambiguous: " + name);
      return [range(match[0][1])];
    });
  });
  const reservations = teachingReservations($);
  title(ticket$, "main section.openinghours-block h2", "Åbningstider receptionen");
  const sales = title(ticket$, "main section.openinghours-block h3", ticketsLabel);
  const salesRows = rowEntries(ticket$, sales.nextAll("ul").first().children("li"));
  if (salesRows.length !== 4 || salesRows.some(([label], i) => label !== ticketDays[i])) {
    throw Error("DGI Vejle ticket-sale times changed scope");
  }
  // Staffed ticket sales are evidence about reception, not a universal entry cutoff.
  for (const [, value] of salesRows) range(value);
  const make = (label, kind, week, evidence, extra = {}) => ({
    label, kind, week, validFrom: date > christmasEnd ? "2027-01-02" : editionStart, validTo: editionEnd, notes: [], source: evidence, ...extra,
  });
  const hours = groups.map(([, name], i) => {
    const week = allDays(weekly.map(period => period[i]));
    if (name === "Undervisningsbassin") {
      week[0] = removeReserved(week[0], reservations[0]);
      week[4] = removeReserved(week[4], reservations[1]);
    }
    // Generic sports hours do not confirm a given lane configuration.
    return make(name, "swim", week, source, { poolName: name });
  });
  if (date <= christmasEnd) hours.push(make(publicLabel, "swim", Array.from({ length: 7 }, () => []), source,
    { facilityOnly: true, validTo: christmasEnd }));
  hours.push(make("Sidste indgang ikke bekr\u00e6ftet", "entry", Array(7).fill(null), source));
  if (date > christmasEnd) return { hours, exceptions: [] };
  const pools = holidayRows($);
  const gates = holidayRows(ticket$).map((text, i) => {
    // The operator prints "8-00-11.00" on 31 December. Only the pool
    // hours are usable. Do not repair the misprint or infer a gate time.
    if (winter && holidayDates[i] === "2026-12-31" && text === "8-00-11.00") return [];
    return closedOrWindow(text);
  });
  const exceptions = [];
  holidayDates.forEach((day, i) => {
    const interval = { from: day, to: day };
    const swim = (label, values) => exceptions.push({ ...interval, kind: "swim", ...(label && { label }), ...values });
    if (pools[i] === "Lukket") {
      if (gates[i].length) throw Error("DGI Vejle a closure conflicts with the ticket schedule");
      swim(undefined, { intervals: [] });
      return;
    }
    // Each date in this edition has either a hall-wide row or a sports and
    // warm-water pair. Fail rather than applying a surprising new format.
    if ([4, 5, 6].includes(i)) {
      const pair = /^Sportsbassin (.+) \| Varmtvand (.+)$/u.exec(pools[i]);
      if (!pair || !gates[i].length) throw Error("DGI Vejle holiday basin scope changed");
      swim(groups[0][1], { intervals: [range(pair[1])] });
      swim(groups[1][1], { intervals: [range(pair[2])] });
      for (const [, name] of groups.slice(2)) swim(name, { unconfirmed: true });
    } else {
      const publicWindow = range(pools[i]);
      for (const [, name] of groups) swim(name, { unconfirmed: true });
      // No verified walk-up ticket path when reception is closed. Keep the
      // published water hours as informational, never as guaranteed entry.
      swim(publicLabel, { intervals: [publicWindow] });
    }
  });
  return { hours, exceptions };
}

export const dgiVejlePool = {
  id: dgiVejleId,
  url: dgiVejleHours,
  parse: parseDgiVejle,
  extra: ({ fetchImpl }) => fetchNordicSource(dgiVejleTickets, { fetchImpl }),
};
