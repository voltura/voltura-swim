import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import admission from "../data/admission-sources.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const stamp = "2026-12-14T00:26:00Z";
const today = stamp.slice(0, 10);
const later = "2026-12-14T01:26:00Z";
const tolerate = async (_label, fn) => { try { return await fn(); } catch { return undefined; } };

test("Hanaskog adds a physical diving tower only from the municipality's own identified photo", async () => {
  const venue = venues.find(v => v.id === "hanaskogsbadet");
  const municipality = '<main><h1 id="h-Simhallochfriluftsbad">Simhall och friluftsbad</h1>'
    + '<div id="svid12_2e6195c8190a64a78d4f9dc"><figure><img src="/images/Hanaskogsbadet%201.webp" alt="Hanaskogsbadet en solig dag. I förgrunden syns ett hopptorn och ett hoppramparäcke"></figure></div></main>';
  const fetcher = page => async url => {
    if (url === venue.url) return page;
    if (url === venue.factsUrl) return "<main>Hanaskogsbadet och Trollabadet är öppna sommartid, under juni–augusti.</main>";
    throw Error("offline");
  };
  const id = venue.id;
  const venueFrom = result => result.find(f => f.id === id);
  const parse = html => importRegistered(fetcher(html), tolerate, undefined, stamp, today).then(venueFrom);
  const verified = await parse(municipality);
  assert.deepEqual(verified.sections[0].amenities.divingTower, { available: true, source: { url: venue.url, checkedAt: stamp } });
  for (const other of [municipality.replace("Hanaskogsbadet%201", "Trollabadet%201"),
    municipality.replace("ett hopptorn och ett hoppramparäcke", "ett staket")]) {
    const unrelated = await parse(other);
    assert.notEqual(unrelated.sections[0].amenities.divingTower?.available, true);
    assert.deepEqual(unrelated.sections[0].hours, verified.sections[0].hours);
  }
  const offline = venueFrom(await importRegistered(fetcher(""), tolerate, { facilities: [verified] }, later, today));
  // An actually reachable but changed page must not be used to renew an older photo-based proof.
  assert.notEqual(offline?.sections[0].amenities.divingTower?.source?.checkedAt, later);
  const retained = venueFrom(await importRegistered(async () => { throw Error("offline"); }, tolerate,
    { facilities: [verified] }, later, today));
  assert.deepEqual(retained.sections[0].amenities.divingTower, verified.sections[0].amenities.divingTower);
});

test("Idre and Särna keep public single admission separate from the shared annual pass", async () => {
  for (const id of ["idre-simhall", "sarna-simhall"]) {
    const rules = admission[id];
    const title = rules[0].caption ?? "Badpriser Särna simhall";
    const table = '<main><table><caption>' + title + '</caption>'
      + '<tr><th>Besökare</th><th>1 gång</th><th>Helårskort</th></tr>'
      + '<tr><td>Vuxen</td><td>60 kr</td><td>900 kr</td></tr>'
      + '<tr><td>Pensionär</td><td>40 kr</td><td>700 kr</td></tr>'
      + '<tr><td>Barn</td><td>40 kr</td><td>700 kr</td></tr>'
      + '<tr><td>Familj</td><td></td><td>1 500 kr</td></tr></table></main>';
    const facilities = [{ name: id, sections: [{ id }] }];
    const section = facilities[0].sections[0];
    await refreshAdmission(facilities, admission, new Map(), async () => table, tolerate, stamp, today);
    assert.match(section.admission[0].prices[0], /Vuxen.*1 gång.*60 kr/u);
    assert.equal(section.admission[0].prices.length, 3);
    assert.ok(section.admission[1].prices.every(price => price.includes("Helårskort")));
    assert.match(section.admission[1].prices[0], /Vuxen.*Helårskort.*900 kr/u);
    assert.equal(section.admission[1].prices.length, 4);
    assert.notEqual(section.admission[0].url, section.admission[1].url);
    await refreshAdmission(facilities, admission, new Map([[id, structuredClone(section)]]), async url => {
      if (url.includes("#")) throw Error("annual price temporarily unavailable");
      return table.replace("60 kr", "65 kr");
    }, tolerate, later, today);
    assert.equal(section.admission[0].checkedAt, later);
    assert.equal(section.admission[1].checkedAt, stamp);
    assert.match(section.admission[0].prices[0], /65 kr/u);
  }
});
