import assert from "node:assert/strict";
import test from "node:test";
import { grettislaugForRefresh } from "../scripts/grettislaug-pool-hours.mjs";

const { parse, url } = grettislaugForRefresh();
const source = { url, checkedAt: "2026-12-11T09:00:00Z" };
const facility = `<main><h2>Vetraropnun í Grettislaug</h2>
  <p>mánudaga - föstudaga 17 - 21</p>
  <p>laugardaga 13 - 17</p>
  <p>sunnudaga lokað</p></main>`;
const notice = `<main><p>Reynslutímabilið stendur frá næstkomandi mánudegi, 9. nóvember, til 18. desember 2026 . Á þessu tímabili verður sundlaugin og líkamsræktarstöðin opin á mánudögum frá kl. 15 til 19 (í stað kl. 17 til 21). Opnunartímar aðra daga haldast óbreyttir.</p></main>`;

test("Grettislaug's Monday trial ends before the 21 December ordinary timetable", () => {
  const { hours, exceptions } = parse(facility, source, "grettislaug", notice);
  assert.deepEqual(hours[0].week[0], [{ start: 17 * 60, end: 21 * 60 }]);
  assert.deepEqual(exceptions.find(item => item.from === "2026-12-14").intervals, [{ start: 15 * 60, end: 19 * 60 }]);
  assert.equal(exceptions.find(item => item.from === "2026-12-21"), undefined);
  assert.equal(exceptions.find(item => item.from === "2026-12-24").unconfirmed, true);
  assert.throws(() => parse(facility, source, "grettislaug", notice.replace("18. desember", "28. desember")), /Missing captured/);
});
