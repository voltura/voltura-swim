import { load } from "cheerio";

const id = "no-bolgen-badebyen-drobak";
const timetable = "https://bolgenbad.no/apningstider/";
const rules = "https://bolgenbad.no/regler_retningslinjer/";
const from = "2026-12-12";
const through = "2027-01-31";
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const clean = node => node.text().replace(/\s+/gu, " ").trim();
const cutoff = "Gjestene må opp av vannet 15 minutter før badets stengetid.";

function inspect(html, url, title, heading) {
  const $ = load(html ?? "");
  $("script,style,noscript,template,nav,footer,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, el) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(el.attribs.style)).remove();
  const canonical = $('link[rel="canonical"]');
  if (canonical.length !== 1 || canonical.attr("href") !== url || clean($("title")) !== title ||
      $("main").length !== 1 || $("main h1").length !== 1 || clean($("main h1")) !== heading ||
      $("meta[http-equiv=refresh i]").length) throw Error("Unexpected Bølgen page");
  $("main br").replaceWith(" ");
  return $;
}

// The operator prints closing time for the building. Only the pool column
// is relevant here. The rules require swimmers to leave the water 15 min earlier.
function swim(span) {
  const [start, end] = span.split(/\s*[-–]\s*/u).map(time => {
    const [hour, minute] = time.split(".").map(Number);
    return hour * 60 + minute;
  });
  return [{ start, end: end - 15 }];
}

const christmas = [
  ["Lille julaften", "09.00-15.00", "2026-12-23"],
  ["Julaften", null, "2026-12-24"],
  ["1. juledag", null, "2026-12-25"],
  ["2. juledag", "09.00-18.00", "2026-12-26"],
  ["Romjul 27.-30. desember", "09.00-18.00", "2026-12-27", "2026-12-30"],
  ["Nyttårsaften", "09.00-15.00", "2026-12-31"],
  ["1. nyttårsdag", "12.00-18.00", "2027-01-01"],
];

export const bolgenPool = {
  id, url: key => key === id ? timetable : undefined, extraUrl: rules, through,
  filtersAfterExpiry: true,
  matches(facility, section) {
    return facility.id === id && facility.municipalityCode === "3214" && facility.sections.length === 1
      && section.id === id && section.website === "https://bolgenbad.no/";
  },
  parse(html, source, key, policy) {
    const checked = new Date(source?.checkedAt);
    const date = Number.isFinite(+checked) ? oslo.format(checked) : "";
    if (key !== id || source?.url !== timetable || date < from || date > through)
      throw Error("Bølgen timetable needs review");
    const $ = inspect(html, timetable, "Åpningstider | Bølgen Bad Drøbak", "Åpningstider");
    const rule = inspect(policy, rules, "Regler og retningslinjer for våre gjester - Bølgen bad & aktivitetssenter",
      "Regler og retningslinjer på Bølgen");
    const exits = rule("main li").filter((_, el) => /opp av vannet/iu.test(clean(rule(el))));
    if (exits.length !== 1 || clean(exits) !== cutoff) throw Error("Bølgen pool exit rule changed");

    const heading = $("main h2").filter((_, el) => clean($(el)) === "Åpningstider Bølgen bad");
    const times = clean(heading.next(".textwidget"));
    const match = /^Man, ons og fre: (08\.00-21\.00) Tirs og tors: (06\.15 – 21\.00) Lør-, søn- og helligdag: (09\.00 – 18\.00)$/u.exec(times);
    if (heading.length !== 1 || !match) throw Error("Bølgen pool week changed");
    const week = [1, 2, 1, 2, 1, 3, 3].map(index => swim(match[index]));

    const holiday = $("main p").filter((_, el) => clean($(el)) === "JULEN 2026:");
    const rows = holiday.nextAll().toArray().map(el => clean($(el)));
    if (holiday.length !== 1 || rows.length !== christmas.length) throw Error("Bølgen Christmas programme changed");
    const other = $("main").clone();
    other.find("p").filter((_, el) => clean($(el)) === "JULEN 2026:").nextAll().remove();
    if (/stengt|stenger|vedlikehold|desember|januar/iu.test(clean(other)
      .replace("17. mai: Stengt", "").replace("når kafeen er stengt.", "")))
      throw Error("Bølgen operating notice needs review");
    const exceptions = christmas.map(([label, span, start, end = start], i) => {
      const expected = label + (span ? ": Bad: " + span : ": Stengt");
      const poolText = rows[i].replace(/\. Trening: \d\d\.\d\d-\d\d\.\d\d\. Kafé: \d\d\.\d\d-\d\d\.\d\d$/u, "");
      if (poolText !== expected)
        throw Error("Bølgen Christmas hours changed for " + label);
      return { kind: "swim", from: start, to: end, intervals: span ? swim(span) : [] };
    });
    const period = { validFrom: from, validTo: through, source };
    return {
      hours: [
        { ...period, kind: "swim", label: "Bølgen bad", week, facilityOnly: true, notes: [cutoff] },
        { ...period, kind: "entry", label: "Siste innslipp er ikke oppgitt", week: Array(7).fill(null), notes: [] },
      ],
      exceptions, hoursSupplement: { ...source, url: rules },
    };
  },
};
