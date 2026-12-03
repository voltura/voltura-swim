import assert from "node:assert/strict";
import test from "node:test";
import { parseSection, parseSummerWaterConfidence, summerWaterConfidence } from "../scripts/stockholm.mjs";

const checkedAt = "2026-06-30T06:00:00Z";
const route = "/hitta-utomhusbassang/utomhusbassang/";
const season = "30 juni–9 augusti 2026 (förutom 20 juli)";

function programme(period) {
  return `<main><h1>Öva vattenvana i sommar</h1><h2>Platser och tider med instruktionerna</h2>
    <p>På samtliga platser gäller det utvalda veckodagar under perioden ${period}.</p>
    <div class="accordion"><div class="accordion-item__body">
      <h3>Järvabadet</h3><p>Måndag: 10.30–12.00, 13.00–14.30 och 15.30–17.00<br>Tisdag: 09.30–11.00</p>
      <p><a href="${route}jarvabadet">Järvabadet</a></p>
      <h3>Nälstabadet</h3><p>Måndag: 10.00–11.30</p><p><a href="/trana-gymma-simma/nalstabadet/">Nälstabadet</a></p>
      <h3>Ådalens plaskdamm</h3><p>Torsdag: 14.00–16.00</p>
      <p><a href="https://parker.stockholm/hitta-lekplatser-parklekar-plaskdammar/plaskdamm/adalen-plaskdamm">Ådalens plaskdamm</a></p>
    </div></div></main>`;
}

test("Stockholm water-confidence times apply only to the named pools and the city's explicit date range", () => {
  const schedules = parseSummerWaterConfidence(programme(season), "2026-06-30", checkedAt);
  assert.deepEqual([...schedules.keys()], ["jarvabadet", "nalstabadet"]);
  const { from, to, url, windows } = schedules.get("jarvabadet");
  assert.deepEqual([from, to, url], ["2026-06-30", "2026-08-09", summerWaterConfidence]);
  assert.deepEqual(windows[0], {
    date: "2026-06-30", start: 570, end: 660, publicLanes: null, activities: ["Vattenvana för barn"],
  });
  assert.deepEqual(windows.filter(window => window.date === "2026-07-06").map(window => [window.start, window.end]),
    [[630, 720], [780, 870], [930, 1020]]);
  assert.ok(windows.every(window => !["2026-06-29", "2026-07-20", "2026-08-10"].includes(window.date)));
  assert.equal(parseSummerWaterConfidence(programme(season), "2026-08-10", checkedAt).size, 0);
  assert.equal(parseSummerWaterConfidence(programme(season), "2027-07-01", checkedAt).size, 0);
  assert.equal(parseSummerWaterConfidence(programme("30 juni–9 augusti (förutom 20 juli)"), "2026-06-30", checkedAt).size, 0);
  assert.equal(parseSummerWaterConfidence(programme("31 juni–9 augusti 2026"), "2026-06-30", checkedAt).size, 0);
  assert.equal(parseSummerWaterConfidence(programme("6–12 juli 2027"), "2026-12-03", checkedAt).get("jarvabadet").from, "2027-07-06");
  assert.ok(!parseSummerWaterConfidence(programme(season).replace("13.00–14.30", "14.30–13.00"), "2026-06-30", checkedAt).has("jarvabadet"));
});

test("Stockholm outdoor guidance keeps lap and play descriptions separate from seasonal opening hours", () => {
  const guidance = [
    ["jarvabadet", "Banor för motionssim finns tillgängligt klockan 06.30–09.00 under vardagar. Därefter kan personalen inte garantera möjlighet för motionssim.",
      /När badet är öppet.*06\.30–09\.00.*inte garanterat/u],
    ["kampementsbadet", "Måndag–fredag, klockan 08.30–10.30, delar motionssimmare och lek banor.",
      /När badet är öppet delar motionssim och lek.*08\.30–10\.30/u],
    ["vanadisbadet", "Vid många lekande barn tar vi bort banorna för motionssim.",
      /Motionsbanorna kan tas bort när många barn leker/u],
  ];
  for (const [id, evidence, note] of guidance) {
    const item = { id, name: id, environment: "outdoor", url: "https://motionera.stockholm" + route + id + "/" };
    const html = `<main><h1>${id}</h1><p>Anläggningen är stängd för säsongen.</p><h2>Bra att veta</h2><ul><li>${evidence}</li></ul></main>`;
    const section = parseSection(html, item, "2026-12-03T08:00:00Z");
    assert.match(section.visit.notes[0], note);
    assert.ok(section.closure);
    assert.deepEqual(section.hours, []);
    assert.deepEqual(parseSection(html.replace("Bra att veta", "En annan anläggning"), item, checkedAt).visit.notes, []);
  }
});
