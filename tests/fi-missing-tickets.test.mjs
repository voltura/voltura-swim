import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishMissingTickets, pajulahtiTicketArticle } from "../scripts/fi-missing-tickets.mjs";
import { finnishTicketPages, applyFinnishTicketPage, applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";

const [pajulahti, tervo] = finnishMissingTickets;
const at = "2026-12-31T09:30:00.000Z";
const next = "2027-01-01T09:30:00.000Z";
const fixture = name => read(new URL("./fixtures/fi-missing-tickets-2026-12-31/" + name + ".projected.html", import.meta.url), "utf8");

function destination(item) {
  const section = {
    id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment,
    admission: structuredClone(item.initialAdmission),
  };
  const facility = { id: item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
  const page = finnishTicketPages("fi", facility, at, true).find(p => p.item === item);
  assert.ok(page);
  return { section, facility, page };
}

for (const [item, filename] of [[pajulahti, "pajulahti"], [tervo, "tervo"]]) {
  test(item.section + ": missing price must come from exact fresh proof; never overwrite an independent admission", () => {
    const { section, facility, page } = destination(item);
    const html = fixture(filename);
    const before = structuredClone(section);
    assert.equal(finnishTicketPages("fi", facility, "2026-12-31T09:27:59Z", true).some(p => p.item === item), false);
    assert.equal(applyReviewedFinnishTickets({ market: "fi", facilities: [facility] }, at), false);
    assert.deepEqual(section, before);
    assert.throws(() => applyFinnishTicketPage(page, section, "<title>Changed page</title>", at));
    assert.deepEqual(section, before);
    const edited = structuredClone(section);
    edited.admission.push({ url: "https://example.com/other", checkedAt: at, title: "Other offer", prices: ["5 €"], terms: [] });
    const editedBefore = structuredClone(edited);
    assert.equal(applyFinnishTicketPage(page, edited, html, at), false);
    assert.deepEqual(edited, editedBefore);
    if (item.initialAdmission.length) {
      const translated = structuredClone(section);
      translated.admission[0].terms.push("Independent clarification");
      assert.equal(applyFinnishTicketPage(page, translated, html, at), false);
      const newer = structuredClone(section);
      newer.admission[0].checkedAt = at;
      assert.equal(applyFinnishTicketPage(page, newer, html, at), false);
    }
    assert.equal(applyFinnishTicketPage(page, section, html, at), true);
    assert.deepEqual(section.admission, item.updated.map(row => ({ ...row, url: item.url, checkedAt: at })));
    assert.equal(applyFinnishTicketPage(page, section, html, at), false);
    assert.equal(applyFinnishTicketPage(page, section, html, next), true);
    assert.equal(section.admission[0].checkedAt, next);
    assert.equal(applyFinnishTicketPage(page, section, html, at), false);
    assert.throws(() => applyFinnishTicketPage(page, { ...section, address: "Changed address" }, html, next));
  });
}

test("Pajulahti requires all four exact selectable ticket variants including family conditions", () => {
  const html = fixture("pajulahti");
  assert.ok(pajulahtiTicketArticle(html));
  for (const [from, to] of [
    ['data-price="7"', 'data-price="8"'],
    ['Adult</span> 7 €', 'Adult</span> 8 €'],
    ['data-name="Adult"', 'data-name="Student"'],
    ['data-id="2"', 'data-id="1"'],
    ['data-id="2"', 'disabled data-id="2"'],
    ['data-id="2"', 'aria-hidden="true" data-id="2"'],
    ['aria-expanded="false"', 'aria-expanded="true"'],
    ['role="listbox" hidden', 'role="listbox" hidden inert'],
    ['product instock purchasable', 'product outofstock'],
    ["one adult and three children", "one adult and two children"],
  ]) {
    assert.notEqual(html.replace(from, to), html);
    assert.throws(() => pajulahtiTicketArticle(html.replace(from, to)), undefined, from);
  }
});

test("Tervo winter season tariff cannot be renewed into an unreviewed subsequent season", () => {
  const { facility, section, page } = destination(tervo);
  assert.equal(applyFinnishTicketPage(page, section, fixture("tervo"), at), true);
  assert.equal(finnishTicketPages("fi", facility, "2027-04-30T00:00:00Z", true).some(p => p.item === tervo), false);
  assert.equal(finnishTicketPages("fi", facility, "2027-09-01T00:00:00Z", true).some(p => p.item === tervo), false);
});
