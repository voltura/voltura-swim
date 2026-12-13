import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const krokom = venues.find(v => v.id === "krokoms-badhus");
const ange = venues.find(v => v.id === "ange-badhus");
const now = "2027-01-03T10:00:00Z";
function month(v, open = [], shifted = 0) {
  const days = Array.from({ length: 31 }, (_, i) =>
    "<li class=\"lp-hours__list-item\"><span class=\"lp-hours__list-item__date\">" +
    (i + 1) + "/" + (i === 30 && shifted ? shifted : 1) +
    "</span><span class=\"lp-hours__openhours\">" +
    (open.includes(i + 1) ? "17.30–21.00" : "Stängt") + "</span></li>").join("");
  return "<div class=\"lp-hours--view-month lp-schema__" + v.calendarKey +
    "\"><a href=\"?date=12-2026\">prev</a><a href=\"?date=2-2027\">next</a><ul>" + days + "</ul></div>";
}
const read = (v, p) => parseRegistered(v, "<main><h1>Allmänbad</h1>" + p + "</main>", "<main></main>", now.slice(0, 10), now);

test("Krokom's unpublished all-closed widget cannot borrow the adjacent Änge schedule", () => {
  const p = month(krokom) + month(ange, [13]);
  assert.throws(() => read(krokom, p), /Unpublished or all-closed Krokom/u);
  const a = read(ange, p).sections[0].exceptions;
  assert.equal(a.length, 31);
  assert.deepEqual(a.find(x => x.from === "2027-01-13").intervals, [{ start: 1050, end: 1260 }]);
  assert.deepEqual(a.find(x => x.from === "2027-01-14").intervals, []);
});

test("Krokom's calendar rejects a dated row outside the requested month", () => {
  assert.throws(() => read(krokom, month(krokom, [13], 12)), /Incomplete Krokom calendar entry/u);
});
