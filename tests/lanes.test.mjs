import assert from "node:assert/strict";
import test from "node:test";
import { parseDivingWeek, parseLapDay } from "../scripts/lanes.mjs";
import { applyEriksdalLaneInventory } from "../scripts/stockholm.mjs";
import { collectValhallaLanes, valhallaLaneWeek } from "../scripts/valhalla-lanes.mjs";

const monday = "2026-12-28";
const dates = ["28-dec", "29-dec", "30-dec", "31-dec", "01-jan", "02-jan", "03-jan"];
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const clock = minute => `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, "0")}`;

test("Valhallabadet counts confirmed public lanes and excludes cells subject to rental", () => {
  const header = "Bana 0 Bana 1 Bana 2 Bana 3 Bana 4 Bana 5 Bana 6 Bana 7 Bana 8 Bana 9";
  const ordinary = "06:30–08:00 Förening Förening Förening Förening Fartbana Fartbana Motionssim Motionssim Motionssim Motionssim";
  const sunday = "11:30–15:30 SLS G Motionssim* Motionssim* Motionssim* Fartbana Fartbana Motionssim Motionssim Motionssim Motionssim";
  const fixture = ["Bassängschema för Valhallabadets 50-metersbassäng",
    ...["Måndagar", "Tisdagar", "Onsdagar", "Torsdagar", "Fredagar", "Lördagar", "Söndagar"]
      .flatMap((day, index) => [day + " " + header, index === 6 ? sunday : ordinary]),
    "* Med reservation för eventuell uthyrning mellan klockan 11-15.",
  ].join("\n");
  const week = valhallaLaneWeek(fixture);
  assert.deepEqual(week[0], [{ start: 390, end: 480, publicLanes: 6, activities: ["Fartbana", "Motionssim"] }]);
  assert.deepEqual(week[6], [{ start: 690, end: 930, publicLanes: 6, activities: ["Fartbana", "Motionssim"] }]);
  assert.throws(() => valhallaLaneWeek(fixture.replace(sunday, sunday.replace("SLS G ", ""))), /Incomplete/u);
  assert.throws(() => valhallaLaneWeek(fixture.replace("Söndagar " + header, "Söndagar " + header.replace("Bana 9", ""))), /Unrecognized/u);
  assert.throws(() => valhallaLaneWeek(fixture.replace(sunday, sunday + "\n" + sunday)), /overlapping/u);
});

test("Valhallabadet retains lane evidence on a download failure within current hall and admission limits", async () => {
  const page = "https://gotevent.se/arenor/valhallabadet/50-metershallen/";
  const pdf = "https://gotevent.se/media/valhalla/lane-calendar.pdf";
  const today = "2026-12-10", checkedAt = "2026-12-09T08:00:00Z";
  const hall = `<main><h1>50-metershallen</h1><p>Öppettider 50-metershallen</p>
    <p>${days.map(day => day + ": 08:00–15:00").join("<br>")}</p>
    <a href="${pdf}">Ladda ner bassängschema (pdf)</a></main>`;
  const section = {
    schedules: [], holidays: [],
    hours: [
      { kind: "swim", week: Array(7).fill([{ start: 390, end: 1140 }]) },
      { kind: "entry", week: Array(7).fill([{ start: 390, end: 840 }]) },
    ],
    exceptions: [{ from: "2026-12-14", to: "2026-12-14", kind: "entry", intervals: [] }],
    notices: [{ from: "2026-12-11", to: "2026-12-13", text: "Endast motionssimning i 50M-bassängen" }],
  };
  const prior = { schedules: [{ title: "Bassängschema · 50-metersbassängen", url: pdf, length: 50, checkedAt,
    from: "2026-12-09", to: "2026-12-15",
    windows: ["2026-12-09", today, "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14"]
      .map(date => ({ date, start: 450, end: 1080, publicLanes: 5, activities: ["Motionssim"] })),
  }] };
  await collectValhallaLanes(section, prior, { schedule: page }, async request => {
    if (request === page) return hall;
    assert.equal(request, pdf);
    throw Error("offline");
  }, async (_, run) => {
    try { return await run(); } catch { return undefined; }
  }, "2026-12-10T08:00:00Z", today);
  assert.equal(section.schedules[0].checkedAt, checkedAt);
  assert.deepEqual(section.schedules[0].windows.map(window => [window.date, window.start, window.end, window.publicLanes]), [[today, 480, 840, 5]]);
});

function weeklyGrid() {
  const items = days.flatMap((text, index) => [{ text, x: 50 + index * 100, y: 290 },
    { text: dates[index], x: 51 + index * 100, y: 300 }]);
  const horizontal = [];
  for (let index = 0; index <= 10; index++) {
    horizontal.push({ x: 0, right: 30, y: 258 - index * 12 });
    if (index < 10) items.push({ text: `${clock(540 + index * 30)}-${clock(570 + index * 30)}`, x: 10, y: 249 - index * 12 });
  }
  horizontal.push({ x: 610, right: 690, y: 186 }, { x: 610, right: 690, y: 138 });
  const vertical = [610, 690].map(x => ({ x, y: 138, top: 258 }));
  const label = { text: "Allmänhetens hopp", x: 650, y: 162 };
  items.push({ text: "Neptun", x: 50, y: 162 });
  return { items, grid: { horizontal, vertical }, label };
}

test("Eriksdalsbadet maps marked public diving to the dated PDF cell across New Year", () => {
  const { items, grid, label } = weeklyGrid();
  assert.deepEqual(parseDivingWeek([...items, label], grid, monday), [{
    date: "2027-01-03", start: 720, end: 840, publicLanes: null, activities: ["Allmänhetens hopp"],
  }]);
  assert.deepEqual(parseDivingWeek(items, grid, monday), []);
});

test("Eriksdalsbadet rejects mismatched dates and public cells with ambiguous time bounds", () => {
  const { items, grid, label } = weeklyGrid();
  assert.equal(parseDivingWeek([...items, label], grid, "2026-12-21"), null);
  grid.horizontal.at(-1).y += 3;
  assert.equal(parseDivingWeek([...items, label], grid, monday), null);
});

const lapDate = "2026-12-03";

function lapGrid(laneCount, sideArea = 0) {
  const left = 40, first = left + sideArea, right = first + 50 * laneCount;
  const items = [{ text: "Torsdag", x: 20, y: 779 }, { text: "03-dec", x: right + 20, y: 779 }];
  const horizontal = [787, 772].map(y => ({ x: 0, right: right + 40, y }));
  const vertical = [0, left, right, right + 40].map(x => ({ x, y: 672, top: 787 }));
  for (let lane = 0; lane < laneCount; lane++) {
    items.push({ text: String(lane), x: first + lane * 50 + 25, y: 779 });
    vertical.push({ x: first + lane * 50, y: 772, top: 787 });
  }
  for (let index = 0; index <= 10; index++) {
    const y = 772 - index * 10;
    horizontal.push({ x: 0, right: left, y }, { x: right, right: right + 40, y });
    if (index < 10) items.push({ text: `${clock(360 + index * 30)}-${clock(390 + index * 30)}`, x: 20, y: y - 5 });
  }
  const fillEdges = [];
  const cell = (text, start, end, top, y) => {
    items.push({ text, x: (start + end) / 2, y: (y + top) / 2 });
    horizontal.push({ x: start, right: end, y }, { x: start, right: end, y: top });
    fillEdges.push({ x: start, y, top }, { x: end, y, top });
  };
  return { items, grid: { horizontal, vertical, fillEdges }, cell, left, first, right };
}

test("Eriksdalsbadet counts the marked 25 m columns 10 and 11 and lists the unnumbered circuit separately", () => {
  const { items, grid, cell, left, first, right } = lapGrid(12, 100);
  cell("Crawl", right - 100, right, 772, 722);
  cell("Rundsim", left, first, 772, 722);
  cell("USM-reg (SKK)", left, right, 722, 672);
  assert.deepEqual(parseLapDay(items, grid, lapDate), [
    { date: lapDate, start: 360, end: 510, publicLanes: 2, activities: ["Crawl", "Rundsim"] },
    { date: lapDate, start: 510, end: 660, publicLanes: 0, activities: ["USM-reg (SKK)"] },
  ]);
});

test("Eriksdalsbadet counts full 50 m columns 0 through 9 and withholds a count for split cells", () => {
  const { items, grid, cell, left, right } = lapGrid(10);
  cell("Motionssim", left, right, 772, 722);
  cell("Crawl", left, left + 25, 722, 672);
  cell("Bröstsim", left + 50, left + 100, 722, 672);
  assert.deepEqual(parseLapDay(items, grid, lapDate), [
    { date: lapDate, start: 360, end: 510, publicLanes: 10, activities: ["Motionssim"] },
    { date: lapDate, start: 510, end: 660, publicLanes: null, activities: ["Bröstsim", "Crawl"] },
  ]);
});

test("The lower 50 m PDF header must keep dates and lane numbers on its weekday row", () => {
  const { items, grid, cell, left, right } = lapGrid(10);
  cell("Motionssim", left, right, 772, 722);
  for (const item of items) item.y -= 10;
  for (const line of grid.horizontal) line.y -= 10;
  for (const line of [...grid.vertical, ...grid.fillEdges]) { line.y -= 10; line.top -= 10; }
  assert.equal(parseLapDay(items, grid, lapDate, 25), null);
  assert.deepEqual(parseLapDay(items, grid, lapDate, 50), [
    { date: lapDate, start: 360, end: 510, publicLanes: 10, activities: ["Motionssim"] },
  ]);
  const date = items.find(item => item.text === "03-dec");
  date.y += 4;
  assert.equal(parseLapDay(items, grid, lapDate, 50), null);
  date.y -= 4;
  items.find(item => item.text === "9").y += 4;
  assert.equal(parseLapDay(items, grid, lapDate, 50), null);
});

test("Eriksdalsbadet takes indoor physical lane counts from the city's inventory independently of schedules", () => {
  const pools = [{ name: "Tävlingsbassängen 25 meter", kind: "lap", length: 25, lanes: 10 },
    { name: "Simbassängen 50 meter", kind: "lap", length: 50 }];
  applyEriksdalLaneInventory({ id: "eriksdalsbadets-utomhusbassanger", environment: "outdoor", pools });
  assert.deepEqual(pools.map(pool => pool.lanes), [10, undefined]);
  applyEriksdalLaneInventory({ id: "eriksdalsbadet", environment: "indoor", pools, schedules: [] });
  assert.deepEqual(pools.map(pool => pool.lanes), [14, 10]);
  assert.ok(pools.every(pool => pool.lanesSource.url.endsWith("?downloadMode=open#page=36")));
});
