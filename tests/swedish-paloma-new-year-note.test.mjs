import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import { importRegistered } from "../scripts/registered.mjs";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = registry.find(v => v.id === "paloma-pool-club-spa");
const page = venue.visitPages.find(v => v.title === "Paloma på nyårsafton 2026");
const note = page.rules[0].text;
const main = '<main><h1>' + venue.name + '</h1><p>' + venue.requiredText +
  '</p><p>Öppettider: Måndag-torsdag 15:00-21:00, Fredag 13:00-22:00, Lördag 10:00-22:00, Söndag 10:00-19:00</p></main>';
const event = `<html lang="sv"><body><dialog id="nyarsmiddag-jackies"><h2>Nyårsmiddag – Happy New Year. Jackie’s Edition</h2>
  <div class="article"><p>31 DECEMBER · JACKIE’S</p><p>Lägg till entré till Paloma Pool Club &amp; Spa vid bokning. Öppet kl. 12.00–20.00 på nyårsafton.</p></div>
  </dialog><dialog id="dock-the-year-birds-eye"><div class="article"><p>Vi firar och vi välkomnar 2027.</p></div></dialog></body></html>`;

async function replay({ date="2026-12-14", html=event, linked=true, offline=false, prior }={}) {
  const values = await importRegistered(async address => {
    if (offline) throw Error("offline");
    if (address === venue.url) return main;
    if (address === page.linkedFrom) return linked ? '<a href="/paket#nyarsmiddag-jackies">Nyårsmiddag</a>' : '<a href="/https-other">Annat hotell</a>';
    if (address === page.url) return html;
    throw Error("Not part of this fixture");
  }, async (label, run) => {
    if (!URL.canParse(label) && label !== venue.name) return;
    try { return await run(); } catch { return undefined; }
  }, prior && { facilities: [prior] }, date+"T11:00:00Z", date);
  return values.find(v=>v.id===venue.id);
}

test("Paloma NYE is exact dated dinner add-on evidence and not a public timetable override", async () => {
  const observed=await replay();
  const section=observed.sections[0];
  assert.ok(section.visit.notes.includes(note));
  assert.ok(section.visit.links.some(l=>l.url===page.url));
  assert.equal(section.reservationOnly,true);
  for (const result of [
    await replay({ html: event.replace("2027","2028") }),
    await replay({ html: event.replace("31 DECEMBER · JACKIE’S","30 DECEMBER · JACKIE’S") }),
    await replay({ html: event.replace("12.00–20.00","12.00–21.00") }),
    await replay({ linked:false })
  ]) {
    const other=result.sections[0];
    assert.ok(!other.visit.notes.includes(note));
    assert.deepEqual(other.hours,section.hours);
    assert.deepEqual(other.exceptions,section.exceptions);
  }
  const offline=await replay({prior:observed,offline:true});
  assert.ok(offline.sections[0].visit.notes.includes(note));
  const expired=await replay({prior:observed,offline:true,date:"2027-01-01"});
  assert.ok(!expired.sections[0].visit.notes.includes(note));
  assert.ok(!expired.sections[0].visit.links.some(l=>l.url===page.url));
});
