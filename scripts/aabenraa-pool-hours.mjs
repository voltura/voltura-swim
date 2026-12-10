import {load} from "cheerio";

const base = "https://aktivaabenraa.dk/svoemmehaller/";
const specs = {
  "dk-roedekro-svoemmehal": {
    slug: "roedekro", name: "Rødekro", heading: "Almindelige åbningstider", until: "2027-01-31",
    regular: ["Mandag: 6-8 og 14-16.30",
      "Onsdag: 6-8, 10-11 (kun for pensionister) og 18-20 (alm. offentligt åbent) + 20-21.30* (stilleaften)",
      "Fredag: 6-8","Lørdag: 9-15**"],
    slots: ["6-8 og 14-16.30","","6-8 og 18-21.30","","6-8","9-15",""],
    holidays: [["21/12","6-8 og 14-16.30"],["22/12","9-14"],["23/12","6-8 og 14-17"],
      ["24/12 til 27/12","Lukket"],["28/12 til 30/12","9-14"],["31/12 til 1/1","Lukket"],["2/1","9-15"],["3/1","Lukket"]],
  },
  "dk-tinglev-svoemmehal": {
    slug: "tinglev", name: "Tinglev", heading: "Almindelige åbningstider frem til 31. januar 2027", until: "2027-01-31",
    regular: ["Mandag: 6-8 og 17-21","Tirsdag: 6-8 og 8.30-9.30 (sidstnævnte er kun for pensionister)",
      "Onsdag: 6-8 og 19-21.30","Torsdag: 6-8","Fredag: 6-8","Lørdag: Lukket","Søndag: 9-13*"],
    slots: ["6-8 og 17-21","6-8","6-8 og 19-21.30","6-8","6-8","","9-13"],
    holidays: [["21/12","6-8 og 17-21"],["22/12 til 23/12","6-8"],["24/12 til 26/12","Lukket"],
      ["27/12 til 30/12","9-13"],["31/12 til 2/1","Lukket"],["3/1","9-13"]],
  },
};
const normal = value => value.replace(/\s+/gu, " ").trim();
const same = (left,right) => JSON.stringify(left) === JSON.stringify(right);

export const aabenraaPools = [
  ...Object.entries(specs).map(([id,{slug}]) => ({
    id, url: base + slug + "-svoemmehal/aabningstider-i-" + slug, parse: parseAabenraaPool,
  })),
  { id: "dk-bov-svoemmehal", url: base + "priser-og-aabningstider", parse: parseBovClosure },
];

function toMinute(token) {
  const [hours, minutes = 0] = token.split(".").map(Number);
  return hours * 60 + minutes;
}

function swimWindows(value) {
  if (value === "Lukket" || !value) return [];
  return value.split(" og ").map(slot => {
    const [start, end] = slot.split("-").map(toMinute);
    return {start, end: end - 15};
  });
}

function holidayDate(token) {
  const [day, month] = token.split("/");
  return (month === "12" ? "2026-12-" : "2027-01-") + day.padStart(2,"0");
}

export function parseAabenraaPool(html, source, id) {
  const spec = specs[id];
  if (!spec) throw new Error("Unreviewed Aabenraa facility");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  if (today < "2026-12-10" || today > spec.until) throw new Error("Aabenraa timetable edition expired");
  const $ = load(html);
  if (normal($("main h1").text()) !== "Åbningstider i " + spec.name ||
      !normal($("main").text()).includes("Vi kalder op af vandet 15 minutter før lukketid.")) {
    throw new Error("Wrong Aabenraa facility or changed swim cutoff");
  }
  const heading = label => $("main h3").filter((_,h) => normal($(h).text()) === label);
  const regular = heading(spec.heading), christmas = heading("Åbningstider i skolernes juleferie");
  const rows = regular.next("ul").find("li").map((_,r) => normal($(r).text())).get();
  const table = christmas.parent().find("table");
  const dates = table.find("tr").map((_, r) => {
    const cells = $(r).find("td").map((_,c) => normal($(c).text())).get();
    return cells.length === 0 ? null : [cells.slice(1)];
  }).get();
  if (regular.length !== 1 || christmas.length !== 1 || table.length !== 1 ||
      !same(rows,spec.regular) || !same(dates,spec.holidays)) {
    throw new Error("Aabenraa reviewed timetable changed");
  }
  const week = spec.slots.map(swimWindows);
  if (spec.slug === "roedekro") {
    week[2].splice(1,1,{start:1080,end:1200},{start:1200,end:1275,note:"Stilleaften"});
  }
  const exceptions = dates.map(([range, slots]) => {
    const [first, last=first] = range.split(" til ");
    return { from:holidayDate(first), to:holidayDate(last), kind:"swim", intervals:swimWindows(slots) };
  });
  return { hours:[{kind:"swim",label:"Offentlig svømning",week,source,notes:[],
    validFrom:"2026-12-10",validTo:spec.until}], exceptions };
}

export function parseBovClosure(html, source) {
  const $ = load(html);
  const marker = $("main h3").filter((_,h) => normal($(h).text()) === "OBS! Bov Svømmehal er lukket pga. renovering");
  const notice = normal(marker.next("p").text());
  const today = new Intl.DateTimeFormat("en-CA", { timeZone:"Europe/Copenhagen" }).format(new Date(source.checkedAt));
  if (marker.length !== 1 || !notice.startsWith("Bov Svømmehal er fortsat lukket grundet renovering") ||
      !notice.includes("1. februar 2027") || today >= "2027-02-01") {
    throw new Error("Bov closure notice updated or reopening needs review");
  }
  return {
    hours:[{kind:"swim",label:"Offentlig svømning",week:Array.from({length:7},()=>[]),source,notes:[],
      validFrom:today,validTo:today}],
    exceptions:[],
    closure:{from:today,to:today,url:source.url,text:"Lukket for renovering. Forventet genåbning 1. februar 2027."},
  };
}
