import assert from "node:assert/strict";
import test from "node:test";
import { parseDivingWeek, parseLapDay } from "../scripts/lanes.mjs";
import { applyEriksdalLaneInventory } from "../scripts/stockholm.mjs";

const monday = "2026-12-28";
const dates = ["28-dec", "29-dec", "30-dec", "31-dec", "01-jan", "02-jan", "03-jan"];
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const clock = minute => `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, "0")}`;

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

test("Eriksdalsbadet takes indoor physical lane counts from the city's inventory independently of schedules", () => {
  const pools = [{ name: "Tävlingsbassängen 25 meter", kind: "lap", length: 25, lanes: 10 },
    { name: "Simbassängen 50 meter", kind: "lap", length: 50 }];
  applyEriksdalLaneInventory({ id: "eriksdalsbadets-utomhusbassanger", environment: "outdoor", pools });
  assert.deepEqual(pools.map(pool => pool.lanes), [10, undefined]);
  applyEriksdalLaneInventory({ id: "eriksdalsbadet", environment: "indoor", pools, schedules: [] });
  assert.deepEqual(pools.map(pool => pool.lanes), [14, 10]);
  assert.ok(pools.every(pool => pool.lanesSource.url.endsWith("?downloadMode=open#page=36")));
});
