import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { dateIn, exceptionListForKind, hoursEntry, parseInterval } from "./finnish-pool-hours-shared.mjs";
import { winterDocument } from "./nordic-winter-document.mjs";

const from = "2026-12-30", through = "2027-01-31";
const holidays = ["2026-12-31", "2027-01-01", "2027-01-06"];

// These halls have published shorter year-end calendars as Christmas dates
// passed. The entire visible page and any separate holiday page must still
// match. A previous calendar is superseded only if its full published
// programme (including exceptions) is the one reviewed for this migration.
export function finnishPreviousProgramme(section) {
  const hours = section.hours.map(group => ({ ...group, source: group.source?.url }));
  const canonical = (_, value) => value && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value;
  return createHash("sha256").update(JSON.stringify([hours, section.exceptions], canonical)).digest("hex");
}

const date = key => /^\d{4}-\d{2}-\d{2}$/u.test(key) ? key :
  Number(key) >= 30 ? "2026-12-" + key : "2027-01-" + String(key).padStart(2, "0");
const day = (value, offset = 0) => {
  if (value === null) return null;
  if (value === "") return [];
  return value.split("+").map(part => {
    const [range, note] = part.split("|");
    const { start, end } = parseInterval(range);
    if (end + offset <= start || end + offset > 1440) throw Error("Invalid Finnish pool or entry cutoff");
    return { start, end: end + offset, ...(note && { restricted: true, note }) };
  });
};

function project(spec, source) {
  const calendar = spec.schedule(source);
  const validFrom = spec.from ?? from, validTo = spec.through ?? through;
  const hours = [], exceptions = [];
  function programme(kind, label, rows, changes, offset, notes = []) {
    if (rows.length !== 7) throw Error("Incomplete year-end swimming week");
    const group = hoursEntry(label, kind, rows.map(row => day(row, offset)), validFrom, validTo, source);
    group.notes = notes;
    hours.push(group);
    const dated = new Map(Object.entries(changes).map(([key, row]) =>
      [date(key), row === null ? "unconfirmed" : day(row, offset)]));
    exceptions.push(...exceptionListForKind(dated, holidays, validFrom, validTo, kind));
  }
  programme("swim", calendar.label ?? "Yleisöuinti", calendar.week, calendar.changes, calendar.waterOffset, calendar.notes);
  if (calendar.facilityOnly) hours[0].facilityOnly = true;
  if (calendar.unknownAdmission) {
    // A ticket desk or service point is not a universal entry cutoff.
    const empty = row => row === "" ? "" : null;
    const uncertain = Object.fromEntries(Object.entries(calendar.changes).map(([key, row]) => [key, empty(row)]));
    programme("entry", "Sisäänpääsy", calendar.week.map(empty), uncertain, 0,
      ["Yleistä viimeistä sisäänpääsyaikaa ei ole ilmoitettu."]);
  } else if (calendar.entry || calendar.ticketOffset != null) {
    programme("entry", calendar.entryLabel ?? "Kassa", calendar.entry ?? calendar.week,
      calendar.entryChanges ?? calendar.changes, calendar.ticketOffset, calendar.entryNotes);
  }
  // An entry day may differ from the pool day. In particular, do not infer
  // a normal holiday ticket desk from an altered swimming schedule.
  if (hours.length === 2 && calendar.entryChanges &&
    Object.keys(calendar.changes).some(key => !Object.hasOwn(calendar.entryChanges, key))) {
    throw Error("Missing holiday ticket office confirmation");
  }
  if (calendar.morning) {
    const { label, start, end, rows, notes } = calendar.morning;
    if (rows.length !== 7 || start <= validTo || end < start || end > through) throw Error("Invalid morning programme");
    hours.push({ ...hoursEntry(label, "swim", rows.map(row => day(row)), start, end, source), notes });
  }
  // An elapsed, independently verified holiday is not refreshed by an
  // ordinary timetable that no longer includes it.
  if(spec.historicalExceptions && Date.parse(source.checkedAt)>=Date.parse(spec.alternateFrom)){
    for(const row of exceptions)
      if(spec.historicalExceptions.days.includes(row.from)&&row.from===row.to&&!row.unconfirmed)
        row.source={url:spec.url,checkedAt:spec.historicalExceptions.checkedAt};
  }
  return { hours, exceptions, ...(spec.extraUrl && {
    hoursSupplement: { url: spec.extraUrl, checkedAt: source.checkedAt },
  }) };
}

// A dated holiday notice can finish before the previously reviewed weekly
// programme. Carry later rows only within the prior validity window, under
// their own original source stamps. Reject changes to even one later row.
function laterHours(spec, section) {
  const cutoff = spec.through ?? through;
  const next = new Date(Date.parse(cutoff) + 86400000).toISOString().slice(0, 10);
  const hours = section.hours.filter(h => h.validTo > cutoff && h.label !== spec.morningLabel).map(h =>
    h.validFrom >= next ? h : { ...h, validFrom: next });
  if (!hours.length || !spec.continuation || hours.some(h => !h.source?.checkedAt) ||
      finnishPreviousProgramme({ hours, exceptions: [] }) !== spec.continuation) return;
  return hours;
}

// The resort prints its server clock and the same Unix timestamp twice.
// Ignore only that exact counter block. All visitor notices stay in scope.
const ikaalinenClock = /<div class="statistics">\s*<div class="statistics-now">\s*\d\d-\d\d-\d{4} \d\d:\d\d:\d\d<br>\s*(\d{10})\s*<\/div>\s*<div class="statistics-then">\s*<br>\s*<\/div>\s*<div class="statistics-time">\s*-\1\s*<\/div>\s*<\/div>/u;

export function finnishYearEndPool(spec) {
  const { id, url, extraUrl, website = url, before = url } = spec;
  return {
    id, url, extraUrl, through: spec.through ?? through,
    matches(facility, section) {
      return facility.id === id && facility.name === spec.name && facility.municipalityCode === spec.code &&
        (facility.sections.length === 1 || id === "fi-keravan-uimahalli" && facility.sections.length === 2 &&
          facility.sections[0] === section && facility.sections[1].id === "fi-keravan-maauimala" &&
          facility.sections[1].environment === "outdoor") && section.id === id && section.name === spec.name &&
        (section.website === website || id === "fi-ulvilan-uimahalli" && section.website === extraUrl ||
          id === "fi-kiteen-uimahalli-vespeli" && section.website === url) &&
        section.environment === (spec.environment ?? "indoor") && !facility.upcoming &&
        !section.memberSwimming && !section.nonPublicAccess && !section.reservationOnly && !section.closure;
    },
    parse(html, source, key, extraHtml) {
      const today = dateIn(source);
      if (id === "fi-ikaalisten-kylpyla") html = html.replace(ikaalinenClock, "");
      const digest = winterDocument(html, { allowRepeatedTitle: spec.repeatedTitle }).digest;
      const alternate = digest === spec.alternate &&
        (!spec.alternateFrom || Date.parse(source.checkedAt) >= Date.parse(spec.alternateFrom));
      const reviewed = digest === spec.proof || alternate;
      const extraProof = alternate && spec.alternateExtraProof ? spec.alternateExtraProof : spec.extraProof;
      if (key !== id || source.url !== url || today < (spec.from ?? from) || today > (spec.through ?? through) ||
        !reviewed ||
        extraUrl && (!extraHtml || winterDocument(extraHtml).digest !== extraProof)) {
        throw Error(id + " published Finnish holiday timetable or notices need review");
      }
      return project(spec, source);
    },
    ownsPrevious(section, replacement, now) {
      const source = section.sources.hours;
      if (section.holidays.length || section.sources.specialHours || section.closure) return false;
      if (source?.checkedAt === "" && [website, url, before].includes(source.url) &&
        !section.sources.hoursSupplement && !section.hours.length && !section.exceptions.length) return true;
      if (!source || !(Date.parse(source.checkedAt) <= +new Date(now))) return false;
      if (section.hours.some(group => !(Date.parse(group.source?.checkedAt) <= +new Date(now)))) return false;
      const supplement = section.sources.hoursSupplement;
      const previousKey = finnishPreviousProgramme(section);
      const prior = (!supplement || supplement.url === (spec.previousSupplement ?? extraUrl) &&
        Date.parse(supplement.checkedAt) <= +new Date(now)) &&
        (source.url === before && [spec.previous, spec.previousEdition].includes(previousKey) ||
          source.url === url && spec.currentPrevious === previousKey);
      const current = project(spec, source);
      const later = laterHours(spec, section) ?? [];
      if (prior && section.hours.some(h => h.validTo > (spec.through ?? through)) && !later.length) return false;
      if (!prior && !(source.url === url && same(section.hours, [...current.hours, ...later]) &&
        same(section.exceptions, current.exceptions) && same(supplement, current.hoursSupplement))) return false;
      replacement.hours.push(...later);
      return true;
    },
  };
}

// Louhi's own updated atmosphere-swim article now independently agrees
// with its footer: New Year's Eve closes at 18, not the former Ideapark
// promotion's 20. Retain the exact old public swim/entry week and apply
// the existing pool and ticket offsets, not the restaurant clock.
export function louhiCurrentHolidayRoute(legacy, proofs={main:"526a4f9874cd3eac907c3c1fd9421db9d9f401bfb8174322ba6c5c216c59538f",article:"568b149179d693dd125e959219b3cdd65466a5f491e7b6d95c80e6c95d5ad706"}) {
  const id="fi-vesimaailma-louhi",url="https://vesimaailmalouhi.fi/",extraUrl=url+"tunnelmauinteja-joulukuussa/";
  return {...legacy,id,url,extraUrl,reviewedFrom:"2026-12-31",through,
    matches(f,s){return f.id===id&&f.name==="Vesimaailma Louhi"&&f.operator==="Lempäälä"&&f.municipalityCode==="418"&&f.sections.length===1&&
      s.id===id&&s.name===f.name&&s.website===url&&s.address==="Ideaparkinkatu 4, 37570 Lempäälä"&&s.environment==="indoor"&&!f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&!s.closure&&s.sources.hours?.url===url;},
    parse(html,source,key,article){
      if(key!==id||source.url!==url||dateIn(source)<"2026-12-31"||dateIn(source)>through||
        winterDocument(html).digest!==proofs.main||!article||winterDocument(article).digest!==proofs.article)
        throw Error("Louhi current holiday publication changed");
      const result=legacy.parse(html,source,key);
      result.exceptions=result.exceptions.filter(e=>e.from!=="2026-12-31");
      for(const [kind,end] of [["swim",1050],["entry",1020]])result.exceptions.push({from:"2026-12-31",to:"2026-12-31",kind,intervals:[{start:360,end}],source:{url:extraUrl,checkedAt:source.checkedAt}});
      return {...result,hoursSupplement:{url:extraUrl,checkedAt:source.checkedAt}};
    },
    ownsPrevious(s,result,now){
      const src=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(s.closure||s.holidays?.length||s.sources?.specialHours||src?.url!==url||!Number.isFinite(Date.parse(src.checkedAt))||Date.parse(src.checkedAt)>+new Date(now)||
        s.hours.some(h=>h.source?.url!==url||h.source?.checkedAt!==src.checkedAt))return false;
      const previous=finnishPreviousProgramme(s);
      return previous==="ada1ada2525a5ee91d2d384adad0d55a6542b0b541b7994bf5f0f21410304e06"&&!supp||
        supp?.url===extraUrl&&supp.checkedAt===src.checkedAt&&previous===finnishPreviousProgramme({...result,exceptions:result.exceptions.map(e=>e.source?{...e,source:{url:e.source.url,checkedAt:src.checkedAt}}:e)});
    },
  };
}
// Three case-specific current January 1 editions. The venue has removed
// elapsed December rows, so this is not merely a fresh stamp for the old
// programme. The exact current observed editions still identify the complete
// ordinary and remaining holiday schedules; other site modifications fail closed.
const current119From="2027-01-01";
const current119Virkku={
  id:"fi-virkistysuimala-virkku",digest:"6dbe24ee5564e5c4b02662fd8bba9a4b000c19f8a8688f6093bf1a06ea2effa8",
  observed:"2027-01-01T20:00:34.764Z",
  previous:"5fa9c57f97127605499aa9edf3680c6ccd475765be1ccff6a7eba853cd255ce3",
};
const current119Vierumaki={
  id:"fi-vierumaen-uimahalli",digest:"d40a6383fdffe95fab4e4bc9429ca9b047da804e818a938598c1955fff84e6e3",
  observed:"2027-01-01T20:00:34.649Z",
  previous:"52a60d514d8d8ffbb1d9e2ac6b56894dd29a070dcd91ea594363f9fbb787d66d",
};
// Current municipal Finnish page on January 1 removed the old pool-week
// heading and past holiday weeks. The remaining weekly block is gym-only.
// Renew just the explicitly dated pool programme through January 6;
// laterHours retains the independently reviewed Jan7–31 week unchanged.
const liperi123Observed="2027-01-01T21:34:51.437Z";
const liperi123Digest="d00ab34d7d057c57e036afc1e7e3062e03cd04b369c0682b3f15d177eb4d9d7e";
const liperi123Previous="d878028cbbdc7505d1cf7ff15cf04e80359d807ae47fb8828bb53c2b6892c3b1";
// Kuhmo current native January edition, exact dates through January 17.
// No ordinary programme after that date is established.
const kuhmo123Observed="2027-01-01T21:37:33.308Z";
const kuhmo123Digest="23bb7ad4d20b48cde3b9ed380da03ce7c77401abf69efba38cbc1f3c3c790cc7";
const kuhmo123Previous="1cff1b3f463935d9199549cb674b5b34a2b6f31b4afe497bef4d8a52a219e21c";
export function finnishJan1Current119Spec(spec,now){
  if(spec?.id==="fi-kuhmon-uimahalli"&&Date.parse(now)>=Date.parse(kuhmo123Observed)){
    return {...spec,from:current119From,proof:undefined,alternate:kuhmo123Digest,alternateFrom:kuhmo123Observed,
      currentPrevious:kuhmo123Previous,schedule:()=>{
        const calendar=kuhmo();
        return {...calendar,changes:Object.fromEntries(Object.entries(calendar.changes).filter(([day])=>Number(day)<=17))};
      }};
  }
  if(spec?.id==="fi-liperin-uimahalli-liprakka"&&Date.parse(now)>=Date.parse(liperi123Observed)){
    return {...spec,from:current119From,proof:undefined,alternate:liperi123Digest,alternateFrom:liperi123Observed,
      currentPrevious:liperi123Previous,schedule:()=>({week:Array(7).fill(null),
        changes:{1:"",2:"13-17",3:"13-17",4:"9-18.30",5:"9-20.30",6:""},
        waterOffset:-20,facilityOnly:true,
        notes:["Yleisöuinti 4.1. klo 9–13, sen jälkeen vesipeuhupäivä klo 13–18.30 tavallisella uintimaksulla. Uintiaika päättyy klo 18.10."]})};
  }
  const current=[current119Virkku,current119Vierumaki].find(r=>r.id===spec?.id);
  if(!current||!(Date.parse(now)>=Date.parse(current.observed)))return spec;
  return {...spec,from:current119From,proof:undefined,alternate:current.digest,alternateFrom:current.observed,
    currentPrevious:current.previous};
}

// The exact current Louhi main page alone now confirms all remaining ordinary
// and holiday periods, including ticket and pool cutoff. Its December article
// is not rechecked into today's hours and its old historical receipt is not
// restamped. Only the exact previously owned programme may be migrated.
const louhi119Observed="2027-01-01T20:00:33.174Z";
const louhi119Digest="4426eaf87675925ecf406d939a85ce6981b6760492ca5f005b0cbc5e6ca3036d";
const louhi119Previous="51f056adcce89618783fd80a6220021c468e6e8ccae035008e9f98d47cdb13b7";
// Jan2 native main article retained the exact standing week, both cutoffs
// and dated January holiday semantics. The full parser produced an
// identical programme fingerprint to the prior published one.
const louhi137Observed="2027-01-02T03:50:30.525Z";
const louhi137Digest="7e9074f5a8c53fb0b11969615ea4d27a0fe01cbfe660d064c47756672c791fa0";
export function louhiReviewedArticleAt(checkedAt) {
  return Date.parse(checkedAt)>=Date.parse(louhi137Observed)?louhi137Digest:louhi119Digest;
}
export function louhiCurrentJan1Route(legacy,proof){
  const historical=louhiCurrentHolidayRoute(legacy),{id,url,extraUrl}=historical;
  return {...historical,extraUrl:undefined,reviewedFrom:current119From,
    parse(html,source,key){
      if(key!==id||source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(louhi119Observed))||
          dateIn(source)>through||winterDocument(html).digest!==(proof??louhiReviewedArticleAt(source.checkedAt)))
        throw Error("Louhi current January 1 publication changed");
      const result=legacy.parse(html,source,key);
      return {...result,hours:result.hours.map(h=>({...h,validFrom:current119From})),
        exceptions:result.exceptions.filter(e=>e.from>=current119From)};
    },
    ownsPrevious(s,result,now){
      const src=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(s.closure||s.holidays?.length||s.sources?.specialHours||src?.url!==url||
          !Number.isFinite(Date.parse(src.checkedAt))||Date.parse(src.checkedAt)>+new Date(now)||
          s.hours.some(h=>h.source?.url!==url||h.source?.checkedAt!==src.checkedAt)||
          supp&&(supp.url!==extraUrl||!(Date.parse(supp.checkedAt)<=Date.parse(src.checkedAt))))return false;
      const previous=finnishPreviousProgramme(s);
      return previous===louhi119Previous&&supp?.checkedAt===src.checkedAt||
        previous===finnishPreviousProgramme(result);
    },
  };
}

export function finnishYearEndRoute(legacy, now) {
  if(legacy?.id==="fi-vesimaailma-louhi"&&Date.parse(now)>=Date.parse(louhi119Observed))return louhiCurrentJan1Route(legacy);
  if(legacy?.id==="fi-vesimaailma-louhi"&&dateIn({checkedAt:now})>="2026-12-31")return louhiCurrentHolidayRoute(legacy);
  const spec = finnishJan1Current119Spec(legacy && finnishYearEndEditions.find(row => row.id === legacy.id),now);
  if (!spec || spec.first || dateIn({ checkedAt: now }) < (spec.from ?? from)) return legacy;
  const pool = finnishYearEndPool(spec);
  // Keep the existing location, registry ID and facility checks for adapters
  // whose source also covers other fields. This review concerns hours only.
  return { ...pool, destination: legacy.destination,
    ...(legacy.url === pool.url && legacy.fetch && { fetch: legacy.fetch }),
    matches: (facility, section) => pool.matches(facility, section) &&
      (!legacy.matches || legacy.matches(facility, section) ||
        // Both Kaskelotti pages moved. Reuse the original municipality,
        // sports registry, address and location checks after migration.
        spec.id === "fi-ulvilan-uimahalli" && [spec.before, spec.url].includes(section.sources.hours?.url) &&
          legacy.matches(facility, { ...section, website: spec.website,
            sources: { ...section.sources, hours: { ...section.sources.hours, url: spec.before } } }) ||
        // Aulanko previously had only an entry programme extending beyond January.
        spec.id === "fi-scandic-aulangon-kylpyla" && section.sources.hours?.url === spec.url &&
        Boolean(laterHours(spec, section))) };
}

// Unless noted the raw times are building hours. Pool exit and ticket
// deadlines apply to ordinary and dated rows separately, including split days.
function kaarina() {
  // Published rows are cashier hours. The swimming period ends 30 min later.
  return {
    week: ["6-20", "10-20", "6-20", "8-20", "6-20", "12-17", "12-17"],
    changes: { 31: "8-15", 1: "", 6: "", 12: "13-20" }, waterOffset: 30, ticketOffset: 0,
  };
}

function karkola() {
  return {
    week: ["", "12-20:30", "12-20:30", "12-20:30", "9:30-18", "12-18", ""],
    changes: { 31: "12-16", 1: "", 2: "", 5: "12-18", 6: "" },
    entryLabel: "Lipunmyynti", waterOffset: -30, ticketOffset: -60,
  };
}

function kirkkonummi() {
  return {
    week: ["7-21", "6-21", "10-21", "6-21", "7-21", "10-18", "10-18"],
    changes: { 31: "6-15", 1: "", 6: "10-18" }, waterOffset: -30, ticketOffset: -60,
    notes: ["Käyntiaika on 1,5 tuntia peseytymis- ja pukeutumisaika mukaan lukien."],
  };
}

function kokemaki() {
  return {
    week: ["", "6-8+14-20", "14-20", "6-8+14-20", "13:30-15|Liikuntarajoitteiset ja eläkeläiset+15-20", "12-17", ""],
    changes: { 31: "6-8+12-18", 1: "", 6: "" },
    notes: ["Uintiaika on 1,5 tuntia kerralla."],
  };
}

function merikarvia() {
  const holiday = "11-19";
  return {
    week: ["15-21", "16-21", "6-9+12-21", "14-21", "6-9+15-21", "12-18", ""],
    changes: { 30: holiday, 31: "", 1: "", 2: holiday, 3: "", 4: holiday, 5: holiday, 6: holiday,
      7: "14-21", 8: "6-9+15-21", 9: "12-18", 10: "" },
    waterOffset: -30, ticketOffset: -60,
  };
}

function suonenjoki() {
  const ordinary = "11-20", morning = "6-8+11-20", weekend = "12-19";
  return {
    week: [ordinary, morning, ordinary, morning, ordinary, weekend, weekend],
    changes: { 31: "6-16", 1: weekend, 5: ordinary, 6: weekend }, waterOffset: -30,
    entry: ["11-19:15", "11-19:15", "11-19:15", "11-19:15", "11-19:15", "12-18:15", "12-18:15"],
    entryLabel: "Rannekkeenmyynti", entryChanges: { 31: null, 1: null, 5: "11-19:15", 6: null },
    notes: [
      "Tiistain aamu-uinnissa saunat eivät ole lämpiminä. Miesten iso sauna on huollossa koko päivän 4.1.2027.",
      "Hiljainen ilta 7.1. klo 17–19.30. Lasten Touhu-torstai 28.1. klo 17–19.30.",
    ],
  };
}

function tanhuvaara() {
  return {
    week: ["16-20:30", "16-20:30", "16-20:30", "16-20:30", "16-20:30", "12-20", "11-17:30"],
    changes: { 31: "11-17:30", 1: "11-17:30", 11: "", 12: "" }, waterOffset: -30,
    notes: [
      "Ratavaraukset tammikuussa 2027: 2.1. klo 18–20 kolme rataa, 3.1. klo 15–17 ja 4.1. klo 16–17 kaksi rataa.",
      "Vesijumppa 5.1. klo 16.15–17. Altailla voi olla ruuhkaa 9.1. klo 18.45–20. Huoltotauko 11.–12.1.",
    ],
  };
}

function wintteri() {
  return {
    week: ["8-21:30", "6-21:30", "12-21:30", "6-21:30", "8-21:30", "9-17:30", "12-17:30"],
    changes: { 31: "", 1: "" }, waterOffset: -30,
    entry: ["8-19:30", "8-19:30", "9:30-19:30", "8-19:30", "8-19:30", "8:45-16", "11:45-16"],
    entryLabel: "Lipunmyynti",
    notes: ["Uintiaika allasosastolla on kaksi tuntia. Lipunmyynnin ollessa suljettuna pääset uimaan vain sarjarannekkeella."],
  };
}

function linnoitus() {
  // The new weekend times and 75-minute ticket cutoff start on 2 Jan.
  // Keep the remaining December dates on the earlier 60-minute cutoff.
  return {
    week: ["12-21", "6:30-21", "6:30-21", "6:30-21", "6:30-21", "10-18", "10-18"],
    changes: { 31: "6:30-14", 1: "", 6: "11-19" }, waterOffset: -30,
    entry: ["12-19:45", "6:30-19:45", "6:30-19:45", "6:30-19:45", "6:30-19:45", "10-16:45", "10-16:45"],
    entryChanges: { 30: "6:30-20", 31: "6:30-13", 1: "", 6: "11-17:45" },
    notes: ["Uintiaika on kaksi tuntia. Ulkoaltailla on omat säästä riippuvat aukioloaikansa."],
  };
}

function neidonkeidas() {
  const early = "6:15-20:45";
  return {
    week: ["8-20:45", early, early, early, early, "10-17:45", "10-17:45"],
    changes: { 31: "6:15-17:45", 1: "", 5: "6:15-17:45", 6: "10-17:45" },
    entry: ["8-20", "6-20", "8-20", "8-20", "8-20", "10-17", "10-17"],
    entryChanges: { 31: "8-17", 1: "", 5: "6-17", 6: "10-17" },
  };
}

function rajamaki() {
  return {
    week: ["6-21", "6-21", "6-21", "10-21", "6-21", "10-19", "10-19"],
    changes: { 31: "10-16", 1: "" }, waterOffset: -15,
    notes: ["Saunat ovat käytössä vain allasosaston aukioloaikoina."],
  };
}

function virkku() {
  return {
    week: ["13-20", "13-20", "7-9+13-20", "13-20", "7-9+13-18", "12-18", ""],
    changes: { 30: "7-20", 31: "13-18", 1: "", 2: "12-18", 5: "13-20", 6: "",
      "2027-03-26":null,"2027-03-27":null,"2027-03-28":null,"2027-03-29":null,"2027-04-30":null },
    facilityOnly: true, unknownAdmission: true, waterOffset: -30,
    notes: ["Lipunmyynti suljetaan tuntia ennen uimalan sulkemista."],
  };
}

function zimmari() {
  return {
    week: ["12-20", "6:30-21", "6:30-21", "6:30-21", "9-20", "9-17", "9-17"],
    changes: { 31: "6:30-16", 1: "", 6: "9-17", 23: "", 24: "", 26: "12-20" },
    facilityOnly: true, unknownAdmission: true, waterOffset: -30,
    notes: [
      "WIBIT-rata on ison altaan radoilla 1–3. Purku alkaa 6.1.2027 klo 15.",
      "Palvelupiste sulkeutuu tuntia ennen uimahallia. Kempeleuinnit 23.–24.1.2027, uimala suljettu.",
    ],
  };
}

function molskis() {
  return {
    week: ["14-21", "7-21", "12-21", "7-9+12-21", "12-21", "12-18", "12-18"],
    changes: { 30: "10-21", 31: "7-18", 1: "", 5: "7-18", 6: "",
      "2027-03-01":"14-21","2027-03-02":"7-21","2027-03-03":"10-21","2027-03-04":"7-21",
      "2027-03-05":"10-21","2027-03-06":"12-18","2027-03-07":"12-18",
      "2027-03-26":null,"2027-03-27":null,"2027-03-28":null,"2027-03-29":null,"2027-04-30":null },
    facilityOnly: true, unknownAdmission: true, waterOffset: -30,
    notes: ["Lipunmyynti päättyy tuntia ja peseytymistilat sulkeutuvat 15 minuuttia ennen hallin sulkemista."],
  };
}

function orivesi() {
  return {
    label: "Yleisuinti", entryLabel: "Kertakäynnin sisäänpääsy",
    week: ["12-20", "8-20", "6-20", "8-20", "6-20", "12-16", "12-16"],
    changes: { 31: "", 1: "", 5: null }, facilityOnly: true, waterOffset: -30, ticketOffset: -60,
    notes: ["Yleisuinti ei vahvista yhden altaan tai radan saatavuutta."],
  };
}

function kiannonKuohut() {
  return {
    week: ["12-20:30", "8-20:30", "12-20:30", "8-20:30", "12-20:30", "12-20:30", "10-18"],
    changes: { 30: "12-20:30", 31: "10-18", 1: "", 2: "12-20:30", 3: "10-18", 4: "12-20:30",
      5: "8-20:30", 6: "10-18", 7: "8-20:30", 8: "12-20:30", 9: "12-20:30", 10: "10-18" },
    waterOffset: -30, ticketOffset: -30,
  };
}

function tuusula() {
  // From 13 January, Wednesdays open one hour later. Both previous
  // Wednesdays in this edition have individually listed opening times.
  return {
    week: ["6-21", "6-21", "12-21", "6-21", "6-21", "11-18", "11-18"],
    changes: { 30: "11-21", 31: "6-18", 1: "", 6: "11-18" },
    entryLabel: "Lipunmyynti", waterOffset: -20, ticketOffset: -60,
    notes: ["Keskiviikkoisin halli avataan klo 12 alkaen 13.1.2027."],
  };
}

function vierumaki(source) {
  // The closing clock on this page is the water exit itself.
  return {
    week: ["8-20", "8-20", "13-20", "13-20", "13-20", "10-20", "10-19"],
    changes: { 31: "10-21", 1: "10-21", 2: "10-21", 3: "10-21", 4: "10-21",
      5: "13-20", 6: "10-17" },
    entryLabel: "Lipunmyynti", ticketOffset: -30,
    notes: [
      "Uinnin jälkeen pesu- ja pukutiloista on poistuttava 30 minuutissa. Kahvila Pihkalan ollessa suljettuna rannekkeet saa Fennadan vastaanotosta.",
      "Kuntoaltaan viidestä radasta yksi on vesijuoksulle. Vesijumppa käyttää osaa virkistysaltaasta 3.1.2027 klo 10–10.30.",
      ...(Date.parse(source?.checkedAt) < Date.parse("2026-12-31T19:00:00Z") ?
        ["Tunnelmauinti 31.12.2026 klo 19–21: kirkkaat valot himmennetään."] : []),
    ],
  };
}

function ahtari() {
  return {
    week: ["", "15-20", "7-10+15-20", "15-20", "7-10+14-20", "12-19", "15-18"],
    changes: { 30: "7-20", 31: "", 1: "", 2: "12-18", 3: "12-18", 4: "15-20", 5: "15-20",
      6: "", 7: "15-20", 8: "7-10+14-20", 9: "12-19", 10: "15-18", 11: "" },
    facilityOnly: true, unknownAdmission: true, waterOffset: -30,
    notes: [
      "Aamulla kassan ollessa kiinni käy sarja- tai vuosilippu tai MobilePay-kertalippu aulassa.",
      "Käyntiaika pukeutumisineen on kaksi tuntia. Lipunmyynti suljetaan tuntia ennen hallin sulkemista.",
    ],
  };
}

function alavus() {
  return {
    week: ["8-20:30", "8-20:30", "8-20:30", "6-20:30", "12-20:30", "12-18", "12-18"],
    changes: { 31: "6-16", 1: "", 5: "8-16", 6: "" },
    facilityOnly: true, unknownAdmission: true, waterOffset: -30,
    notes: [
      "Palvelupiste sulkeutuu tuntia ennen hallin sulkemista.",
      "Ohjattujen ryhmien aikana vesihieronnat, liukumäki ja virtuaalivesijumppa voivat olla pois käytöstä.",
    ],
  };
}

function jarvenpaa() {
  // 9–18 is a building window. No corresponding holiday water or
  // ticket deadline is given for the two shortened weekdays.
  return {
    week: ["6-20:40", "6-20:40", "6-20:40", "6-20:40", "8-20:40", "9-17:30", "9-17:30"],
    changes: { 30: null, 31: null, 1: "", 6: "9-17:30" },
    entry: ["6-20:30", "6-20:30", "6-20:30", "6-20:30", "8-20:30", "9-17:30", "9-17:30"],
    entryLabel: "Lipunmyynti",
    notes: [
      "Halli on avoinna 30.–31.12.2026 klo 9–18. Tarkista poikkeava uintiaika ja lipunmyynti hallilta.",
      "Liukumäki on suljettu vaurion vuoksi.",
      "Saunat sammutetaan arkena klo 20.20–20.40 ja viikonloppuisin sekä arkipyhinä klo 17.10–17.30.",
    ],
  };
}

const joensuu = {
  facilityOnly: true, unknownAdmission: true, waterOffset: -20,
  notes: ["Kokonaiskäyntiaika on kaksi tuntia. Lipunmyynti päättyy tuntia ennen yleisövuoron päättymistä."],
};
function rantakyla() {
  return {
    ...joensuu, week: ["12-20", "6:30-20:30", "12-20", "6:30-20:30", "12-20", "9-17", "9-16"],
    changes: { 30: "", 31: "", 1: "", 5: "6:30-18", 6: "" },
  };
}

function vesikko() {
  return {
    ...joensuu, week: ["6:30-20:30", "12-20", "6:30-20", "12-20", "6:30-20", "10-17", "11-17"],
    changes: { 31: "12-15", 1: "" },
  };
}

function iisalmi() {
  return {
    week: Array(7).fill(null), waterOffset: -30, ticketOffset: -60, entryLabel: "Lipunmyynti ja ovet",
    changes: { 30: "9-21", 31: "6-18", 1: "", 2: "11-18", 3: "11-18", 4: "9-21", 5: "6-21", 6: "11-18", 7: "6-21" },
    notes: ["Uudenvuoden ajan poikkeusohjelma 7.1. asti. Koulut ja ohjatut ryhmät voivat varata osan altaista."],
  };
}

function kiuruvesi() {
  // Cashier and swimming hours coincide during the break. The ordinary
  // Saturday exit is found only in the older schedule. Keep its own stamp.
  return {
    week: Array(7).fill(null), ticketOffset: 0,
    changes: { 30: "15-20.30", 31: "12-17.30", 1: "", 2: "", 3: "", 4: "15-20.30", 5: "15-20.30",
      6: "", 7: "15-20.30", 8: "15-20.30" },
    morning: { label: "Aamu-uinti", start: "2027-01-11", end: through,
      rows: ["", "6.45-8", "", "", "6.45-8", "", ""],
      notes: ["Ohjattu vesijumppa klo 7.10–7.30. Tarkista sisäänpääsy ennen kassan aukeamista."] },
  };
}

function polskis() {
  // Both basins have the same slots. No row confirms Sunday 3 January.
  return {
    label: "Iso ja pieni allas", week: Array(7).fill(null), unknownAdmission: true,
    changes: { 30: "14-20.30", 31: "14-18", 1: "", 2: "10-15.30", 4: "14-20.30", 5: "14-18", 6: "",
      7: "14-20.30", 8: "14-20.30", 9: "10-15.30" },
  };
}

function muurame() {
  // The operator corrected the spring term to 4.1.–16.5.2027. The
  // preceding dated rows override the ordinary week until 4 January.
  return {
    week: ["14-20", "14-20", "6:15-10+14-20", "14-20", "6:15-10+14-20", "12-17:30", "12-17:30"], ticketOffset: -60,
    changes: { 30: "11-17.30", 31: "", 1: "", 2: "", 3: "", 6: "14-20" },
    notes: ["Poistu uimahallista viimeistään puoli tuntia uintiajan päätyttyä."],
  };
}

function vesileppis() {
  return {
    label: "Muumi-Vesiseikkailu (kylpylä)",
    week: ["9-19.30", "9-19.30", "9-19.30", "10-17.30", "10-17.30", "9-19.30", "10-17.30"],
    changes: { 31: "10-17.30", 1: "10-17.30" },
    notes: ["Kelosaunat lämmitetään lauantaisin klo 10–19. Sunnuntaina yhteinen höyrysauna on päällä klo 10–12 ja 16–17.30."],
  };
}

const childRule = "Alle 10-vuotiaat pääsevät allasosastolle vain aikuisen seurassa.";
function eden() {
  return {
    label: "Uintiaika päiväkävijöille", waterOffset: -30,
    week: ["8-21", "8-21", "8-21", "8-21", "8-21.30", "8-21.30", "8-20"],
    changes: Object.fromEntries([30,31,1,2,3,4,5,6].map(key => [key, "8-21.30"])),
    notes: [childRule, "Allasosasto sulkeutuu puoli tuntia ennen kylpylää. Uudenvuodenpäivänä 1.1. ei ole vesijumppaa."],
  };
}

function laajavuori() {
  return {
    label: "Kylpylän uintiaika", waterOffset: -30,
    week: ["8-21", "8-21", "8-21", "8-21", "8-22", "8-22", "8-20"], changes: {},
    notes: [childRule, "Allasosasto sulkeutuu 30 minuuttia ennen kylpylää.",
      "Virtuaalinen saunajooga ti–su klo 17 ja 18. Puolen tunnin tunti maksaa 8 € kylpylälipun lisäksi."],
  };
}

function aulanko() {
  // The holiday rows overlap on December 24–27. Only the day-visitor
  // column after that overlap is used. Hotel guests may enter earlier.
  return {
    label: "Päiväkävijöiden uintiaika", unknownAdmission: true,
    week: ["10-20", "10-20", "10-20", "10-20", "10-21", "10-21", "10-19"],
    changes: { 30: "10-21", 31: "10-21", 1: "10-21", 2: "10-21", 3: "10-20" },
    notes: [childRule, "Poistu altaista ja saunoista aukioloajan päättyessä. Kylpylärakennus sulkeutuu puoli tuntia myöhemmin."],
  };
}

function aaltoAlvari() {
  const ordinary = "6-21", weekend = "10-18:30";
  return {
    label: "Yleisuinti", entryLabel: "Sisäänpääsy", facilityOnly: true,
    week: [ordinary, ordinary, ordinary, ordinary, ordinary, weekend, weekend],
    changes: { 31: "6-14:30", 1: "", 6: weekend }, waterOffset: -30, ticketOffset: -90,
    notes: [
      "Yleisuintiajat koskevat uimahallia, eivät yksittäisen altaan tai radan saatavuutta.",
      "Uinti- ja kuntosaliaika on kolme tuntia pukeutumisineen. Pesuhuoneista on poistuttava 15 minuuttia ennen hallin sulkeutumista.",
      "Muuntoaltaan Wibit-rata on uimataitoisille, syvyys 2 m. Rata on käytössä 30.12. klo 12–20, 31.12. klo 8–13 ja 2.–3.1. klo 10.15–17.55.",
      "25 m hyppyaltaalla on tavallista enemmän hyppyaikaa 6.1.2027 asti.",
    ],
  };
}

function wellamo() {
  const normal = "6-20:30", sat = "10-17:30", gate = "6-19:30";
  return {
    label: "Yleisuinti", entryLabel: "Sisäänpääsy", facilityOnly: true,
    week: ["10-20:30", normal, normal, normal, normal, sat, sat],
    changes: { 31: "6-14", 1: "", 6: "", 29: "6-19+19-20:30|Naisten uintivuoro" },
    entry: ["10-19:30", gate, gate, gate, gate, "10-16:30", "10-16:30"],
    entryChanges: { 31: "6-13", 1: "", 6: "", 29: "6-17:30+17:30-19:30|Naisten uintivuoro" },
    notes: [
      "Yleisuintiajat koskevat uimahallia, eivät yksittäisen altaan tai radan saatavuutta.",
      "Uinti- ja kuntosaliaika on kolme tuntia pukeutumisineen. Pesuhuoneista on poistuttava 15 minuuttia ennen hallin sulkeutumista.",
      "Pe 29.1.2027 klo 19–20.30 on naisten uintivuoro. Miesten lipunmyynti päättyy klo 17.30 ja altaista sekä sauna-, pesu- ja pukutiloista on poistuttava klo 19 mennessä.",
    ],
  };
}

function kauniainen() {
  const day = "6-20:40", weekend = "10-17:40", desk = "6-20";
  // The yearly table covers 2026. Its final row confirms 1 January 2027,
  // but the Epiphany hours above that row belong to the previous year.
  return {
    label: "Uintiaika", entryLabel: "Lipunmyynti",
    week: [day, day, "9-20:40", day, day, weekend, weekend],
    changes: { 31: null, 1: "" },
    entry: [desk, desk, "9-20", desk, desk, "10-17", "10-17"],
    entryChanges: { 31: "6-14", 1: "" },
  };
}

function kemi() {
  const day = "7-20:30";
  return {
    week: [day, day, day, day, day, "12-16:30", "9-16:30"],
    changes: { 31: "7-14:30", 1: "", 6: "", 13: "7-12:30+15-20:30" },
    notes: [
      "Kassa ja kuntosali ovat tavallisesti auki arkisin klo 7–20.30 ja viikonloppuna klo 9–16. Viimeistä sisäänpääsyaikaa ei ole vahvistettu.",
      "Käyttöaika on kaksi tuntia, mukaan lukien kuntosali. Uudenvuodenaattona kassa ja kuntosali suljetaan klo 14.",
      "Ke 13.1.2027 henkilöstön palaveri katkaisee uintiajan. Ikääntyvien vesijumppa on jo klo 12.",
      "Hyppytorni on käytössä arkisin klo 15–15.20 ja sunnuntaisin klo 12–12.30. Muina aikoina käyttö riippuu ratavarauksista.",
    ],
  };
}

function kerava() {
  const normal = "6-21", sat = "11-19";
  return {
    week: [normal, "11-21", normal, normal, normal, sat, sat],
    changes: { 31: "6-16", 1: "", 5: "11-21", 6: "11-18", 7: "" },
    entryLabel: "Lipunmyynti", waterOffset: -30, ticketOffset: -60,
    notes: [
      "Uimahalli on suljettu 7.1.2027 korjaustöiden vuoksi.",
      "Miesten höyrysauna on kaupungin 22.12.2026 tiedotteen mukaan tilapäisesti pois käytöstä. Uudelleenavausaikaa ei ole ilmoitettu.",
      "Keijo-kuntosali on kaupungin 29.12.2026 tiedotteen mukaan tilapäisesti pois käytöstä vesivuotojen vuoksi. Muista kuntosaleista ei ole tässä ilmoituksessa sulkutietoa.",
    ],
  };
}

function kristinestad() {
  const afternoon = "15-20:30", early = "6:30-9+" + afternoon;
  return {
    label: "Simtid", entryLabel: "Kassa",
    week: [afternoon, early, afternoon, early, afternoon, "11-17", ""],
    changes: { 30: "14-20:30", 31: "", 1: "", 2: "11-17", 4: afternoon, 5: "6:30-9+14-20:30", 6: "" },
    waterOffset: -30, ticketOffset: -60,
    notes: ["Terapibassängen kan vara bokad för vattengymnastik vissa dagar kl. 15–18."],
  };
}

function kuortane() {
  const normal = "8-11+17-21";
  return {
    week: [normal, normal, "7-11+17-21", normal, normal, "11-21", "11-16"],
    changes: { 31: "", 1: "", 6: "11-16" }, waterOffset: -15,
    notes: ["Uintiaika on kaksi tuntia käyntiä kohden.", "Loppiaisena 6.1. on yleisövuoro ja Wibit-vesiesterata."],
  };
}

function kunnonpaikka() {
  // The spa, its front desk and hotel reception all have different schedules.
  return {
    label: "Kylpylä",
    week: ["7-20.30", "7-20.30", "7-20.30", "7-20.30", "7-20.30", "8-20.30", "10-18"],
    changes: { 30: "7-20.30", 31: "8-19.30", 1: "8-19.30", 2: "8-20.30", 3: "8-19.30",
      4: "7-20.30", 5: "7-20.30", 6: "8-19.30" },
    notes: [
      "Kun kylpylän vastaanotto on kiinni, osta kertalippu ja kulje sisään hotellin vastaanoton kautta.",
      "Saunat pysyvät lämpiminä puoli tuntia kylpylän sulkemisen jälkeen.",
    ],
  };
}

function lylynPisara() {
  return {
    week: ["9-20.30", "9-20.30", "9-20.30", "9-20.30", "9-20.30", "12-18", null],
    changes: { 30: "9-20.30", 31: "9-15", 1: "", 2: "", 5: null, 6: "" },
    notes: ["Pisara on avoinna 5.1. klo 8–18. Uimahallin omaa aukioloaikaa ei ole vahvistettu tälle päivälle."],
  };
}

function lammi() {
  // The same city's other hall has a different Epiphany schedule.
  return {
    week: ["", "6-20", "13-20", "6-20", "13-20", "10-17", ""],
    changes: { 31: "6-15", 1: "", 6: "13-20" },
    waterOffset: -30, ticketOffset: -60,
  };
}

function saimaanRauha() {
  return {
    label: "Kylpylän allasosasto",
    week: ["12-20", "12-20", "12-20", "12-20", "12-21", "10-21", "10-18"],
    changes: { 30: "10-21", 31: "10-21", 1: "10-21", 2: "10-21", 3: "10-18" },
    waterOffset: -30,
    notes: [
      "Saunamaailma avataan klo 12 ja suljetaan samaan aikaan kuin allasosasto.",
      "Kattosauna ja kattoaltaat ovat talven ajan suljettuina.",
    ],
  };
}

function leivonmaki() {
  return {
    week: ["16-19", "16-20", "15-20", "15-19", "", "", ""],
    changes: { 30: "", 31: "", 1: "", 2: "", 3: "", 6: "" },
    facilityOnly: true, unknownAdmission: true,
    notes: [
      "Ajat ovat hallin aukioloaikoja, eivät ohjattujen ryhmien vuoroja. Erillistä uintiajan päättymisaikaa ei ole ilmoitettu.",
      "Uimahalli avataan 4.1. Vesiliikuntaryhmät ja kuljetukset ovat tauolla vielä 6.1. asti.",
    ],
  };
}

function rauma() {
  return {
    week: ["6-21", "6-21", "10-21", "6-21", "8-21", "10-18", "10-18"],
    changes: { 31: "8-16", 1: "", 6: "10-18", 8: "8-14",
      "2027-03-26":"10-18","2027-03-27":null,"2027-03-28":null,"2027-03-29":"10-18",
      "2027-04-30":"8-16","2027-05-01":"","2027-05-06":"10-18","2027-05-16":null,
      "2027-06-24":"","2027-06-25":"","2027-06-26":"","2027-06-27":"" },
    waterOffset: -30, ticketOffset: -60,
    notes: [
      "Vesitemppurata on uimahallissa 27.12.2026–8.1.2027.",
      "Vesidiscoihin 8.1. myydään erilliset liput kassalla. Perhedisco klo 16–17.30 ja nuorisodisco uimataitoisille 4.–6.-luokkalaisille klo 18–19.30.",
      "Lasten- ja nuorisoaltaissa lämpimämpi vesi (32 °C) 19.12.2026–8.1.2027 sekä normaalisti viikonloppuisin.",
      "Kevennetyt vesijumpat ovat tauolla 21.12.2026–10.1.2027.",
    ],
  };
}

function seinajoki() {
  return {
    week: ["8-21", "6.30-20.15", "8-21", "6.30-20.15", "8-21", "10-18", "10-18"],
    changes: { 31: "6.30-18", 1: "", 5: "6.30-18", 6: "",
      "2027-03-25": "6.30-18", "2027-03-26": "", "2027-03-27": "", "2027-03-28": "", "2027-03-29": "",
      "2027-04-30": "8-18", "2027-05-01": "", "2027-05-05": "8-18", "2027-05-06": "" },
    waterOffset: -15, ticketOffset: -45, entryLabel: "Sisäänpääsy", facilityOnly: true,
    notes: [
      "Uintilipulla käyttöaika on kaksi tuntia ja uinti- ja kuntosalilipulla kolme tuntia saunominen ja pukeutuminen mukaan lukien.",
      "Koululaisuintia on arkisin klo 8–16 opetusaltaassa ja ison altaan radoilla 1–2. Rata 8 on varattu vesijuoksuun.",
      "Lauantaisin klo 10–12.45 monitoimiallasosastolla on vauvauinti. Kaupungin mukaan koko allasosasto on silloin suljettu.",
    ],
  };
}

function siuntio() {
  return {
    week: Array(7).fill("7-21"),
    changes: { 31: "7-21", 1: "" },
    waterOffset: -30, ticketOffset: -60,
  };
}

function vaasa() {
  return {
    week: ["6.30-21", "8-21", "6.30-21", "8-21", "6.30-21", "10-18", "10-18"],
    changes: { 31: "8-18", 1: "", 5: "8-18", 6: "" },
    waterOffset: -30,
    entry: ["6.30-19.45", "8-19.45", "6.30-19.45", "8-18.45", "8-18.45", "10-16.45", "10-16.45"],
    entryChanges: { 31: "8-16.45", 1: "", 5: "8-16.45", 6: "" },
    notes: ["Uintiaika on kolme tuntia."],
  };
}

function ylivieska() {
  // The weekly schedule ends in week 52. Weeks 53 and 1 are dated only.
  return {
    week: Array(7).fill(null),
    changes: { 30: "12-21", 31: "12-18", 1: "", 2: "12-18", 3: "12-16", 4: "12-21",
      5: "12-18", 6: "", 7: "14-21", 8: "14-20", 9: "12-18", 10: "12-16" },
    waterOffset: -30,
    notes: [
      "Aamu-uinnit ovat tauolla viikot 51–1. Koululaisten lomien aikana ei ole ohjattuja ryhmiä.",
      "Alle kouluikäinen tai uimataidoton lapsi pääsee uimaan vain täysi-ikäisen seurassa.",
    ],
  };
}

function riihimaki() {
  const split = "10-13.05+13.15-17";
  const closed = { 30: "", 31: "", 1: "", 2: "", 3: "", 23: "" };
  return {
    week: ["6-21", "10-21", "6-21", "6-21", "6-21", "10-18", "10-18"],
    changes: { ...closed, 6: "10-18" },
    waterOffset: -30,
    entry: ["6-20", "10-20", "6-20", "6-20", "6-20", split, split],
    entryChanges: { ...closed, 6: split },
    notes: ["Uimahalli avataan remontin jälkeen 4.1. klo 6. Halli on suljettu yleisöltä uintikilpailujen vuoksi 23.1."],
  };
}

function ikaalinen() {
  // The new timetable gives Vesitropiikki's hours directly. It still
  // specifies last entrance one hour before close. The former Jan 16
  // extension is absent and the resort closes for maintenance Jan 17.
  const closed = { 18: "", 19: "", 20: "", 21: "", 22: "", 23: "", 24: "" };
  return {
    label: "Vesitropiikki", entryLabel: "Sisäänpääsy", ticketOffset: -60,
    week: ["8-20.30", "8-20.30", "8-20.30", "8-20.30", "8-20.30", "8-20.30", "8-18.30"],
    changes: { 3: "8-20.30", 16: null, 17: null, ...closed, 25: "8-20.30" },
    notes: [
      "Koko lomakeskus on suljettu huollon vuoksi 17.1. klo 18 – 25.1. klo 8. Tarkista 16.–17.1. uintiajat kylpylästä.",
      "Alle 11-vuotias tarvitsee aikuisen mukaansa allasosastolle.",
      "Utu-saunamaailma on perjantaisin ja lauantaisin klo 18.30–20.30 vain täysi-ikäisille.",
      "Aamurannekkeet saa vastaanotosta klo 8–10.",
    ],
  };
}

function ilomantsi() {
  return {
    week: ["14-20", "7-14", "14-20", "7-14", "14-20", "11-17", ""],
    changes: { 1: "", 6: "", 11: "", 12: "", 13: "", 14: "", 15: "", 16: "", 17: "" },
    waterOffset: -30, ticketOffset: -60, entryLabel: "Lipunmyynti",
    notes: [
      "Uintiaika on 1,5 tuntia. Saunat suljetaan 15 minuuttia ennen hallin sulkemista.",
      "Lastenlauantaina 30.1. klo 15–16.30 kaikissa altaissa on lämmintä vettä. Terapia-altaan poreet ovat silloin pois käytöstä.",
      "Uimahalli on suljettu huollon vuoksi 11.–17.1.",
    ],
  };
}

function kitee() {
  return {
    week: ["14.30-20", "6.15-8+14.30-20", "14.30-20", "6.15-8+14.30-20", "", "11-17", ""],
    changes: { 30: "12-20", 31: "6.15-15" },
    waterOffset: -30,
    notes: [
      "Perjantain yleisövuoro klo 14.30–20 on peruttu myös kevääksi 2027.",
      "Arkipäivinä uimahallin lipunmyynti päättyy viimeistään klo 19. Kertalippu on voimassa kaksi tuntia.",
    ],
  };
}

function kuhmo() {
  return {
    week: Array(7).fill(null),
    changes: { 30: "10-20", 31: "", 1: "", 2: "", 3: "", 4: "13-20", 5: "10-16", 6: "",
      7: "13-20", 8: "13-20", 9: "10-16", 10: "", 11: "", 12: "13:30-20", 13: "13:30-20",
      14: "13:30-20", 15: "13:30-20", 16: "10-16", 17: "" },
    waterOffset: -30, ticketOffset: -30,
    notes: [
      "Käyntiaika on kaksi tuntia pukeutuminen ja peseytyminen mukaan lukien. Suihkutiloista on poistuttava 15 minuuttia ennen hallin sulkemista.",
      "Isossa altaassa on yksi rata vesijuoksuun, kaksi kuntouintiin ja kaksi vapaaseen käyttöön.",
    ],
  };
}

function liperi() {
  // The ordinary timetable still visible beneath the New Year notice is
  // for the gym. Give it no influence over the pool's actual dates.
  return {
    week: Array(7).fill(null),
    changes: { 30: "9-19.30", 31: "", 1: "", 2: "13-17", 3: "13-17", 4: "9-18.30", 5: "9-20.30", 6: "" },
    waterOffset: -20, facilityOnly: true,
    notes: ["Yleisöuinti 4.1. klo 9–13, sen jälkeen vesipeuhupäivä klo 13–18.30 tavallisella uintimaksulla. Uintiaika päättyy klo 18.10."],
  };
}

function outokumpu() {
  const split = "6-8.15+14.30-19.30", short = "6-8.15+12-17.30";
  return {
    week: ["14.30-19.30", split, "14.30-19.30", split, "14.30-19.30", "11-17", "12-16"],
    changes: { 30: "12-19.30", 31: short, 1: "", 2: "11-17", 3: "12-16", 4: "12-19.30", 5: short, 6: "" },
    waterOffset: -15,
    notes: [
      "Kynttiläuinnin aikana 5.1. klo 15 alkaen liukumäki ja niskahierontapiste ovat pois käytöstä eikä hyppiminen ole sallittua.",
      "Lipunmyynti päättyy puoli tuntia ennen illan sulkemisaikaa.",
    ],
  };
}

function siilashalli() {
  return {
    label: "Kuntalaisten uintivuorot",
    week: ["", "7-8.30+18-20.30", "17-20", "7-8.30+17-20", "17-20.30", "13-16", ""],
    changes: { 1: "13-16", 6: "13-16" },
    notes: [
      "Uintiaika on 1,5 tuntia.",
      "Uimataidottoman mukana altaassa on oltava yli 15-vuotias uimataitoinen huoltaja.",
    ],
  };
}

function ulvila() {
  return {
    week: ["14-20.30", "6-20.30", "12-20.30", "12-20.30", "6-20.30", "10-16", "10-16"],
    changes: { 31: "", 1: "", 5: "6-18", 6: "" },
    waterOffset: -30, unknownAdmission: true, facilityOnly: true,
  };
}

function pikkusaimaa() {
  // The operator's HTTPS www page supersedes its insecure redirect.
  // Published rows are water hours; the cashier closes 30 min earlier.
  return {
    week: ["6-19:45", "13:30-19:45", "6-19:45", "13:30-19:45", "6-19:45", "11-17", "11-17"],
    changes: { 31: "13:30-18", 1: "", 6: "11-17" },
    entryLabel: "Lipunmyynti", ticketOffset: -30,
    notes: ["Uintiaika on kaksi tuntia. Pesu- ja sauna-aikaa on 15 minuuttia uintiajan päätyttyä; hallista poistuttava 30 minuutissa.",
      "Ryhmien aikana hyppytelineiden, liukumäen ja altaiden käyttö voi olla rajattua.",
      "Lastenallas lämmitetään ti, ke ja pe klo 17–19.45, la–su klo 11–17. Poikkeavasti 31.12. klo 13.30–18, 2.–3.1. klo 11–17, 4.1. klo 10–19.45, 5.1. klo 13.30–19.45 ja 6.1. klo 11–17. Lämmitysajat eivät ole altaan aukioloaikoja.",
      "Koulu-uinnit 8.1. klo 8.45–11.15 varaavat ison altaan radat 5–6. Vesijumppa 5.1. klo 15–15.30 syvässä ja klo 15.30–16.15 matalassa päässä. Muut radat eivät ole tällä perusteella suljettuja."],
  };
}

export const finnishYearEndEditions = [
  { id: "fi-uimahalli-pikkusaimaa", code: "740", name: "Uimahalli PikkuSaimaa",
    website: "https://www.savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/",
    before: "https://savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/",
    url: "https://www.savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/",
    proof: "8c1e4174d9fad0104d75e6f8f180856df346050a604538293c35e20e95de6251",
    currentPrevious:"2ba023e525e6f46a0f71890dce1044b6c730368e6b1e6092d3b2d4365be667a1",
    previous: "baff9cfe8a528f473cd89792bbefda9ec0de3844163ac93f078781c4e22173ed",
    from: "2026-12-31", schedule: pikkusaimaa },
  { id: "fi-kaarinan-uimahalli", code: "202", name: "Kaarinan uimahalli",
    website: "https://kaarina.fi/fi/kulttuuri-ja-vapaa-aika/liikunta",
    url: "https://kaarina.fi/fi/kulttuuri-ja-vapaa-aika/liikunta/kaarinan-uimahalli",
    proof: "4f663ddfe74ea2dbe92cc4a93a869745e4be4f7940e82ecc97a1b04a2fdf373b",
    // The title image has two verified layouts. All timetables, notices
    // and the Christmas poster are identical in both.
    alternate: "ab903762bb6d1c1cc6f9f4f03828aa0a2d19f2e3379f576b25d21c5e1b91f2ff",
    extraUrl: "https://kaarina.fi/fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikkojen-poikkeavat-aukioloajat",
    extraProof: "397056a66ceca7f094df2d5be3c2b52df199240c40970d24ecbe125c9886f58f",
    previous: "b8d2827bed82d84bcc96fc4b08553b8be853b232d5001891ea4cbd017ffeaf21",
    schedule: kaarina },
  { id: "fi-karkolan-uimahalli", code: "316", name: "Kärkölän uimahalli",
    website: "https://api.lipas.fi/v1/sports-places/505876",
    url: "https://karkola.fi/vapaa-aika/liikunta/uimahalli/",
    proof: "43e176ad442fc12e8e6faddd28ef69b48aac999cb4028138cd61995b6c06a4f9",
    previous: "314e52e1113b5ee4aa752e97e7cbd24bd47116ceb9910c49845714503d0966eb",
    schedule: karkola },
  { id: "fi-kirkkonummen-uimahalli", code: "257", name: "Kirkkonummen uimahalli",
    url: "https://kirkkonummi.fi/uimahalli/",
    proof: "40bad3d587492e5659ee8dd66814301a81eac6c1a493484dc05105e808c832eb",
    previous: "f58e65588f729550e16985b0f848bdfb84dec05a0517278cd4829dc4d0ef8fe1",
    schedule: kirkkonummi },
  { id: "fi-kokemaen-uimahalli", code: "271", name: "Kokemäen uimahalli",
    url: "https://kokemaki.fi/vapaa-aika/uimahalli/",
    proof: "31930554ef736a972cbed09b5c8971d968d756c91700d1f288d63f8fee31331c",
    previous: "4f8f21f2fd3f5ffa42ab740e2590d07b269a93089a7fe6bdcd9c9bf4766e3a86",
    schedule: kokemaki },
  { id: "fi-vapaa-aikakeskus-rysan-uimahalli", code: "484", name: "Vapaa-aikakeskus Rysän uimahalli",
    website: "https://merikarvia.fi/",
    url: "https://merikarvia.fi/vapaa-aika-ja-hyvinvointi/liikuntatilat/uimahalli/",
    proof: "4d5f96ee97e11ae78bac4a61a0262e25f8cb6721bda1d9760a179217a8a330c2",
    previous: "bda5145fed6962588757d7a9b692c55f19fa4b3a13e524e414e65e19ac293dc0",
    schedule: merikarvia },
  { id: "fi-suonenjoen-uimahalli", code: "778", name: "Suonenjoen uimahalli",
    url: "https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/",
    proof: "60960895ddee42a8306fea155f1a6c9d8b8edb62203181b7d1f88d106182306a",
    previous: "46c6656170d2c14fce34468c0b2cbfdb94013e9f8b80415bac7c8f8e999567ac",
    schedule: suonenjoki },
  { id: "fi-tanhuvaara-sport-spa", code: "740", name: "Tanhuvaara Sport Spa",
    url: "https://tanhuvaara.fi/sport-spa/",
    proof: "63ad8fc726ad41f595d5fb87fa46e1443037adf8824a18785da6db6a96e74deb",
    from:"2026-12-31",currentPrevious:"3ad582e39a91bdc179cf09aaa3527f8908106b6b4e6e69274053a96e9ddd0aed",
    previous: "9909815ee525fc2f4d2a8cf940a23f1ad061aa61a02fb6a47dd1c640dc338795",
    schedule: tanhuvaara },
  { id: "fi-wintterin-uimahalli", code: "895", name: "Wintterin uimahalli",
    website: "https://uusikaupunki.fi/fi/uimahalli?p=liikunta",
    url: "https://uusikaupunki.fi/fi/yhteystiedot/uudenkaupungin-uimahalli",
    proof: "88e95ebbe07f518f54f5ddc3302d4ebb62cb9d7381f3ea000f324e55a92316e8",
    previous: "7a5f9de8a3b6533311d289aa8c77ef082f70285d0d5e8a642753949064aa7e07",
    schedule: wintteri },
  { id: "fi-linnoituksen-uimahalli", code: "075", name: "Linnoituksen uimahalli",
    url: "https://www.hamina.fi/hyvinvointi-vapaa-aika/liikkuva-hamina/liikuntapaikat-ja-tilat/linnoituksen-uimahalli/",
    proof: "94e953b016e0bfd84338765391a4180555e0504ae1983632366f61a2e9d9c476",
    // The December 31 edition drops elapsed holiday rows but retains the
    // published New Year and January 2 weekend/ticket changes.
    alternate: "f7cb53b25fab4f85fcd42b289da883d1af7c2ffca8911e14710bbac1bd24ea20",
    previous: "0303ca65dc3742ad18e93f92a176803d7d3001d1e291314baf81afb5029d2a0b",
    schedule: linnoitus },
  { id: "fi-virkistysuimala-neidonkeidas", code: "444", name: "Virkistysuimala Neidonkeidas",
    website: "https://www.neidonkeidas.fi/",
    url: "https://www.neidonkeidas.fi/aukioloajat/",
    proof: "003fea8fe79666dbfef3c640086202e6b115a32deb09c14f1b3345cc68ca8b47",
    previous: "e5989d35ff85b7bb73e3dfdec61c1196c85666ba6c810ce128a59da3794faffa",
    schedule: neidonkeidas },
  { id: "fi-rajamaen-uimahalli", code: "543", name: "Rajamäen uimahalli",
    website: "https://www.rajamaen-uh.fi/",
    url: "https://www.rajamaen-uh.fi/aukioloajat/",
    proof: "80222d0c4070af2501d052881f71bc6bd595c757c0164b6658a72dc389429979",
    previous: "8ae26a1d6b44ac35940e8b214e9dd54e91a7a8e9de450cd91d67870e5f9ccb08",
    schedule: rajamaki },
  { id: "fi-virkistysuimala-virkku", code: "232", name: "Virkistysuimala Virkku",
    website: "https://api.lipas.fi/v1/sports-places/505782",
    url: "https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/",
    proof: "9febb994af7ce54ac4600b7759ab461946b4e1909f77d85cae5e01e03a1d1d56",
    extraUrl: "https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/uimala/",
    extraProof: "100d883c795f18f89593100cb26c8bbdaa4ddbf4d97a52ff9a2b87b12b605c33",
    previous: "df83de1899b594fc21974e157ad854523a1e2eb60b5d187cebd02d668a63c8c6",
    previousEdition:"63e60ea8f4e703edf8b9d9dd739d762ad34f66a5ef514c371d95f4a769fb89a2",
    through:"2027-04-30", schedule: virkku },
  { id: "fi-kempeleen-uimahalli-zimmari", code: "244", name: "Kempeleen uimahalli Zimmari",
    website: "https://api.lipas.fi/v1/sports-places/506028",
    url: "https://kempele.fi/virkistysuimala-zimmari/",
    proof: "28a279bebf455f4e974adbe1197be813da0da34d3d933c92f25210693e4d3632",
    previous: "bf8ce5e59b26c1ea02ba0b6c9133513a13cd35ecb8911b8ea29ceac7f2c5991a",
    schedule: zimmari },
  { id: "fi-kurikan-uimahalli-molskis", code: "301", name: "Kurikan uimahalli Molskis",
    website: "https://api.lipas.fi/v1/sports-places/505871",
    url: "https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/uimahallit/kurikan-uimahalli-molskis/molskiksen-aukioloajat-ja-hinnasto/",
    proof: "d0c47717e86ec7e11104cfbabdc0fefb743296811571bd4195f15634073649aa",
    extraUrl: "https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/uimahallit/kurikan-uimahalli-molskis/",
    extraProof: "a596841b9b8299558d0f82a758a8d2c80d23efb6c29019ec231ce5f7bde448ee",
    previous: "c9519ed475d696a1c91313f2eeacf4d743952ab6fd69479504ddd68fd233bc48",
    previousEdition:"6b0ecf32f9db0e676aad3cfb67f40e2d59ead582b23dacae087a1abdce1b62a3",
    through:"2027-04-30", schedule: molskis },
  { id: "fi-oriveden-uimahalli", code: "562", name: "Oriveden uimahalli",
    url: "https://orivesi.fi/asukkaalle/liikunta/uimahalli/",
    proof: "5a01151ed0d286804533e4c04c6aa9318408c397bbbfb75993a8697cbf922bfc",
    previous: "4b91e346b4e187f7248eb228def6e47694844aad7f1e03782c6c510aa41d6f84",
    schedule: orivesi },
  { id: "fi-virkistyskylpyla-kiannon-kuohut", code: "777", name: "Virkistyskylpylä Kiannon Kuohut",
    website: "https://suomussalmi.fi:443/fi/kulttuuri-vapaa-aika-ja-nuoret/kylpyla-kiannon-kuohut",
    url: "https://suomussalmi.fi/fi/kulttuuri-vapaa-aika-ja-nuoret/kylpyla-kiannon-kuohut/aukioloajat",
    proof: "f358ef62c47679f39024c7ad26d90102e37f09b2df85bf51d5b34abb1ceea545",
    previous: "34ab55d13909adce4f2233fe74e99079f0fbc153a5153fff0cf625274a0c2381",
    schedule: kiannonKuohut },
  { id: "fi-tuusulan-uimahalli", code: "858", name: "Tuusulan uimahalli",
    website: "https://tuusula.fi/etusivu/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
    url: "https://tuusula.fi/etusivu/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/uimahallin-yhteystiedot-ja-aukioloajat/",
    proof: "e7888a78dee37710918e9098e5ebb3e5dee4752051916788ce50629af05f9f7e",
    previous: "e0c8c9405f70b4445c07e3261e7d7304c4767bec1ac7d10a1b34ce97abff512c",
    schedule: tuusula },
  { id: "fi-vierumaen-uimahalli", code: "111", name: "Vierumäen uimahalli",
    website: "https://vierumaki.fi/sports-services-main-page/swimming",
    url: "https://vierumaki.fi/liikuntapalveluiden-paasivu/liikuntatilat-ja-liikuntapaikat/uimahalli",
    proof: "20b9aa67831f58d0f57bc5b661ff6a1efe753ee8d124aa8444eeb9bd806f187a",
    // The operator removed only the completed Dec31 19–21 (Finnish
    // time) event; the complete ordinary and holiday schedule is unchanged.
    alternate: "29088c1c25305b219c2eb8e85d7bdebb36aac1a1775b627aa07dd8eb027d681b",
    alternateFrom: "2026-12-31T19:00:00Z",
    currentPrevious: "4b2bb0946adeb710d6f08816501c05c73498cc7166547c787119949b48cfcad3",
    previous: "12b05546838dda41a55f7de7397fc44e900eeb74c6d53b61e4bcddc917397e8d",
    previousEdition: "d7010db4bdcc610b05ae0a360c5686d77b658a1913cea8735f40f978bba4cd56",
    from: "2026-12-31", schedule: vierumaki },
  { id: "fi-loiske-ahtari", code: "989", name: "Loiske Ähtäri",
    website: "https://api.lipas.fi/v1/sports-places/613252",
    url: "https://www.ahtari.fi/index.php/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli-loiske",
    proof: "21e6931c269f0bf9caaffffda077d0b0b68375dd28cae8413c9c2b98dbd21026",
    previous: "751ef745ec12052026c2ab2801e8f3baf151d3b9c99c65d996383ff8bb610055",
    schedule: ahtari },
  { id: "fi-alavuden-uimahalli", code: "010", name: "Alavuden uimahalli",
    url: "https://www.alavus.fi/fi/vapaa-aika/liikunta/kunto-lutra/uimahalli.html",
    proof: "8d2086151dc92e08eba179d8118f1958c550e4f5fde6cbb97503d5fc6756a450",
    extraUrl: "https://www.alavus.fi/fi/vapaa-aika/liikunta/kunto-lutra/esteettomyys-ja-apuvalineet.html",
    extraProof: "6a5ccc81f8f9ad14f9e11042148668130e356cd1fbb5815da4bd78f6fc448c13",
    previous: "b433858f5234a516cd766d43dffe06789f2e08de9f9fe5bc40cab979b154d0bc",
    schedule: alavus },
  { id: "fi-jarvenpaan-uimahalli", code: "186", name: "Järvenpään uimahalli",
    url: "https://www.jarvenpaa.fi/vapaa-aika-ja-harrastaminen/liikunta-ja-ulkoilu/liikunta-ja-ulkoilupaikat/uimahalli",
    proof: "b098efd289962304761d76e8365a8819a0d20febdaf3addcab4792fbfaa27e0c",
    previous: "128f82ecdbc9c5a1fa83a4927550af2b2d752bb25a86011da8bdac84d39ee771",
    schedule: jarvenpaa },
  { id: "fi-rantakylan-uimahalli", code: "167", name: "Rantakylän uimahalli",
    url: "https://www.joensuu.fi/vapaa-aika/liikunta-ja-ulkoilupaikat/rantakylan-uimahalli/",
    proof: "329c80059b74bb945afff0c5937b4dafb36041742077e4f2c67c6e4e1ace33ff",
    previous: "d0857c0e9b03533f7a7bb789b275a96ab52efdbc0244107e4b1664773423c762",
    schedule: rantakyla },
  { id: "fi-virkistysuimala-vesikko", code: "167", name: "Virkistysuimala Vesikko",
    url: "https://www.joensuu.fi/vapaa-aika/liikunta-ja-ulkoilupaikat/vesikko/",
    proof: "06a52d90102e777e40f47d58d4578e795406d9750cfbc3ba2af1fed3b13bc8bf",
    previous: "52c9fd4e8ee355a94b42935241a29a2037d8e08a6f9576261502357fde8935ae",
    schedule: vesikko },
  { id: "fi-saukko-iisalmen-uimahalli", code: "140", name: "Saukko Iisalmen uimahalli",
    url: "https://iisalmi.fi/vapaa-aika/liikunta/saukkouimahalli/",
    proof: "ed665fc09b9c26a3ef1e0df41e64e234df7ae6ebee7514d46d5aced7bd44d0aa",
    previous: "eb3481da6232fab9bbe1ebca68481dd9517421679399ada819ed9c79477ca406",
    through: "2027-01-07", continuation: "7226ac2bf8e1863966c1fb8ee4cc665ea0d3eebeac4bfaf70d48a7e9dd0642e6",
    schedule: iisalmi },
  { id: "fi-kiuruveden-uimahalli", code: "263", name: "Kiuruveden uimahalli",
    website: "https://api.lipas.fi/v1/sports-places/505850",
    url: "https://kiuruvesi.fi/palvelut/liikunta-ja-ulkoilu/liikuntapaikat-ja-luontopolut/uimahalli-ja-kuntosali/",
    proof: "b20a386caa69df69a5c08f64ee67b23354de473a17ce5b81cb3b4aec087286a3",
    previous: "4b3f9164f568c4741758f11f23c4240fc4f73bebc7516fe3cb9e702e701e8434",
    through: "2027-01-08", morningLabel: "Aamu-uinti",
    continuation: "5e7079ad95ce9286226ba39feae8be4137d4dca47620f1aa44928c506beab421",
    schedule: kiuruvesi },
  { id: "fi-jalasjarven-uimahalli", code: "301", name: "Jalasjärven uimahalli",
    website: "https://api.lipas.fi/v1/sports-places/505828",
    url: "https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/uimahallit/jalasjarven-uimahalli-polskis/",
    proof: "67a6a326d6d31990176c3446481ffbc699d0b82d61954633fa1eb87012a9350b",
    previous: "94ce6b808a37b90507d4992bd8491b6032e2ed685aff2af28724bd136f959d3a",
    through: "2027-01-09", schedule: polskis },
  { id: "fi-muuramen-uimahalli", code: "500", name: "Muuramen uimahalli",
    url: "https://www.muurame.fi/palvelut/uimahalli-kuntosali-aallotar/",
    proof: "c3165b8b3942562adc8ecebb4fb7660d1b84a85bdb7425493f22cb578d2f4899",
    previous: "643d5437104296e21d906ecb15b2c96ad278f20cfc4af53b12bb6069bd853726",
    previousEdition: "fa2441e394357e2ca918ba0a25d132a2d575728a692abf88185f0fa7f5bdab32",
    first: true, schedule: muurame },
  { id: "fi-kylpyla-vesileppis", code: "420", name: "Kylpylä Vesileppis",
    url: "https://www.vesileppis.fi/palvelut/kylpyla/",
    proof: "f6c449cb25350bec72b7bd66bc9f915770ae45068924b4526b841c5e451146cc",
    // Jan2 operator still publishes exact ordinary pool and sauna hours.
    // The elapsed Dec31/Jan1 dates are retained with their actual prior
    // normal receipt rather than assigned the date of the new observation.
    alternate: "174eb214a458daaad1e41bf2cd5e221eca833df5974cfc4fe703fd1370311ab6",
    alternateFrom: "2027-01-02T06:09:58.061Z",
    currentPrevious: "ee19212a5e7d496bd6ae94b5e7f6c5b3312056b8811340e75b6ebd1b1c599950",
    historicalExceptions: {days:["2026-12-31","2027-01-01"],checkedAt:"2027-01-01T21:46:38.637Z"},
    previous: "0469996d48021818e092b89f7497900c45557dbc898e8bf25d974b095657ad49",
    first: true, schedule: vesileppis },
  { id: "fi-nokian-kylpylahotelli-eden", code: "536", name: "Nokian kylpylähotelli Eden",
    url: "https://www.scandichotels.com/fi/hotellit/scandic-eden-nokia/kylpyla",
    proof: "7244df12c753f28f752e58ef3f9d5b7240f730ca89d993bb3f347e236895cb71",
    // Dec 31 removes elapsed Christmas rows; remaining visitor dates are unchanged.
    alternate: "ff040d7b76410ed6ab94875f95e186f71093bd34b3c123a65d86bf42df3089f2",
    previous: "b8666219a2a75e9825230e7289bc5761aa1580a5a6f288f4acf4a8185d7b9e45",
    environment: "mixed", first: true, schedule: eden },
  { id: "fi-kylpyla-scandic-laajavuori", code: "179", name: "Kylpylä Scandic Laajavuori",
    url: "https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla",
    proof: "19660f89e2908513826cc5cf055bb80ce50c706ae22165592e33627deb3c3687",
    previous: "011b2bfb539a5c9e92c7e07be264bc3fb8ab9691c14a33b981a66afc6f2068df",
    first: true, schedule: laajavuori },
  { id: "fi-scandic-aulangon-kylpyla", code: "109", name: "Scandic Aulangon kylpylä",
    url: "https://www.scandichotels.com/fi/hotellit/scandic-aulanko/kylpyla",
    proof: "09307b659912058ba9243b95cf51b25190472d90d59f0f850e1202a878f2a386",
    alternate: "c920460188e1c7e558994af4a54219b193536e11b062638c3f044ebf1c0ce670",
    previous: "7af1f390bd10964d334ea99f6d671627a705fe6930fe6fe7c73c16c719a19c77",
    continuation: "0982dfc826955d2a5bb770ae2bfb536dd529b0fd29a3b1e7d7062686f1b4a39d",
    environment: "mixed", schedule: aulanko },
  { id: "fi-vesiliikuntakeskus-aaltoalvari", code: "179", name: "Vesiliikuntakeskus AaltoAlvari",
    website: "https://www.jyvaskyla.fi/liikunta",
    url: "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/aaltoalvari",
    proof: "720a2df88da0eb4e22ccec301e20146d3467b81f2c033a9d4726dcb855f468f7",
    previous: "3a53d1dffca679780289fe2a75c966a7ddd00cd0cb2cffda6c109837a22405f6",
    schedule: aaltoAlvari },
  { id: "fi-vaajakosken-uimahalli-wellamo", code: "179", name: "Vaajakosken uimahalli Wellamo",
    website: "https://www.jyvaskyla.fi/liikunta",
    url: "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/wellamo",
    proof: "f462f72f9a3f8ba304b52095d715f9c185f324d6e692f1bfd5af24c9ca13fecf",
    previous: "692910742c00b9675614185461e7512dc7bb13f867daaf9d6f06b0d8828043b1",
    schedule: wellamo },
  { id: "fi-kauniaisten-uimahalli", code: "235", name: "Kauniaisten uimahalli",
    url: "https://www.kauniainen.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
    proof: "d3aec450b2596bda24dea6c844a53b338ac623438f3768fe28b88686b8e8d805",
    previous: "207384e9f5172f80f9473fd15e37557ddb9351452372673275bb0cdffe52c792",
    schedule: kauniainen },
  { id: "fi-kemin-uimahalli", code: "240", name: "Kemin uimahalli",
    url: "https://www.kemi.fi/vapaa-aika-ja-kulttuuri/liikunta-ja-luonto/uimahalli/",
    proof: "92d650cb329ca5c688d604374b79a57adce5e34b82fe99f36a011f691ef81bb0",
    extraUrl: "https://www.kemi.fi/tiedotteet/kaupungin-toimipisteiden-aukiolot-joulun-aikaan-2026-ja-vuoden-vaihteessa/",
    extraProof: "407dba9022236a84cbe732b88045a867055c4fcd8538dd6190f1079cb4eca458",
    previous: "6b99ef9791baf0b183a4c1de075aa8129cba797c64123f324746833117c6b928",
    schedule: kemi },
  { id: "fi-keravan-uimahalli", code: "245", name: "Keravan uimahalli",
    url: "https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
    proof: "031c53e4b2019d7f005b5322369da5480c894596064ae68739e48a5ea614ab1a",
    previous: "4c70d07174ad6ae405241e734786251834c391a2c1348fa3b5db11b8e5c0dfac",
    currentPrevious: "31ccc976970b84b89772dc50d56a4bdee5703d9de9de0963b2a62cab54d5013c",
    schedule: kerava },
  { id: "fi-kristiinankaupungin-uimahalli", code: "287", name: "Kristiinankaupungin uimahalli",
    website: "https://api.lipas.fi/v1/sports-places/505860",
    url: "https://www.kristinestad.fi/fritid/idrott-och-motion/simhallen/",
    proof: "ca3d5a7384b5ffd168a934fde2769183c102ba8652fae0967c20d13d1be4cebd",
    extraUrl: "https://www.kristinestad.fi/fritid/idrott-och-motion/simhallen/avvikande-oppettider/",
    extraProof: "6b6b8f67cea7867083a5d33685e2243bbd5e7b5135b778b6d600e78ac84c451b",
    previous: "3fef5a1ceaa6e973df3034bf94271410c7353d48b4b3f02fbb6737765b67dce7",
    schedule: kristinestad },
  { id: "fi-kuortaneen-uintikeskus-oy", code: "300", name: "Kuortaneen Uintikeskus Oy",
    url: "https://www.kuortane.com/uintikeskus.html",
    proof: "f7dc470ecad2815300128a5467cf8099502214b6d7be25ed14134c9b34c83f78",
    previous: "752dccdb08b2583996bb7366d788c166b2891be83cf0c26de41663fe40e1c7be",
    schedule: kuortane },
  { id: "fi-kylpylahotelli-kunnonpaikka", code: "749", name: "Kylpylähotelli Kunnonpaikka",
    website: "https://kunnonpaikka.com/",
    url: "https://kunnonpaikka.com/info/aukioloajat/",
    proof: "ccf18fb4f9daba38b758603d261297a9b348cb497efb7f6d19ebe68e4b301156",
    // Current exact full page keeps the same pool/holiday programme.
    alternate: "a877ad6275dcaa0ecd7707141428d9fcb5628dd0376324da67b58be4415e9706",
    alternateFrom: "2027-01-02T05:51:49.736Z",
    previous: "8c68ef4ac7e20934be575094a1ae728a85b8f31607354fd402f6ad1d4d2d590b",
    schedule: kunnonpaikka },
  { id: "fi-lylyn-pisara", code: "849", name: "Lylyn Pisara",
    url: "https://lylynpisara.fi/uimahalli-toholampi/",
    proof: "2dde61f3bdb572cdb410c9474374bf0c2397d56c8ea9777023fa121a685ff4b2",
    extraUrl: "https://lylynpisara.fi/",
    extraProof: "0f6fa0a6bdd591c4c9b019c7c10ad3733c814a9f77699164a26bf06226c394c9",
    previous: "567f505dda55f1d3815da72cea2b45385747b94b14fe6e5e52eef3aede65977c",
    schedule: lylynPisara },
  { id: "fi-lammin-uimahalli", code: "109", name: "Lammin uimahalli",
    url: "https://www.hameenlinna.fi/vapaa-aika-ja-matkailu/liikunta/hameenlinnan-liikuntahallit-oy/liikuntapaikat/uimahallit/lammin-uimahalli/",
    proof: "d3fe20e89569c0a220f586f62798577337fc508d4b310c50073595439fc00151",
    extraUrl: "https://www.hameenlinna.fi/vapaa-aika-ja-matkailu/liikunta/hameenlinnan-liikuntahallit-oy/liikuntatilojen-varaukset/liikuntahallien-poikkeusaukiolot/",
    extraProof: "050512fc321d7d50af87a4987ae22dcfc10685860b59ce2e07eb2c13e438ba24",
    previous: "7337f0c2390e23126e642c35575a4be85da4f814cb485d732a2faad638af853a",
    schedule: lammi },
  { id: "fi-saimaan-rauhan-kylpyla", code: "405", name: "Saimaan Rauhan kylpylä",
    url: "https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/saimaan-rauha/kylpyla-ja-hoidot/",
    proof: "036726dfdd00d65dbce19678dd75ad39aa55de93fe06c78a7b9775161d56b90d",
    // The operator's current festive-page edition (December 31) retains
    // both dated holiday and January ordinary pool/sauna windows.
    alternate: "2ca159e25bf87eb5471c16ca63c708a3d28978438b95bf1090853cc5443a1347",
    previous: "2d73b3224ea7c56382d954fa74706af7cd54844984c01d501394e3ebffb0f03e",
    schedule: saimaanRauha },
  { id: "fi-leivonmaen-uimahalli", code: "172", name: "Leivonmäen uimahalli",
    url: "https://www.joutsa.fi/vapaa-aika/liikuntapaikat/",
    proof: "4296672e47197f4e98644482bba854b8a38b28a0e2c05159cae596a6baeba7ac",
    extraUrl: "https://www.joutsa.fi/vapaa-aika/vapaa-aikatoimen-liikuntaryhmat/",
    extraProof: "8f121eb7e11dae9bb12618b2c4ee3899914f61cd97b08804d03c230130cbd4f5",
    previous: "e47f78284668e77ffbd6c5745208174ddff4792e98315e639fcba92db113b4dc",
    schedule: leivonmaki },
  { id: "fi-rauman-uimahalli", code: "684", name: "Rauman uimahalli",
    url: "https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/karin-kampuksen-uimahalli/",
    proof: "8e68374637e6b4349caee5d3abec8ac5807d72fb337eef3e1dddf4c3d643262d",
    previous: "82a15d073af05b35b96859a8f4acbda8b805cdbe6fe4cb55d1250066a57e32c9",
    previousEdition:"b61d2e0936883b2d4198b5128aeb10f94f31ba64fbeabfff4db60643f51642e9",
    through:"2027-06-27", schedule: rauma },
  { id: "fi-seinajoen-uimahalli", code: "743", name: "Seinäjoen uimahalli",
    url: "https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/",
    proof: "8bdbecc141fea4d595105206dc21ec444dad5e342797f134b9836c8d6287408f",
    // Exact current municipal main and visitor rules independently
    // retain the same public week, holiday schedule and admission/exit.
    alternate: "3cb5187e960de10af793e6e4ddd4b25e159398737bc01b684dbba25274bda8fb",
    alternateFrom: "2027-01-02T06:03:41.385Z",
    alternateExtraProof: "0f6dc71daab8519731e2532f095bb66387452a1a8371f555335de73c096a5adb",
    extraUrl: "https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/ohjeita-uimahalliin/",
    extraProof: "96c4e22ebcbf37b2ac519d1ce30cc1372db6e2df347424b2e1553c605da3ff9b",
    previous: "9e2387245390096e3ace540f94ae784743117b2e79304d168fde0a22be3efbe5",
    previousEdition: "312fb4d3cd8bc1750bce0803ce17fc48e634393fce2aab191f0f11e9a7a5df47",
    through: "2027-05-06", schedule: seinajoki },
  { id: "fi-siuntion-uimahalli", code: "755", name: "Siuntion uimahalli",
    url: "https://www.siuntio.fi/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli/",
    proof: "7822d436d061e8d39958293ddd508675dbf4593a30b46e2eb413c622d6903e27",
    alternate: "4b2c58f7c9172f722e0a35b41ee99cdfe807a0f493ac9fa82e7867a5e1330a83", alternateFrom:"2027-01-02T04:43:35.683Z",
    previous: "33ebd746ee7631807e84af7de7865fec6a882304e00513f1808d9ebdfa8fd478",
    schedule: siuntio },
  { id: "fi-vaasan-uimahalli", code: "905", name: "Vaasan uimahalli",
    website: "https://www.vaasa.fi/liikunta/",
    url: "https://www.vaasa.fi/liikunta/uimahalli/aukioloajat-ja-yhteystiedot/",
    proof: "283f9474c96e6f4980cf470c146f2601bb471a006651a6c3482a6a333a4e7f1b",
    previous: "6f9bcd49ddc208eb97042cabdadae1676e6bf952ae2ba4a674c5b8cd07f56957",
    schedule: vaasa },
  { id: "fi-ylivieskan-liikuntakeskuksen-uimahalli", code: "977", name: "Ylivieskan Liikuntakeskuksen uimahalli",
    url: "https://www.ylivieska.fi/vapaa-ajan-palvelut/liikuntapalvelut/uimahalli/",
    proof: "1e49c817e2f881871fa6dc21a20ed348720721159f8d50d63cf907d9aaf6926a",
    previous: "39591a89b4aedc9bb3d741b9950033459611e35c2a31a67f82ac52e47011de52",
    through: "2027-01-10", schedule: ylivieska },
  { id: "fi-riihimaen-uimahalli", code: "694", name: "Riihimäen uimahalli",
    url: "https://www.riihimaki.fi/ela-ja-voi-hyvin/liikunta/sisaliikuntapaikat/uimahalli/",
    proof: "463893b5271e87d914f670d419aa06550137441b7142b6da5c8b6608f7ca4409",
    previous: "be3317dbcd1a69eb9416547cb3f459470365d64de7338ab30df91a6944db35d4",
    schedule: riihimaki },
  { id: "fi-ikaalisten-kylpyla", code: "143", name: "Ikaalisten kylpylä",
    website: "https://ikaalinenspa.fi/",
    url: "https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto",
    proof: "7e81481301f58ea20274b5a52f81492a748900c7348c8eaed8331781a44e83d3",
    previous: "10c2edeee7a3a2e2a984043983cc9805cbf44a4c7db1c60a53425fefe2f28322",
    environment: "mixed", schedule: ikaalinen },
  { id: "fi-ilomantsin-uimahalli", code: "146", name: "Ilomantsin uimahalli",
    website: "https://api.lipas.fi/v1/sports-places/505817",
    url: "https://www.ilomantsi.fi/vapaa-aika/liikunta/uimahalli/",
    proof: "b172cf9be26af7cc154fbfe6afa244abedf5246063284bb45e08a4c94eacebbf",
    previous: "b115fa9fbc1a78c68a4d73d7548a336389e19f958ca12e5b9647eab9628a1efd",
    repeatedTitle: true, schedule: ilomantsi },
  { id: "fi-kiteen-uimahalli-vespeli", code: "260", name: "Kiteen uimahalli VesPeli",
    website: "https://api.lipas.fi/v1/sports-places/505813",
    before: "https://www.kitee.fi/vespelin-aukioloajat",
    url: "https://www.kitee.fi/liikunta-ja-ulkoilu/vespeli/",
    proof: "c48b0ff9e74ad177d0f8b7f8681f300ebbbb22585421b776096e8722291dc858",
    previous: "b65b919ec9b6bb9142d22ec15d2bf55b238fd437d6679552f81f4328527801ca",
    repeatedTitle: true, schedule: kitee },
  { id: "fi-kuhmon-uimahalli", code: "290", name: "Kuhmon uimahalli",
    website: "https://api.lipas.fi/v1/sports-places/505862",
    url: "https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/",
    proof: "17f43fbc855d2385b2eecbc2c4021f3d29ea9fc0c42550c1e6890b9d7e447199",
    previous: "76677be18b3cae9c181a19a625a04ec7e1d43631c157c0441429499bb0994f7e",
    previousEdition: "9eef9ac1c192be7fe5bb0abff5031b119d8bcc70b8ad89a91c23981ce1c7ee37",
    through: "2027-01-17", schedule: kuhmo },
  { id: "fi-liperin-uimahalli-liprakka", code: "426", name: "Liperin uimahalli Liprakka",
    url: "https://www.liperi.fi/vapaa-aika/liikunta-ja-ulkoilu/sisaliikuntapaikat/uimahalli/",
    proof: "a4271cc4f8e1e42b1a41a1a13add3d9dd853187aa82ebc920b99036638f6aa37",
    previous: "b7852f990c9702302aa12669ed31334ed247a55f2c607b318102257562eab02e",
    continuation: "79cd73eceb1f87b3784b86131ce7e5e3973358764b625c77fc192374e5a3ba16",
    through: "2027-01-06", repeatedTitle: true, schedule: liperi },
  { id: "fi-outokummun-uimahalli", code: "309", name: "Outokummun uimahalli",
    url: "https://www.outokummunkaupunki.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/",
    proof: "703a7b1bf3cd20bb87c71486f14bd3959156024cac04faa413a3c45aaa05bc7d",
    previous: "e103fb24cbd7df040f02e0c3ba544178e583308e6a7e89bfb26938d574469d28",
    repeatedTitle: true, schedule: outokumpu },
  { id: "fi-siilashallin-uimahalli", code: "758", name: "Siilashallin uimahalli",
    url: "https://www.sodankyla.fi/vapaa-aika-ja-hyvinvointi/liikunta/sisaliikuntapaikat/",
    proof: "8e5df53b1a9d17564646b4aa6142c24a10f55d4d4de33f5e0a021716b8952585",
    previous: "19b6be80a5c9a9484030e0dac611b9cf84270764184cb2f3d900543d0bd28a92",
    schedule: siilashalli },
  { id: "fi-ulvilan-uimahalli", code: "886", name: "Ulvilan uimahalli",
    website: "https://www.ulvila.fi/palvelut-ja-asuminen/vapaa-aikapalvelut/liikuntapalvelut/kaskelotti/",
    before: "https://www.ulvila.fi/palvelut-ja-asuminen/vapaa-aikapalvelut/liikuntapalvelut/palvelut-ja-asuminen-vapaa-aikapalvelut-liikuntapalvelut-aukioloajat-ja-hinnasto/",
    url: "https://ulvila.fi/vapaa-aika-ja-hyvinvointi/uimahalli-kaskelotti/aukioloajat-ja-hinnasto/",
    proof: "9afe3c6c00ea1f71353b22b34b68ff5a7c9bc255940033139486deede46a9b04",
    extraUrl: "https://ulvila.fi/vapaa-aika-ja-hyvinvointi/uimahalli-kaskelotti/",
    extraProof: "5d872ae24d0bfb5eb2c3014153afa795bdfc601e86bcffaec1fc69f77a310083",
    previous: "18d5b6bb553a5d2ea2b0281e2b86eb67fc45f77acecf40bf8ef7f18bcd9c1b60",
    previousSupplement: "https://www.ulvila.fi/asiointi-ja-yhteystiedot/virastojen-ja-laitosten-aukioloajat/",
    schedule: ulvila },
];
