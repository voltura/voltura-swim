// Lyngby renovation status from the operator's hours page.
import { load } from "cheerio";
import { fetchNordicSource, tryNordicSource } from "./nordic-source-resilience.mjs";

const closureFrom = "2026-12-10";
const closureThrough = "2027-07-31";
const normalized = value => value.replace(/\s+/gu, " ").trim();
const dateIn = (source, timeZone) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));

const lyngbyId = "dk-lyngby-svoemmehal";
const hoursUrl = "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal";
export const lyngbyPoolUrl = id => id === lyngbyId ? hoursUrl : undefined;

export function parseLyngbyClosureReopening(html, source, id) {
  const today = dateIn(source, "Europe/Copenhagen");
  if (today < closureFrom || today > closureThrough) {
    throw new Error("Lyngby closure needs review for the next edition");
  }
  if (id !== lyngbyId) throw new Error("Not a Lyngby pool");
  const $ = load(html);
  if (source.url !== hoursUrl || $("link[rel=canonical]").attr("href") !== hoursUrl ||
      normalized($("main h1").text()) !== "Åbningstider i Lyngby Svømmehal") {
    throw new Error("Missing Lyngby hours page");
  }
  const headings = $("main .accordion h3").toArray().map(node => normalized($(node).text()));
  const edition = headings.filter(text => text.startsWith("Lukkedage 2026/2027"));
  if (edition.length !== 1 || !edition[0].includes("lukker den 10. december 2026 grundet tagrenovering.")) {
    throw new Error("Lyngby closure notice changed — re-review");
  }
  if (!edition[0].endsWith("Svømmehallen forventes at åbne i august 2027.")) {
    throw new Error("Lyngby reopening estimate changed — re-review");
  }
  const notice = $("main .fact-box").filter((_, node) =>
    normalized($(node).find("h2").text()) === "Vigtig information om Lyngby Svømmehal");
  if (notice.length !== 1 || !/torsdag den 10\. december, er nødt til at lukke/u.test(normalized(notice.text()))) {
    throw new Error("Lyngby early closure notice changed — re-review");
  }
  return {
    status: {
      id, state: "closed", closedFrom: closureFrom, expectedReopening: "2027-08",
      reason: "Operational problems brought forward the roof renovation closure. Reopening is expected in August 2027.",
      hours: "unknown — the operator has yet to publish a reopening timetable.",
      sources: [source],
      notes: ["The operator gives a reopening month. Check for a confirmed date and timetable."],
    },
  };
}

export const lyngbyPool = {
  id: lyngbyId,
  url: hoursUrl,
  parse(html, source, id) {
    const { status } = parseLyngbyClosureReopening(html, source, id);
    return {
      hours: [],
      closure: {
        text: "Lukket siden 10. december 2026. Driftsproblemer fremrykkede lukningen for tagrenovering. Genåbning forventes i august 2027.",
        url: source.url,
        from: status.closedFrom,
        // The estimate gives a month. The app should show unknown hours
        // from the start of that month until the operator confirms opening.
        to: closureThrough,
      },
    };
  },
};

// ------------------------------------------------- Registry + batch runner
// The registry is the wiring surface: one entry per venue with its
// catalogue id, source URL and parser.
export const gapfillRound5Venues = [
  { id: "dk-lyngby-svoemmehal", urls: [lyngbyPoolUrl("dk-lyngby-svoemmehal")], parse: parseLyngbyClosureReopening },
];

export async function refreshDanishGapfillRound5Status({
  venues = gapfillRound5Venues,
  download = fetchNordicSource,
  prior = new Map(),
  now = new Date(),
  report = console.warn,
} = {}) {
  const failures = new Map();
  const updated = new Map();
  const checkedAt = now.toISOString();
  for (const venue of venues) {
    const value = await tryNordicSource(`${venue.id} · ${venue.urls.join(" + ")}`, async () => {
      const htmls = [];
      for (const url of venue.urls) htmls.push(await download(url));
      const input = htmls.length === 1 ? htmls[0] : htmls;
      return venue.parse(input, { url: venue.urls[0], checkedAt }, venue.id);
    }, { report, failures });
    if (value !== undefined) {
      updated.set(venue.id, { ...value, sources: { status: { url: venue.urls[0], checkedAt } } });
    }
  }
  const merged = new Map(prior);
  for (const [id, section] of updated) merged.set(id, section);
  return { updated, merged, failures, refreshed: updated.size };
}
