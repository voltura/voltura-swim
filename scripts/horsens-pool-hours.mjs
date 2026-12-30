import { load } from "cheerio";

export const horsensId = "dk-aqua-forum";
export const horsensUrl = "https://forumhorsens.dk/aqua-forum/aabningstider/";
const from = "2026-12-10";
const until = "2027-01-31";
const mainName = "Motionsbassin";
const longName = "50 m bassin";
const dayNames = ["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"];
const weekdaySets = {
  "Aqua Forum": [["06:00 – 08:00","11:00 – 21:00"],["06:00 – 21:00"],
    ["06:00 – 08:00","11:00 – 21:00"],["06:00 – 21:00"],["07:00 – 19:00"],["08:00 – 16:00"],["08:00 – 16:00"]],
  "50m bassin": [["14:00 – 16:00 (4 baner)","16:00 – 18:00 (2 baner)"],[],[],
    ["14:00 – 16:00 (4 baner)","16:00 – 18:00 (2 baner)"],[],["10:30 – 16:00 (4 baner)"],["10:30 – 16:00 (4 baner)"]],
  "Velværebassin": [["06:00 – 08:00","14:00 – 16:00"],["06:00 – 07:45"],["06:00 – 08:00"],[],[],["08:00 – 16:00"],["08:00 – 16:00"]],
};
const holidayRows = Object.entries({
  "21.12.26":"long","22.12.26":"long","23.12.26":"long","24.12.26":"closed","25.12.26":"closed","26.12.26":"closed",
  "27.12.26":"short","28.12.26":"long","29.12.26":"long","30.12.26":"long","31.12.26":"closed","01.01.27":"closed",
  "02.01.27":"short","03.01.27":"short","04.01.27":"long",
});
const holidaySlots = {
  long:["07:00-19:00","07:00-19:00","07:00-10:00","15:00-19:00"],
  short:["08:00-16:00","08:00-16:00","10:30-16:00",""],
  closed:["Lukket"],
};
const rule = "Billetsalget lukker 40 min før lukketid. Der kaldes op af vandet 20 minutter før lukketid.";
const event = "OBS. D. 11.12.26 lukker svømmehallen kl. 18:00, og der åbnes op for årets Christmas Night kl. 19:00.";
const norm = t => t.replace(/\s+/gu," ").trim();
const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const minutes = clock => { const [h,m] = clock.split(":").map(Number); return h*60+m; };
const slots = (rows, closing) => rows.filter(Boolean).map(row => {
  const match = /^(\d\d:\d\d)\s*[-–]\s*(\d\d:\d\d)(?: \((\d) baner\))?$/u.exec(row);
  if (!match) throw new Error("Unrecognised Aqua Forum clock");
  const [,a,b,lanes] = match;
  const start = minutes(a), end = minutes(b);
  return {start,end:closing.has(end)?end-20:end,...(lanes && {note:lanes+" baner"})};
});
const closing = rows => new Set(slots(rows,new Set()).map(interval => interval.end));
const iso = date => { const [d,m,y] = date.split("."); return "20"+y+"-"+m+"-"+d; };

// https://forumhorsens.dk/aqua-forum/faciliteter/ distinguishes the 25 m
// motionsbassin from the separate 50 m pool (which can also be divided).
// Join only the two reviewed names, never an arbitrary pool of that length.
export function bindHorsensProgrammes(facility, section) {
  if (facility.id !== horsensId || facility.municipalityCode !== "615" || section.id !== horsensId ||
    section.website !== "https://forumhorsens.dk/aqua-forum/") return;
  for (const [label, original, name, length] of [
    ["Aqua Forum", mainName, "Motionsbassin 25m", 25],
    ["50m bassin", longName, "50 meter bassin", 50],
  ]) {
    const matches = section.pools.filter(pool => pool.name === name || pool.name === original);
    if (matches.length !== 1 || matches[0].length !== length || matches[0].kind !== "lap") continue;
    const programme = section.hours.find(group => group.kind === "swim" && group.label === label &&
      group.poolName === original && group.source.url === horsensUrl);
    if (programme) programme.poolName = matches[0].name;
  }
}

export function parseHorsensPool(html, source, id) {
  const date = new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"}).format(new Date(source.checkedAt));
  if (id !== horsensId || source.url !== horsensUrl || date < from || date > until) throw new Error("Aqua Forum edition needs review");
  const $ = load(html);
  const paragraphs = $("main p").toArray().map(p=>norm($(p).text()));
  if (paragraphs.filter(p=>p===rule).length !== 1 || (date <= "2026-12-11" && paragraphs.filter(p=>p===event).length !== 1)) {
    throw new Error("Aqua Forum ticket, water-out or Christmas Night notice changed");
  }
  for(const [name,week] of Object.entries(weekdaySets)) {
    const block = $("main [data-venue]").filter((_,e)=>$(e).attr("data-venue")===name);
    const rows = block.children("ul").children("li").toArray().map(li=>[
      norm($(li).children("span").text()),$(li).children("div").children("span").toArray().map(span=>norm($(span).text())),
    ]);
    if (block.length !== 1 || !equal(rows,dayNames.map((day,i)=>[day,week[i]]))) throw new Error("Aqua Forum "+name+" regular rows changed");
  }
  const dated = date <= "2027-01-04";
  if (dated) {
    const table = $("main table").filter((_,e)=>$(e).text().includes("Juleferie 2026"));
    const rows = table.find("tr").toArray().map(tr=>$(tr).children().toArray().map(td=>[
      norm($(td).text()),$(td).attr("colspan")??null,
    ]));
    const expected = [[["Juleferie 2026","5"]],[["",null],["Aqua Forum",null],["Velvære bassin",null],["50m bassin","2"]],
      ...holidayRows.map(([day,type])=>[[day,null],...holidaySlots[type].map(value=>[value,type==="closed"?"4":null])])];
    if (table.length !== 1 || !equal(rows,expected)) throw new Error("Aqua Forum Christmas rows or basin scope changed");
  }
  const mainWeek = weekdaySets["Aqua Forum"];
  const series = (label,kind,week,extra={})=>({label,kind,week,validFrom:from,validTo:until,source,notes:[],...extra});
  const main = series("Aqua Forum","swim",mainWeek.map(rows=>slots(rows,closing(rows))),{poolName:mainName});
  const long = series("50m bassin","swim",weekdaySets["50m bassin"].map((rows,i)=>slots(rows,closing(mainWeek[i]))),{poolName:longName});
  const wellness = series("Velværebassin","swim",weekdaySets.Velværebassin.map((rows,i)=>slots(rows,closing(mainWeek[i]))),
    {poolName:"Velværebassin"});
  // Ticket sales are not a confirmed physical gate for chip/pass holders.
  // Keep the published water schedule, but do not confirm any walk-up arrival
  // with the current app model (a positive entry would imply universal access).
  const admission = series("Sidste indgang ikke bekræftet","entry",Array(7).fill(null),{notes:[rule]});
  const fixed = (day,group,intervals)=>({from:day,to:day,kind:group.kind,label:group.label,intervals});
  const exceptions = [];
  if(date <= "2026-12-11") exceptions.push(fixed("2026-12-11",main,slots(["07:00-18:00"],new Set([1080]))));
  if(dated) for(const [d,type] of holidayRows) {
    const day = iso(d), row = holidaySlots[type];
    const mainSlots = type==="closed"?[]:row.slice(0,1);
    exceptions.push(fixed(day,main,slots(mainSlots,closing(mainSlots))),fixed(day,long,slots(row.slice(2),closing(mainSlots))),
      fixed(day,wellness,slots(type==="closed" ? [] : row.slice(1,2),closing(mainSlots))));
    if(type==="closed") exceptions.push(fixed(day,admission,[]));
  }
  return {hours:[main,long,admission,wellness],exceptions};
}
