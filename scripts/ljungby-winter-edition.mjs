import { addDays } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { addOverride, clockRanges, isoWeekStart } from "./swedish-timetable.mjs";

const url = "https://www.ljungby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bad/ljungby-simhall-och-aventyrsbad";
const start = "2026-12-10";
const end = "2027-05-06";
const identity = "Ljungby simhall och äventyrsbad";
const officialDays = new Set(["2026-12-22","2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-30","2026-12-31","2027-01-01","2027-01-05","2027-01-06"]);
const actualTime = str => clockRanges("00:00-" + str)?.[0]?.end;
const wibitDays = new Set(["02", "21", "27", "28", "29", "30"]);

function wibitProgramme($, today) {
  if (today > "2027-01-02") return [];
  const updated = $("meta[name='rek:moddate']").attr("content")?.startsWith("2026-12-29T");
  const expected = updated ? new Set(["12-26", "12-27", "12-28", "12-29", "12-30", "01-02"]) :
    new Set([...wibitDays].map(day => "12-" + day));
  if (!/^2026-12-(?:1[5-9]|2\d|3\d)T/u.test($("meta[name='rek:moddate']").attr("content") ?? "")) return;
  const label = $("main .sv-text-portlet-content > p").filter((_, node) =>
    normal($(node).text()) === "Banan är öppen följande tider i december:" &&
    normal($(node).prev("p").text()).startsWith("Under december finns hinderbanan (Wibitbanan) i simhallens stora bassäng."));
  if (label.length !== 1 || label.closest("[hidden],[aria-hidden='true'],[inert]").length) return;
  const days = new Set();
  const programme = [];
  for (const node of label.next("ul").children("li").toArray()) {
    const text = normal($(node).text());
    const match = /^(\d{1,2}) (december|januari) kl\. (\d{1,2}[.:]\d{2}[-–]\d{1,2}[.:]\d{2})$/u.exec(text);
    const clock = match && clockRanges(match[3]);
    const day = match && (match[2] === "januari" ? "01-" : "12-") + match[1].padStart(2, "0");
    if ($(node).closest("[hidden],[aria-hidden='true'],[inert]").length || !expected.has(day) || days.has(day) || clock?.length !== 1) return;
    days.add(day);
    const date = (match[2] === "januari" ? "2027-" : "2026-") + day;
    if (date >= today) programme.push({ from: date, to: date, url,
      text: `Wibit-hinderbanan i stora bassängen är öppen kl. ${match[3].replace("-", "–")}.` });
  }
  return days.size === expected.size ? programme.sort((a, b) => a.from.localeCompare(b.from)) : undefined;
}

export function ljungbyWinterEdition($, venue, source, today, hours, exceptions, notices, priorNotices = []) {
  if (venue.id !== "ljungby-simhall" || today < start || today > end || source.url !== url) return false;
  const anchor = $("#svid12_39b9eecc18df28a9e454b54d > .sv-text-portlet-content");
  const updated = $("meta[name='rek:moddate']").attr("content")?.startsWith("2026-12-29T");
  const info = normal(anchor.children("p").text());
  const message = updated ? info.replace(/^Från 1 januari har vi nya priser[.] Se prislista för 2027 längre ner på sidan[.]\s*/u, "") : info;
  const isSmallBlock = anchor.length === 1 && anchor.children("ul").length === 1 &&
    normal(anchor.children("h2").text()) === "Avvikande öppettider/information" &&
    message === "Följande datum har ändrade öppettider. Du hittar ordinarie öppettider längre ner på sidan.";
  if (!isSmallBlock || $("link[rel=canonical]").attr("href") !== url ||
      normal($("main h1").text()) !== identity || hours.length !== 2 ||
      !/^202[67]-\d{2}-\d{2}T/u.test($("meta[name='rek:moddate']").attr("content") ?? "")) {
    throw new Error("Missing Ljungby swimming hall 2026–27 winter edition");
  }
  const expected = updated ? new Set(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-04", "2027-01-05", "2027-01-06"]) : officialDays;
  const seen = new Set();
  const events = [];
  let weeks;
  for (const node of anchor.children("ul").children("li").toArray()) {
    if ($(node).closest("[hidden],[aria-hidden='true'],[inert]").length) continue;
    const text = normal($(node).text()).replace(/\.$/u, "");
    const delayed = text.match(/^Torsdagar följande veckor öppnar badet kl\.\s*(\d{1,2}[.:]\d{2}): vecka (\d{1,2}), (\d{1,2}) och (\d{1,2}) 2027$/iu);
    if (delayed) {
      if (weeks || delayed.slice(2).join(",") !== "2,10,18" || !actualTime(delayed[1])) {
        throw new Error("Ambiguous Ljungby delayed openings");
      }
      weeks = delayed.slice(2).map(week => ({ date: addDays(isoWeekStart(2027, Number(week)), 3), start: actualTime(delayed[1]), text }));
      continue;
    }
    const adventure = updated && text.match(/^4 januari: Äventyrsdelen är öppen kl[.] (\d{1,2}[.:]\d{2}[-–]\d{1,2}[.:]\d{2})[.] Simhallen enligt ordinarie öppettider$/u);
    if (adventure) {
      const group = hours.find(item => item.label === "Äventyrsdel");
      const windows = clockRanges(adventure[1]);
      if (!group || windows?.length !== 1 || seen.has("2027-01-04")) throw Error("Ambiguous Ljungby adventure pool hours");
      seen.add("2027-01-04");
      if (today <= "2027-01-04") addOverride(exceptions, group, "2027-01-04", windows);
      continue;
    }
    const row = text.match(/^(\d{1,2}) (december|januari):?\s+(stängt|öppet kl\.\s*\d{1,2}[.:]\d{2}[-–]\d{1,2}[.:]\d{2}|stängt mellan kl\.\s*\d{1,2}[.:]\d{2} och \d{1,2}[.:]\d{2})$/iu);
    if (!row) throw new Error("Unrecognized Ljungby holiday hours row");
    const [, n, month, body] = row;
    const date = (month.toLowerCase() === "december" ? "2026-12-" : "2027-01-") + n.padStart(2, "0");
    if (!expected.has(date) || seen.has(date) || date === "2027-01-04") throw new Error("Conflicting Ljungby holiday dates");
    seen.add(date);
    const range = body.includes("kl.") && clockRanges(body.split("kl.")[1].trim().replace(" och ", "-"));
    if (body !== "stängt" && range?.length !== 1) throw new Error("Invalid Ljungby holiday clock range");
    events.push({ date, text, ...(body === "stängt" ? { closed: true } :
      body.startsWith("stängt") ? { interruption: range[0] } : range[0]) });
  }
  if (seen.size !== expected.size || !weeks) throw new Error("Incomplete Ljungby holiday dates");
  for (const event of [...events, ...weeks].filter(item => item.date >= today)) {
    const { date, start = 0, end = 1440, interruption, closed } = event;
    const day = (new Date(date).getUTCDay() + 6) % 7;
    for (const group of hours) {
      const current = group.week[day];
      if (!current && !closed) continue;
      const windows = closed ? [] : current.flatMap(win => interruption ?
        [{ ...win, end: Math.min(win.end, interruption.start) }, { ...win, start: Math.max(win.start, interruption.end) }] :
        [{ ...win, start: Math.max(win.start, start), end: Math.min(win.end, end) }]).filter(win => win.start < win.end);
      addOverride(exceptions, group, date, windows);
    }
    // A general facility clock may differ from each water programme.
    notices.push({ from: date, to: date, text: event.text, url });
  }
  // This is a timed activity, not admission, general hours or a lap closure.
  const activity = wibitProgramme($, today) ?? priorNotices.filter(notice => notice.from === notice.to &&
    notice.from >= today && notice.url === url && /^(?:2026-12-(?:21|26|27|28|29|30)|2027-01-02)$/u.test(notice.from) &&
    /^Wibit-hinderbanan i stora bassängen är öppen kl[.] \d{1,2}[.:]\d{2}–\d{1,2}[.:]\d{2}[.]$/u.test(notice.text));
  notices.push(...activity);
  return true;
}
