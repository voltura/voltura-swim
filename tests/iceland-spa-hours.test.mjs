import assert from "node:assert/strict";
import test from "node:test";
import { parseHvammsvikHours, parseKefSpaHours, parseLindinHours, parseReykjabodHours } from "../scripts/iceland-spa-hours.mjs";

const source = { url: "https://example.test/spa", checkedAt: "2026-12-11T12:00:00Z" };
const html = (...lines) => `<main>${lines.map(line => `<p>${line}</p>`).join("")}</main>`;

test("Hvammsvík confirms ordinary bathing hours without guessing festive slots", () => {
  const page = html("Open daily from 10:30am - 8:30pm", "Last entry is at 7:00 PM.");
  const faq = html("Á veturnar (frá 21. ágúst til og með 31. maí) eru sjóböðin opin daglega frá 10:30 til 20:30 (síðasti aðgangur er klukkan 19:00). Veitingastaðurinn Stormur er opinn frá 11:30 til 19:30.");
  const result = parseHvammsvikHours(page, source, "hvammsvik", faq);
  assert.deepEqual(result.hours[0].week[0], [{ start: 630, end: 1230 }]);
  assert.ok(result.hours[1].week.every(day => day === null));
  assert.ok(result.exceptions.every(day => day.unconfirmed));
  assert.throws(() => parseHvammsvikHours(page, source, "hvammsvik", faq.replace("19:00", "18:00")), /Missing captured/);
});

test("Reykjaböð applies water exit to both the ordinary week and festive dates", () => {
  const holiday = "Special opening hours Christmas Eve 10:00-16:00 New Years Eve 10:00-18:00";
  const schedule = html("Winter opening hours (October 1- May 31) Monday-Thursday 10:00-21:00 Friday-Sunday 10:00-22:00", holiday);
  const bathhouse = html("Winter opening hours (October 1- April 30) Monday-Thursday 10:00-21:00 Friday-Sunday 10:00-22:00",
    holiday, "Guests are kindly asked to exit the water 30 minutes before closing time.");
  const result = parseReykjabodHours(schedule, source, "reykjabod", bathhouse);
  assert.deepEqual(result.hours[0].week[0], [{ start: 600, end: 1230 }]);
  assert.deepEqual(result.hours[0].week[4], [{ start: 600, end: 1290 }]);
  assert.deepEqual(result.exceptions.map(rule => [rule.from, rule.intervals[0].end]),
    [["2026-12-24", 930], ["2026-12-31", 1050]]);
  assert.throws(() => parseReykjabodHours(schedule, source, "reykjabod", bathhouse.replace("30 minutes", "15 minutes")), /Missing captured/);
});

test("KEF checks the Icelandic weekend wording and requires a day-access context", () => {
  const page = html("Opnunartímar", "Virka daga · 06:00 – 21:00", "Helgar · 08:00 – 21:00",
    "Með öllum aðgöngum í heilsulindina er innifalið afnot af slopp, handklæði og inniskóm, auk aðgengis að hágæða vörum frá Blue Lagoon Science, þar á meðal sjampói, hárnæringu, sápu og kremi í klefunum.");
  assert.deepEqual(parseKefSpaHours(page, source).hours[0].week[6], [{ start: 480, end: 1260 }]);
  assert.throws(() => parseKefSpaHours(page.replace("Helgar", "Laugardagar"), source), /Missing captured/);
});

test("Lindin requires the same ordinary hours in English and Icelandic", () => {
  const page = html("Frá 25. september til 1. október verður sundlaugin opin frá kl. 15:00 til 20:00 (laugardaga frá kl. 11:00 til 20:00). Frá 1. október verður opnunartími sundlaugarinnar frá kl. 10:00 til 20:00.");
  const translated = html("From 01.10. swimming pool opening hours are from 10:00 to 20:00");
  assert.deepEqual(parseLindinHours(page, source, "lindin", translated).hours[0].week[6], [{ start: 600, end: 1200 }]);
  assert.throws(() => parseLindinHours(page, source, "lindin", translated.replace("20:00", "21:00")), /Missing captured/);
});
