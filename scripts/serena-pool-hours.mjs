// Vesipuisto Serena (Espoo), Puuharyhmä's year-round indoor/outdoor
// water park. Serena does NOT run the Aspro "page-opening-hours"
// template Puuhamaa/Visulahti use (scripts/puuharyhma-seasonal-pool-
// hours.mjs): serena.fi is the custom "serenafi" WordPress theme, the
// hours page uses template "page-opening-hours-water", and
// /wp-json/vis/v1/opening-hours/ is 404 there. Its calendar script
// (opening-hours-water.min.js, checked 2026-12-12) fetches
// GET /wp-json/water/v1/opening-hours-water/ (extraUrl, no lang
// parameter): contiguous {title,start,end,color} ranges, DD/MM/YYYY,
// covering 2025-12-26..2027-10-31 with no gaps. Title is unreliable
// ("Opened" also titles grey closed ranges, as at Visulahti); colour
// is the state, pinned by the page legend + season text:
//   #0098c8 blue   open 11-19 ("Avoinna: 11:00-19:00")
//   #fee700 yellow open 11-20 ("Avoinna: 11:00-20:00", July)
//   #a8a8a8 grey   closed ("Harmaa taustaväri = vesipuisto suljettu")
//   #dd3333 red    K-20 paid event, closed to the general public
// White/no range = hours not yet published (page legend), so the
// edition ends at the calendar's last day, 2027-10-31; after that
// (and on any text/calendar change) the parser throws and last-good
// is retained. The parser pins BOTH sources: exact legend/season
// lines on the Finnish page, and the exact ranges those lines state
// (Christmas, winter holidays, Easter, K-20 weekend, both maintenance
// breaks, summer blocks, autumn holidays) in the calendar. Remaining
// ranges (weekend opening, grey weekdays) are derived from colour
// only, never from title.
//
// Swim ends 15 minutes before park closing (indoor pools and sauna
// section; slides/outdoor pools close 30 minutes before — noted, not
// a separate programme). No last-entry time is published: in summer
// the ticket office closes 1 h before closing but tickets are then
// sold in the shop, so no entry programme is invented. Admission is
// the park day ticket/wristband for everyone entering; no booking is
// required ("Serena-retkeä ei tarvitse varata etukäteen").
import { load } from "cheerio";
import { dateIn, hoursEntry, mainLines, normalized, weekdayOf } from "./finnish-pool-hours-shared.mjs";

const ID = "fi-vesipuisto-serena";
const URL = "https://serena.fi/vesipuisto/vesipuiston-aukioloajat/";
const EXTRA_URL = "https://serena.fi/wp-json/water/v1/opening-hours-water/";
const reviewedFrom = "2026-12-12";
const through = "2027-10-31"; // last published calendar day

const fail = what => { throw new Error(`Serena timetable changed: ${what}`); };

// Exact main-content lines carrying legend, seasons and closing
// rules (Finnish page, checked 2026-12-12). Each exactly once; any
// other line mentioning a year or open/closed state is a competing
// notice and throws.
const lines = [
  "Avoinna: 11:00-19:00",
  "Suljettu",
  "Avoinna: 11:00-20:00",
  "Pääsymaksullinen K-20 tapahtuma*",
  "Serena-retkeä ei tarvitse varata etukäteen! Voit kuitenkin ostaa lippusi nettikaupasta ennakkoon.",
  "Tarkistathan päiväkohtaiset aukioloajat ennen vierailuasi. Muutokset aukioloaikoihin ovat mahdollisia.",
  "Valkoinen taustaväri = aukioloaikoja ei ole vielä julkaistu kyseiselle ajalle.",
  "Harmaa taustaväri = vesipuisto suljettu.",
  "Vesipuisto avoinna:",
  "Talvi-kevätkausi 2026-2027:",
  "Avoinna viikonloppuisin la-su klo 11-19. Poikkeukset alla:",
  "Lomasesonkeina avoinna laajennetusti:",
  "Joululomat 26.12.26-6.1.27: avoinna joka päivä klo 11-19",
  "Talvilomaviikot 8-9: avoinna joka päivä 20.2.-7.3.27 klo 11-19",
  "Pääsiäinen: avoinna joka päivä pe-ma 26.–29.3.27 klo 11-19",
  "*Erillismaksullinen K-20 tapahtuma 12.-13.3.27. Tarkemmat tiedot:",
  "Pe 12.3. Hard Paradise https://hardparadise.fi/",
  "La 13.3. Waterland https://waterland.fi/",
  "Vesipuisto ei avoinna muulle yleisölle la-su 13.-14.3.27.",
  "Kevätkausi päättyy su 2.5.27. Huoltotauko 3.5.-4.6.27: vesipuisto suljettu",
  "Kesäkausi alkaa la 5.6.",
  "Avoinna 5.-30.6. joka päivä klo 11-19",
  "Avoinna 1.7.-1.8. joka päivä klo 11-20",
  "Avoinna 2.-15.8. joka päivä klo 11-19",
  "Kesäkausi päättyy su 15.8.27. Huoltotauko 16.8.-15.10.27",
  "Syyskausi alkaa la 16.10.27",
  "Syyslomat: avoinna päivittäin 16.-24.10.27 klo 11-19",
  "Tämän jälkeen avoinna viikonloppuisin la-su klo 11-19",
  "Hiihtokeskus on avoinna oman aukiolokalenterinsa mukaisesti. Ravintolapisteiden aukiolosta lisätietoa ravintolat-osiosta. Altaiden ja liukumäkien aukiolotiedot löytyvät kalenterin alta.",
  "Kesäkaudella (kesä-elokuu) lipunmyynti avautuu 15 min ennen puiston avautumista ja suljetaan 1 h ennen puiston sulkemista. Tämän jälkeen voit vielä ostaa lipun myymälästä.",
  "Liukumäet sekä vesipuiston ulkoaltaat suljetaan 30 minuuttia ennen puiston sulkemista.",
  "Sisäaltaat ja saunaosasto suljetaan 15 minuuttia ennen puiston sulkemista.",
  "Vesipuistosta tulee poistua viimeistään sulkemisaikaan.",
  "Sisä- ja ulkovesipuisto ovat kummatkin avoinna kesäkaudella.",
];
const chrome = ["Vesipuiston aukioloajat", "Serena", "Vesipuisto"];

// Colour → park interval [start,end] minutes, or null = not open to
// the general public. Any other colour/title throws.
const colours = new Map([
  ["#0098c8", [660, 1140]], // blue, 11-19
  ["#fee700", [660, 1200]], // yellow, 11-20
  ["#a8a8a8", null], // grey, closed
  ["#dd3333", null], // red, K-20 event only
]);

// Ranges the pinned season text states explicitly: [from,to,colour].
// The calendar must contain each exactly; derivation below may not
// silently contradict the text.
const stated = [
  ["2026-12-26", "2027-01-06", "#0098c8"], // Christmas holidays daily
  ["2027-02-20", "2027-03-07", "#0098c8"], // winter holiday weeks 8-9
  ["2027-03-12", "2027-03-13", "#dd3333"], // K-20 event, not public
  ["2027-03-26", "2027-03-29", "#0098c8"], // Easter Fri-Mon
  ["2027-05-03", "2027-06-04", "#a8a8a8"], // spring maintenance break
  ["2027-06-05", "2027-06-30", "#0098c8"], // summer 11-19
  ["2027-07-01", "2027-08-01", "#fee700"], // summer 11-20
  ["2027-08-02", "2027-08-15", "#0098c8"], // summer 11-19
  ["2027-08-16", "2027-10-15", "#a8a8a8"], // autumn maintenance break
  ["2027-10-16", "2027-10-24", "#0098c8"], // autumn holidays daily
];

const notes = [
  "Avoinna kausittain: talvi-kevät- ja syyskaudella viikonloppuisin klo 11–19 ja lomasesonkeina päivittäin; kesäkaudella 5.6.–15.8.2027 päivittäin (1.7.–1.8. klo 11–20, muuten klo 11–19). Huoltotauot 3.5.–4.6. ja 16.8.–15.10.2027 suljettu. Tarkista päiväkohtaiset aukioloajat aukiolokalenterista.",
  "Sisäaltaat ja saunaosasto suljetaan 15 minuuttia, liukumäet ja ulkoaltaat 30 minuuttia ennen puiston sulkemista. Viimeistä sisäänpääsyaikaa ei ole julkaistu; kesäkaudella lipunmyynti suljetaan 1 h ennen sulkemista, minkä jälkeen lipun voi ostaa myymälästä.",
  "Sisäänpääsy vain puiston lipulla/rannekkeella; ennakkovarausta ei tarvita.",
];

// REST calendar dates are DD/MM/YYYY. Returns ISO or throws.
function restDate(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/u.exec(value ?? "");
  if (!match) fail(`calendar date ${value}`);
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  const round = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(round.getTime()) || round.toISOString().slice(0, 10) !== iso) {
    fail(`calendar date ${value}`);
  }
  return iso;
}

const shiftDay = (iso, days) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86400000)
  .toISOString().slice(0, 10);

export function parseSerenaPool(html, source, id, extraJson) {
  if (id !== ID) fail(`not Serena (${id})`);
  const today = dateIn(source);
  if (today < reviewedFrom || today > through) {
    fail(`edition ${reviewedFrom}..${through}, checked ${today} — re-review the next season`);
  }
  if (source?.url !== URL) fail("source URL");

  // Page identity: serenafi opening-hours-water template, canonical,
  // title, one h1, calendar container the script fills.
  const $ = load(html ?? "");
  $("[hidden],[aria-hidden=true i],template,script,style").remove();
  const canonical = $('link[rel="canonical"]');
  if (canonical.length !== 1 || canonical.attr("href") !== URL) fail("canonical");
  if (normalized($("title").text()) !== "Vesipuiston aukioloajat - Serena") fail("title");
  if ($("h1").length !== 1 || normalized($("h1").text()) !== "Vesipuiston aukioloajat") fail("h1");
  if (!($("body").attr("class") ?? "").includes("page-template-page-opening-hours-water")) fail("template");
  if ($("#calendar-days-water").length !== 1) fail("calendar container");

  const pageLines = mainLines(html);
  for (const wanted of lines) {
    if (pageLines.filter(line => line === wanted).length !== 1) fail(`line: ${wanted}`);
  }
  const pinned = new Set(lines);
  for (const line of pageLines) {
    if (pinned.has(line) || chrome.includes(line)) continue;
    if (/\b20\d{2}\b|avoinna|suljettu|aukioloaika|aukioloaikoihin|aukioloajat/iu.test(line)) fail(`competing line: ${line}`);
  }

  // Calendar: shape-check every entry, require sorted contiguous
  // coverage ending exactly at the edition end (a gap is unpublished
  // hours, never guessed closed/open), and require every range the
  // season text states.
  let calendar;
  try { calendar = JSON.parse(extraJson ?? ""); } catch { fail("calendar JSON"); }
  if (!Array.isArray(calendar) || !calendar.length) fail("calendar shape");
  const ranges = calendar.map(entry => {
    if (!entry || typeof entry !== "object") fail("calendar entry");
    if (!["Opened", "Waterland Festival"].includes(entry.title)) fail(`calendar title ${entry.title}`);
    const colour = String(entry.color ?? "").toLowerCase();
    if (!colours.has(colour)) fail(`calendar colour ${entry.color}`);
    if ((colour === "#dd3333") !== (entry.title === "Waterland Festival")) {
      fail(`calendar title/colour ${entry.title} ${entry.color}`);
    }
    const from = restDate(entry.start);
    const to = restDate(entry.end);
    if (from > to) fail(`calendar range ${entry.start}..${entry.end}`);
    return { from, to, colour };
  });
  for (let i = 1; i < ranges.length; i++) {
    if (ranges[i].from !== shiftDay(ranges[i - 1].to, 1)) {
      fail(`calendar gap/overlap at ${ranges[i - 1].to}..${ranges[i].from}`);
    }
  }
  if (ranges[0].from > reviewedFrom) fail(`calendar starts ${ranges[0].from}`);
  if (ranges.at(-1).to !== through) fail(`calendar ends ${ranges.at(-1).to}, edition through ${through}`);
  for (const [from, to, colour] of stated) {
    if (!ranges.some(r => r.from === from && r.to === to && r.colour === colour)) {
      fail(`stated range ${from}..${to} ${colour} not in calendar`);
    }
  }
  // K-20 weekend: Sunday 14.3.2027 is closed to the public too
  // (grey range starts that day); never derive it open.
  const k20Sunday = ranges.find(r => r.from <= "2027-03-14" && "2027-03-14" <= r.to);
  if (!k20Sunday || colours.get(k20Sunday.colour)) fail("14.3.2027 must be closed to the public");

  // Derive programmes from open ranges on/after the review date.
  // A range's week pattern is the weekdays occurring in it (exact
  // inside its validity window). Adjacent same-pattern, same-hours
  // ranges merge across closed ranges only when no gap day falls on
  // a pattern weekday — so winter weekends become one Sat-Sun
  // programme, split by holiday blocks and the K-20 weekend, and a
  // closed pattern day can never be merged over.
  const programmes = [];
  for (const range of ranges) {
    const interval = colours.get(range.colour);
    if (!interval || range.to < reviewedFrom) continue;
    const from = range.from < reviewedFrom ? reviewedFrom : range.from;
    const days = new Set();
    for (let day = from; day <= range.to; day = shiftDay(day, 1)) days.add(weekdayOf(day));
    const pattern = [...days].sort((a, b) => a - b).join(",");
    const swim = { start: interval[0], end: interval[1] - 15 };
    const last = programmes.at(-1);
    let merge = false;
    if (last && last.pattern === pattern && last.swim.start === swim.start && last.swim.end === swim.end) {
      merge = true;
      for (let day = shiftDay(last.to, 1); day < from; day = shiftDay(day, 1)) {
        const gap = ranges.find(r => r.from <= day && day <= r.to);
        if (!gap || colours.get(gap.colour) || days.has(weekdayOf(day))) { merge = false; break; }
      }
    }
    if (merge) last.to = range.to;
    else programmes.push({ from, to: range.to, pattern, days, swim });
  }
  if (!programmes.length) fail("no open programmes derived");

  return {
    hours: programmes.map(p => ({
      ...hoursEntry("Vesipuisto", "swim",
        Array.from({ length: 7 }, (_, day) => (p.days.has(day) ? [p.swim] : [])),
        p.from, p.to, source),
      facilityOnly: true,
      notes,
    })),
    exceptions: [],
  };
}

// Registry entry (spread into finnishPools).
export const serenaPool = { id: ID, url: URL, extraUrl: EXTRA_URL, parse: parseSerenaPool };
