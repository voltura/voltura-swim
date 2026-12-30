import { normal } from "./stockholm.mjs";
import { addOverride, clockRanges, makeGroup, weekdays } from "./swedish-timetable.mjs";

const faqUrl = "https://www.hagabadet.se/tjanster/purespa-entre/";
const directory = "https://www.hagabadet.se/oppettider/";
const clock = /^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}$/u;
const venues = {
  "hagabadet-haga": ["haga", "https://www.hagabadet.se/utbud/spa/spa-haga/", "Spadag på Hagabadet i Haga"],
  "hagabadet-drottningtorget": ["drottningtorget", "https://www.hagabadet.se/utbud/spa/spa-drottningtorget/", "Spadag på Hagabadet Drottningtorget"],
  "hagabadet-alvstranden": ["alvstranden", "https://www.hagabadet.se/hagabadets-oaser/hagabadet-alvstranden/", "Välkommen till Hagabadet Älvstranden"],
};
const common = {
  "Julafton 24/12:": "2026-12-24", "Juldagen 25/12:": "2026-12-25",
  "Nyårsafton 31/12:": "2026-12-31", "Onsdag 6/1:": "2027-01-06", "Lördag 23 jan:": "2027-01-23",
};
// The source has no year. Verify the complete, reviewed weekday-labelled edition.
// Never roll it forward from the fetch date. New editions require fresh review.
const exceptions2026 = {
  haga: { ...common, "Annandag jul 26/12:": "2026-12-26", "Nyårsdagen 1/1:": "2027-01-01", "Tisdag 5/1:": "2027-01-05" },
  drottningtorget: { ...common, "Annandag jul 26/12:": "2026-12-26", "Nyårsdagen 1/1:": "2027-01-01" },
  alvstranden: {
    ...common, "Måndag 21/12:": "2026-12-21", "Tisdag 22/12:": "2026-12-22",
    "Onsdag 23/12:": "2026-12-23", "Måndag 28/12:": "2026-12-28",
    "Tisdag 29/12:": "2026-12-29", "Onsdag 30/12:": "2026-12-30", "Nyårsdagen 1/1 – STÄNGT:": "2027-01-01",
  },
};

const oneText = ($, selector, text) => $(selector).length === 1 && normal($(selector).text()) === text;
const canonical = ($, url) => $('link[rel="canonical"]').length === 1 && $('link[rel="canonical"]').attr("href") === url;
const hidden = "[hidden],[aria-hidden=true i],[inert],template,noscript";
const rowClocks = value => {
  if (!clock.test(value)) throw new Error("Unrecognized Hagabadet clocks");
  return clockRanges(value).map(interval => ({ ...interval, restricted: true, publicBookable: true }));
};

export function hagabadetHours($, venue, source, today, faq) {
  const [id, url, title] = venues[venue.id] ?? [];
  if (!id || source.url !== url || !canonical($, url) || !oneText($, "main h1", title) ||
      !venue.reservationOnly || venue.hoursCalendarUrl !== faqUrl || !faq ||
      !canonical(faq, faqUrl) || !oneText(faq, "main h1", "PureSpa Entré") ||
      !faq("main p").toArray().some(p =>
        normal(faq(p).text()) === "Ja, förboka alltid ditt besök oavsett om det är behandling eller endast spa.") ||
      !faq("main p").toArray().some(p =>
        /^Öppettiderna för dagspa varierar mellan våra olika oaser[.]/u.test(normal(faq(p).text())) &&
        faq(p).find(`a[href="${directory}"]`).length === 1)) {
    throw new Error("Missing Hagabadet venue identity or day-spa admission proof");
  }
  const tabs = ["Öppettider", "Avvikande öppettider"];
  const matchingLinks = panel => $(panel).find('a[href^="#"]').filter((_, x) =>
    tabs.includes(normal($(x).text())));
  const panels = $(`main div[id="${id}"]`).filter((_, p) => matchingLinks(p).length === 2);
  if (panels.length !== 1) throw new Error("Ambiguous Hagabadet venue hours panel");
  const readRows = label => {
    const links = matchingLinks(panels).filter((_, node) => normal($(node).text()) === label);
    const fragment = links.attr("href")?.slice(1);
    if (links.length !== 1 || !/^[a-z0-9-]+$/iu.test(fragment ?? "")) throw new Error("Missing Hagabadet hours tab");
    const pane = panels.find(`div[id="${fragment}"]`);
    if (pane.length !== 1) throw new Error("Ambiguous Hagabadet hours tab");
    return pane.find("div.flex.justify-between").toArray().filter(row =>
      !$(row).parentsUntil(pane.get(0)).addBack().filter(hidden).length).map(row => {
      const cells = $(row).children("span").toArray().map(cell => normal($(cell).text()));
      if (cells.length !== 2) throw new Error("Unrecognized Hagabadet hours row");
      return cells;
    });
  };
  const regular = readRows(tabs[0]);
  const week = weekdays.map(day => {
    const rows = regular.filter(([name]) => name.toLowerCase() === day + ":");
    if (rows.length !== 1 || regular.length !== 7) throw new Error("Incomplete Hagabadet weekdays");
    return rowClocks(rows[0][1]);
  });
  const group = { ...makeGroup({ label: "Spa", kind: "swim" }, week, source), facilityOnly: true };
  const published = readRows(tabs[1]);
  const edition = exceptions2026[id];
  // Hagabadet removes expired rows from each site's tab. Keep the two weekday anchors
  // that identify the year and require every remaining date for this venue.
  const posted = new Set(published.map(([label]) => label));
  if (posted.size !== published.length || [...posted].some(label => !Object.hasOwn(edition, label)) ||
      Object.entries(edition).some(([label, date]) => date >= today && !posted.has(label)) ||
      !posted.has("Onsdag 6/1:") || !posted.has("Lördag 23 jan:")) {
    throw new Error("Unreviewed Hagabadet holiday edition");
  }
  const exceptions = [];
  let closure;
  for (const [label, value] of published) {
    const date = edition[label];
    if (date < today) continue;
    const closed = label === "Nyårsdagen 1/1 – STÄNGT:";
    if (closed) {
      if (!/^[-–]$/u.test(value)) throw new Error("Conflicting Hagabadet closure");
      closure = { from: date, to: date, text: "Stängt på nyårsdagen", url: source.url };
    }
    addOverride(exceptions, group, date, closed ? [] : rowClocks(value));
  }
  return { hours: [group], exceptions, ...(closure && { closure }) };
}
