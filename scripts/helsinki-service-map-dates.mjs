import { load } from "cheerio";

export const normalizeServiceMap = value => value.replace(/\s+/gu, " ").trim();

export function visibleServiceMap(html) {
  const page = load(html);
  page("script,style,noscript,template,svg,[hidden],[inert],[aria-hidden=true i]").remove();
  page("[style]").filter((_, node) =>
    /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(page(node).attr("style") ?? "")).remove();
  return page;
}

// The municipal Service Map removes expired date rows while retaining the
// standing timetable. Keep the exact weekly and future dated wording;
// only an elapsed row may disappear without making the source obsolete.
export function reviewedServiceMapDates(value, weekly, dates, today) {
  if (typeof value !== "string" || !(value === weekly || value.startsWith(weekly + " ")))
    throw Error("Service Map public timetable requires review");
  let remainder = value.slice(weekly.length).trim();
  const published = new Set();
  for (const { date, text, requiredFrom } of dates) {
    if (remainder === text || remainder.startsWith(text + " ")) {
      published.add(date);
      remainder = remainder.slice(text.length).trim();
    } else if (date >= today && (!requiredFrom || today >= requiredFrom)) {
      throw Error("Service Map future date requires review");
    }
  }
  if (remainder) throw Error("Service Map date exception requires review");
  return published;
}
