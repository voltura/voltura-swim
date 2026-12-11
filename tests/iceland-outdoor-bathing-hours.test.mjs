import assert from "node:assert/strict";
import test from "node:test";
import { parseDalvikHours, parseForestLagoonHours, parseOlafsvikOutdoorHours } from "../scripts/iceland-outdoor-bathing-hours.mjs";

const source = { url: "https://example.test/pool", checkedAt: "2026-12-11T11:00:00Z" };
const html = (...lines) => `<main>${lines.map(line => `<p>${line}</p>`).join("")}</main>`;

test("Forest Lagoon separates water-out, building closing and ticket availability", () => {
  const home = html("10:00 - miðnættis (gestir þurfa að fara upp úr kl 23:30)");
  const terms = html(
    "Böðin loka kl. 23:30 og skulu allir gestir fara upp úr þá. Húsið lokar 00:00",
    "Miðinn þinn tryggir þér aðgang að Skógarböðunum á ákveðnum tíma og degi. Böðin geta eingöngu tekið á móti ákveðnum fjölda gesta á hverjum tíma svo ef þú mætir seint er ekki hægt að tryggja það að þú komist ofan í, og í þeim tilvikum ógildist miðinn. Ekki er hægt að fara fram á endurgreiðslu í þeim tilvikum.",
  );
  const result = parseForestLagoonHours(home, source, "skogarbod", terms);
  assert.deepEqual(result.hours[0].week[0], [{ start: 600, end: 1410 }]);
  assert.ok(result.hours[0].facilityOnly);
  assert.equal(result.hours[1].kind, "entry");
  assert.ok(result.hours[1].week.every(day => day === null));
  assert.deepEqual(result.exceptions.map(rule => [rule.from, rule.unconfirmed]),
    [["2026-12-24", true], ["2026-12-31", true], ["2027-01-01", true]]);
  assert.throws(() => parseForestLagoonHours(home, source, "skogarbod", terms.replace("23:30", "23:00")), /Missing captured/);
});

test("Ólafsvík confirms the outdoor area without claiming an indoor lap window", () => {
  const page = html(
    "Sundlaugin er opin frá kl. 07:30 - 21:00 á virkum dögum og frá kl. 10:00 - 17:00 um helgar.",
    "Sundlaugin sjálf er einnig nýtt fyrir sundkennslu og er því lokuð almenningi á vissum tímum yfir vetrartímann þegar kennsla stendur yfir.",
    "Útisvæði er þó alltaf opið almenningi. Hægt er að fara í heita potta úti og vaðlaug þótt sundkennsla standi yfir.",
  );
  const result = parseOlafsvikOutdoorHours(page, source);
  assert.equal(result.hours.length, 1);
  assert.ok(result.hours[0].facilityOnly);
  assert.deepEqual(result.hours[0].week[0], [{ start: 450, end: 1260 }]);
  assert.deepEqual(result.hours[0].week[6], [{ start: 600, end: 1020 }]);
  assert.ok(result.exceptions.every(rule => rule.unconfirmed));
  assert.throws(() => parseOlafsvikOutdoorHours(page.replace("Útisvæði er þó alltaf", "Útisvæði er stundum"), source), /Missing captured/);
});

test("Dalvík publishes the pool's Sunday hours separately from the gym", () => {
  const page = html("Svarfaðarbraut 34, 620 Dalvík", "Afgreiðslutími", "Sami opnunartími allt árið",
    "Mánudaga – Fimmtudaga: 06:15- 20:00", "Föstudaga: 06:15 – 19:00", "Laugardaga: 09:00 – 17:00",
    "Sunnudaga: 11:00 – 17:15", "Opnunartími í líkamsrækt", "Laugar- og sunnudaga: 09:00 – 17:00", "2026");
  const result = parseDalvikHours(page, source);
  assert.deepEqual(result.hours[0].week[6], [{ start: 660, end: 1035 }]);
  assert.throws(() => parseDalvikHours(page.replace("11:00 – 17:15", "11:00 – 17:00"), source), /Missing captured/);
});
