import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES, interval, pageLines, regularHours,
} from "./iceland-pool-hours-shared.mjs";

const url = "https://dalir.is/ithrottamidstodin-i-budardal/";
const destination = {
  id:"is-sundlaug-budardals", name:"Sundlaugin í Búðardal", operator:"Dalabyggð",
  municipalityCode:"3811", address:"Miðbraut 8b, 370 Búðardalur", website:url,
  location:[65.108283,-21.765018], basins:[["25 m útilaug","lap",25],["Vaðlaug","leisure",null]],
};
const unknown = () => Array(7).fill(null);

export function exactThreeIcelandDestinations(facility,section,wanted) {
  const basins = section?.pools?.map(pool=>[pool.name,pool.kind ?? null,pool.length ?? null]);
  return facility?.id === wanted.id && facility.name === wanted.name && facility.operator === wanted.operator &&
    facility.municipalityCode === wanted.municipalityCode && facility.sections?.length === 1 &&
    section?.id === wanted.id && section.name === wanted.name && section.address === wanted.address &&
    section.website === wanted.website && same(section.location,wanted.location) &&
    (same(basins,wanted.basins) || (wanted.alternateBasins !== undefined && same(basins,wanted.alternateBasins)));
}
const canonical = rows => rows.toSorted((a,b)=>a.from.localeCompare(b.from) || a.to.localeCompare(b.to));
export function ownsThreeIcelandHours(section,source,url,initialStamp,make,legacy) {
  const old = section?.sources?.hours;
  if (source?.url !== url || old?.url !== url || !Array.isArray(section.hours) || !Array.isArray(section.exceptions) ||
      !same(section.holidays,[]) || section.closure || section.sources.specialHours || section.sources.hoursSupplement ||
      !Number.isFinite(Date.parse(source.checkedAt))) return false;
  if (old.checkedAt === "" && section.hours.length === 0 && section.exceptions.length === 0) return true;
  if (!Number.isFinite(Date.parse(old.checkedAt)) || Date.parse(old.checkedAt) > Date.parse(source.checkedAt)) return false;
  try {
    const expected = [make(old), ...(old.checkedAt === initialStamp ? [legacy(old)] : [])];
    // The catalogue merge preserves unconfirmed holiday dates that the
    // rolling schedule stops emitting. Recognize only those exact, past,
    // unlabeled placeholders. A closure, changed date or extra rule must
    // still block automatic replacement.
    const today = checkEdition(old);
    const previous = section.exceptions.filter(row => !(row.from < today && CHRISTMAS_DATES.includes(row.from) &&
      same(row, { from: row.from, to: row.from, unconfirmed: true })));
    return expected.some(item => same(section.hours,JSON.parse(JSON.stringify(item.hours))) &&
      (same(canonical(section.exceptions),canonical(item.exceptions)) ||
        same(canonical(previous),canonical(item.exceptions))));
  } catch {
    return false;
  }
}

function schedule(source,legacy=false) {
  const today = checkEdition(source);
  const season = (label, weekend, from, until) => {
    const week = Array.from({ length: 7 }, (_, day) => [interval(day < 5 ? "07:00–21:00" : weekend)]);
    const swim = { ...regularHours(label, "swim", week, from, until, source), facilityOnly:true };
    const entry = legacy
      ? regularHours("Síðasti aðgangur í sund","entry",week.map(([s])=>[{start:s.start,end:s.end-30}]),from,until,source)
      : {...regularHours("Afgreiðsla og síðasti aðgangur óstaðfest","entry",unknown(),from,until,source),
         notes:["Aðgangur ofan í laugina stöðvast 30 mínútum fyrir auglýsta lokun. Síðasta miðasala og tími til að fara upp úr lauginni eru óstaðfest."]};
    return [swim,entry];
  };
  return {
    hours:[
      ...season("Vetraropnunartími:","10:00–16:00",today,"2027-05-31"),
      ...season("Sumaropnunartími 1.júní – 31. ágúst","10:00–18:00","2027-06-01","2027-08-31"),
    ],
    exceptions:CHRISTMAS_DATES.filter(date=>date>=today).map(date=>({from:date,to:date,unconfirmed:true})),
  };
}

function parseBudardalurHours(html, source) {
  const lines = pageLines(load(html));
  assertCapturedLines(lines, [
    "Opnunartími á við bæði sali og sundlaug.",
    "Athugið hætt er að hleypa ofan í sundlaugina hálftíma fyrir lokun.",
    "Lokað er á stórhátíðardögum!",
  ]);
  for (const [label,weekendText] of [
    ["Vetraropnunartími:","Laugardaga og sunnudaga: 10:00-16:00 (einnig aðra frídaga)"],
    ["Sumaropnunartími 1.júní – 31. ágúst","Laugardaga og sunnudaga: 10:00-18:00 (einnig aðra frídaga)"],
  ]) {
    const start = lines.indexOf(label);
    if (start < 0 || lines.lastIndexOf(label) !== start ||
        lines[start+1] !== "Mánudaga – föstudaga: 07:00-21:00" || lines[start+2] !== weekendText)
      throw new Error("Búðardalur seasonal pool timetable changed: " + label);
  }
  return schedule(source);
}

export function budardalurForRefresh() {
  return {
    slug:"sundlaug-budardals",url,parse:parseBudardalurHours,
    matches:(facility,section)=>exactThreeIcelandDestinations(facility,section,destination),
    owns:(section,source)=>ownsThreeIcelandHours(section,source,url,"2026-12-11T11:00:54.992Z",schedule,old=>schedule(old,true)),
  };
}
