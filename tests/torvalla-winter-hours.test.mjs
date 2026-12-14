import test from "node:test";
import assert from "node:assert/strict";
import { torvallaWinterHours } from "../scripts/torvalla-winter-hours.mjs";
const rows = [
  "17 december – stängt mellan 16.30–20.00", "22–23 december: 06.30–20.30", "24–25 december: stängt",
  "26 december: 10.00–15.30", "27 december: 10.00–14.30", "28 december: stängt",
  "29–31 december: 06.30–20.30", "1 januari: stängt", "2 januari: 10.00–15.30", "3 januari: 10.00–14.30",
].map(x=>x.trim());
test("Torvalla’s scoped ranges cross the year and reject incomplete or duplicate days", () => {
  const match = input => torvallaWinterHours(input, "Reception", "2026-12-13", "2026-10-23");
  const values = match(rows);
  assert.equal(values.length,13);
  assert.deepEqual(values.filter(x=>!x.intervals.length).map(x=>x.date), ["2026-12-24","2026-12-25","2026-12-28","2027-01-01"]);
  assert.deepEqual(values.at(-1), {date:"2027-01-03",intervals:[{start:600,end:870}]});
  assert.deepEqual(match(rows.slice(0,-1)), []);
  assert.deepEqual(match([...rows,"1 januari: 10.00–15.30"]), []);
  const typo = rows.map(x=>x.replace("2 januari", "2 janauri"));
  assert.deepEqual(match(typo), []);
  assert.equal(torvallaWinterHours(typo,"Äventyrsplask","2026-12-13","2026-10-23").length,13);
  assert.deepEqual(torvallaWinterHours(rows,"Reception","2027-01-04","2026-10-23"),[]);
});
