import {load} from "cheerio";
import {normal} from "./stockholm.mjs";
import {addDays} from "../src/availability.ts";
import {clockRanges} from "./swedish-timetable.mjs";

export const pepparrotsRehabUrl =
  "https://enkoping.se/underwebbar/pepparrotsbadet/bad-och-event/bassanger/rehabbassangen.html";
const title = "Rehabbassängens tider för allmänheten";

export function pepparrotsRehabSchedule(html, prior, today, stamp) {
  const recover = () => prior?.schedules?.find(s => s.url === pepparrotsRehabUrl && s.to >= today);
  if (!html) return recover();
  const $ = load(html);
  const identity = $("main h1").filter((_, node) => /^Rehabbassängen$/iu.test(normal($(node).text())));
  const exactScope = $("main h2, main h3").filter((_, node) => /^(?:Öppettider för allmänheten|Tider för träning och motion)$/iu.test(normal($(node).text())));
  const cards = $("main li > article").filter((_, node) => /^Pepparrotsbadet \/ Rehabbassäng$/iu.test(
    normal($(node).children("div").last().text())));
  if (identity.length !== 1 || exactScope.length !== 1 || !cards.length || cards.length > 400) return recover();
  const windows = new Map(), limit = addDays(today,90);
  for (const node of cards.toArray()) {
    const card = $(node), times = card.children("div").first().find("time");
    const values = times.toArray().map(el => normal($(el).text()));
    if (times.length !== 3 || !values.every((value,i) => value === times.eq(i).attr("datetime"))) return recover();
    const [date, from, to] = values;
    if (!/^\d{4}-\d\d-\d\d$/u.test(date) || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0,10) !== date || !/^\d\d:\d\d$/u.test(from) || !/^\d\d:\d\d$/u.test(to)) return recover();
    const items = clockRanges(from+"–"+to);
    if (items?.length !== 1) return recover();
    const programme = normal(card.find("h3").text());
    const audience = normal(card.find("p.activity").text());
    if (date < today || date > limit || programme !== "Allmänhetens simning" || audience !== "Allmänhetens tider") continue;
    const [interval] = items;
    windows.set(date+":"+interval.start+":"+interval.end,{date,...interval,publicLanes:null,activities:["Allmänhetens tider"]});
  }
  const dated=[...windows.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
  if (!dated.length) return { title, url:pepparrotsRehabUrl }; // Confirmed schedule with no unrestricted public rows.
  return {title,url:pepparrotsRehabUrl,from:dated[0].date,to:dated.at(-1).date,checkedAt:stamp,windows:dated};
}
