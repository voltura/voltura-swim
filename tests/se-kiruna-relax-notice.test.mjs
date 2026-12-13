import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";

test("Kiruna relax notice requires a current official index link and exact venue notice", async () => {
  const venue = venues.find(v => v.id === "midnattssolsbadet");
  const page = venue.visitPages.find(p => p.linkedFrom);
  const note = page.rules[0].text;
  const stamp = "2026-12-13T00:00:00Z";
  const old = { facilities: [{ id: venue.id, sections: [{
    id: venue.id, hours: [], sources: {}, amenities: {}, pools: [], photos: [],
  }] }] };
  const exact = "<main><h1>Kallpool på relaxavdelning avstängd</h1>" +
    '<p class="font-description">Kallpoolen på relaxavdelningen är avstängd på grund av tekniska problem.</p></main>';
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const timetable = "<main><h1>Priser och öppettider</h1>" + ["Motionssim", "Familjebad"].map(label =>
    "<h2>" + label + "</h2><ul>" + days.map(day => "<li>" + day + ": 10.00–16.00</li>").join("") + "</ul>"
  ).join("") + "</main>";
  const fetcher = (link, html, offline = false) => async (url) => {
    if (url === page.linkedFrom) {
      if (offline) throw Error("offline");
      return link ? '<main><a href="' + new URL(page.url).pathname + '">Driftstörning</a></main>' : "<main>Inga driftstörningar</main>";
    }
    if (url === venue.hoursUrl) return timetable;
    if (url === page.url) return html;
    throw Error("unavailable");
  };
  const run = async (fetch, previous) => ({
    facilities: await importRegistered(fetch, async (_, action) => {
      try { return await action(); } catch { return undefined; }
    }, previous, stamp, "2026-12-13"),
  });
  const has = (result) => Boolean(result.facilities.find(f => f.id === venue.id).sections[0].visit?.notes.includes(note));
  const active = await run(fetcher(true, exact), old);
  assert.equal(has(active), true);
  assert.equal(has(await run(fetcher(false, exact, true), active)), true);
  assert.equal(has(await run(fetcher(false, exact), active)), false);
  assert.equal(has(await run(fetcher(true, exact.replace("Kallpool på relaxavdelning avstängd", "Motionsbassängen öppen")), active)), false);
});
