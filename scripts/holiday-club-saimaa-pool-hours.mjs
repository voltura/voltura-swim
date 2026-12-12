import { load } from "cheerio";

export const saimaaId = "fi-saimaan-rauhan-kylpyla";
export const saimaaUrl = "https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/saimaan-rauha/kylpyla-ja-hoidot/";
const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const from = "2026-12-10";
const ordinaryTo = "2026-12-23";
const holidayFrom = "2026-12-24";
const holidayTo = "2027-01-02";
const resumeFrom = "2027-01-03";
const resumeTo = "2027-01-31"; // review gate, not a published end date
const normalize = value => value.replace(/\s+/gu, " ").trim();

export function parseSaimaaPool(html, source, id) {
  const instant = new Date(source.checkedAt);
  const day = Number.isFinite(instant.getTime()) ? localDate.format(instant) : "";
  if (id !== saimaaId || source.url !== saimaaUrl || day < from || day > resumeTo) {
    throw new Error("Saimaa holiday edition requires review");
  }
  const $ = load(html);
  const exact = (nodes, text) => nodes.filter((_, node) => normalize($(node).text()) === text);
  const heading = exact($("h3"), "Kylpylän aukioloajat");
  if (exact($("h1"), "Saimaan Rauhan kylpylä ja hoidot").length !== 1 || heading.length !== 1 ||
      normalize(heading.next("p").text()) !== "Allasosasto ja saunamaailma suljetaan 30 minuuttia ennen kylpylän sulkeutumisaikaa. Pidätämme oikeudet muutoksiin.") {
    throw new Error("Saimaa venue or pool exit needs review");
  }
  const content = heading.closest(".editor-content-wrap").find(".accordion-inner");
  const matches = (label, rows) => {
    const field = exact(content.children("p"), label);
    const list = field.next("ul").children("li").toArray().map(node => normalize($(node).text()));
    return field.length === 1 && list.length === rows.length && rows.every((row, i) => row === list[i]);
  };
  if (!matches("Kylpylän aukioloajat 23.12. asti ja 3.1. alkaen", ["Ma–to 12–20", "Pe 12–21", "La 10–21", "Su 10–18"]) ||
      !matches("Kylpylän aukioloajat 24.12.–2.1.", ["Ma-su 10–21"])) {
    throw new Error("Saimaa public water park timetable needs review");
  }
  const hours = (validFrom, validTo, pairs) => ({
    label: "Kylpylän altaat", kind: "swim", validFrom, validTo, notes: [], source,
    week: pairs.map(([start, close]) => [{ start: start * 60, end: close * 60 - 30 }]),
  });
  // These are pool occupancy hours, not a published last-admission cutoff.
  const ordinary = [...Array(4).fill([12, 20]), [12, 21], [10, 21], [10, 18]];
  return { hours: [
    hours(from, ordinaryTo, ordinary),
    hours(holidayFrom, holidayTo, Array(7).fill([10, 21])),
    hours(resumeFrom, resumeTo, ordinary),
  ], exceptions: [{ from: "2027-01-06", to: "2027-01-06", kind: "swim", unconfirmed: true }] };
}

export const saimaaPool = { id: saimaaId, url: saimaaUrl, parse: parseSaimaaPool };
