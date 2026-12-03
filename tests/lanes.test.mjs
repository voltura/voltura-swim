import assert from "node:assert/strict";
import test from "node:test";
import { parseDivingWeek } from "../scripts/lanes.mjs";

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
