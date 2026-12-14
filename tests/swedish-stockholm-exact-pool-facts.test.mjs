import assert from "node:assert/strict";
import test from "node:test";
import { cityIndoorDepthNotes, parseSection } from "../scripts/stockholm.mjs";

const city = "https://motionera.stockholm";
const stamp = "2026-12-13T17:20:00.000Z";
const item = (id, name, environment = "indoor") =>
  ({ id, name, environment, url: `${city}/trana-gymma-simma/${id}/` });
const core = (heading, lines) => `<main><h1>${heading}</h1>
    <p>Simhallen är stängd för säsongen.</p><h2>Fakta om anläggningen</h2>
    <ul>${lines.map(x => `<li>${x}</li>`).join("")}</ul><h2>Övrigt</h2></main>`;

test("Stockholm exact indoor pool facts add a distinct whirlpool without inferring access or temperature", () => {
  const f = item("farsta-simhall", "Farsta simhall");
  const rows = [
    "25-metersbassäng. Djup 1,0–1,9 meter. Temperatur 27 grader.",
    "Undervisningsbassäng. Djup 0,8–1,0 meter. Temperatur 29 grader.",
    "Bubbelpool.",
  ];
  assert.deepEqual(cityIndoorDepthNotes(f, f.name, rows), [
    "25-metersbassängen: 1,0–1,9 m djup.", "Undervisningsbassängen: 0,8–1,0 m djup.",
  ]);
  assert.deepEqual(cityIndoorDepthNotes(f, f.name, rows.concat("25-metersbassäng. Djup 1,0–2,1 meter. Temperatur 27 grader.")), [
    "Undervisningsbassängen: 0,8–1,0 m djup.",
  ]);
  assert.deepEqual(parseSection(core(f.name, rows), f, stamp).pools.find(p => p.name === "Bubbelpool"),
    { name: "Bubbelpool", kind: "leisure" });
  assert.equal(parseSection(core(f.name, rows), { ...f, url: city + "/annat/" }, stamp).pools.some(p => p.name === "Bubbelpool"), false);
  assert.deepEqual(cityIndoorDepthNotes({ ...f, environment: "outdoor" }, f.name, rows), []);
});

test("Vällingby only presents a renovation estimate, not a confirmed reopening or timetable", () => {
  const f = item("vallingby-simhall", "Vällingby simhall");
  const html = `<main><h1>Vällingby simhall (stängd för renovering)</h1><p>Vällingby sim- och idrottshall har stängt för en stor renovering. Vi räknar med att öppna igen i augusti 2028.</p></main>`;
  const output = parseSection(html, f, stamp);
  assert.deepEqual(output.hours, []);
  assert.ok(output.closure && !output.closure.to);
  assert.ok(output.visit.notes.some(note => note.includes("preliminär öppning") && note.includes("inte bekräftat")));
  const other = parseSection(html.replace("Vi räknar med att öppna igen i augusti 2028.", ""), f, stamp);
  assert.ok(!other.visit.notes.some(note => note.includes("preliminär öppning")));
});
