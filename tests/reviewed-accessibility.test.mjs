import assert from "node:assert/strict";
import test from "node:test";
import { refreshReviewedAccessibility } from "../scripts/reviewed-accessibility.mjs";

test("reviewed adaptations stay scoped to the named pool and retain their original date on a source outage", async () => {
  const url = "https://example.se/simhall";
  const summary = "Multibassängen har en lyft. Boka det anpassade omklädningsrummet i receptionen.";
  const fixtures = {
    indoor: { url, heading: "Simhallen", evidence: ["^Multibassängen har en lyft\\.$",
      "^Boka det anpassade omklädningsrummet i receptionen\\.$"], summary },
  };
  const lift = "<p>Multibassängen har en lyft.</p>";
  const changing = "<p>Boka det anpassade omklädningsrummet i receptionen.</p>";
  const page = (indoor, outdoor = "") => "<main><h2>Simhallen</h2>" + indoor + "<h2>Utebadet</h2>" + outdoor + "</main>";
  const firstCheck = "2026-12-05T09:00:00Z";
  const secondCheck = "2026-12-06T09:00:00Z";
  const empty = { id: "indoor", amenities: {}, visit: { notes: ["Receptionen finns vid entrén."], links: [] } };

  async function refresh(html, checkedAt, previous, current = empty, rules = fixtures) {
    const indoor = structuredClone(current);
    const outdoor = { id: "outdoor", amenities: {} };
    const facilities = [{ name: "Pool", sections: [indoor, outdoor] }];
    const fetchOfficial = async () => {
      if (html === null) throw new Error("Unavailable");
      return html;
    };
    const trySource = async (_label, read) => {
      try { return await read(); }
      catch { return undefined; }
    };
    const previousSections = new Map(previous ? [["indoor", previous]] : []);
    await refreshReviewedAccessibility(facilities, rules, previousSections, fetchOfficial, trySource, checkedAt);
    assert.deepEqual(outdoor.amenities, {});
    return indoor;
  }

  const verified = await refresh(page(lift + changing), firstCheck);
  assert.deepEqual(verified.amenities.accessible, { available: true, source: { url, checkedAt: firstCheck } });
  assert.deepEqual(verified.visit.notes, ["Receptionen finns vid entrén.", "Tillgänglighet – " + summary]);
  assert.equal(verified.visit.links[0].url, url);
  assert.deepEqual(await refresh(null, secondCheck, verified), verified);
  assert.deepEqual(await refresh(null, secondCheck, undefined, verified), verified);
  const generic = structuredClone(empty);
  generic.amenities.accessible = { available: true, source: { url: "https://example.se/", checkedAt: secondCheck } };
  generic.visit.notes.push("Tillgänglighet – Anpassad toalett.");
  assert.deepEqual(await refresh(null, secondCheck, verified, generic), verified);
  assert.deepEqual(await refresh(null, secondCheck, generic), empty);
  const withdrawn = structuredClone(generic);
  withdrawn.amenities.accessible.available = false;
  assert.deepEqual(await refresh(null, secondCheck, verified, withdrawn), withdrawn);
  assert.deepEqual(await refresh("<title>One moment, please...</title><main><p>Verifying request</p></main>",
    secondCheck, verified), verified);
  assert.deepEqual(await refresh(page(lift, changing), secondCheck, verified, verified), empty);
  assert.deepEqual(await refresh("<main><h2>Besöksinformation</h2><p>Välkommen till badet.</p></main>",
    secondCheck, verified, verified), empty);
  assert.deepEqual(await refresh(page(lift, changing), secondCheck, verified, generic), generic);
  assert.deepEqual(await refresh(page('<p hidden>Multibassängen har en lyft.</p>' + changing), secondCheck), empty);
  const partialVisit = { ...empty, visit: { links: [] } };
  assert.deepEqual((await refresh(page(lift + changing), firstCheck, undefined, partialVisit)).amenities, verified.amenities);
  const noEvidence = { indoor: { ...fixtures.indoor, evidence: [] } };
  assert.deepEqual(await refresh(page(lift + changing), firstCheck, undefined, empty, noEvidence), empty);
  const selectedRules = { indoor: { ...fixtures.indoor, heading: undefined, selector: ".accessibility" } };
  const selectedHtml = '<main><div class="accessibility">Multibassängen har en lyft.</div>'
    + '<div class="accessibility">Boka det anpassade omklädningsrummet i receptionen.</div></main>';
  assert.deepEqual(await refresh(selectedHtml, firstCheck, undefined, empty, selectedRules), verified);

  const restriction = "Spaavdelningen är inte anpassad för rullstol.";
  const restrictedRules = { indoor: { url, evidence: ["^" + restriction], summary: restriction, available: false } };
  const restricted = await refresh(page("<p>" + restriction + "</p>"), firstCheck, undefined, empty, restrictedRules);
  assert.deepEqual(restricted.amenities.accessible, { available: false, source: { url, checkedAt: firstCheck } });
  assert.ok(restricted.visit.notes.includes("Tillgänglighet – " + restriction));
  assert.deepEqual(await refresh(null, secondCheck, restricted, empty, restrictedRules), restricted);

  const detailsOnly = { indoor: { ...fixtures.indoor, available: null } };
  const detailed = await refresh(page(lift + changing), firstCheck, undefined, empty, detailsOnly);
  assert.deepEqual(detailed.amenities.accessible, { available: null, source: { url, checkedAt: firstCheck } });
  assert.deepEqual(detailed.visit, verified.visit);
  assert.deepEqual(await refresh(null, secondCheck, detailed, empty, detailsOnly), detailed);
  assert.deepEqual(await refresh(page(lift + changing), secondCheck, verified, verified, detailsOnly), verified);
});
