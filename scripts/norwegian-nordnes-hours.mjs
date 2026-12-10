import { load } from "cheerio";

export const nordnesId = "no-nordnes-sjobad";
export const nordnesUrl = "https://nordnessjobad.no/apningstider/";
export const nordnesSeasonUrl = "https://nordnessjobad.no/";
export const nordnesEventUrl = "https://nordnessjobad.no/arrangementer/julebadet-2026/";
const from = "2026-12-10";
const to = "2027-01-31";
const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const normalize = value => value.replace(/\s+/gu, " ").trim();
const rows = [
  ["Mandag", "STENGT"], ["Tirsdag", "07:00 - 13:00"], ["Onsdag", "16:00 - 21:00"],
  ["Torsdag", "16:00 - 21:00"], ["Fredag", "STENGT"], ["Lørdag", "10:00 - 15:00"], ["Søndag", "STENGT"],
];

export function parseNordnesHours(html, source, id, seasonHtml) {
  const instant = new Date(source.checkedAt);
  const local = Number.isFinite(instant.getTime()) ? localDay.format(instant) : "";
  if (id !== nordnesId || source.url !== nordnesUrl || local < from || local > to) {
    throw new Error("Nordnes winter edition needs re-review");
  }
  const $ = load(html);
  const exact = (selector, value) => $(selector).filter((_, node) => normalize($(node).text()) === value);
  const standard = exact("table h3", "Standard åpningstider");
  const special = exact("table h3", "Spesielle åpningstider");
  const actual = standard.closest("table").find("tbody tr").toArray().map(row =>
    $(row).children("td").toArray().map(cell => normalize($(cell).text())));
  const event = exact("figcaption h3", "Julebadet 2026");
  if (standard.length !== 1 || special.length !== 1 || special.closest("table").find("tbody tr").length ||
      actual.length !== rows.length || actual.some((row, i) => row.length !== 2 ||
        row.some((field, j) => field !== rows[i][j])) ||
      event.length !== 1 || event.closest("figure").children("a").attr("href") !== "/arrangementer/julebadet-2026/" ||
      !event.siblings("ul").children("li").toArray().some(node =>
        normalize($(node).text()) === "Tid: Torsdag 24. desember 2026 09:00 - 12:00")) {
    throw new Error("Nordnes public winter table or event listing changed; re-review");
  }
  const home = load(seasonHtml ?? "");
  const banner = home("h1").filter((_, node) => normalize(home(node).text()) === "Vinterbadingen på Nordnes Sjøbad");
  if (banner.length !== 1 || normalize(banner.next("h2").text()) !== "Frem til 19.desember, og åpner igjen 2.januar") {
    throw new Error("Nordnes operator winter break notice changed; re-review");
  }

  return {
    hours: [{
      label: "Vinterbading", kind: "swim", validFrom: from, validTo: to, source,
      notes: ["Ordinære åpningstider. Sjekk driftsstatus og badeforhold hos Nordnes Sjøbad."],
      week: [[], [{ start: 420, end: 780 }], [{ start: 960, end: 1260 }],
        [{ start: 960, end: 1260 }], [], [{ start: 600, end: 900 }], []],
    }],
    exceptions: [
      { from: "2026-12-20", to: "2026-12-23", kind: "swim", intervals: [] },
      // Separately ticketed; do not make a public walk-up claim either way.
      { from: "2026-12-24", to: "2026-12-24", kind: "swim", unconfirmed: true },
      { from: "2026-12-25", to: "2027-01-01", kind: "swim", intervals: [] },
    ],
  };
}

export const nordnesPool = {
  id: nordnesId, url: actual => actual === nordnesId ? nordnesUrl : undefined,
  parse: parseNordnesHours, extraUrl: nordnesSeasonUrl, through: to,
};
