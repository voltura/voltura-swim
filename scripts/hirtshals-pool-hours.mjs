import { load } from "cheerio";

const id = "dk-hirtshals-svoemmehal";
const url = "https://hiric.dk/faciliteter/svoemmehallen/";
const label = "Offentlig svømning";
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const tidy = text => text.replace(/\s+/gu, " ").trim();
const minutes = clock => {
  const [hours, mins] = clock.split(":").map(Number);
  return hours * 60 + mins;
};

function parse(html, source) {
  const $ = load(html);
  $("[hidden], [aria-hidden=true i], template, script, style").remove();
  const heading = $("h1").filter((_, node) => tidy($(node).text()) === "Svømmehal og lille saunaer");
  const schedule = heading.siblings("h4");
  const admission = tidy(heading.siblings("a").text());
  if ($('link[rel="canonical"]').attr("href") !== url || heading.length !== 1 || schedule.length !== 1 ||
      !/^SKAL DU I SVØMMEHALLEN\s*BETALER DU I DØREN VED LIVREDDEN$/u.test(admission)) {
    throw new Error("Hirtshals public swim section or admission wording changed");
  }
  schedule.find("br").replaceWith("\n");
  const [title, ...lines] = schedule.text().split("\n").map(tidy).filter(Boolean);
  const waterOut = lines.indexOf('Vi kalder "op af vandet" 10-15 før lukketid.');
  if (title !== "Åbningstider" || waterOut < 1) {
    throw new Error("Hirtshals public swim hours or water-out rule changed");
  }
  const week = Array.from({ length: 7 }, () => []);
  const published = [];
  for (const row of lines.slice(0, waterOut)) {
    const match = /^(\S+) ([01]\d:[0-5]\d|2[0-3]:[0-5]\d)\s*[-–]\s*([01]\d:[0-5]\d|2[0-3]:[0-5]\d)$/u.exec(row);
    const day = days.indexOf(match?.[1]);
    if (day < 0 || week[day].length || minutes(match[3]) - minutes(match[2]) <= 15) {
      throw new Error("Invalid Hirtshals public swim timetable row");
    }
    week[day] = [{ start: minutes(match[2]), end: minutes(match[3]) - 15 }];
    published.push(`${days[day]} ${match[2]}–${match[3]}`);
  }
  // The operator publishes a 10–15 minute range. Use its earliest
  // water-out time for planning and show the advertised hours in the note.
  return {
    hours: [{ label, kind: "swim", facilityOnly: true, week, source, notes: [
      `Hallen annoncerer ${published.join(", ")}. Der kaldes op af vandet 10–15 minutter før lukketid.`,
    ] }],
    exceptions: ["2026-12-24", "2026-12-31"].map(date => ({
      from: date, to: date, kind: "swim", label, unconfirmed: true,
    })),
  };
}

export const hirtshalsPool = { id, url, parse };
