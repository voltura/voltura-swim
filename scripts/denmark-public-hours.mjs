import { yearEndPool } from "./denmark-year-end-hours.mjs";
import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const label = "Offentlig svømning";
const waterOut = (minutes) => `Der kaldes op af vandet ${minutes} minutter før lukketid.`;
const holidays = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];
const unknown = holidays.map(date => ({ from: date, to: date, unconfirmed: true }));
const closed = (from, to = from) => ({ from, to, intervals: [] });
const programme = (a, b, c, d, e, f, g) => [a, b, c, d, e, f, g];
const dateRows = (from, rows, cutoff = 0) => rows.map((row, index) => {
  const date = new Date(Date.parse(from) + index * 86400000).toISOString().slice(0, 10);
  return { from: date, to: date, intervals: intervals(row, cutoff) };
});

function intervals(row, cutoff = 0) {
  if (row === null) return null;
  if (!row) return [];
  return row.split(" ").map(slot => {
    const [range, restriction] = slot.split("/");
    const [opens, closes] = range.split("-").map(clock => {
      const [hour, minute] = clock.split(":").map(Number);
      return hour * 60 + minute;
    });
    const reduction = typeof cutoff === "function" ? cutoff(opens, closes) : cutoff;
    const note = restriction === "voksen" ? "Kun for voksne" : `Aldersgrænse: ${restriction} år`;
    return { start: opens, end: closes - reduction, ...(restriction && { restricted: true, note }) };
  });
}

// Keep the evidence scoped to the swimming programme. Some operators put
// fitness, members-only and holiday opening times on the same page.
function visibleText(html) {
  const $ = load(html);
  $("script,style,noscript,svg,template,[hidden],[aria-hidden=true i]").remove();
  $("br").replaceWith(" ");
  $("p,td,th,li,h1,h2,h3,h4,strong,div,section,dd,dt").before(" ").after(" ");
  return $("body").text().replace(/\u200b/gu, "").replace(/\s+/gu, " ").trim();
}

function verify(html, evidence, url) {
  const text = visibleText(html);
  if (evidence.some(fragment => !text.includes(fragment))) {
    throw new Error(`Public swimming timetable needs re-review at ${url}`);
  }
}

async function verifyPoster(pageHtml, poster, fetchImpl) {
  const expected = new URL(poster.url);
  const $ = load(pageHtml);
  const linked = $("img[src]").toArray().some(img => {
    const url = new URL(img.attribs.src, expected);
    return url.origin === expected.origin && url.pathname === expected.pathname;
  });
  if (!linked) throw new Error("Missing reviewed swimming timetable poster: " + poster.url);
  const response = await fetchSourceResponse(poster.url, { signal: AbortSignal.timeout(12000) }, fetchImpl);
  if (response.status !== 200 || response.url !== poster.url || !response.headers.get("content-type")?.startsWith("image/")) {
    await response.body?.cancel();
    throw new Error("Could not verify swimming timetable poster: " + poster.url);
  }
  const bytes = await readSourceResponse(response, "bytes");
  if (createHash("sha256").update(bytes).digest("hex") !== poster.sha256) {
    throw new Error("Swimming timetable poster changed: " + poster.url);
  }
}

function reviewedPool(venue) {
  const {
    id, url, evidence, week, supplement, cutoff, entryCutoff, datedEntryOffset, notes = [], exceptions = unknown,
    poolLength, poolName, validTo, programmeLabel = label, additionalProgrammes = [], posters = [], unknownEntry = false,
  } = venue;
  const entryLabel = "Billetsalg";
  function project(source) {
    return {
      hours: [{
        label: programmeLabel, kind: "swim", ...(poolLength || poolName ? { ...(poolLength && { poolLength }),
          ...(poolName && { poolName }) } : { facilityOnly: true }),
        week: week.map(row => intervals(row, cutoff)), source, notes, ...(validTo && { validTo }),
      }, ...additionalProgrammes.map(({ label, poolName, week }) => ({
        label, kind: "swim", ...(poolName ? { poolName } : { facilityOnly: true }),
        week: week.map(row => intervals(row)), source, notes: [], ...(validTo && { validTo }),
      })), ...(entryCutoff ? [{
        label: entryLabel, kind: "entry", week: week.map(row => intervals(row, entryCutoff)),
        source, notes: [], ...(validTo && { validTo }),
      }] : []), ...(unknownEntry ? [{
        label: "Sidste indgang ikke bekræftet", kind: "entry", week: Array(7).fill(null), source, notes: [],
      }] : [])],
      exceptions: [
        ...exceptions.map(item => ({ label: programmeLabel, kind: "swim", ...item })),
        ...(entryCutoff ? exceptions.map(({ from, to, intervals: slots }) => ({
          from, to, label: entryLabel, kind: "entry",
          ...(slots && (!slots.length || datedEntryOffset !== undefined) ? {
            intervals: slots.map(slot => ({ ...slot, end: slot.end + datedEntryOffset })),
          } : { unconfirmed: true }),
        })) : []),
      ],
      ...((supplement || posters.length) && { hoursSupplement: { ...source, url: supplement?.url ?? posters[0].url } }),
    };
  }
  return yearEndPool({
    id,
    url,
    ...((supplement || posters.length) && {
      async extra({ fetchImpl, html }) {
        const supportingHtml = supplement ? await fetchNordicSource(supplement.url, { fetchImpl }) : undefined;
        await Promise.all(posters.map(poster => verifyPoster(poster.onSupplement ? supportingHtml : html, poster, fetchImpl)));
        return supportingHtml;
      },
    }),
    parse(html, source, facilityId, extra) {
      if (facilityId !== id || source.url !== url) throw new Error("Danish pool identity mismatch");
      verify(html, evidence, url);
      if (supplement) verify(extra, supplement.evidence, supplement.url);
      return project(source);
    },
  }, project, verifyPoster);
}

export const denmarkPublicHoursPools = [
  {
    id: "dk-arena-aabenraa",
    url: "https://arenaaabenraa.dk/aabningstider/",
    evidence: [
      "Almindelige åbningstider Svømmehal Mandag: 05.30–08.00 & 15.00–19.00 Tirsdag: 05.30–08.00 & 18.00–21.00 Onsdag: 05.30–08.00 & 15.00–19.00 Torsdag: 05.30–08.00 & 18.00–21.00 Fredag: 05.30–08.00 Lørdag: 12.00–16.30 Søndag: 08.00–16.30",
      "Billetsalget lukker 30 minutter før svømmehallen lukker.",
      "Jul & nytår 2026 Åbningstiderne er gældende fra mandag d. 21. december til og med søndag d. 3. januar 2027.",
      "Mandag–onsdag (21.–23. og 28.–30. dec.) 05.30–08.00 & 10.00–17.00 Juleaftensdag og nytårsaftensdag (24. og 31. dec.) 08.00–12.00 Lørdag–søndag (26.–27. dec. og 2.–3. jan.) 10.00–17.00 Juledag og nytårsdag (25. dec. og 1. jan.) Lukket",
    ],
    supplement: { url: "https://arenaaabenraa.dk/svoemmehal/", evidence: ["Der kaldes op af vandet 5 minutter før lukketid."] },
    week: programme("05:30-08:00 15:00-19:00", "05:30-08:00 18:00-21:00", "05:30-08:00 15:00-19:00",
      "05:30-08:00 18:00-21:00", "05:30-08:00", "12:00-16:30", "08:00-16:30"),
    cutoff: 5,
    entryCutoff: 30,
    notes: [waterOut(5)],
    exceptions: dateRows("2026-12-21", Array(2).fill([
      ...Array(3).fill("05:30-08:00 10:00-17:00"), "08:00-12:00", "", "10:00-17:00", "10:00-17:00",
    ]).flat(), 5),
  },
  {
    id: "dk-dronning-ingrid-hallerne",
    url: "https://farsoehallerne.dk/dronning-ingrid-hallerne/svoemmehallen",
    evidence: ["Åbningstider: Opkald 15 minutter før lukketid UGEDAG TIDER Mandag morgen 06:00 - 07:30 Mandag eftermiddag 15:00 - 17:00 Mandag aften 19:00 - 21:00 Onsdag eftermiddag 15:00 - 17:00 Onsdag aften 19:00 - 21:00 Torsdag Lukket Fredag morgen 06:00 - 07:30 Fredag formiddag 10:00 - 12:00 Lørdag formiddag 08:00 - 12:00 Dronning Ingrid Hallerne"],
    week: programme("06:00-07:30 15:00-17:00 19:00-21:00", "", "15:00-17:00 19:00-21:00",
      "", "06:00-07:30 10:00-12:00", "08:00-12:00", ""),
    cutoff: 15,
    notes: [waterOut(15)],
  },
  {
    id: "dk-faxe-svoemmehal",
    url: "https://faxehallerne.dk/faxe_svoemmehal/",
    evidence: [
      "Mandag 0630 – 08:00 15:00 – 18:00 19:00 – 21:30 Tirsdag 06:30 – 08:00 Onsdag 06:30 – 08:00 15:00 – 18:00 19:00 – 21:30 Aften kun for voksne og ingen spring fra vipper Torsdag 06:30 – 08:00 Fredag 06:30 – 08:00 15:00 – 20:00 Lørdag 11:00 – 14:00 Søndag 08:30 – 12:00",
      "Jul og nytår: 23. december til og med 1. januar.",
      "Billetsalget lukker 45 minutter før lukketid, undtagen til morgensvømning",
      "Man skal gå i omklædningsrum 20 minutter før vi lukker, til morgensvømning er det 10 minutter før, kl. 07.50.",
    ],
    week: programme("06:30-08:00 15:00-18:00 19:00-21:30", "06:30-08:00",
      "06:30-08:00 15:00-18:00 19:00-21:30/voksen", "06:30-08:00",
      "06:30-08:00 15:00-20:00", "11:00-14:00", "08:30-12:00"),
    cutoff: opens => opens === 390 ? 10 : 20,
    entryCutoff: opens => opens === 390 ? 10 : 45,
    notes: ["Forlad vandet kl. 07.50 ved morgensvømning og 20 minutter før lukketid i de øvrige perioder."],
    exceptions: [closed("2026-12-23", "2027-01-01")],
  },
  {
    id: "dk-haslev-svoemmehal",
    url: "https://svoemmehal.faxekommune.dk/da",
    evidence: [
      "Åbningstider i offentlig åbningstid - dog ikke i ferier og helligdage.",
      "Mandag Kl. 07.00 – 07.40 Tirsdag Kl. 06.00 – 07.40 Kl. 15.00 – 21.40 Onsdag Lukket Torsdag Kl. 06.00 – 07.40 Kl. 14.00 – 16.40 Fredag Kl. 07.00 – 07.40 Kl. 15.00 – 19.40 Lørdag Kl. 12.30 – 15.40 Søndag Kl. 09.00 – 11.40",
      "Billetsalget lukker for indgang 45 min. før sidste time slutter.",
    ],
    supplement: {
      url: "https://svoemmehal.faxekommune.dk/da/nyheder/aabningstider-i-jul-og-nytaar-2025-26",
      evidence: [
        "Åbningstider i jul og nytår 2026-27.",
        "Mandag d. 21. december Lukket Pga. reparationer Tirsdag d. 22. december Lukket Pga. reparationer Onsdag d. 23. december Lukket Torsdag d. 24. december Lukket Fredag d. 25. december Lukket Lørdag d. 26. december Lukket Søndag d. 27. december Lukket Mandag d. 28. december Kl. 08.00 – 16.00 Tirsdag d. 29. december Kl. 06.00 – 16.00",
        "Onsdag d. 30. december Lukket Torsdag d. 31. december Lukket Fredag d. 01. januar Lukket Lørdag d. 02. januar Lukket Søndag d. 03. januar Lukket Mandag d. 04. januar Lukket",
      ],
    },
    week: programme("07:00-07:40", "06:00-07:40 15:00-21:40", "", "06:00-07:40 14:00-16:40",
      "07:00-07:40 15:00-19:40", "12:30-15:40", "09:00-11:40"),
    notes: ["Der gælder andre tider i skoleferier og på helligdage. Den 29. december kan der kun betales kontant kl. 06.00–08.00."],
    exceptions: [
      closed("2026-12-21", "2026-12-27"), ...dateRows("2026-12-28", ["08:00-16:00", "06:00-16:00"]),
      closed("2026-12-30", "2027-01-04"),
    ],
  },
  {
    id: "dk-sindal-svoemmehal",
    url: "https://sindalhallerne.dk/svoemmehallen/aabningstider",
    evidence: ["SVØMMEHALLENS ÅBNINGSTIDER Mandag 06.00 til 09.30 Onsdag 06.00 til 09.30 og 19.00 til 21.30 Fredag 06.00 til 09.30 og 17.00 til 20.00 Lørdag 08.00 til 13.00 Søndag 09.00 til 12.00 Baby svømning"],
    week: programme("06:00-09:30", "", "06:00-09:30 19:00-21:30", "", "06:00-09:30 17:00-20:00", "08:00-13:00", "09:00-12:00"),
  },
  {
    id: "dk-oestervraa-svoemmehal",
    url: "https://www.oikc.dk/svoemmehallen/abningstider-og-priser",
    evidence: ["Svømmehallens åbningstider Åbningstider Mandag: 18.30-20.30 Tirsdag: 09.00 – 10.00 (Forbeholdt voksne) Onsdag: 18.00 – 19.30 19.30 – 20.30 (Forbeholdt voksne) Fredag: 18.30-20.00 Lørdag: 08.00 – 09.00 (Forbeholdt voksne ) 14.00 – 15.30 Søndag: 09.30-11.30 Gældende fra 1. september"],
    week: programme("18:30-20:30", "09:00-10:00/voksen", "18:00-19:30 19:30-20:30/voksen", "",
      "18:30-20:00", "08:00-09:00/voksen 14:00-15:30", "09:30-11:30"),
  },
  {
    id: "dk-jyderup-svoemmehal",
    url: "https://xn--jyderupsvmmehal-eub.dk/",
    evidence: ["Åbningstider Mandag: 05.30 – 08.00 Kun for voksne Tirsdag: 15.00 – 16.00 For alle Onsdag: 05.30 – 08.00 Kun for voksne Torsdag: 19.00 – 20.00 For alle 20.00 – 21.00 Kun for voksne Fredag: 05.30 – 08.00 Kun for voksne 15.00 – 16.00 For alle Søndag: 10.00 – 11.00 Kun for voksne 11.00 – 12.00 For alle"],
    supplement: {
      url: "https://xn--jyderupsvmmehal-eub.dk/juleferie-2026/",
      evidence: ["lukke svømmehallen fra mandag d. 14. december 2026.", "Svømmehallen åbner igen mandag d. 4. januar 2027."],
    },
    week: programme("05:30-08:00/voksen", "15:00-16:00", "05:30-08:00/voksen", "19:00-20:00 20:00-21:00/voksen",
      "05:30-08:00/voksen 15:00-16:00", "", "10:00-11:00/voksen 11:00-12:00"),
    exceptions: [closed("2026-12-14", "2027-01-03")],
  },
  {
    id: "dk-ringsted-svoemmeland",
    url: "https://ringstedsportscenter.dk/ringsted-svoemmeland/aabningstider/",
    evidence: [
      "Mandag, onsdag og torsdag 14.00 – 18.00 Tirsdag og fredag 14.00 – 21.00 Weekend, helligdage og Grundlovsdag 10.00 – 16.00 Billetsalget lukker 1 time før lukketid Bassinerne lukker 20 min. før lukketid",
      "De faste lukkedage er: 24. december (juleaften) 25. december (juledag) 26. december (2. juledag) 31. december (nytårsaften) 1. januar (nytårsdag)",
    ],
    week: programme("14:00-18:00", "14:00-21:00", "14:00-18:00", "14:00-18:00", "14:00-21:00", "10:00-16:00", "10:00-16:00"),
    cutoff: 20,
    entryCutoff: 60,
    notes: ["Bassinerne lukker 20 minutter før hallen. Billetsalget lukker 1 time før hallen.", "Tjek også de særskilte tider for morgensvømning og skoleferier."],
    exceptions: [...holidays.map(date => closed(date)),
      ...[21,22,23,28,29,30].map(day => ({ from: `2026-12-${day}`, to: `2026-12-${day}`, unconfirmed: true }))],
  },
  {
    id: "dk-ringkoebing-svoemmehal",
    url: "https://www.ringkobingsvommehal.dk/aabningstider",
    evidence: ["Åbningstider Mandag LUKKET Tirsdag 05.30-07.30 10.30-12.00 15.00-17.00 18.30-20.30 Onsdag LUKKET Torsdag 05.30-07.30 10.30-12.00 15.00-17.00 18.30-20.30 Fredag 16.00-18.00 Lørdag 07.00-15.00 Søndag 09.00-15.00 Mønt til skabe"],
    week: programme("", "05:30-07:30 10:30-12:00 15:00-17:00 18:30-20:30", "",
      "05:30-07:30 10:30-12:00 15:00-17:00 18:30-20:30", "16:00-18:00", "07:00-15:00", "09:00-15:00"),
  },
  {
    id: "dk-spjald-fritidscenter",
    url: "https://spjaldcenter.dk/faciliteter/svoemmehal-2/",
    evidence: ["Normale åbningstider Gældende fra 21. september 2026 Mandag kl. 18:00-20:00 Tirsdag kl. 05.30-9.00 og 18:00-20:00 Torsdag kl. 05.30-09.30 Fredag kl. 15.15-17.15 Søndag kl. 10.00-12.00 Priser"],
    week: programme("18:00-20:00", "05:30-09:00 18:00-20:00", "", "05:30-09:30", "15:15-17:15", "", "10:00-12:00"),
  },
  {
    id: "dk-stevnsbadet",
    url: "https://www.stevns.dk/oplev-stevns/fritid-and-foreningsliv/stevnsbadet",
    evidence: [
      "Julen i Stevnsbadet OBS opkald 30 min. før lukketid. 21/12: 6.30-21.00 22/12: 6.30-21.00 23/12: 6.30-15.00 24/12: Lukket 25/12: Lukket 26/12: Lukket 27/12: 09.00-15-00 28/12: 6.30-21.00 29/12: 6.30-21.00 30/12: 6.30-21.00 31/12: Lukket 01/01: Lukket 02/01: 09.00-15.00 03/01 :09.00-15.00",
      "Mandag: kl. 6.30-12.00 og kl. 15.00-21.00 Tirsdag: kl. 6.30-09.00 og kl. 15.00-17.00 Onsdag: kl. 6.30-9.00 og kl. 15.00-17.00* Torsdag: kl. 6.30-12.00 og kl. 15.00-21.00** Fredag: kl. 6.30-9.00 og kl. 15.00-21.00 (Børnebassin lukket mellem kl. 17-19) Lørdag: kl. 9.00-15.00 Søndag: kl. 9.00-15.00",
      "Torsdag kl. 19.00-21.00 er der kun adgang for voksne. Der er opkald af vandet en halv time før annonceret lukketid.",
    ],
    week: programme("06:30-12:00 15:00-21:00", "06:30-09:00 15:00-17:00", "06:30-09:00 15:00-17:00",
      "06:30-12:00 15:00-19:00 19:00-21:00/voksen", "06:30-09:00 15:00-21:00", "09:00-15:00", "09:00-15:00"),
    cutoff: (_opens, closes) => closes === 19 * 60 ? 0 : 30,
    notes: [waterOut(30), "Torsdag fra kl. 19.00 er der kun adgang for voksne."],
    exceptions: dateRows("2026-12-21", ["06:30-21:00", "06:30-21:00", "06:30-15:00", "", "", "",
      "09:00-15:00", "06:30-21:00", "06:30-21:00", "06:30-21:00", "", "", "09:00-15:00", "09:00-15:00"], 30),
  },
  {
    id: "dk-vojens-svoemmehal",
    url: "https://vojenshallerne.dk/svommehal/",
    evidence: [
      "Åbningstider i julen 2026 Mandag den 21.12.2026 6.15-7.45 & 9.00-15.00 Tirsdag den 22.12.2026 9.00-15.00 Onsdag den 23.12.2026 LUKKET Torsdag den 24.12.2026 LUKKET Fredag den 25.12.2026 LUKKET Lørdag den 26.12.2026 LUKKET Søndag den 27.12.2026 9.00-15.00 Mandag den 28.12.2026 9.00-15.00 Tirsdag den 29.12.2026 9.00-15.00 Onsdag den 30.12.2026 9.00-15.00 Torsdag den 31.12.2026 LUKKET Fredag den 01.01.2027 LUKKET Lørdag den 02.01.2027 9.00-15.00 Søndag den 03.01.2027 9.00-15.00",
      "Mandag 6.15-7.45 & 18.00-20.00 Tirsdag 6.15-7.45 & 14.00-16.00 Onsdag 6.15-7.45 & 18.00-20.00 Torsdag 6.15-7.45 & 14.00-16.00 Fredag 6.15-7.45 & 15.00-17.00 Lørdag 9.00-15.00 Søndag 9.00-15.00",
    ],
    week: programme("06:15-07:45 18:00-20:00", "06:15-07:45 14:00-16:00", "06:15-07:45 18:00-20:00",
      "06:15-07:45 14:00-16:00", "06:15-07:45 15:00-17:00", "09:00-15:00", "09:00-15:00"),
    exceptions: dateRows("2026-12-21", ["06:15-07:45 09:00-15:00", "09:00-15:00", "", "", "", "",
      "09:00-15:00", "09:00-15:00", "09:00-15:00", "09:00-15:00", "", "", "09:00-15:00", "09:00-15:00"]),
  },
  {
    id: "dk-tarm-svoemmehal",
    url: "https://icit.dk/fitness-svoemmehal/aabningstider/",
    evidence: [
      "Åbningstider i Svømmehallen DAG MORGEN DAG AFTEN Mandag 06.00 – 08.00 18.00 – 20.00 Tirsdag 14.00 – 16.00 19.00 – 20.30 ** Onsdag 06.00 – 08:00 18.00 – 20.00 Torsdag 18.30 – 20.00 ** Fredag 06.00 – 08.00 08.00-09.00 * 14.00 – 16.00 Lørdag 08.00 – 12.00 Søndag 12.00 – 15.00",
      "Seniorsvømning – kun for pensionister 67+.", "Stillesvømning – min. 13 år.",
    ],
    week: programme("06:00-08:00 18:00-20:00", "14:00-16:00 19:00-20:30/13", "06:00-08:00 18:00-20:00",
      "18:30-20:00/13", "06:00-08:00 14:00-16:00", "08:00-12:00", "12:00-15:00"),
  },
  {
    id: "dk-ebeltoft-svoemmehal",
    url: "https://www.ebic.dk/",
    evidence: ["Mandag: 15.00-21.00 Tirsdag: 15.00-21.00 Onsdag: 15.00-21.00 Torsdag: 15.00-21.00 Fredag: Lukket Weekend: Åben ved aktiviteter.", "Åbningstider FOM uge 38 – udenfor ferier."],
    week: programme("15:00-21:00", "15:00-21:00", "15:00-21:00", "15:00-21:00", "", null, null),
    exceptions: [{ from: "2026-12-21", to: "2027-01-03", unconfirmed: true }],
    notes: ["Tiderne gælder uden for ferierne. Weekendåbning afhænger af de annoncerede aktiviteter."],
  },
  {
    id: "dk-idraetscenter-midtfyn-svoemmehal",
    url: "https://www.icmidtfyn.dk/bningstider-1",
    evidence: [
      "Hverdage: Mandag kl. 06.00 - 08.00 / 14.00 - 15.30Tirsdag kl. 06.00 - 08.00 / 10.00 - 11.00 Onsdag kl. 06.00 - 08.00 / 10.00 - 11.00Torsdag kl. 06.00 - 08.00 / 10.00 - 11.00 / 19.00 - 20.00Fredag kl. 06.00 - 08.00 / 10.00 - 11.00 / 18.00 - 20.00Lørdag kl. 12.00 - 15.00Søndag kl. 11.00 - 15.00",
      "Åbningstid jul og nytår, den 24/12-2026 - 3/1-2027 Torsdag, den 24/12 kl. 06.00 - 08.00Fredag, den 25/12 kl. 08.00 - 10.00Lørdag, den 26/12 kl. 12.00 - 15.00Søndag, den 27/12 kl. 12.00 - 15.00Mandag, den 28/12 kl. 06.00 - 08.00 / 12.00 - 15.00Tirsdag, den 29/12 kl. 06.00 - 08.00 / 12.00 - 15.00Onsdag, den 30/12 kl. 06.00 - 08.00 / 12.00 - 15.00Torsdag, den 31/12 kl. 06.00 - 08.00 / 10.00 - 12.00Fredag, den 1/1 LUKKETLørdag, den 2/1 kl. 12.00 - 15.00Søndag, den 3/1 kl. 11.00 - 15.00",
      "23. januar 2027 LUKKET for offentlig svømning", "5. juni 2027 LUKKET for offentlig svømning",
    ],
    week: programme("06:00-08:00 14:00-15:30", "06:00-08:00 10:00-11:00", "06:00-08:00 10:00-11:00",
      "06:00-08:00 10:00-11:00 19:00-20:00", "06:00-08:00 10:00-11:00 18:00-20:00", "12:00-15:00", "11:00-15:00"),
    exceptions: [
      ...dateRows("2026-12-24", ["06:00-08:00", "08:00-10:00", "12:00-15:00", "12:00-15:00",
        ...Array(3).fill("06:00-08:00 12:00-15:00"), "06:00-08:00 10:00-12:00", "", "12:00-15:00", "11:00-15:00"]),
      closed("2027-01-23"), closed("2027-06-05"),
    ],
  },
  {
    id: "dk-sakskoebing-svoemmehal",
    url: "https://saxsport.dk/svoemmehallens-aabningstider/",
    evidence: [
      "Åbningstider: Morgen: Eftermiddag: Aften: Mandag 06.00-08.00 Tirsdag 06.00-08.00 15.00-17.00 18.00-20.00 Onsdag 06.00-08.00 18.00-20.00 Torsdag 06.00-08.00 Fredag 06.00-08.00 15.00-17.00 Lørdag 11.00-14.00 Søndag LUKKET OBS! Der kaldes op ½ time før lukketid",
      "Svømmehallen er lukket i hele skoleferien i forbindelse med jul og nytår.",
    ],
    week: programme("06:00-08:00", "06:00-08:00 15:00-17:00 18:00-20:00", "06:00-08:00 18:00-20:00",
      "06:00-08:00", "06:00-08:00 15:00-17:00", "11:00-14:00", ""),
    cutoff: 30,
    exceptions: [{ from: "2026-12-19", to: "2027-01-03", unconfirmed: true }],
    notes: [waterOut(30), "Hallen lukker i skolernes juleferie. Kontrollér de præcise feriedatoer hos hallen."],
  },
  {
    id: "dk-spektrum-odder-svoemmehal",
    url: "https://spektrumodder.dk/svoemmehallen/",
    evidence: ["ÅBNINGSTIDER Mandag: 6.00–9.00 Tirsdag: 18.00–22.00 (kun for voksne, 16+) Onsdag: 6.00–9.00 og 18.00–22.00 Torsdag: 18.00–22.00 (kun for voksne, 16+) Fredag: 6.00–9.00 Lørdag: 8.00–13.00 Søndag: 10.00–16.00 Skolernes ferier og helligdage:"],
    week: programme("06:00-09:00", "18:00-22:00/16", "06:00-09:00 18:00-22:00", "18:00-22:00/16",
      "06:00-09:00", "08:00-13:00", "10:00-16:00"),
    exceptions: [{ from: "2026-12-21", to: "2027-01-03", unconfirmed: true }],
    notes: ["Tirsdag og torsdag aften er for gæster fra 16 år."],
  },
  {
    id: "dk-svoemmecenter-terndrup",
    url: "https://www.terndrupby.dk/tic/aabningstider/",
    evidence: ["SVØMMEHALLEN NORMALE ÅBNINGSTIDER 25m BASSIN TERAPIBASSIN MANDAG 7:00-9:00 7:00-9:00 TIRSDAG AFTEN 7:00-8:15 19:00-21:00 7:00-8:00 19:00-21:00 ONSDAG AFTEN 7:00-8:45 19:00-21:00 7:00-9:00 19:00-21:00 TORSDAG 7:00-8:30 7:00-8.30 FREDAG 7:00-9:00 7:00-9:00 LØRDAG 12:30-15:30 12:30-15:30 SØNDAG 9:00-15:00 9:00-15:00"],
    poolLength: 25,
    week: programme("07:00-09:00", "07:00-08:15 19:00-21:00", "07:00-08:45 19:00-21:00",
      "07:00-08:30", "07:00-09:00", "12:30-15:30", "09:00-15:00"),
    notes: ["Dette skema gælder 25-meterbassinet. Terapibassinet har sit eget skema."],
  },
  {
    id: "dk-svommecenter-falster",
    url: "https://www.svoemvelvaere.dk/%C3%A5bningstider/1155",
    evidence: [
      "Svømmecenter Falster Vi gør opmærksom på, at svømmehal, omklædning og skabe benyttes på eget ansvar. Åbningstider 10. august til og med 18. december 2026: Mandag - fredag kl. 6.00-8.30 Mandag - torsdag kl. 14.00-20.00 Fredag kl. 14.00-18.30 Lørdag - søndag kl. 10.00-16.00",
      "Der er opkald fra bassinerne 30 minutter før lukketid.",
      "Åbningstider Jul og Nytår: 19. december kl. 10.00-16.00 20. december kl. 10.00-16.00 21. december kl. 6.00-8.30 og kl. 10.00-16.00 22. december kl. 6.00-8.30 og kl. 10.00-16.00 23. december LUKKET 24. december LUKKET 25. december LUKKET 26. december LUKKET 27. december kl. 10.00-16.00 28. december kl. 6.00-8.30 og kl. 10.00-16.00 29. december kl. 6.00-8.30 og kl. 10.00-16.00 30. december kl. 6.00-8.30 og kl. 10.00-16.00 31. december LUKKET 1. januar 2027 LUKKET 2. januar kl. 10.00-16.00 3. januar kl. 10.00-16.00",
    ],
    week: programme(...Array(4).fill("06:00-08:30 14:00-20:00"), "06:00-08:30 14:00-18:30", "10:00-16:00", "10:00-16:00"),
    validTo: "2026-12-18",
    cutoff: 30,
    unknownEntry: true,
    notes: [waterOut(30), "Varmtvandsbassinet og vipperne lukker kl. 16 på hverdage."],
    exceptions: dateRows("2026-12-19", ["10:00-16:00", "10:00-16:00", ...Array(2).fill("06:00-08:30 10:00-16:00"),
      "", "", "", "", "10:00-16:00", ...Array(3).fill("06:00-08:30 10:00-16:00"), "", "", "10:00-16:00", "10:00-16:00"], 30),
  },
  {
    id: "dk-svoemmecenter-nordfalster",
    url: "https://www.svoemvelvaere.dk/%C3%A5bningstider/1155",
    evidence: [
      "Åbningstider 10. august til 20. december 2026: Mandag 06.30-9.30 og 15.00-17.30 og stillesvømning fra 19.00-21.30 (Børn skal være over 14 år.) Tirsdag 15.00-17.30 Onsdag 06.30-9.30 og 15.00-17.30 og stillesvømning fra 19.00-21.30 (Børn skal være over 14 år.) Torsdag 15.00-17.30 Fredag 06.30-9.30 Fredag 09.00-12.30 og 15.00-17.30 Lørdag 10.00-14.00 Søndag lukket",
      "Der er babyplask torsdag 9-12 Der er opkald fra bassinerne 30 minutter før lukketid.",
      "Åbningstider Jul og Nytår: 19. december kl. 10.00-14.00 20. december LUKKET 21. december kl. 6.30-9.30 og kl. 10.00-14.00 22. december kl. 13.00-17.00 23. december LUKKET 24. december LUKKET 25. december LUKKET 26. december LUKKET 27. december LUKKET 28. december kl. 6.30-9.30 og kl. 10.00-14.00 29. december kl. 13.00-17.00 30. december kl. 6.30-9.30 og kl. 10.00-14.00 31. december LUKKET 1. januar 2027 LUKKET 2. januar kl. 10.00-14.00 3. januar LUKKET",
    ],
    week: programme("06:30-09:30 15:00-17:30 19:00-21:30/15", "15:00-17:30",
      "06:30-09:30 15:00-17:30 19:00-21:30/15", "15:00-17:30", "06:30-09:30 15:00-17:30", "10:00-14:00", ""),
    validTo: "2026-12-20",
    cutoff: 30,
    unknownEntry: true,
    notes: [waterOut(30), "Stillesvømning mandag og onsdag er for gæster over 14 år.",
      "Fredagens overlappende 09.00–12.30-tid er ikke bekræftet som almindelig offentlig svømning."],
    exceptions: dateRows("2026-12-19", ["10:00-14:00", "", "06:30-09:30 10:00-14:00", "13:00-17:00",
      "", "", "", "", "", "06:30-09:30 10:00-14:00", "13:00-17:00", "06:30-09:30 10:00-14:00",
      "", "", "10:00-14:00", ""], 30),
  },
  {
    id: "dk-nyborg-svoemme-og-badeland",
    url: "https://ni-f.dk/aabningstider/",
    evidence: [
      "Svømme- og Badeland Mandag kl. 07.00 - 18.00 Tirsdag kl. 07.00 – 16.00 (Badeland lukket fra kl. 09.00) Onsdag kl. 07.00 – 16.00 (Badeland lukket indtil kl. 15.00) (Sportsbassin lukket indtil 14.00) (Vippebassin lukket indtil 13.00) Torsdag kl. 07.00 – 16.00 Fredag kl. 07.00 – 18.00 Lørdag kl. 10.00 - 16.00 Søndag kl. 08.00 - 14.00 Sportsbassin lukket på grund af stævne. Øvrige bassiner samt Badeland er åben.",
      "Adgangsarmbånd til indgang på hverdage før kl. 08.00 skal købes på forhånd Bassiner skal forlades 30 minutter før lukketid",
    ],
    supplement: { url: "https://ni-f.dk/", evidence: ["Lukket d. 24/12, d. 25/12, d. 26/12, d. 31/12, d. 1/1."] },
    week: programme("08:00-18:00", "08:00-16:00", "14:00-16:00", "08:00-16:00", "08:00-18:00", "10:00-16:00", "08:00-14:00"),
    cutoff: 30,
    exceptions: holidays.map(date => closed(date)),
    notes: [waterOut(30), "Adgang fra kl. 07 på hverdage kræver et armbånd købt på forhånd. De enkelte bassiner kan have andre tider."],
  },
  {
    id: "dk-kongeaabadet",
    url: "https://akturum.dk/kongeabadet/aabningstider/",
    evidence: [
      "Mandag 05.30 – 12.00 Tirsdag 05.30 – 12.00 / 16.00 – 21.00 Onsdag 05.30 – 12.00 Torsdag 05.30 – 12.00 / 16 – 21.00 Fredag 05.30 – 12.00 Lørdag 12.00 – 16.00 Søndag 10.00 – 16.00",
      "Julens åbningstider 21. december: 05.30-12.00 22. december: 05.30-12.00 / 16.00-21.00 23. december: 05.30-12.00 24. december: LUKKET 25. december: LUKKET 26. december: LUKKET 27. december: 10.00-16.00 28. december: 05.30-12.00 29. december: 05.30-12.00 / 16.00-20.00 30. december: 05.30-12.00 31. december: LUKKET 01. januar: LUKKET 02. januar: 12.00-16.00 03. januar: 10.00-16.00 04. januar: 05.30-12.00",
    ],
    week: programme("05:30-12:00", "05:30-12:00 16:00-21:00", "05:30-12:00", "05:30-12:00 16:00-21:00",
      "05:30-12:00", "12:00-16:00", "10:00-16:00"),
    exceptions: dateRows("2026-12-21", ["05:30-12:00", "05:30-12:00 16:00-21:00", "05:30-12:00", "", "", "",
      "10:00-16:00", "05:30-12:00", "05:30-12:00 16:00-20:00", "05:30-12:00", "", "", "12:00-16:00", "10:00-16:00", "05:30-12:00"]),
  },
  {
    id: "dk-moens-svoemmehal",
    url: "https://www.moena.dk/svommehal",
    evidence: [
      "Billetsalget lukker 1 time før lukketid & gæsterne bliver kaldt op af vandet 1/2 time før lukketid",
      "Tirsdag / Tuesday / Dienstag: 06.15-08.15 Svømning. Onsdag / Wednesday / Mittwoch: 16.00-18.30 Svøm & Leg. 18.30-21.00 Svøm & Slap'A for voksne (kun for personer over 18 år). Fredag / Friday / Freitag: 06.15-12.00 Svømning. 15.00-18.00 Leg i vandet med Wibit Forhindringsbane. Søndag / Sunday / Sonntag: 09.00-10.00 Svømning. 10.00-13.00 Svøm & Leg.",
      "Juleferie 19/12-26 - 3/1-27 Påskeferie 25/3-27 - 29/3-27",
    ],
    week: programme("", "06:15-08:15", "16:00-18:30 18:30-21:00/voksen", "", "06:15-12:00 15:00-18:00", "", "09:00-13:00"),
    cutoff: (_start, end) => end === 18 * 60 + 30 ? 0 : 30,
    entryCutoff: (_start, end) => end === 18 * 60 + 30 ? 0 : 60,
    exceptions: [closed("2026-12-19", "2027-01-03"), closed("2027-03-25", "2027-03-29"),
      { from: "2027-02-15", to: "2027-02-21", unconfirmed: true }],
    notes: [waterOut(30), "Onsdag fra kl. 18.30 er det kun for gæster over 18 år. Fredag eftermiddag er afsat til leg, og søndag efter kl. 10 er der svøm og leg."],
  },
  {
    id: "dk-nord-als-idraetscenter",
    url: "https://www.n-i-c.dk/svoemmehal.aspx",
    evidence: [
      "Åbningstider: SE LUKKEDAGE PÅ FORSIDEN mandag kl. 18.30 - 20.00 tirsdag kl. 07.00 - 08.00 kl. 18.30 - 20.00 onsdag kl. 18.30 - 20.00 torsdag kl. 18.30 - 20.00 lørdag kl. 08.00 - 09.00 kl. 13.00 - 15.00 søndag kl. 10.00 - 13.00",
      "Livredderen kalder op af bassin 15 minutter før tid.",
      "Svømmehallen lukket søndag den 13.12.2026",
    ],
    week: programme("18:30-20:00", "07:00-08:00 18:30-20:00", "18:30-20:00", "18:30-20:00", "", "08:00-09:00 13:00-15:00", "10:00-13:00"),
    cutoff: 15,
    notes: [waterOut(15)],
    exceptions: [closed("2026-12-13"), ...unknown],
  },
  {
    id: "dk-hjallerup-svoemmehal",
    url: "https://www.hjallerup-ic.dk/sv-mmehal",
    evidence: [
      "Offentligt svømning Søndag kl. 10-12",
      "HIC abonnements/voksen svømning (18+) Har du månedsabonnement til fitness, tilbyder vi adgang til svømmehallen, som en del af dit fitnessabonnement. Ikke medlem kan betale 50,- pr. gang. Onsdag fra 19:00 - 21:00 Lørdag fra 12:00 - 14:00 Søndag fra 12:00 - 14:00",
    ],
    supplement: { url: "https://www.hjallerup-ic.dk/bningstider-i-julen", evidence: [
      "Svømmehallen: 23. december voksen og abonnement svømning 19:00-21:00 24 – 26 december lukket 27. december offentlig svømning 10:00-12:00 og Voksen og abonnement svømning 12:00-14:00 30. december Voksen og abonnement svømning 19:00-21:00 2. og 3. januar offentlig svømning 10:00-12:00 og Voksen og abonnement svømning 12:00-14:00",
    ] },
    week: programme("", "", "19:00-21:00/18", "", "", "12:00-14:00/18", "10:00-12:00 12:00-14:00/18"),
    notes: ["Voksensvømning kræver, at du er fyldt 18 år. Der sælges enkeltbillet til gæster uden abonnement."],
    exceptions: dateRows("2026-12-23", ["19:00-21:00/18", "", "", "", "10:00-12:00 12:00-14:00/18",
      "", "", "19:00-21:00/18", "", "", "10:00-12:00 12:00-14:00/18", "10:00-12:00 12:00-14:00/18"]),
  },
  {
    id: "dk-frederiksvaerk-svoemmehal",
    url: "https://svoemmehal.halsnaes.dk/aabningstider-og-priser",
    evidence: [
      "Mandag morgen kl. 6.00-8.00 Mandag eftermiddag kl. 13.00-18.00 (Saunaen kan være optaget om eftermiddagen til saunagus. Tjek saunagus tider.) Tirsdag morgen kl. 6.00-8.00 Tirsdag eftermiddag kl. 13.00-15.00 ( Kun for pensionister ) Onsdag morgen kl. 6.00-8.00 Onsdag eftermiddag kl. 13.00-21.30 (Saunaen kan være optaget om eftermiddagen til saunagus. Tjek saunagus tider.) Torsdag morgen kl. 6.00-8.00 Torsdag eftermiddag kl. 13.00-18.00 Fredag morgen kl. 6.00-8.00 Fredag eftermiddag kl. 13.00-19.00 (Saunaen kan være optaget om eftermiddagen til saunagus. Tjek saunagus tider.) Lørdag og søndag kl. 10.00-16.00",
      "Billetsalget lukker 1 time før svømmehallen lukker. Gæster kaldes op af vandet 30 min. før lukketid.",
    ],
    week: programme("06:00-08:00 13:00-18:00", "06:00-08:00", "06:00-08:00 13:00-21:30",
      "06:00-08:00 13:00-18:00", "06:00-08:00 13:00-19:00", "10:00-16:00", "10:00-16:00"),
    cutoff: 30,
    notes: [waterOut(30), "Tirsdag kl. 13–15 er svømning forbeholdt pensionister."],
    entryCutoff: 60,
    exceptions: [{ from: "2026-12-21", to: "2027-01-03", unconfirmed: true }],
  },
  {
    id: "dk-aars-svoemmehal",
    url: "https://www.svommecenter.vesthimmerland.dk/aabningstider-og-priser",
    evidence: [
      "Ugedag Offentlig åbent Åbent for foreninger Mandag Kl. 5.30 - 20.30 Kl. 6.00 - 21.00 Tirsdag Kl. 5.30 - 20.30 Kl. 6.00 - 21.00 Onsdag Kl. 5.30 - 20.30 Kl. 6.00 - 21.00 Torsdag Kl. 5.30 - 20.30 Kl. 6.00 - 21.00 Fredag Kl. 5.30 - 20.00 Kl. 6.00 - 20.00 Lørdag Kl. 8.00 - 16.00 Kl. 8.00 - 16.00 Søndag Kl. 8.00 - 16.00 Kl. 8.00 - 16.00",
      "Gæster kaldes op 30 minutter før lukketid. På dette tidspunkt lukkes alle saunaer også. Billetsalg og adgang til Svømmecentret lukker 30 minutter før opkald.",
      "Åbningstider - Julen 2026 I forbindelse med julen har vi følgende åbningstider: 24. december: kl. 8.00-12.00",
      "25. december: Lukket. 26. - 30. december: kl. 8.00 - 16.00 31. december: kl. 8.00 - 12.00",
      "1. januar er der lukket. Ferieåbent i 2027",
      "I vinterferien (uge 8) har vi følgende åbningstider: Mandag-fredag: kl. 5.30-18.00 Lørdag-søndag: kl. 8.00-16.00",
      "Palmesøndag den 21. marts: kl. 8.00-16.00 25.-29. marts: kl. 8.00-16.00",
    ],
    week: programme(...Array(4).fill("05:30-20:30"), "05:30-20:00", "08:00-16:00", "08:00-16:00"),
    cutoff: 30,
    entryCutoff: 60,
    datedEntryOffset: -30,
    notes: [waterOut(30), "Sidste indgang er 1 time før hallen lukker."],
    exceptions: [
      ...dateRows("2026-12-24", ["08:00-12:00", "", ...Array(5).fill("08:00-16:00"), "08:00-12:00", ""], 30),
      ...dateRows("2027-02-22", [...Array(5).fill("05:30-18:00"), "08:00-16:00", "08:00-16:00"], 30),
      ...dateRows("2027-03-21", ["08:00-16:00"], 30), ...dateRows("2027-03-25", Array(5).fill("08:00-16:00"), 30),
    ],
  },
  {
    id: "dk-svendborg-svoemmeland",
    url: "https://www.svendborgsvoemmeland.dk/da/aabningstider/aabningstider-i-svoemmeland/",
    evidence: [
      "Aktivitetsbassiner m/rutsjebane, spa og soppebassin Sportsbassin* Man-fre kl. 08.00-20.00 Man-fre kl. 06.00-20.00 Lør-søn kl. 09.00-16.00 Lør-søn kl. 09.00-16.00",
      "Fredag d. 11. december lukker Svømmelandet kl. 18.00",
    ],
    week: programme(...Array(5).fill("06:00-20:00"), "09:00-16:00", "09:00-16:00"),
    notes: ["Sportsbassinet åbner kl. 06 på hverdage. Aktivitetsbassinerne åbner kl. 08."],
    exceptions: [...dateRows("2026-12-11", ["06:00-18:00"]), ...unknown],
  },
  {
    id: "dk-romulus",
    url: "https://skallerup.dk/abningstider-telefonnumre",
    programmeLabel: "Romulus Spa & Wellness",
    evidence: [
      "Romulus: Alle ugens dage 09.00-18.00.",
      "Romulus 24/12 kl. 9.00-15.00 25/12+1/1 2027 kl. 12.00-18.00 31/12 kl. 9.00-16.00",
    ],
    supplement: { url: "https://skallerup.dk/wellness", evidence: [
      "Pris for entré til Romulus Boende gæster:", "Øvrige gæster:", "Entré til Romulus kan ikke forudbestilles.",
    ] },
    week: Array(7).fill("09:00-18:00"),
    notes: ["Aldersgrænse 16 år. Entré til Romulus købes ved ankomst."],
    exceptions: [
      ...dateRows("2026-12-24", ["09:00-15:00", "12:00-18:00"]),
      ...dateRows("2026-12-31", ["09:00-16:00", "12:00-18:00"]),
    ],
  },
  {
    id: "dk-haraldslund-vand-og-kulturhus",
    url: "https://haraldslund.com/vand-wellness/",
    evidence: [
      "Mandag: 06:30 - 20:30 Tirsdag: 06:30 - 20:30 Onsdag: 06:30 - 20:30 Torsdag: 06:30 - 20:30 Fredag: 06:30 - 18:00 Lørdag: 08:00 - 17:30 Søndag/Helligdage: 08:00 - 17:30",
      "Vær opmærksom på at billetsalget lukker en time før bassinerne.", "Vi kalder op af vore bassiner samt saunaer 20 min. før lukketid",
    ],
    supplement: { url: "https://haraldslund.com/julens-aabningstider/", evidence: ["Julens åbningstider"] },
    posters: [{
      url: "https://haraldslund.com/wp-content/uploads/2026/11/Julens-aabningstider-2026-724x1024.jpg",
      sha256: "e8216521f1ac379180b77116f852b1241f30759507c78edee9098dcba23f0223",
      onSupplement: true,
    }],
    week: programme(...Array(4).fill("06:30-20:30"), "06:30-18:00", "08:00-17:30", "08:00-17:30"),
    cutoff: 20,
    entryCutoff: 80,
    datedEntryOffset: -60,
    notes: ["Operatørens side giver to forskellige oplysninger om opkald. Beregningen tager udgangspunkt i det tidligste tidspunkt, 20 minutter før annonceret lukketid."],
    exceptions: dateRows("2026-12-23", ["06:30-20:30", "08:00-12:00", "", "", "08:00-17:30",
      "06:30-20:30", "06:30-20:30", "06:30-20:30", "", "", "08:00-17:30"], 20),
  },
  {
    id: "dk-albertslund-svoem-og-fitness",
    url: "https://xn--svmogfitness-wjb.albertslund.dk/aabningstider",
    programmeLabel: "25 m bassin",
    poolName: "25 m bassin",
    evidence: ["Svømmehal Billetsalget lukker ½ time før lukketid.", "Varmtvandsbassin Billetsalget lukker ½ time før lukketid."],
    supplement: {
      url: "https://xn--svmogfitness-wjb.albertslund.dk/vaerd-at-vide/lukkedage-2026",
      evidence: ["23. december/Jul 06.30-15.30", "24. december/Jul Lukket", "25. december/Jul Lukket",
        "26. december/Jul Lukket", "31. december/Nytår Lukket", "1. januar 2027/Nytår Lukket"],
    },
    posters: [
      { url: "https://xn--svmogfitness-wjb.albertslund.dk/media/e23hikfo/aabningstider-stort-bassin-november-2026.png",
        sha256: "a34a0265e665565da843d0c3178b5d80eb247d345ce3656ebd4bd5dab7151b4f" },
      { url: "https://xn--svmogfitness-wjb.albertslund.dk/media/lxjjesyd/aabningstider-varmtvandsbassin-september-2026.png",
        sha256: "3b6fc2dad8a4dc21397d22086b06097a94f43a5719dab52ca43b2a4c28505a46" },
    ],
    week: programme("06:30-08:00 11:30-19:00 19:00-19:30/voksen", "06:30-08:00 11:30-19:30", "06:30-08:00 11:30-19:30",
      "06:30-08:00 11:30-19:30", "06:30-08:00 11:30-17:30", "08:00-14:30", "08:00-14:30"),
    additionalProgrammes: [{
      label: "Varmtvandsbassin", poolName: "Varmtvandsbassin",
      week: programme("06:30-09:30 10:30-16:30 17:30-19:30", "06:30-09:30 10:30-12:30 13:30-16:30 17:30-19:30",
        "06:30-09:00 10:00-19:30", "06:30-09:00 10:00-16:30 17:00-18:00 19:00-19:30", "06:30-08:00 08:30-17:30",
        "08:00-09:30 10:30-14:30", "08:00-14:30"),
    }],
    exceptions: [
      ...holidays.map(date => ({ ...closed(date), label: undefined })),
      { from: "2026-12-23", to: "2026-12-23", unconfirmed: true, label: undefined },
      ...[12, 19, 26].map(day => ({ from: `2027-01-${day}`, to: `2027-01-${day}`, unconfirmed: true, label: "Varmtvandsbassin" })),
    ],
    notes: ["Mandag efter kl. 19 er der stillesvømning for voksne. Billetsalget lukker en halv time før lukketid."],
  },
  {
    id: "dk-skanderborg-svoemmehal",
    url: "https://vandvirke.dk/aabningstider/",
    programmeLabel: "25 m bassin",
    poolLength: 25,
    validTo: "2026-12-31",
    evidence: [
      "25 M BASSIN +BABYBASSIN MAN 06-08 - 20-21.45* TIR 06-08 14-16 - ONS 06-08 14-16* 20-21.45** TOR 06-08 14-16 - FRE 06-08 - - LØR 10-16 SØN 09-16",
      "MULTI BASSIN MAN - 10-12 14-16 20-21.45 TIR - 10-12 14-16 18-21.45 ONS - - 14-16 18-20 TOR - 10-12 14-16 18-21.45 FRE - 13-15 18-20.45 LØR 10-16 SØN 08-16",
      "VARMT BASSIN MAN 06-08 - - 20-21.45 TIR 06-08 - - 18-21.45 ONS 06-08 - - 20-21.45** TOR 06-08 - - 20-21.45 FRE 06-08 - 13-15 18-20.45 LØR 10-16 SØN 08-16",
      "Kun + 16 år Juleåbningstider 2026",
    ],
    posters: [{ url: "https://vandvirke.dk/media/ppahz3ka/2026-aabningstider-frameo.png",
      sha256: "bd2696a766ac6442fa2d21d6e10f3b5b763595b8120377205e0820a0daa3366e" }],
    week: programme("06:00-08:00 20:00-21:45", "06:00-08:00 14:00-16:00", "06:00-08:00 14:00-16:00 20:00-21:45/16",
      "06:00-08:00 14:00-16:00", "06:00-08:00", "10:00-16:00", "09:00-16:00"),
    additionalProgrammes: [
      { label: "Multibassin", poolName: "Multibassin", week: programme("10:00-12:00 14:00-16:00 20:00-21:45",
        "10:00-12:00 14:00-16:00 18:00-21:45", "14:00-16:00 18:00-20:00", "10:00-12:00 14:00-16:00 18:00-21:45",
        "13:00-15:00 18:00-20:45", "10:00-16:00", "08:00-16:00") },
      { label: "Varmtvandsbassin", poolName: "Varmtvandsbassin", week: programme("06:00-08:00 20:00-21:45",
        "06:00-08:00 18:00-21:45", "06:00-08:00 20:00-21:45/16", "06:00-08:00 20:00-21:45",
        "06:00-08:00 13:00-15:00 18:00-20:45", "10:00-16:00", "08:00-16:00") },
      { label: "Offentligt åbent i julen", week: Array(7).fill(null) },
    ],
    exceptions: [
      ...["25 m bassin", "Multibassin", "Varmtvandsbassin"].map(label => ({
        from: "2026-12-21", to: "2027-01-03", unconfirmed: true, label,
      })),
      ...dateRows("2026-12-21", [...Array(2).fill("06:00-08:00 10:00-17:00"), "", "", "", "", "08:00-16:00",
        ...Array(3).fill("06:00-08:00 10:00-17:00"), "", "", "10:00-16:00", "08:00-16:00"])
        .map(row => ({ ...row, label: "Offentligt åbent i julen" })),
    ],
  },
].map(reviewedPool);
