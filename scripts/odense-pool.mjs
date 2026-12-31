import { load } from "cheerio";

const days = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];
const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const iso = date => date.toISOString().slice(0, 10);
const pushDays = (date, offset) => new Date(date.getTime() + offset * 86400000);

export function parseOdensePool(html, source) {
  const $ = load(html);
  const harbour=source.url==="https://odense-idraetspark.dk/aabningstider-og-info/odense-havnebad";
  if(harbour){
    const clean=node=>$(node).text().replace(/\s+/gu," ").trim();
    if($("h1").length!==1||clean($("h1"))!=="Odense Havnebad"||
       $("p").filter((_,node)=>clean(node)==="Adresse: Gamle Havnekaj 3 (se kort)").length!==1)
      throw Error("Wrong Odense Harbour public calendar");
  }
  const calendar = $("#openinghour #week-carousel");
  const weeks = calendar.find(".carousel-inner > .item").toArray();
  if (!weeks.length || !$(weeks[0]).hasClass("active")) throw new Error("Missing current Odense calendar week");
  const today = new Date(localDate.format(new Date(source.checkedAt)) + "T00:00:00Z");
  const monday = pushDays(today, -(today.getUTCDay() + 6) % 7);
  return weeks.slice(0, 3).map((element, index) => {
    const first = pushDays(monday, index * 7);
    const rows = $(element).find(".opening-hours > .open-hours-day").toArray();
    if (rows.length !== 7) throw new Error("Incomplete Odense opening hours");
    const week = rows.map((row, weekday) => {
      const current = $(row);
      const [, month, day] = iso(pushDays(first, weekday)).split("-");
      const value = current.find(".pull-right").text().replace(/\s+/gu, " ").trim();
      current.find(".pull-right").remove();
      if (current.text().replace(/\s+/gu, " ").trim() !== `${days[weekday]} (${day}/${month})`) {
        throw new Error("Unexpected date in Odense opening hours");
      }
      if (value === "Lukket") return [];
      const times = /(\d{2}):([0-5]\d)\s*[-–]\s*(\d{2}):([0-5]\d)/gu;
      const intervals = [];
      if (value.replace(times, "").trim()) throw new Error("Unexpected Odense hours text");
      for (const [, startHour, startMinute, endHour, endMinute] of value.matchAll(times)) {
        const start = Number(startHour) * 60 + Number(startMinute);
        const end = Number(endHour) * 60 + Number(endMinute);
        if (start >= end || end > 1440 || intervals.at(-1)?.end > start) throw new Error("Invalid Odense interval");
        intervals.push({ start, end });
      }
      if (!intervals.length) throw new Error("Missing Odense hours");
      return intervals;
    });
    return { label: "Offentlig svømning", kind: "swim", week, validFrom: iso(first), validTo: iso(pushDays(first, 6)),
      notes: harbour?["Planlagte åbningstider ifølge den officielle kalender; aktuel drift er ikke bekræftet."]:[],
      ...(harbour&&{facilityOnly:true}), source };
  });
}
