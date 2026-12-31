import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { applyFinnishPoolFilters, finnishPoolFilterSources } from "../scripts/finnish-pool-filters.mjs";

const ids = ["fi-uintikeskus-vesiveijari", "fi-oriveden-uimahalli", "fi-valkeakosken-uimahalli", "fi-kirkkonummen-uimahalli"];
const escape = text => text.replace(/&/gu, "&amp;").replace(/</gu, "&lt;").replace(/>/gu, "&gt;").replace(/"/gu, "&quot;");
const paragraph = text => "<p>" + escape(text) + "</p>";
function html(fixture, body, title = fixture.title) {
  return `<!doctype html><html lang="fi"><head><title>${escape(title)}</title><link rel="canonical" href="${escape(fixture.url)}"></head><body><main>${fixture.headings.map(h => "<h1>" + escape(h) + "</h1>").join(" ")} ${body}</main></body></html>`;
}

for (const id of ids) {
  test(`reviewed Finnish accessibility source is scoped, actionable and fail-closed: ${id}`, async () => {
    const fixture = JSON.parse(await readFile(new URL(`./fixtures/fi-accessibility-current/${id}.json`, import.meta.url), "utf8"));
    const facility = fixture.facility, section = facility.sections[0];
    const venue = finnishPoolFilterSources("fi", facility, section).find(v => v.url === fixture.url);
    assert.ok(venue);
    assert.deepEqual(venue.keys, ["accessible"]);
    assert.deepEqual(section.amenities.accessible, { available: null });
    assert.equal(finnishPoolFilterSources("se", facility, section).length, 0);
    const wrongIdentity = { ...facility, operator: "Unrelated" }, wrongSection = { ...section };
    assert.equal(finnishPoolFilterSources("fi", wrongIdentity, section).length, 0);
    assert.equal(finnishPoolFilterSources("fi", facility, wrongSection).length, 0);
    const old = structuredClone(section);
    const positive = html(fixture, paragraph(fixture.evidence));
    applyFinnishPoolFilters(venue, section, positive, fixture.checkedAt);
    assert.equal(section.amenities.accessible.available, true);
    assert.deepEqual(section.amenities.accessible.source, { url: fixture.url, checkedAt: fixture.checkedAt });
    assert.equal(section.amenities.accessible.note, venue.amenityNotes.accessible);
    assert.deepEqual(Object.keys(section.amenities), ["accessible"]);
    const stored = JSON.stringify(section);
    applyFinnishPoolFilters(venue, section, positive, "2027-01-01T10:00:00Z");
    assert.equal(JSON.stringify(section), stored);
    assert.throws(() => applyFinnishPoolFilters(venue, old, html(fixture, paragraph(fixture.evidence), "Different venue"), fixture.checkedAt), /identity changed/);
    applyFinnishPoolFilters(venue, old, html(fixture, paragraph('Muut palvelut') + '<div hidden>' + paragraph(fixture.evidence) + '</div>'), fixture.checkedAt);
    assert.deepEqual(old.amenities.accessible, { available: null });
    applyFinnishPoolFilters(venue, old, html(fixture, paragraph(fixture.evidence.replace(id === "fi-kirkkonummen-uimahalli" ? "Gesterbyntie 41" : "Esteetön sisäänpääsy", "Varmistamaton"))), fixture.checkedAt);
    assert.deepEqual(old.amenities.accessible, { available: null });
    const independent = { available: false, source: { url: "https://example.invalid/reviewed-access", checkedAt: "2026-12-30T00:00:00Z" } };
    old.amenities.accessible = independent;
    applyFinnishPoolFilters(venue, old, positive, fixture.checkedAt);
    assert.deepEqual(old.amenities.accessible, independent);
  });
}
