import assert from "node:assert/strict";
import test from "node:test";
import { budardalurForRefresh } from "../scripts/budardalur-pool-hours.mjs";

const venue = budardalurForRefresh();
const source = { url: venue.url, checkedAt: "2026-12-11T12:00:00Z" };
const html = `<p>Vetraropnunartími:</p>
  <p>Mánudaga – föstudaga: 07:00-21:00</p>
  <p>Laugardaga og sunnudaga: 10:00-16:00 (einnig aðra frídaga)</p>
  <p>Sumaropnunartími 1.júní – 31. ágúst</p>
  <p>Mánudaga – föstudaga: 07:00-21:00</p>
  <p>Laugardaga og sunnudaga: 10:00-18:00 (einnig aðra frídaga)</p>
  <p>Opnunartími á við bæði sali og sundlaug.</p>
  <p>Athugið hætt er að hleypa ofan í sundlaugina hálftíma fyrir lokun.</p>
  <p>Lokað er á stórhátíðardögum!</p>`;

test("Búðardalur verifies pool admission independently of closing and leaves undated holidays unknown", () => {
  const { hours, exceptions } = venue.parse(html, source);
  assert.deepEqual(hours.filter(group => group.kind === "swim").map(group => group.week[5][0].end), [960, 1080]);
  assert.ok(hours.filter(group => group.kind === "entry").every(group => group.week.every(day => day === null)));
  assert.equal(hours[2].validFrom, "2027-06-01");
  assert.ok(hours.filter(group => group.kind === "swim").every(group => group.facilityOnly));
  assert.ok(exceptions.length && exceptions.every(day => day.unconfirmed && !day.intervals));
  assert.throws(() => venue.parse(html.replace("hálftíma", "klukkustund"), source), /Missing captured/);
  assert.throws(() => venue.parse(html.replace("10:00-16:00", "10:00-17:00"), source), /seasonal/);
});
