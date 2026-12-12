import { getDocumentProxy, getResolvedPDFJS } from "unpdf";
import { minute, namedDate, normal } from "./stockholm.mjs";

const publicLabels = /^(?:snabb[- ]?bana|snabbcrawl|crawl|bröstsim|rundsim|motionssim(?:ning)?)$/iu;
const wholePoolEvents = /vattenpolo|tävling|allsvenskan|elitserien|stängd|bokad|\b(?:USM|SM|DM)\b/iu;
const slot = /^(\d{1,2}[.:][0-5]\d)\s*[-–]\s*(\d{1,2}[.:][0-5]\d)$/u;
const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const publicDiving = "Allmänhetens hopp";
const nextDate = (date, offset) => new Date(Date.parse(date) + offset * 86_400_000).toISOString().slice(0, 10);

function gridLines(operations, ops) {
  const horizontal = [], vertical = [], fillEdges = [];
  for (let index = 0; index < operations.fnArray.length; index++) {
    if (operations.fnArray[index] !== ops.constructPath) continue;
    const [paint, , bounds] = operations.argsArray[index];
    if (!bounds || ![ops.fill, ops.eoFill].includes(paint)) continue;
    const [x, y, right, top] = bounds;
    if (top - y <= 2 && right - x > 20) horizontal.push({ y: (y + top) / 2, x, right });
    if (right - x <= 2 && top - y > 3) vertical.push({ x: (x + right) / 2, y, top });
    if (right - x > 20 && top - y > 3) fillEdges.push({ x, y, top }, { x: right, y, top });
  }
  return { horizontal, vertical, fillEdges };
}

function timeRows(items, firstLane, grid) {
  const rows = new Map();
  for (const item of items) {
    const match = item.text.match(slot);
    if (!match || item.x >= firstLane - 30) continue;
    const start = minute(match[1]), end = minute(match[2]);
    if (start >= end || end > 1440) continue;
    const bounds = horizontalBounds(item, grid);
    if (bounds) rows.set(start, { start, end, x: item.x, ...bounds, y: (bounds.above + bounds.below) / 2 });
  }
  return [...rows.values()].sort((a, b) => a.start - b.start);
}

function contiguous(rows) {
  return rows.every((row, i) => !i || row.start === rows[i - 1].end && row.y < rows[i - 1].y);
}

function horizontalBounds(item, grid) {
  const above = grid.horizontal.filter(line => line.x < item.x && line.right > item.x && line.y > item.y)
    .sort((a, b) => a.y - b.y)[0]?.y;
  const below = grid.horizontal.filter(line => line.x < item.x && line.right > item.x && line.y < item.y)
    .sort((a, b) => b.y - a.y)[0]?.y;
  return above === undefined || below === undefined ? null : { above, below };
}

function cellAt(item, grid, laneCenters) {
  const bounds = horizontalBounds(item, grid);
  if (!bounds) return null;
  const { above, below } = bounds;
  const spanning = grid.vertical.filter(line => line.y <= below + 2 && line.top >= above - 2);
  const left = spanning.filter(line => line.x < item.x).sort((a, b) => b.x - a.x)[0]?.x;
  const right = spanning.filter(line => line.x > item.x).sort((a, b) => a.x - b.x)[0]?.x;
  if (left === undefined || right === undefined) return null;
  const lanes = laneCenters.filter(center => left + 6 < center && center < right - 6);
  return { above, below, left, right, lanes };
}

function continuousVerticals(grid) {
  // Pool templates can draw one border as adjoining rules and coloured cell edges.
  const columns = [];
  for (const edge of [...grid.vertical, ...grid.fillEdges].sort((a, b) => a.x - b.x)) {
    const column = columns.at(-1);
    if (column && edge.x - column.x < 0.75) column.edges.push(edge);
    else columns.push({ x: edge.x, edges: [edge] });
  }
  return columns.flatMap(({ x, edges }) => {
    const segments = [];
    for (const { y, top } of edges.sort((a, b) => a.y - b.y)) {
      const last = segments.at(-1);
      if (last && y <= last.top + 0.75) last.top = Math.max(last.top, top);
      else segments.push({ x, y, top });
    }
    return segments;
  });
}

const sameEdge = (a, b) => Math.abs(a - b) < 1.5;

export function parseLapDay(items, geometry, expectedDate, poolLength) {
  const lowerHeader = poolLength === 50;
  const headerFloor = lowerHeader ? 760 : 770;
  const weekday = items.find(item => item.y > headerFloor && weekdays.includes(item.text));
  const sameHeader = item => Math.abs(item.y - weekday?.y) < 3;
  const date = items.find(item => item.y > headerFloor && (!lowerHeader || sameHeader(item))
    && namedDate(item.text, Number(expectedDate.slice(0, 4))) === expectedDate);
  if (!date || !weekday) return null;
  const numbers = items.filter(item => /^\d{1,2}$/u.test(item.text) && (lowerHeader ? sameHeader(item) : item.y > 768))
    .sort((a, b) => a.x - b.x);
  if (![10, 12].includes(numbers.length) || !numbers.every((number, index) => number.text === String(index))) return null;
  const laneCenters = numbers.map(item => item.x);
  const grid = { horizontal: geometry.horizontal, vertical: continuousVerticals(geometry) };
  const rows = timeRows(items, laneCenters[0], grid);
  if (rows.length < 10 || !contiguous(rows)) return null;
  const left = cellAt(weekday, grid, [])?.right, right = cellAt(date, grid, [])?.left;
  const columns = numbers.map(number => cellAt(number, grid, laneCenters));
  if (left === undefined || right === undefined || !columns.every((column, index) => column?.lanes.length === 1
    && (index === 0 || sameEdge(columns[index - 1].right, column.left)))) return null;
  const belongsToGrid = item => item.x > left && item.x < right;
  const relevant = items.filter(item => belongsToGrid(item) && !slot.test(item.text)
    && !/^\d+$/u.test(item.text) && item.y < rows[0].y + 6 && item.y > rows.at(-1).y - 6);
  const cells = relevant.map(item => ({ item, cell: cellAt(item, grid, laneCenters) }));
  const unknownPublic = cells.some(({ item, cell }) => publicLabels.test(item.text) && !cell);
  const result = [];
  for (const row of rows) {
    const lanes = new Set(), activities = new Set();
    let bookedWholePool = false, ambiguousPublic = unknownPublic;
    for (const { item, cell } of cells) {
      const publicLabel = publicLabels.test(item.text);
      const fullInterval = cell && row.above <= cell.above + 1 && row.below >= cell.below - 1;
      if (publicLabel && cell && !fullInterval && cell.below < row.above - 1 && cell.above > row.below + 1) ambiguousPublic = true;
      if (cell ? !fullInterval : Math.abs(row.y - item.y) > 5) continue;
      if (publicLabel) {
        if (!cell) continue;
        activities.add(item.text);
        if (cell.right <= columns[0].left + 1.5) continue; // Unnumbered circuit along the side of the 25 m pool.
        const first = columns.findIndex(column => sameEdge(cell.left, column.left));
        const last = columns.findIndex(column => sameEdge(cell.right, column.right));
        if (first < 0 || last < first) ambiguousPublic = true;
        else for (const lane of laneCenters.slice(first, last + 1)) lanes.add(lane);
      } else if (item.text.length > 1 && (/^[\p{Lu}]/u.test(item.text) || wholePoolEvents.test(item.text))) {
        activities.add(item.text);
        if (cell && sameEdge(cell.left, left) && sameEdge(cell.right, right) && wholePoolEvents.test(item.text)) {
          bookedWholePool = true;
        }
      }
    }
    const activityList = [...activities].sort();
    const publicLanes = lanes.size > 0 && !ambiguousPublic ? lanes.size : bookedWholePool ? 0 : null;
    if (publicLanes === null && !activityList.length) continue;
    const last = result.at(-1);
    if (last && last.end === row.start && last.publicLanes === publicLanes
      && last.activities.join("\n") === activityList.join("\n")) last.end = row.end;
    else result.push({ date: expectedDate, start: row.start, end: row.end, publicLanes, activities: activityList });
  }
  return result;
}

export function parseDivingWeek(items, grid, monday) {
  if (new Date(monday).getUTCDay() !== 1) return null;
  const days = items.filter(item => weekdays.includes(item.text)).sort((a, b) => a.x - b.x);
  if (days.length !== weekdays.length || !days.every((day, index) => day.text === weekdays[index])) return null;
  const dates = days.map((_, index) => nextDate(monday, index));
  if (!days.every((day, index) => items.some(item => Math.abs(item.x - day.x) < 5
    && item.y > day.y && item.y - day.y < 24 && namedDate(item.text, Number(dates[index].slice(0, 4))) === dates[index]))) return null;

  const centers = days.map(day => day.x);
  const rows = timeRows(items, centers[0], grid);
  if (rows.length < 10 || !contiguous(rows) || days.some(day => day.y <= rows[0].y)) return null;
  const windows = [];
  // Only an explicitly marked public cell counts. Unlabelled space may be reserved.
  for (const label of items.filter(item => item.text === publicDiving)) {
    const cell = cellAt(label, grid, centers);
    if (!cell || cell.lanes.length !== 1) return null;
    const covered = rows.filter(row => cell.below < row.y && row.y < cell.above);
    if (!covered.length) return null;
    const first = horizontalBounds(covered[0], grid), last = horizontalBounds(covered.at(-1), grid);
    if (!first || !last || Math.abs(first.above - cell.above) > 1 || Math.abs(last.below - cell.below) > 1) return null;
    windows.push({ date: dates[centers.indexOf(cell.lanes[0])], start: covered[0].start, end: covered.at(-1).end,
      publicLanes: null, activities: [publicDiving] });
  }
  return windows.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
}

async function parseSchedulePdf(bytes, schedule, daysPerPage, readPage) {
  if (!schedule.from || !schedule.to || bytes.byteLength > 10_000_000) throw new Error("Unrecognized timetable range or size");
  const doc = await getDocumentProxy(bytes);
  try {
    if (doc.numPages * daysPerPage > 45 || nextDate(schedule.from, doc.numPages * daysPerPage - 1) !== schedule.to) {
      throw new Error("Timetable pages do not match dates");
    }
    const { OPS } = await getResolvedPDFJS();
    const windows = [];
    for (let index = 0; index < doc.numPages; index++) {
      const page = await doc.getPage(index + 1);
      const content = await page.getTextContent();
      const items = content.items.filter(item => item.str?.trim()).map(item =>
        ({ text: normal(item.str), x: item.transform[4] + item.width / 2, y: item.transform[5] + item.height * 0.22 }));
      const parsed = readPage(items, gridLines(await page.getOperatorList(), OPS), nextDate(schedule.from, index * daysPerPage));
      if (!parsed) throw new Error(`Unrecognized timetable grid on page ${index + 1}`);
      windows.push(...parsed);
      page.cleanup();
    }
    return windows;
  } finally {
    doc.cleanup();
  }
}

export function parseLanePdf(bytes, schedule) {
  return parseSchedulePdf(bytes, schedule, 1, (items, grid, date) => parseLapDay(items, grid, date, schedule.length));
}

export function parseDivingPdf(bytes, schedule) {
  return parseSchedulePdf(bytes, schedule, 7, parseDivingWeek);
}
