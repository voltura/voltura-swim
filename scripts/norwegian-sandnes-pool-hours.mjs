import { load } from "cheerio";

const hub = "https://www.sandnes.kommune.no/artikkel/";
const from = "2026-12-10";
const through = "2027-01-17";
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const clean = value => value.replace(/\s+/gu, " ").trim().replace(/\s*[–-]\s*/gu, "-");
const weekdays = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const giskeTicket = "Billettsalg avsluttes 30 minutter før stengetid.";
const austrattWeekday = "Svømmehallen er åpen kl. 06.00–21.30.";
const austrattPublic = "Svømmehallen brukes til skoleundervisning, helsetjenester (ergoterapi og fysioterapi), trening i regi Sandnes svømme- og livredningsklubb og til publikumsbading.";
const austrattMonday = "Svømmehallen er stengt hver mandag kl. 14.00–16.00.";
const austrattExit = "På hverdager må alle være ute av bassengene 30 minutter før stengetid og ute av dusjene 15 minutter før stengetid.";
const austrattWeekend = "Alle må være ute av garderobene når puljen avsluttes.";
const austrattSessions = "Pulje 1: kl. 10.00–11.30Pulje 2: kl. 12.00–13.30, med hinderløypePulje 3: kl. 14.00–15.30, med hinderløypePulje 4: kl. 16.00–18.30";
const descriptors = [
  {
    id: "no-giskehallen-svommehall", slug: "giske-svoemmehall", title: "Giske svømmehall",
    headings: ["Dag", "Publikumssvømming-Morgenbad", "Publikumssvømming"],
    rows: [
      ["Mandag", "", "18:00-21:30"], ["Tirsdag", "", ""], ["Onsdag", "", "16:00-20:00"],
      ["Torsdag", "", ""], ["Fredag", "", "16:00-20:00"],
      ["Lørdag", "07:00-09:00", "09:00-14:00"], ["Søndag", "07:00-09:00", "09:00-14:00"],
    ],
    columns: [{ note: "Morgenbad" }, {}],
    required: [giskeTicket],
    notes: [giskeTicket + " Dette er oppgitt for billettsalg, ikke som siste adgang for alle."],
  },
  {
    id: "no-forsand-svommehall", slug: "forsand-svoemmehall", title: "Forsand svømmehall",
    headings: ["Dag", "Tidspunkt", "Aktivitet"],
    rows: [
      ["Tirsdag", "17:00-20:00", "Offentlig bading"],
      ["Onsdag", "17:00-18:30", "Bading for personer med nedsatt funksjonsevne"],
      ["Onsdag", "18:30-20:00", "Voksenbading (over 18 år) + senior (over 50 år)"],
      ["Torsdag", "17:00-20:00", "Offentlig bading"], ["Fredag", "17:00-20:00", "Offentlig bading"],
      ["Søndag", "12:00-16:00", "Offentlig bading"],
    ],
    byActivity: new Map([
      ["Offentlig bading", {}],
      ["Bading for personer med nedsatt funksjonsevne", { restricted: true, note: "Personer med nedsatt funksjonsevne" }],
      ["Voksenbading (over 18 år) + senior (over 50 år)", { restricted: true, note: "Voksenbading (over 18 år) og senior (over 50 år)" }],
    ]),
  },
  {
    id: "no-riska-svommehall", slug: "riska-svoemmehall", title: "Riska svømmehall",
    headings: ["Dag", "Morgenbad", "Offentlig bading", "Kun voksne (18+)", "Familiebading"],
    rows: [
      ["Tirsdag", "", "17:00-19:00", "19:00-20:15", ""], ["Onsdag", "", "17:00-19:00", "19:00-20:15", ""],
      ["Torsdag", "", "17:00-19:00", "19:00-20:15", ""], ["Fredag", "", "17:00-19:00", "", ""],
      ["Lørdag", "08:30-10:00", "", "", "12:00-14:30"], ["Søndag", "", "", "", "14:00-16:30"],
    ],
    columns: [{ note: "Morgenbad" }, {}, { restricted: true, note: "Kun voksne (18+)" }, { note: "Familiebading" }],
  },
  {
    id: "no-austratt-svommehall", slug: "austraatt-svoemmehall", title: "Austrått svømmehall",
    required: [austrattPublic, austrattWeekday, austrattMonday, austrattExit, austrattWeekend, austrattSessions],
    notes: ["På hverdager skal alle ut av bassengene kl. 21:00; mandag stengt kl. 14:00–16:00.",
      "I helgene er det kapasitetsstyrte puljer 10:00–11:30, 12:00–13:30, 14:00–15:30 og 16:00–18:30. Puljeslutt er fristen for å forlate garderoben, ikke en bekreftet tid i vannet."],
  },
].map(item => ({ ...item, url: hub + item.slug }));

const minutes = clock => { const [hour, min] = clock.split(":").map(Number); return hour * 60 + min; };
const slot = (value, scope) => {
  const [start, end] = value.split("-").map(minutes);
  return { start, end, ...scope };
};
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

function parseSandnes(html, source, id) {
  const venue = descriptors.find(item => item.id === id);
  const instant = new Date(source?.checkedAt);
  const day = Number.isFinite(instant.getTime()) ? oslo.format(instant) : "";
  if (!venue || source?.url !== venue.url || day < from || day > through) throw new Error("Sandnes edition or venue needs review");
  const $ = load(html);
  const text = $("p,li").toArray().map(node => clean($(node).text()));
  if ($("h1").toArray().filter(node => clean($(node).text()) === venue.title).length !== 1 ||
    (venue.required ?? []).some(required => !text.some(value => value.includes(clean(required))))) {
    throw new Error("Sandnes public scope or rules changed");
  }
  let week;
  if (venue.rows) {
    const tables = $("table").toArray().map(node => $(node).find("tr").toArray().map(row =>
      $(row).children().toArray().map(cell => clean($(cell).text()))));
    const scoped = tables.filter(table => same(table[0], venue.headings));
    if (scoped.length !== 1 || !same(scoped[0].slice(1), venue.rows)) throw new Error("Sandnes public programme changed");
    week = Array(7).fill(null);
    for (const [weekday, ...cells] of venue.rows) {
      const slots = venue.byActivity
        ? [slot(cells[0], venue.byActivity.get(cells[1]))]
        : cells.flatMap((time, col) => time ? [slot(time, venue.columns[col])] : []);
      const index = weekdays.indexOf(weekday);
      week[index] = [...(week[index] ?? []), ...slots].sort((a, b) => a.start - b.start);
    }
  } else {
    // The operator publishes water-out for weekdays only. Capacity sessions
    // report a changing-room deadline, not a swim end or admission cutoff.
    const monday = [slot("06:00-14:00", {}), slot("16:00-21:00", {})];
    week = [monday, ...Array.from({ length: 4 }, () => [slot("06:00-21:00", {})]), null, null];
  }
  return {
    hours: [{ label: "Publikumsbading", kind: "swim", week, validFrom: from, validTo: through, notes: venue.notes ?? [], source }],
    // Silence is not a holiday closure. Keep any separately published exceptions.
    exceptions: [{ kind: "swim", from: "2026-12-24", to: "2027-01-03", unconfirmed: true }],
  };
}

export const sandnesPools = descriptors.map(({ id, url }) => ({
  id, url: key => key === id ? url : undefined, parse: parseSandnes, through, ordinaryOnly: true,
}));
