import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import { importRegistered } from "../scripts/registered.mjs";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const fixtures = [
  ["the-wellbox-linkoping", "From SEK 173.00", "SEK 173.00",
    content => '<h1>50% Måndagar &amp; Tisdagar</h1><div class="prose"><p>50% på entré till The Wellbox måndagar &amp; tisdagar för externa gäster.</p></div><span>Lasts 2 hours</span><div class="text-gray-500">' + content.replace('SEK', '<span class="text-xl font-medium text-gray-800">SEK') + '</span></div>'],
  ["paloma-pool-club-spa", "På entréplanet finns den stora uppvärmda poolen, bastuupplevelser, upplevelseduschar, behandlingsavdelningen och spaets sociala ytor.", "På en våning upp finns den stora uppvärmda poolen, bastuupplevelser, upplevelseduschar, behandlingsavdelningen.",
    content => '<main><h1>Nu slår portarna upp till Paloma Pool Club &amp; Spa på The Dock Hotel – med champagnepool</h1><div class="panel__text"><p>' + content + '</p></div></main>'],
];
for (const [id, yes, no, markup] of fixtures) {
  test(id + ": source scope is required and outage preserves last-good visitor information", async () => {
    const venue = registry.find(v => v.id === id);
    const supplement = venue.visitPages[0];
    const expected = supplement.rules[0].text;
    if (id === "the-wellbox-linkoping") assert.match(expected, /från 173 kr/);
    const timestamp = "2026-12-13T20:30:00Z";
    async function replay(supplementHtml, prior) {
      const result = await importRegistered(async address => {
        if (address === supplement.url && supplementHtml) return supplementHtml;
        if (address === venue.url) {
          const schedule = id === "the-wellbox-linkoping" ? '<div><h2>Öppettider</h2></div><ul class="facility-list"><li><p>Måndag–söndag</p><p>15:00–21:00</p></li></ul>' : '<p>Öppettider: Måndag–torsdag 15:00–21:00, Fredag 13:00–22:00, Lördag 10:00–22:00, Söndag 10:00–19:00</p>';
          return '<link rel="canonical" href="' + venue.url + '"><main><h1>' + (venue.requiredSourceHeading ?? venue.name) + '</h1><p>' + venue.requiredText + '</p>' + schedule + '</main>';
        }
        if (address === supplement.linkedFrom) {
          return '<main><h1>' + venue.name + '</h1><p>' + (venue.requiredText ?? "") + '</p><a href="' + supplement.url + '">Booking</a></main>';
        }
        throw new Error("No fixture for " + address);
      }, async (label, run) => {
        if (!URL.canParse(label) && label !== venue.name) return undefined;
        try { return await run(); } catch { return undefined; }
      }, prior && { facilities: [prior] }, timestamp, "2026-12-13");
      return result.find(f => f.id === id);
    }
    const observed = await replay(markup(yes));
    const offScope = await replay(markup(no));
    const outage = await replay(null, observed);
    const section = observed.sections[0];
    assert.equal(section.visit.notes.filter(n => n === expected).length, 1);
    assert.ok(section.visit.links.some(l => l.url === supplement.url));
    assert.ok(!offScope.sections[0].visit.notes.includes(expected));
    assert.deepEqual(outage.sections[0].visit, section.visit);
    for (const key of ["hours","exceptions","pools","admission"]) assert.deepEqual(section[key], offScope.sections[0][key]);
  });
}
