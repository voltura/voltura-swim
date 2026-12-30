import { load } from "cheerio";

// The municipality's public autumn pages are current for the overlap below.
// Do not carry the existing two halls' reviewed edition past December 20,
// or extrapolate a Christmas closure, last-Saturday session or January opening.
const from = "2026-12-07";
const through = "2026-12-20";
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const base = "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/";
const clean = value => value.replace(/\s+/gu, " ").trim();

const venues = {
  ballangen: {
    name: "Ballangen svømmehall",
    rows: [
      "Mandag:",
      "kl. 16.00–18.00 (Fellesbad)",
      "kl. 18.00–20:00 (Voksenbad)*",
      "Torsdag:",
      "kl. 12.30–14.00 (Voksenbad (fra 18 år)",
      "kl. 14.00–15.00 (Honnørbad)",
      "kl. 16.00–20.00 (Fellesbad)*",
      "Fredag:",
      "kl. 12.30–14.00 (Babybad (0-2 år) (Garderobetid fra klokken 13.30-14.00. Ut av garderobe til neste økt).",
      "kl. 14.00–15.00 (Damebad m/ Aqua Aerobic)",
      "kl. 16.00–20.00 (Fellesbad)*",
      "Lørdag:",
      "Siste lørdagen i måneden kl. 10.00–13.30",
      "Garderobetid: 30 minutter før stenging.",
    ],
    week: [[[16,18]],[],[],[[16,19.5]],[[16,19.5]],[],[]],
    notes: ["For allmenn bading. Garderobetiden er de siste 30 minuttene før stenging. På torsdag og fredag er hallen oppgitt å stenge 20:00.","Månedens siste lørdag er oppgitt som 10:00–13:30. Sjekk operatøren for den konkrete datoen."],
  },
  bjerkvik: {
    name: "Bjerkvik svømmehall",
    rows: [
      "Tirsdag og torsdag:",
      "17.00–19.00 Fellesbad",
      "19.00–21.00 Voksensvømming (fra 16 år)",
    ],
    week: [[],[[17,19]],[],[[17,19]],[],[],[]],
    notes: ["Badetiden er én time. Voksensvømming fra 16 år foregår separat fra 19:00 til 21:00 på tirsdag og torsdag."],
  },
  narvik: {
    name: "Narvik svømmehall",
    rows: [
      "Mandag: 17.00–19.30 (fellesbad) 19.30 - 21.00 (voksensvøm, siste innslipp 20.00)",
      "Tirsdag: 07.00-08.30 (morgenbad). 17.00–21.00 (lekedag, siste innslipp 20.00).",
      "Onsdag: 17.00–19.30 (fellesbad) 19.30 - 21.00 (voksensvøm, siste innslipp 20.00)",
      "Torsdag: 07.00-08.30 (morgenbad). 17.00–21.00 (voksensvømming, siste innslipp 20.00).",
      "Fredag: 15.30-17.00 (babybad). 17.00–19.30 (fellesbad) 19.30 - 21.00 (voksensvøm, siste innslipp 20.00)",
    ],
    week: [[[17,19.5]],[[7,8.5]],[[17,19.5]],[[7,8.5]],[[17,19.5]],[],[]],
    notes: ["Badetiden er én time. Siste innslipp kl. 20:00 gjelder særøktene med voksensvømming (mandag, onsdag, torsdag og fredag) eller lekedag for barn og unge (tirsdag), ikke fellesbad eller morgenbad."],
  },
};

export const narvikPools = Object.entries(venues).map(([slug, venue]) => {
  const id = `no-${slug}-svommehall`;
  const url = `${base}${slug}-svommehall/`;
  return { id, url: candidate => candidate === id ? url : undefined, through, parse(html, source, candidate) {
    const checkedAt = new Date(source?.checkedAt);
    const day = Number.isFinite(checkedAt.getTime()) ? oslo.format(checkedAt) : "";
    if (candidate !== id || source?.url !== url || day < from || day > through) {
      throw new Error("Narvik municipality timetable needs review for this edition");
    }
    const $ = load(html);
    $("main [hidden], main [aria-hidden=true], main template, main script, main style").remove();
    const main = $("main");
    const headings = main.find("h2").filter((_, node) => clean($(node).text()) === "Åpningstider:");
    const list = headings.next("ul");
    // Match the exact pool, schedule and activity/cutoff labels with one
    // scoped list. Flatten nested weekday rows without joining their times.
    const rows = list.find("li").map((_, node) => {
      const row = $(node).clone();
      row.find("ul").remove();
      const value = clean(row.text());
      if (value && !/^(?:Fellesbad|Voksensvømming|Morgenbad|Babybad|Lekdag) refererer til /u.test(value)) return value;
      return null;
    }).get();
    const publicDefinition = clean(list.text()).includes("Fellesbad refererer til åpne badetider hvor alle aldersgrupper");
    const oneHour = slug === "ballangen" || clean(main.text()).includes("Badetiden er 1 time.");
    const unexpectedDateNotice = main.find("p, li, h2, h3, aside, [role=alert]").toArray().some(node =>
      /\b(?:juleåpningstider|juleferien|romjula|romjulen|julaften|nyttårsaften|midlertidig stengt|stengt inntil videre|avvikende åpningstider)\b/iu.test(clean($(node).text())));
    if (main.length !== 1 || main.find("h1").length !== 1 || clean(main.find("h1").text()) !== venue.name ||
        headings.length !== 1 || list.length !== 1 || !publicDefinition || !oneHour || unexpectedDateNotice ||
        rows.length !== venue.rows.length || rows.some((row, i) => row !== venue.rows[i])) {
      throw new Error("Narvik municipality public swim programme changed; re-review");
    }

    // Only public activities are actionable in the planner. Ballangen's
    // evening building closing is 20:00, with changing-room time from
    // 19:30. Monday's 18:00 is instead an activity change.
    const week = venue.week.map(periods => periods.map(([start, end]) => ({ start: start * 60, end: end * 60 })));
    return {
      hours: [{ label: "Publikumsbading", kind: "swim", facilityOnly: true, week, validFrom: from, validTo: through, source, notes: [...venue.notes] }],
      exceptions: [],
    };
  }};
});
