import { load } from "cheerio";

const weekdays = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];

const text = value => value.replace(/\s+/gu, " ").trim();
const dayMs = 86400000;
const dateIn = (source, zone) => new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date(source.checkedAt));
const dateAt = (iso, offset) => new Date(Date.parse(iso + "T00:00:00Z") + offset * dayMs).toISOString().slice(0, 10);
const weekday = iso => (new Date(iso + "T00:00:00Z").getUTCDay() + 6) % 7;

function intervals(value, integerHours = false) {
  const pattern = integerHours
    ? /(\d{1,2})(?:[.:]([0-5]\d))?\s*[-–]\s*(\d{1,2})(?:[.:]([0-5]\d))?/gu
    : /(\d{1,2})[.:]([0-5]\d)\s*[-–]\s*(\d{1,2})[.:]([0-5]\d)/gu;
  return [...value.matchAll(pattern)].map(([all, sh, sm, eh, em]) => {
    const start = +sh * 60 + (sm ? +sm : 0);
    const end = +eh * 60 + (em ? +em : 0);
    if (start >= end || end > 1440) throw new Error("Invalid Nordic opening interval");
    return { all, start, end };
  });
}
const timetable = (label, kind, week, validFrom, validTo, source, extras = {}) =>
  ({ label, kind, week, validFrom, validTo, source, notes: [], ...extras });

export const bergenHoursUrl = "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller";
const bergenHalls = {
  "no-garnes": "Garnes svømmehall",
  "no-ortun": "Ortun svømmehall",
  "no-slatthaughallen": "Slåtthaug svømmehall",
  "no-stemmemyren-svommehall": "Stemmemyren svømmehall",
  "no-astveit-svommehall": "Åstveit svømmehall",
};
export const isBergenPool = id => Object.hasOwn(bergenHalls, id);

// Bergen lists the winter break in a separate accordion shared by all five
// pools. Each return date belongs to its own heading, not to the next venue.
const bergenBreaks = {
  "no-garnes": [29, 8, "10.00–14.00", "19. desember: Kl. 10.00–14.00"],
  "no-ortun": [22, 1, "09.00–14.30", "21. desember: Kl. 14.30–17.30"],
  "no-slatthaughallen": [23, 1, "10.00–14.30", "22. desember: Kl. 18.00–21.30"],
  "no-stemmemyren-svommehall": [23, 5, "08.30–13.00"],
  "no-astveit-svommehall": [21, 4, "10.00–14.30"],
};
function bergenWinterBreak($, id, today) {
  const holidayTitle = "Åpningstider jul og nyttår";
  const block = $("h2").filter((_, node) => text($(node).text()) === holidayTitle).closest(".accordion__item");
  if (block.length === 0 && today <= "2026-12-22") return { until: "2026-12-22", exceptions: [] };
  const names = block.find("h3").filter((_, node) =>
    text($(node).text()).replace(" – ", " - ") === bergenHalls[id] + " - " + holidayTitle);
  const items = names.next("ul").children("li").toArray().map(node => text($(node).text()));
  const [dec, jan, opening, preceding] = bergenBreaks[id];
  const expected = [
    ...(preceding ? [preceding] : []),
    dec + ". desember–" + jan + ". januar: Stengt",
    "Fra " + (jan + 1) + ". januar: Kl. " + opening + " (ordinære åpningstider)",
  ];
  if (block.length !== 1 || names.length !== 1 || items.join("\n") !== expected.join("\n")) {
    throw new Error("Bergen holiday or next season timetable requires review");
  }
  const exceptions = [{ from: "2026-12-" + dec, to: "2027-01-0" + jan, kind: "swim", intervals: [] }];
  // Garnes jumps from the 19th to the 29th. Åstveit lists a Tuesday
  // reopening time which contradicts its own ordinary Tuesday evening.
  if (id === "no-garnes") exceptions.push({ from: "2026-12-26", to: "2026-12-26", kind: "swim", unconfirmed: true });
  if (id === "no-astveit-svommehall") exceptions.push({ from: "2027-01-05", to: "2027-01-05", kind: "swim", unconfirmed: true });
  return { until: "2027-01-31", exceptions };
}

export function parseBergenPool(html, source, id) {
  const $ = load(html);
  $("br").replaceWith("\n");
  const heading = $("h2").filter((_, node) => text($(node).text()) === bergenHalls[id]);
  if (heading.length !== 1) throw new Error("Missing named Bergen pool");
  const content = heading.closest(".accordion__item");
  const rows = content.find("p, h3").toArray().flatMap(node => $(node).text().split("\n")).map(text);
  if (rows.some(line => /midlertidig stengt|publikumsbadingen utgår|ingen publikumsbading/iu.test(line))) {
    throw new Error("Bergen closure notice requires review");
  }
  const day = dateIn(source, "Europe/Oslo");
  const from = "2026-12-07";
  if (day < from || day > "2027-01-31") throw new Error("Bergen holiday or next season timetable requires review");
  const { until, exceptions } = bergenWinterBreak($, id, day);
  const weekFor = (lines, expected) => {
    const result = Array.from({ length: 7 }, () => []);
    const matchDays = /^(?:åpent\s+|åpningstid for badegjester:\s*)?(mandag|tirsdag|onsdag|torsdag|fredag|lørdag(?:er)?|søndag)(?: og (mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag))?\s*:?\s*klokken\s+/iu;
    for (const line of lines) {
      const match = line.match(matchDays);
      if (!match) continue;
      const slots = intervals(line.slice(match[0].length));
      if (slots.length !== 1) throw new Error("Unexpected Bergen public timetable");
      for (const label of match.slice(1).filter(Boolean)) {
        const index = weekdays.indexOf(label.toLowerCase().replace(/^lørdager$/u, "lørdag"));
        if (result[index].length) throw new Error("Duplicate Bergen weekday");
        result[index].push({ start: slots[0].start, end: slots[0].end });
      }
    }
    const observed = result.flatMap((slots, index) => slots.length ? [index] : []);
    if (observed.join() !== expected.join()) throw new Error("Bergen public timetable changed shape");
    return result;
  };
  if (id === "no-slatthaughallen") {
    const alerts = $("p").toArray().map(node => text($(node).text()))
      .filter(line => /publikumsbadingen i Slåtthaughallen/u.test(line));
    if (alerts.some(line => !/^Torsdag 17\. desember starter publikumsbadingen i Slåtthaughallen kl\. 19\.00 i stedet for kl\. 18\.00\.$/u.test(line))) {
      throw new Error("New Bergen exception requires review");
    }
    if (alerts.length) exceptions.push({ from: "2026-12-17", to: "2026-12-17", kind: "swim", floor: 1140 });
    return { hours: [timetable("Publikumsbading", "swim", weekFor(rows, [1, 3, 5, 6]), from, until, source)], exceptions };
  }
  if (id === "no-ortun") {
    const training = rows.findIndex(line => line.startsWith("Treningsbasseng - temperatur:"));
    const teaching = rows.findIndex(line => line.startsWith("Opplæringsbasseng - temperatur:"));
    if (training < 0 || teaching <= training) throw new Error("Missing separate Ortun timetables");
    return { hours: [
      timetable("Treningsbasseng", "swim", weekFor(rows.slice(training + 1, teaching), [2, 5, 6]), from, until, source, { poolLength: 25, poolKind: "lap" }),
      timetable("Opplæringsbasseng", "swim", weekFor(rows.slice(teaching + 1), [0, 5, 6]), from, until, source, { poolLength: 16.75, poolKind: "teaching" }),
    ], exceptions };
  }
  const expected = id === "no-garnes" ? [5] : id === "no-stemmemyren-svommehall" ? [2] : [1, 3, 5, 6];
  return { hours: [timetable("Publikumsbading", "swim", weekFor(rows, expected), from, until, source)], exceptions };
}

const stavangerPaths = {
  "no-finnoy-svommebasseng": "/kultur-og-fritid/svommehaller/finnoy-sentralskule-svommebasseng/",
  "no-gamlingen": "/gamlingen/",
  "no-hetlandshallen": "/kultur-og-fritid/svommehaller/hetlandshallen/",
  "no-hundvag-svommehall": "/kultur-og-fritid/svommehaller/hundvag-svommehall/",
  "no-kvernevik-svommehall": "/kultur-og-fritid/svommehaller/kvernevik-svommehall/",
  "no-rennesoyhallen": "/kultur-og-fritid/svommehaller/rennesoysvommehall/",
  "no-stavanger-svommehall": "/kultur-og-fritid/svommehaller/stavanger-svommehall2/",
  "no-tastahallen": "/kultur-og-fritid/svommehaller/tastahallen/",
};
export const stavangerHoursUrl = id => Object.hasOwn(stavangerPaths, id)
  ? "https://www.stavanger.kommune.no" + stavangerPaths[id] : undefined;

export function parseStavangerPool(html, source, id, previous) {
  const $ = load(html);
  const block = $(".openinghours").filter((_, node) => /^Åpningstider(?: for publikum)?:?$/u.test(text($(node).children("h2").text())));
  const weeks = block.children("dl.openinghours__list").toArray();
  if (block.length !== 1 || weeks.length !== 3 || !$(weeks[0]).hasClass("active")) {
    throw new Error("Missing current Stavanger calendar");
  }
  if (!/(?:Billettsalget|Inngang til anlegget) stenger en time før stengetid/iu.test(block.find(".openinghours__after").text())) {
    throw new Error("Stavanger ticket cutoff needs review");
  }
  const mainText = text($("main").text());
  if (!/30 minutter før (?:hallen stenger|stengetid)/iu.test(mainText)) throw new Error("Stavanger pool exit rule needs review");
  const day = dateIn(source, "Europe/Oslo");
  const monday = dateAt(day, -weekday(day));
  // At the ISO week-53 rollover Stavanger published weeks 53, 2, 3.
  // The latter IDs conflict with their "next week" labels. Only the active
  // tab has unambiguous dates. Never move a week onto a different date.
  const rollover = weeks.every((week, index) =>
    $(week).attr("id") === "openinghours-week-" + [53, 2, 3][index] &&
    $(week).attr("aria-label") === ["Denne uken", "Neste uke", "Om to uker"][index] &&
    $(week).hasClass("active") === (index === 0));
  // Jan2/3 public pages label the active tab "Denne uken" but reset its
  // ID to week 1 before the ISO-53 weekend is finished. We may renew only
  // the remaining days independently corroborated by the already-published
  // exact week-53 programme. Never assign the ambiguous future tabs.
  const labelledWeekend = day>="2027-01-02"&&day<="2027-01-03"&&
    source.url===stavangerHoursUrl(id) && weeks.every((week,index)=>
      $(week).attr("id")==="openinghours-week-"+(index+1)&&
      $(week).attr("aria-label")===["Denne uken","Neste uke","Om to uker"][index]&&
      $(week).hasClass("active")===(index===0)) &&
    JSON.stringify(block.find("button[aria-controls], a[aria-controls]").map((_,el)=>
      [text($(el).text()),$(el).attr("aria-controls")]).get())===
    JSON.stringify(["Denne uken","openinghours-week-1","Neste uke","openinghours-week-2","Om to uker","openinghours-week-3"]);
  const notes = [];
  if (/Billetten er gyldig i 1,5 time, og alle må ut av bassenget/u.test(mainText)) {
    notes.push("Billetten gjelder i 90 minutter.");
  }
  if (id === "no-kvernevik-svommehall" && text(block.find(".openinghours__after").text()).includes(
    "På onsdager mellom klokken 17.00 - 20.00 og på torsdag morgen så er det organisert svømmetrening i deler av bassenget.")) {
    notes.push("Deler av bassenget brukes til svømmetrening onsdager kl. 17–20 og torsdag morgen.");
  }
  const result=((rollover||labelledWeekend) ? weeks.slice(0, 1) : weeks).flatMap((week, index) => {
    const from = dateAt(monday, index * 7);
    const thursday = dateAt(from, 3);
    const weekYear = thursday.slice(0, 4);
    const number = 1 + Math.floor((Date.parse(thursday) - Date.parse(weekYear + "-01-01")) / (7 * dayMs));
    if (!labelledWeekend && $(week).attr("id") !== "openinghours-week-" + number) throw new Error("Stavanger calendar week is out of date");
    const rows = $(week).children("dt,dd").toArray();
    if (rows.length !== 14) throw new Error("Incomplete Stavanger calendar");
    const regular = weekdays.map((name, dayIndex) => {
      if (text($(rows[dayIndex * 2]).text()).toLowerCase() !== name) throw new Error("Unexpected Stavanger weekday");
      const cell = $(rows[dayIndex * 2 + 1]);
      cell.find("br").replaceWith(" ");
      const value = text(cell.text());
      if (cell.hasClass("openinghours__hours--closed") && /^Stengt\.?$/iu.test(value)) return [];
      const slots = intervals(value);
      const leftover = slots.reduce((acc, interval) => acc.replace(interval.all, ""), value);
      if (!slots.length || !/^[\s*]*$/u.test(leftover)) throw new Error("Unreviewed Stavanger schedule note");
      return slots;
    });
    const deadlines = offset => regular.map(slots => slots.map(({ start, end }) => ({ start, end: end - offset })).filter(slot => slot.start < slot.end));
    const to = dateAt(from, 6);
    return [
      timetable("Publikumsbading", "swim", deadlines(30), from, to, source, { notes }),
      timetable("Siste innslipp", "entry", deadlines(60), from, to, source),
      ...(id === "no-stavanger-svommehall" && /I helgene sperres bassenget på midten/u.test(mainText)
        ? [timetable("25 m banesvømming", "swim", deadlines(30).map((slots, index) => index < 5 ? slots : []),
          from, to, source, { poolLength: 25 })] : []),
    ];
  });
  if(!labelledWeekend)return result;
  const firstDay=weekday(day);
  if(previous?.id!==id||previous.sources?.hours?.url!==source.url||
    !Number.isFinite(Date.parse(previous.sources.hours.checkedAt))||
    Date.parse(previous.sources.hours.checkedAt)>Date.parse(source.checkedAt)||
    previous.exceptions?.length||previous.hours?.length!==result.length||
    result.some(group=>{
      const matches=previous.hours.filter(old=>old.label===group.label&&old.kind===group.kind&&
        old.poolLength===group.poolLength&&old.source?.url===source.url&&
        ["2026-12-28","2027-01-02","2027-01-03"].includes(old.validFrom)&&old.validFrom<=day&&old.validTo==="2027-01-03"&&
        Number.isFinite(Date.parse(old.source.checkedAt))&&Date.parse(old.source.checkedAt)<=Date.parse(source.checkedAt)&&
        JSON.stringify(old.notes??[])===JSON.stringify(group.notes??[])&&
        JSON.stringify(old.week.slice(firstDay))===JSON.stringify(group.week.slice(firstDay)));
      return matches.length!==1;
    }))throw Error("Stavanger calendar week is out of date; published weekend does not corroborate prior exact dates");
  return result.map(group=>({...group,validFrom:day,week:group.week.map((slots,index)=>index<firstDay?null:slots)}));
}

const aarhusSlugs = {
  "dk-aarhus-svoemmestadion": "aarhus-svoemmestadion",
  "dk-badeanstalten-spanien": "badeanstalten-spanien",
  "dk-gellerupbadet": "gellerupbadet",
  "dk-lyseng-svoemmebad": "lyseng-svoemmebad",
};
export const aarhusHoursUrl = id => Object.hasOwn(aarhusSlugs, id)
  ? "https://vigirbyenpuls.dk/svoemmehaller/" + aarhusSlugs[id] + "/aabningstider" : undefined;

export function parseAarhusPool(html, source, id) {
  const $ = load(html);
  const today = dateIn(source, "Europe/Copenhagen");
  const revised = today >= "2026-12-30";
  const stadium = id === "dk-aarhus-svoemmestadion";
  if (revised) {
    const canonical = $("head link[rel~=canonical i]");
    if (!aarhusHoursUrl(id) || source.url !== aarhusHoursUrl(id) || canonical.length !== 1 ||
        canonical.attr("href") !== source.url || $("main").length !== 1) throw new Error("Unrecognised Aarhus venue");
    $("script,style,template,[hidden],[aria-hidden=true i],[style*='display:none' i],[style*='display: none' i]").remove();
  }
  $("br").replaceWith("\n");
  const main = $("main");
  const headings = label => main.find("h2,h3,h4").filter((_, node) => text($(node).text()) === label);
  const title = id === "dk-aarhus-svoemmestadion" ? "Normale åbningstider" : "Åbningstider";
  const regular = headings(title).filter((_, node) => /^Mandag/iu.test(text($(node).next("p").text())));
  // Christmas dates are a separate layer over the weekly schedule. After
  // 3 January the city can retire that list without retiring ordinary hours.
  const christmasEnd = "2027-01-03";
  const endDate = revised ? "2027-01-31" : christmasEnd;
  let startDate = today > christmasEnd ? "2027-01-04" : revised && stadium ? "2026-12-22" : "2026-12-07";
  if (regular.length !== 1 || today < startDate || today > endDate) {
    throw new Error("Missing reviewed Aarhus winter edition");
  }
  const paragraphs = main.find("p").toArray().map(node => text($(node).text()));
  if (!paragraphs.some(line => /Billetsalget lukker 45 min\./u.test(line) && /bassinerne 20 min\./u.test(line))) {
    throw new Error("Aarhus admission or pool exit rule changed");
  }
  const age = "Voksensvømning";
  const schedule = Array(7).fill(null);
  for (const raw of regular.next("p").text().split("\n").map(text).filter(Boolean)) {
    const selector = raw.match(/^[\p{L} ,–-]+?(?=\s+kl\.|\s+LUKKET|\s+\d)/iu)?.[0].toLowerCase();
    if (!selector) throw new Error("Unexpected Aarhus weekday line");
    const indexes = [...selector.matchAll(new RegExp(weekdays.join("|"), "gu"))].map(([label]) => weekdays.indexOf(label));
    const days = /[-–]/u.test(selector) && indexes.length === 2
      ? weekdays.slice(indexes[0], indexes[1] + 1).map(label => weekdays.indexOf(label)) : indexes;
    const value = raw.slice(selector.length).replace(/\(saunaen tænder først 07\.45\)/u, "");
    const slots = intervals(value, /voksensvømning/u.test(value));
    const leftover = slots.reduce((acc, slot) => acc.replace(slot.all, ""), value);
    if (!days.length || (!slots.length && !/LUKKET/u.test(value)) ||
      (slots.length && leftover.replace(/kl\.|voksensvømning|\+|\s/gu, ""))) throw new Error("Unexpected Aarhus swim hours");
    for (const index of days) {
      if (schedule[index] !== null) throw new Error("Duplicate Aarhus weekday");
      schedule[index] = slots.map(({ start, end }, i) => ({
        start, end, ...(i > 0 && value.includes("voksensvømning") ? { restricted: true, note: age } : {}),
      }));
    }
  }
  if (schedule.includes(null)) throw new Error("Aarhus timetable is incomplete");
  const spanien = id === "dk-badeanstalten-spanien";
  if (spanien && !paragraphs.some(line => /^Tirsdag og torsdage fra kl\. 18 .* fra 15 år\./u.test(line))) {
    throw new Error("Aarhus adult evening rule needs review");
  }
  const deadline = (slots, offset, adultEvening = false) => slots.flatMap(({ start, end, restricted, note }, index) => {
    const close = slots[index + 1]?.start === end ? end : end - offset;
    if (close <= start) return [];
    if (adultEvening && start < 1080 && close > 1080) return [
      { start, end: 1080 }, { start: 1080, end: close, restricted: true, note: "Voksenaften fra 15 år" },
    ];
    return [{ start, end: close, ...(restricted ? { restricted, note } : {}) }];
  });
  const christmas = headings("Juleåbningstider");
  const holidayList = christmas.first().next("ul").children("li");
  if (christmas.length > 1 || ((christmas.length || today <= christmasEnd) && holidayList.length < 5)) {
    throw new Error("Aarhus Christmas timetable is missing");
  }
  const holidayDays = new Map();
  for (const node of holidayList.toArray()) {
    const line = text($(node).text());
    const datePart = line.match(/^([\d., –-]+(?:\s+og\s+[\d.]+)?)\s+(december|januar)\s+(.*)$/iu);
    if (!datePart) throw new Error("Unknown Aarhus Christmas date");
    const [, days, month, raw] = datePart;
    const values = [...days.matchAll(/\d+/gu)].map(([n]) => Number(n));
    const dates = /[-–]/u.test(days) && values.length === 2
      ? Array.from({ length: values[1] - values[0] + 1 }, (_, i) => values[0] + i) : values;
    const slots = /^LUKKET$/iu.test(raw) ? [] : intervals(raw, true);
    const remaining = slots.reduce((acc, slot) => acc.replace(slot.all, ""), raw);
    if (!dates.length || (!slots.length ? !/^LUKKET$/iu.test(raw) : remaining.replace(/kl\.|voksensvømning|\+|\s/gu, ""))) {
      throw new Error("Missing Aarhus holiday times");
    }
    for (const date of dates) {
      const key = (month === "januar" ? "2027-01-" : "2026-12-") + String(date).padStart(2, "0");
      if (holidayDays.has(key) || key < "2026-12-21" || key > christmasEnd) throw new Error("Aarhus holiday dates need review");
      holidayDays.set(key, slots.map(({ start, end }, i) => ({
        start, end, ...(i > 0 && raw.includes("voksensvømning") ? { restricted: true, note: age } : {}),
      })));
    }
  }
  for (const key of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) {
    if (today <= christmasEnd && !holidayDays.has(key)) throw new Error("Missing Aarhus holiday decision for " + key);
  }
  const shortDates = new Set();
  if (revised) {
    const changes = stadium ? [
      ["22. december er svømmehallen åben fra 07-10 samt 15-21, da broen skal repareres", ["2026-12-22"], "repair"],
      ["10. januar er svømmehallen lukket pga. Midt Øst Cup", ["2027-01-10"], "closed"],
      ["15. og 16. januar er bassinet der omlagt til kortbaner pga. AGF klubmesterskaber.", ["2027-01-15", "2027-01-16"], "short"],
    ] : [];
    // A competing notice must not be hidden by the otherwise complete
    // ordinary table, including notices outside the Christmas list.
    const recognised = new Set([...holidayList.toArray().map(node => text($(node).text())), ...changes.map(([notice]) => notice)]);
    const dated = main.find("p,h2,h3,h4,li:not(:has(p)),[role=alert]").toArray()
      .map(node => text($(node).text())).filter(line => /\d\.\s*(?:jan(?:uar)?|dec(?:ember)?)\b/iu.test(line));
    if (dated.some(line => !recognised.has(line))) throw new Error("Unexpected Aarhus winter notice");
    if (stadium && !paragraphs.some(line => line.includes("Mandag samt torsdag-søndag svømmes der i bassinet fulde længde (langbane)") &&
        line.includes("tirsdag og onsdag og dermed svømmes der på 25m (kortbane)"))) {
      throw new Error("Changed Aarhus course lengths");
    }
    for (const [notice, dates, action] of changes) {
      if (!dated.includes(notice)) {
        if (dates.at(-1) >= today) throw new Error("Missing Aarhus stadium decision");
        if (dates.at(-1) >= startDate) startDate = dateAt(dates.at(-1), 1);
        continue;
      }
      for (const date of dates) {
        if (holidayDays.has(date)) throw new Error("Conflicting Aarhus stadium dates");
        if (action === "short") shortDates.add(date);
        holidayDays.set(date, action === "closed" ? [] : action === "repair"
          ? [{ start: 420, end: 600 }, { start: 900, end: 1260 }] : schedule[weekday(date)]);
      }
    }
    for (const date of holidayDays.keys()) if (date < startDate) holidayDays.delete(date);
  } else if (stadium) {
    if (!paragraphs.some(line => /16\., 17\. og 18\. samt 21\. december åbner svømmehallen først kl\. 15\.00/u.test(line))) {
      throw new Error("Aarhus stadium exceptions need review");
    }
    for (const date of ["2026-12-16", "2026-12-17", "2026-12-18", "2026-12-21"]) {
      holidayDays.set(date, schedule[weekday(date)].filter(slot => slot.start >= 900));
    }
  }
  const definitions = [["Offentlig svømning", "swim", 20], ["Sidste indgang", "entry", 45]];
  const hours = definitions.map(([label, kind, offset]) => timetable(label, kind,
    schedule.map((slot, i) => deadline(slot, offset, spanien && [1, 3].includes(i))), startDate, endDate, source));
  const exceptions = definitions.flatMap(([, kind, offset]) => [...holidayDays].map(([day, slots]) => ({
    from: day, to: day, kind, intervals: deadline(slots, offset, spanien && [1, 3].includes(weekday(day))),
  })));
  if (!stadium) return { hours, exceptions };

  const shortOnOpeningDay = !revised && paragraphs.some(line => line === "7. december er der kortbaner");
  if (shortOnOpeningDay) {
    holidayDays.set(startDate, schedule[0]);
    shortDates.add(startDate);
  }
  const lapSchedules = [25, 50].map(length => {
    const isLength = date => ([1, 2].includes(weekday(date)) || shortDates.has(date) ? 25 : 50) === length;
    const label = length === 25 ? "Kortbane 25 m" : "Langbane 50 m";
    const week = schedule.map((slots, index) => ([1, 2].includes(index) ? 25 : 50) === length ? deadline(slots, 20) : []);
    return {
      hours: timetable(label, "swim", week, startDate, endDate, source, { poolLength: length }),
      exceptions: [...holidayDays].map(([day, slots]) => ({
        from: day, to: day, label, kind: "swim", intervals: isLength(day) ? deadline(slots, 20) : [],
      })),
    };
  });
  return {
    hours: [hours[1], ...lapSchedules.map(lap => lap.hours)],
    exceptions: [...exceptions.filter(item => item.kind === "entry"), ...lapSchedules.flatMap(lap => lap.exceptions)],
  };
}
