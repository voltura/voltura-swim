import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishMissingTickets, ykslammiTicketArticle } from "../scripts/fi-missing-tickets.mjs";
import { finnishTicketPages, applyFinnishTicketPage, applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
const item = finnishMissingTickets.find(row => row.section === "fi-ykslammin-talviuimapaikka-hausjarvi");
const at = "2026-12-31T10:30:00Z", next = "2027-01-01T11:00:00Z";
const html = read(new URL("./fixtures/fi-ykslammi-tickets-2026-12-31/price.projected.html", import.meta.url), "utf8");
function destination() {
  const section = { id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment };
  const facility = { id: item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
  const page = finnishTicketPages("fi", facility, at, true).find(p => p.item === item);
  assert.ok(page);
  return { section, facility, page };
}
test("Ykslammi public winter swimming price is applied only from freshly verified evidence", () => {
  const {section, facility, page} = destination();
  assert.ok(ykslammiTicketArticle(html));
  assert.equal(applyReviewedFinnishTickets({market:"fi", facilities:[facility]}, at), false);
  assert.equal(section.admission, undefined);
  assert.equal(applyFinnishTicketPage(page, section, html, at), true);
  assert.deepEqual(section.admission, item.updated.map(row=>({...row, url:item.url, checkedAt:at})));
  assert.equal(applyFinnishTicketPage(page, section, html+"<aside>January calendar</aside>", next), true);
  const before = structuredClone(section);
  assert.throws(()=>applyFinnishTicketPage(page, section, html.replace("6€/krt/hlö","7€/krt/hlö"), next));
  assert.throws(()=>applyFinnishTicketPage(page, section, html.replace('id="content"','id="content" hidden'), next));
  assert.deepEqual(section,before);
  assert.equal(finnishTicketPages("fi", facility, "2027-04-01T00:00:00Z", true).some(p=>p.item===item),false);
  assert.equal(finnishTicketPages("fi", {...facility, operator:"Other"}, at, true).length,0);
});
test("A missing admission opt-in never overwrites an independently supplied tariff", () => {
  const {section, page} = destination();
  section.admission = [{title:"Independent",prices:["8 €"],terms:[],url:"https://example.com",checkedAt:"2026-12-30T00:00:00Z"}];
  const before = structuredClone(section);
  assert.equal(applyFinnishTicketPage(page, section, html, at),false);
  assert.deepEqual(section,before);
  assert.throws(()=>applyFinnishTicketPage(page, {...section, address:"Different site"},html,at));
});
