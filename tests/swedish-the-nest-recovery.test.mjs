import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import rules from "../data/admission-sources.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import { nestWellnessEn, nestWellnessSv, recoverNest403, sodraKajenWellnessUrl } from "../scripts/sodra-kajen-source.mjs";

const id = "the-nest-downtown-camper";
const config = venues.find(v => v.id === id);
const boka = "https://boka.se/thenestwellness";
const weekday = ["12.15-14.30", "15.00-17.15", "17.45-20.00"];
const saturday = ["09.30-11.45", ...weekday, "20.15-22.30"];
const sunday = ["09.30-11.45", ...weekday];
const htmlEn = `<link rel="canonical" href="${nestWellnessEn}"><main><h1>The Nest Wellness</h1>` +
  `<p>Whether you're staying at the hotel or visiting for the day, it's the perfect place to unwind.</p>` +
  `<h3>Admission</h3><ul><li>Pre-booking required (also for hotel guests)</li></ul>` +
  `<h3>Bookable slot hours</h3><ul><li>Mon-Thurs: 445 sek/pp<br>${weekday.join(", ")}</li>` +
  `<li>Fri-Sat: 595 sek/pp<br>${saturday.join(", ")}</li><li>Sun: 595 sek/pp<br>${sunday.join(", ")}</li></ul>` +
  "<h3>Downtown Camper by Scandic</h3></main>";
const htmlSv = `<link rel="canonical" href="${nestWellnessSv}"><main><h1>The Nest – en urban retreat</h1>` +
  `<h3>Entré</h3><ul><li>Åldersgräns 16 år</li><li>Boka i förväg (även hotellgäster).</li></ul>` +
  `<h3>Bokningsbara tider</h3><ul><li>Måndag-torsdag: 445 kr / person<br>${weekday.join(", ")}</li>` +
  `<li>Fredag-lördag: 595 kr / person<br>${saturday.join(", ")}</li><li>Söndag: 595 kr / person<br>${sunday.join(", ")}</li></ul>` +
  "<h3>Downtown Camper by Scandic</h3></main>";
const direct = (url, status = 403, redirected = false) => Object.defineProperties(new Response(null, { status }), {
  url: { value: url }, redirected: { value: redirected },
});
const outcome = (url, html, status = 200, hops = 0, contentType = "text/html; charset=utf-8") =>
  ({ stdout: html + "\n" + [status, hops, url, contentType].join("\t") });
const at = "2026-12-13T04:30:00Z";
const later = "2026-12-13T05:30:00Z";
const today = at.slice(0, 10);

test("The Nest fallback accepts only exact public English and Swedish GET 403 responses", async () => {
  const never = () => { throw Error("unexpected download"); };
  for (const [url, response, format, method] of [
    [boka, direct(boka), "text", "GET"], [sodraKajenWellnessUrl, direct(sodraKajenWellnessUrl), "text", "GET"],
    [nestWellnessEn + "?t=1", direct(nestWellnessEn + "?t=1"), "text", "GET"],
    [nestWellnessEn, direct(nestWellnessSv), "text", "GET"], [nestWellnessSv, direct(nestWellnessSv, 403, true), "text", "GET"],
    [nestWellnessSv, direct(nestWellnessSv, 200), "text", "GET"], [nestWellnessSv, direct(nestWellnessSv, 429), "text", "GET"],
    [nestWellnessSv, direct(nestWellnessSv), "text", "POST"], [nestWellnessSv, direct(nestWellnessSv), "bytes", "GET"],
  ]) assert.equal(await recoverNest403(url, response, format, { method }, never), undefined);
  for (const [url, html] of [[nestWellnessEn, htmlEn], [nestWellnessSv, htmlSv]]) {
    assert.equal(await recoverNest403(url, direct(url), "text", {}, async (_bin, args, options) => {
      assert.equal(args.at(-1), url);
      assert.deepEqual(args.slice(args.indexOf("--max-redirs"), args.indexOf("--max-redirs") + 2), ["--max-redirs", "0"]);
      assert.ok(args.includes("=https"));
      assert.equal(options.maxBuffer, 2_000_000);
      return outcome(url, html);
    }), html);
    const invalid = [outcome(url, html, 403), outcome(url, html, 200, 1), outcome(boka, html),
      outcome(url, html, 200, 0, "application/json"), outcome(url, html.replace("Downtown Camper by Scandic", "Other branch")),
      outcome(url, html.replace(`<link rel="canonical" href="${url}">`, "")), outcome(url, html + '<meta http-equiv="refresh">'),
      outcome(url, "<main><h1>Access denied</h1></main>")];
    for (const bad of invalid) await assert.rejects(recoverNest403(url, direct(url), "text", {}, async () => bad), /rejected response|identity changed/u);
  }
});

test("The Nest direct-403 recovery restores existing booking slots and preserves exact last-good admission", async () => {
  const safe = async (label, run) => {
    if (![config.name, nestWellnessSv, nestWellnessEn, boka].includes(label) && !label.startsWith(config.name + " admission")) return;
    try { return await run(); } catch { return undefined; }
  };
  const fetcher = async url => {
    if (url === nestWellnessEn || url === nestWellnessSv) return recoverNest403(url, direct(url), "text", {}, async () =>
      outcome(url, url === nestWellnessEn ? htmlEn : htmlSv));
    if (url === boka) return '<main><h1>The Nest</h1></main>';
    throw Error("Not expected in this scoped replay");
  };
  const facilities = await importRegistered(fetcher, safe, undefined, at, today);
  const first = facilities.find(f => f.id === id).sections[0];
  assert.equal(first.reservationOnly, true);
  assert.deepEqual(first.hours[0].week.map(day => day.length), [3, 3, 3, 3, 5, 5, 4]);
  assert.ok(first.hours[0].week.flat().every(slot => slot.restricted && slot.publicBookable && slot.end - slot.start === 135));
  await refreshAdmission(facilities, { [id]: rules[id] }, new Map(), fetcher, safe, at, today);
  assert.deepEqual(first.admission[0].prices, ["Måndag-torsdag: 445 kr / person", "Fredag-lördag: 595 kr / person", "Söndag: 595 kr / person"]);
  const unavailable = async () => { throw Error("HTTP 503"); };
  const lost = await importRegistered(unavailable, safe, { facilities }, later, today);
  const last = lost.find(f => f.id === id).sections[0];
  const prior = new Map([[id, first]]);
  await refreshAdmission(lost, { [id]: rules[id] }, prior, unavailable, safe, later, today);
  assert.deepEqual(last.hours, first.hours);
  assert.deepEqual(last.sources.hours, first.sources.hours);
  assert.deepEqual(last.admission, first.admission);
  const changed = async address => address === nestWellnessSv ? htmlSv.replace("595 kr / person", "Endast behandling") : fetcher(address);
  await refreshAdmission(lost, { [id]: rules[id] }, prior, changed, safe, later, today);
  assert.deepEqual(last.admission, first.admission);
});
