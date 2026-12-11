import { load } from "cheerio";
import { pageLines, regularHours } from "./iceland-pool-hours-shared.mjs";

const url = "https://dalahotel.is/is/adstada-og-thjonusta/";

function parseHours(html, source) {
  const lines = pageLines(load(html));
  const at = lines.indexOf("Jarðhitalaug, Guðrúnarlaug");
  if (at < 0 || lines[at + 1] !== "Alltaf opin") {
    throw new Error("Missing always-open statement for Guðrúnarlaug");
  }
  const week = Array.from({ length: 7 }, () => [{ start: 0, end: 1440 }]);
  return {
    hours: [{ ...regularHours("Opin allan sólarhringinn", "swim", week, undefined, undefined, source),
      facilityOnly: true }],
    exceptions: [],
  };
}

export function gudrunarlaugForRefresh() {
  return { slug: "gudrunarlaug", url, parse: parseHours };
}
