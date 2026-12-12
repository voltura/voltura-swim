import { test } from "node:test";
import assert from "node:assert/strict";
import { hoursFor } from "../src/availability.ts";
import { collectTinnerbacksbadetMeet } from "../scripts/tinnerbacksbadet-meet.mjs";
import { collectLarslundaCompetition } from "../scripts/larslunda-holiday.mjs";

const trySource = async (_, read) => { try { return await read(); } catch { return undefined; } };
const mockGroup = (kind, label, poolLength) => ({
  kind, label, ...(poolLength && { poolLength }), week: Array.from({ length: 7 }, () => [{ start: 540, end: 1140 }]),
});
const base = (id, hours) => ({ id, hours, exceptions: [], notices: [], holidays: [],
  sources: { hours: { url: "https://example.com/hours", checkedAt: "2026-12-12T10:00:00Z" } } });
const tinnerUrl = "https://www.medley.se/aktuellt/sim-sm-pa-tinnerbacksbadet-913-december/";
const tinnerArticle = '<link rel="canonical" href="' + tinnerUrl + '"><main><article>' +
  "<h1>Sim-SM på Tinnerbäcksbadet 9–13 december</h1>" +
  "<p>Den 9–13 december 2026 arrangeras SM i simning hos oss på Tinnerbäcksbadet i Linköping.</p>" +
  "<h2>Så påverkas motionssimmet</h2><ul><li><p>8–13 december: Hela 50-metersbassängen är reserverad för arrangemanget. Du som vill motionssimma är välkommen till 25-metersbassängen.</p></li>" +
  "<li><p>14–16 december: Tillgången till halva 50-metersbassängen är begränsad medan tävlingsläktarna monteras ned.</p></li></ul></article></main>";

test("Tinnerbäcksbadet limits only the 50 m pool for the exact meet dates", async () => {
  const mock = () => base("medley-tinnerbacksbadet", [mockGroup("swim", "50-meters bassäng", 50),
    mockGroup("swim", "25-meters bassäng", 25), mockGroup("entry", "Reception")]);
  async function run(today, html = tinnerArticle, prior, fail = false, change = () => {}) {
    const section = mock();
    change(section);
    await collectTinnerbacksbadetMeet(section, prior, today, async address => {
      assert.equal(address, tinnerUrl);
      if (fail) throw new Error("offline");
      return html;
    }, trySource);
    return section;
  }
  const clean = await run("2026-12-12"), [large, small, entry] = clean.hours;
  assert.deepEqual(clean, await run("2026-12-12"));
  assert.deepEqual(clean, await run("2026-12-12", tinnerArticle, clean, true));
  assert.deepEqual(hoursFor(clean, large, "2026-12-13"), []);
  assert.deepEqual(hoursFor(clean, small, "2026-12-13"), [{ start: 540, end: 1140 }]);
  assert.deepEqual(hoursFor(clean, entry, "2026-12-13"), [{ start: 540, end: 1140 }]);
  assert.deepEqual(hoursFor(clean, large, "2026-12-14"), [{ start: 540, end: 1140 }]);
  assert.equal(clean.notices.length, 2);
  assert.match(clean.notices[1].text, /halva 50-metersbassängen/);
  const old = await run("2026-12-12", tinnerArticle.replace("december 2026 arrangeras", "december 2025 arrangeras"));
  assert.equal(hoursFor(old, large, "2026-12-13"), null);
  const tempOverride = await run("2026-12-12", tinnerArticle, undefined, false, section =>
    section.exceptions.push({ from:"2026-12-13", to:"2026-12-13", kind:large.kind, label:large.label, intervals:[{start: 540, end: 1020}] }));
  assert.deepEqual(hoursFor(tempOverride, large, "2026-12-13"), []);
  assert.deepEqual(await run("2026-12-17"), mock());
});

const larsUrl = "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/larslunda-simhall";
const visitor = larsUrl + "/infor-ditt-besok-i-larslunda-simhall";
const home = '<link rel="canonical" href="' + larsUrl + '"><meta name="Last-Modified" content="2026-12-04T12:56:30+0100">' +
  '<main><h1>Larslunda simhall</h1><div id="svid12_5da9242d1a22b72765b21797"><div class="sv-text-portlet-content">' +
  '<p class="font-normal">Måndagen den 14/12 stänger simhallen klockan 16.30 på grund av simtävling.</p></div></div></main>';
const guide = '<link rel="canonical" href="' + visitor + '"><main><h1>Inför ditt besök i Larslunda simhall</h1>' +
  '<div class="sv-decoration-content"><div class="sv-text-portlet-content"><ul class="sol-bullet-list">' +
  "<li>Alla ska gå upp ur bassängerna 30 minuter innan badet stänger.</li>" +
  "<li>Entrén och kassan stänger 1 timme innan badet stänger.</li>" +
  "<li>Hela simhallen ska vara tom när den stänger för dagen.</li></ul></div></div></main>";

test("Larslunda caps public water and admission from two exact municipal sources, not booked rehab", async () => {
  const mock = () => base("larslunda-simhall", [mockGroup("swim", "Allmänbad", 25), mockGroup("swim", "Motionssim", 25),
    mockGroup("entry", "Entré"), mockGroup("swim", "Bokad rehab")]);
  async function run({ page = home, policy = guide, prior, today = "2026-12-12" } = {}) {
    const section = mock();
    await collectLarslundaCompetition(section, prior, page, today, async address => {
      assert.equal(address, visitor);
      if (!policy) throw new Error("offline");
      return policy;
    }, trySource);
    return section;
  }
  const clean = await run(), [family, lap, entry, rehab] = clean.hours;
  assert.deepEqual(clean, await run());
  assert.deepEqual(clean, await run({ prior: clean, policy: null }));
  assert.deepEqual(clean, await run({ prior: clean, page: null }));
  for (const publicGroup of [family, lap]) {
    assert.deepEqual(hoursFor(clean, publicGroup, "2026-12-14"), [{ start: 540, end: 960 }]);
  }
  assert.deepEqual(hoursFor(clean, entry, "2026-12-14"), [{ start: 540, end: 930 }]);
  assert.deepEqual(hoursFor(clean, rehab, "2026-12-14"), [{ start: 540, end: 1140 }]);
  assert.deepEqual(hoursFor(clean, family, "2026-12-21"), [{ start: 540, end: 1140 }]);
  assert.equal(hoursFor(await run({ policy: guide.replace("Alla ska gå upp", "Vissa ska gå upp") }), family, "2026-12-14"), null);
  assert.deepEqual(await run({ page: home.replace("Måndagen", "Tisdagen") }), mock());
  assert.deepEqual(await run({ today: "2026-12-15" }), mock());
});
