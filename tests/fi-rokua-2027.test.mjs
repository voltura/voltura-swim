import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage, applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";

const item = finnishTicketTables.find(row => row.section === "fi-rokuan-kylpyla" && row.from === "2027-01-01");
const fixture = read(new URL("./fixtures/fi-rokua-2027/price.projected.html", import.meta.url), "utf8");
const before = "2026-12-31T21:59:00Z", after = "2026-12-31T22:01:00Z";
const destination = () => {
  const section = { id: item.section, name: item.name, address: item.address, website: item.website, environment: item.environment,
    admission: item.offers.map(row => ({ ...structuredClone(row), url: item.url, checkedAt: "2026-12-12T03:47:00.000Z" })) };
  return { section, facility: { id: item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] } };
};
test("Rokua's explicit 2027 price edition is not current before Finnish New Year", () => {
  const { facility, section } = destination();
  const prior = structuredClone(section.admission);
  assert.equal(finnishTicketPages("fi", facility, before, true).some(page => page.item === item), false);
  const page = finnishTicketPages("fi", facility, after, true).find(page => page.item === item);
  assert.ok(page);
  assert.equal(applyReviewedFinnishTickets({ market: "fi", facilities: [facility] }, after), false);
  assert.throws(() => applyFinnishTicketPage(page, section, fixture, before), /date/u);
  assert.throws(() => applyFinnishTicketPage(page, section, fixture.replace("10,50 €", "12,50 €"), after), /changed/u);
  assert.deepEqual(section.admission, prior);
  const edited = structuredClone(section);
  edited.admission[0].terms.push("Independent correction");
  assert.equal(applyFinnishTicketPage(page, edited, fixture, after), false);
  assert.equal(applyFinnishTicketPage(page, section, fixture, after), true);
  assert.ok(section.admission[0].prices.includes("Lapsi 4–14 vuotta 10,50 €"));
  assert.ok(!section.admission[0].prices.includes("Lapsi 4–14 vuotta 12,50 €"));
  assert.equal(section.admission[0].checkedAt, after);
  assert.equal(applyFinnishTicketPage(page, section, fixture, after), false);
  assert.equal(finnishTicketPages("fi", facility, "2027-12-31T00:00:00Z", true).some(page => page.item === item), false);
});
