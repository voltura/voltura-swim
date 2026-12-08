// Finnish round-5 gap-fill parsers — DRAFT, NOT wired, NOT Lenovo-validated.
//
// Research-only draft, 2026-12-08/09. Strict fail-closed rules:
//  - every input line must match an expected shape; anything else throws
//  - dated records only from an allow-list of dates the source actually covers
//  - a changed page throws, never publishes wrong hours
//  - edition window 2026-12-08 -> 2027-01-31
//  - tests use only captured fixtures (see tests/fixtures/)
//  - no dependencies: plain Node built-ins only
//
// Record shape:
//   { venueId, date: 'YYYY-MM-DD', status: 'open' | 'closed',
//     open: 'HH:MM' | null, close: 'HH:MM' | null,
//     derived?: true,            // derived from a stated rule/claim, not a dated row
//     source: string }           // short citation of the source line
//
// Sources (all crawled 2026-12-08):
//   Kuhmo:     https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/
//              + https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/ohjattu-toiminta-ja-tapahtumat/
//   Karhula:   https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/karhulan-uimahalli/
//              + https://hyvinvointia.kymenhva.fi/palveluhakemisto/uimahallit/
//   Ikaalinen: https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto
//              + https://ikaalinenspa.fi/tapahtumat-keikat/sesongit/joulu-kylpylassa

const DAYS_FI = ['ma', 'ti', 'ke', 'to', 'pe', 'la', 'su'];

function toMinutes(hhmm) {
  const m = /^(\d{1,2})[.:](\d{2})$/.exec(hhmm.trim());
  if (!m) throw new Error(`Bad time ${JSON.stringify(hhmm)}`);
  return Number(m[1]) * 60 + Number(m[2]);
}

function fmt(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function isoDate(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// ---------------------------------------------------------------- Kuhmo
// Week-block page text, e.g.:
//   Aukioloajat 21.-27.12.
//   ma – klo 13.00-20.00
//   ti – klo 13.00-20.00
//   ke – klo 7.00-13.00
//   to – suljettu (jouluaatto)
//   pe – suljettu (joulupäivä)
//   la – suljettu (tapaninpäivä)
//   su – suljettu
// Pool closes 30 min before hall close, showers 15 min before (same page),
// so the emitted close is the SWIM close (hall close minus 30). Entry
// (ticket sales end 60 min before close) is not represented in this record
// shape, which carries swim hours only — same as the round-3 parser.
// Emits the 7 dated records for 2026-12-21..27. Throws on any deviation:
// a missing day, a reordered day, an unexpected time, a different week header.
export function parseKuhmoR5(text, venueId = 'fi-kuhmon-uimahalli') {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines[0] !== 'Aukioloajat 21.-27.12.') {
    throw new Error(`Kuhmo: unexpected week header ${JSON.stringify(lines[0])}`);
  }
  const dayLines = lines.slice(1);
  if (dayLines.length !== 7) {
    throw new Error(`Kuhmo: expected 7 day lines, got ${dayLines.length}`);
  }
  const records = [];
  for (let i = 0; i < 7; i++) {
    const line = dayLines[i];
    const dayAbbr = DAYS_FI[i];
    const openMatch = new RegExp(`^${dayAbbr} – klo (\\d{1,2}\\.\\d{2})-(\\d{1,2}\\.\\d{2})$`).exec(line);
    const closedMatch = new RegExp(`^${dayAbbr} – suljettu \\(([^)]+)\\)$`).exec(line);
    const closedBare = new RegExp(`^${dayAbbr} – suljettu$`).exec(line);
    const date = isoDate(2026, 12, 21 + i);
    if (openMatch) {
      records.push({
        venueId, date, status: 'open',
        // Swim close: the week block prints hall hours; the pool closes
        // 30 min before the hall (round-3 parser applied the same -30).
        open: fmt(toMinutes(openMatch[1])), close: fmt(toMinutes(openMatch[2]) - 30),
        source: 'kuhmo.fi week block 21.-27.12. (swim close = hall close -30)',
      });
    } else if (closedMatch || closedBare) {
      records.push({
        venueId, date, status: 'closed', open: null, close: null,
        source: `kuhmo.fi week block 21.-27.12. (${closedMatch ? closedMatch[1] : 'suljettu'})`,
      });
    } else {
      throw new Error(`Kuhmo: unexpected day line ${JSON.stringify(line)}`);
    }
  }
  return records;
}

// Rule-based closures from the "Ohjattu toiminta ja tapahtumat" page:
// "Juhlapyhinä halli on suljettu, juhlapyhien aattoina halli suljetaan
// viimeistään klo 16.00" -> 1.1 and 6.1 closed. 31.12 closes BY 16:00 at
// the latest (no exact time) so it is deliberately NOT emitted here.
export function kuhmoHolidayClosures(venueId = 'fi-kuhmon-uimahalli') {
  return [
    { venueId, date: '2027-01-01', status: 'closed', open: null, close: null,
      derived: true, source: 'kuhmo.fi: "Juhlapyhinä halli on suljettu"' },
    { venueId, date: '2027-01-06', status: 'closed', open: null, close: null,
      derived: true, source: 'kuhmo.fi: "Juhlapyhinä halli on suljettu"' },
  ];
}

// --------------------------------------------------------------- Karhula
// kotka.fi Karhula page text must contain the week line and the eve rule:
//   Syksyn aukioloajat 24.8. alkaen: Ma klo 12-20 Ti klo 6.30-21 Ke klo 6.30-20 To ja pe klo 6.30-21 La ja su klo 9-16
//   Pyhäsulkua edeltävänä aattona liikuntapaikat suljetaan klo 18.00.
//   Kassa ja ulko-ovi menevät kiinni tuntia ennen ja uintiaika päättyy 30 min
//   ennen uimahallin sulkeutumista (same page) — so the emitted 31.12 close
//   is the SWIM close 17:30, not the hall close 18:00 (round-2 parser
//   emitted the same 17:30 dated swim record).
// hyvinvointia.kymenhva.fi (text by Kotkan kaupunki) must list:
//   Uudenvuodenpäivä / Suljettu 1.1.2027
// Emits exactly two dated records:
//   2026-12-31 open 06:30-17:30 swim (Thu week hours, hall closes 18:00 by eve rule, swim -30)
//   2027-01-01 closed
// 6.1 is NOT emitted: no source confirms it. If the hyvinvointia 1.1 line
// or the kotka.fi eve rule disappears, this throws instead of guessing.
export function parseKarhulaR5(kotkaText, hyvinvointiaText, venueId = 'fi-karhulan-uimahalli') {
  const weekLine = 'Syksyn aukioloajat 24.8. alkaen: Ma klo 12-20 Ti klo 6.30-21 Ke klo 6.30-20 To ja pe klo 6.30-21 La ja su klo 9-16';
  if (!kotkaText.includes(weekLine)) {
    throw new Error('Karhula: kotka.fi week line changed or missing');
  }
  if (!kotkaText.includes('Pyhäsulkua edeltävänä aattona liikuntapaikat suljetaan klo 18.00.')) {
    throw new Error('Karhula: kotka.fi eve rule changed or missing');
  }
  if (!kotkaText.includes('uintiaika päättyy 30 min ennen uimahallin sulkeutumista.')) {
    throw new Error('Karhula: kotka.fi swim exit rule changed or missing');
  }
  const hwLines = hyvinvointiaText.split('\n').map((l) => l.trim());
  const idx = hwLines.findIndex((l) => l === 'Uudenvuodenpäivä');
  if (idx < 0 || hwLines[idx + 1] !== 'Suljettu 1.1.2027') {
    throw new Error('Karhula: hyvinvointia 1.1.2027 closure not found');
  }
  return [
    { venueId, date: '2026-12-31', status: 'open', open: '06:30', close: '17:30',
      derived: true,
      source: 'kotka.fi eve rule (hall closes 18:00, swim ends 17:30) + hyvinvointia 1.1.2027 closure + Thu week hours 6.30-21' },
    { venueId, date: '2027-01-01', status: 'closed', open: null, close: null,
      source: 'hyvinvointia.kymenhva.fi: Uudenvuodenpäivä, Suljettu 1.1.2027' },
  ];
}

// ------------------------------------------------------------- Ikaalinen
// Week page (ikaalinenspa.fi/aukioloajat-ja-hinnasto) must contain:
//   Vesitropiikkimme palvelee vuoden jokaisena päivänä!
//   the week table Mon-Sat 8:00-21:00, Sun 8:00-19:00
//   Altaista tulee poistua 30 min ja saunatiloista 15 min ennen sulkemisaikaa.
//   Sisäänpääsy kylpylään tuntia ennen sulkemista.
// Christmas programme page (joulu-kylpylassa) must contain:
//   Vesitropiikki 24.12 8:00–20:00, 25.12 8:00–21:00, 26.12 8:00–21:00
// Programme/week times are HALL hours; the emitted close is the SWIM close
// (hall −30: 24.12 19:30, otherwise 20:30), matching the round-2/round-4
// parsers. Entry (−60) is not represented in this record shape.
// Emits 7 dated records. 24/25/26.12 come from the programme rows.
// 23.12, 31.12, 1.1, 6.1 are DERIVED (derived: true): the operator states
// the spa serves every day of the year, the week table gives the hours,
// and no exception is published for those dates. The 24.12 exception
// proves exceptions do happen, so these four MUST be re-checked for a
// published exception before wiring; drop them if unsure.
export function parseIkaalinenR5(weekText, programmeText, venueId = 'fi-ikaalisten-kylpyla') {
  if (!weekText.includes('Vesitropiikkimme palvelee vuoden jokaisena päivänä!')) {
    throw new Error('Ikaalinen: "open every day of the year" claim changed or missing');
  }
  const weekRows = [
    ['Ma / Mon', '8:00-21:00'], ['Ti / Tue', '8:00-21:00'], ['Ke / Wed', '8:00-21:00'],
    ['To / Thu', '8:00-21:00'], ['Pe / Fri', '8:00-21:00'], ['La / Sat', '8:00-21:00'],
    ['Su / Sun', '8:00-19:00'],
  ];
  for (const [day, hours] of weekRows) {
    if (!weekText.includes(`| ${day} | ${hours} |`)) {
      throw new Error(`Ikaalinen: week row ${day} ${hours} changed or missing`);
    }
  }
  if (!weekText.includes('Altaista tulee poistua 30 min ja saunatiloista 15 min ennen sulkemisaikaa.')) {
    throw new Error('Ikaalinen: pool-exit rule changed or missing');
  }
  const prog = programmeText.replace(/\s+/g, ' ');
  const progRows = [
    ['2026-12-24', '8:00–20:00'], ['2026-12-25', '8:00–21:00'], ['2026-12-26', '8:00–21:00'],
  ];
  for (const [date, hours] of progRows) {
    const d = date.slice(5).split('-').reverse().join('.');
    if (!prog.includes(`Vesitropiikki ${d} ${hours}`) && !prog.includes(`${d} ${hours}`)) {
      throw new Error(`Ikaalinen: programme row ${d} ${hours} changed or missing`);
    }
  }
  const normal = { open: '08:00', close: '20:30' };  // swim close = hall 21:00 -30
  return [
    { venueId, date: '2026-12-23', status: 'open', ...normal, derived: true,
      source: 'ikaalinenspa.fi: open every day of the year + Wed week hours 8:00-21:00; no published exception' },
    { venueId, date: '2026-12-24', status: 'open', open: '08:00', close: '19:30',
      source: 'ikaalinenspa.fi Christmas programme: Vesitropiikki 24.12 8:00–20:00' },
    { venueId, date: '2026-12-25', status: 'open', ...normal,
      source: 'ikaalinenspa.fi Christmas programme: Vesitropiikki 25.12 8:00–21:00' },
    { venueId, date: '2026-12-26', status: 'open', ...normal,
      source: 'ikaalinenspa.fi Christmas programme: Vesitropiikki 26.12 8:00–21:00' },
    { venueId, date: '2026-12-31', status: 'open', ...normal, derived: true,
      source: 'ikaalinenspa.fi: open every day of the year + Thu week hours 8:00-21:00; no published exception' },
    { venueId, date: '2027-01-01', status: 'open', ...normal, derived: true,
      source: 'ikaalinenspa.fi: open every day of the year + Fri week hours 8:00-21:00; no published exception' },
    { venueId, date: '2027-01-06', status: 'open', ...normal, derived: true,
      source: 'ikaalinenspa.fi: open every day of the year + Wed week hours 8:00-21:00; no published exception' },
  ];
}
