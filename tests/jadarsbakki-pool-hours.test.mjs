import assert from "node:assert/strict";
import test from "node:test";
import { parseJadarsbakkiPool, jadarsbakkiVenuesForRefresh } from "../scripts/jadarsbakki-pool-hours.mjs";

const source = { url: "https://sundlaugar.is/sundlaugasafn/jadarsbakkalaug-2/", checkedAt: "2026-12-08T10:00:00Z" };

// Captured fixture HTML, sundlaugar.is Jaðarsbakkalaug page (2026-12-08).
// One <p> per captured line, mirroring the page's schedule + holiday list.
const html = `<html><body>
<p>Jaðarsbakkalaug, Akranesi</p>
<p>Mánudaga – föstudaga: 06:30 – 22:00</p>
<p>Laugar- og sunnudaga: 09:00 – 19:00</p>
<p>Opnunartímar frídaga 2026:</p>
<p>Nýársdagur 1. janúar: Lokað</p>
<p>Skírdagur 2. apríl: opið 09 :00- 19:00</p>
<p>Þorláksmessa 23. desember: opið til 18:00</p>
<p>Aðfangadagur, 24. desember: Opið til kl 12:00</p>
<p>Jóladagur, 25. desember: Lokað</p>
<p>2. í jólum, 26. desember: Opið 09:00-19:00</p>
<p>Gamlársdagur, 31. desember: Opið til kl 12:00</p>
</body></html>`;

const I = (start, end) => [{ start, end }];

test("Jaðarsbakki: week parses weekdays 06:30–22:00, weekends 09:00–19:00", () => {
  const result = parseJadarsbakkiPool(html, source, "jadarsbakki");
  assert.deepEqual(result.hours[0].week,
    [I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(540, 1140), I(540, 1140)]);
  assert.equal(result.hours[0].label, "Vetraropnun");
});

test("Jaðarsbakki: Christmas 2026 exceptions published from the 2026 holiday list", () => {
  const { exceptions } = parseJadarsbakkiPool(html, source, "jadarsbakki");
  assert.deepEqual(exceptions, [
    // Close-only rows ("opið til X") publish no opening time:
    // unconfirmed, never the regular open inferred as fact.
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", unconfirmed: true },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", unconfirmed: true },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: I(540, 1140) },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", unconfirmed: true },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Jaðarsbakki: throws on a changed weekday close", () => {
  const changed = html.replace("06:30 – 22:00", "06:30 – 21:00");
  assert.throws(() => parseJadarsbakkiPool(changed, source, "jadarsbakki"), /Missing captured/);
});

test("Jaðarsbakki: throws on a changed Christmas close", () => {
  const changed = html.replace("Þorláksmessa 23. desember: opið til 18:00", "Þorláksmessa 23. desember: opið til 19:00");
  assert.throws(() => parseJadarsbakkiPool(changed, source, "jadarsbakki"), /Missing captured/);
});

test("Jaðarsbakki: throws if a Christmas row goes missing", () => {
  const changed = html.replace("<p>Gamlársdagur, 31. desember: Opið til kl 12:00</p>\n", "");
  assert.throws(() => parseJadarsbakkiPool(changed, source, "jadarsbakki"), /Missing captured/);
});

test("Jaðarsbakki: throws if Christmas Day is no longer closed", () => {
  const changed = html.replace("Jóladagur, 25. desember: Lokað", "Jóladagur, 25. desember: Opið 09:00-19:00");
  assert.throws(() => parseJadarsbakkiPool(changed, source, "jadarsbakki"), /Missing captured/);
});

test("Jaðarsbakki: throws on an unknown pool slug", () => {
  assert.throws(() => parseJadarsbakkiPool(html, source, "gudlaug"), /Unknown Jaðarsbakki pool/);
});

test("Jaðarsbakki: throws outside the edition window", () => {
  const stale = { ...source, checkedAt: "2027-02-01T10:00:00Z" };
  assert.throws(() => parseJadarsbakkiPool(html, stale, "jadarsbakki"), /needs review/);
});

test("Jaðarsbakki: refresh descriptors cover 1 pool", () => {
  assert.equal(jadarsbakkiVenuesForRefresh().length, 1);
});
