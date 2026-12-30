import assert from "node:assert/strict";
import { test } from "node:test";
import { finnishSaunaVisitorTickets } from "../scripts/fi-sauna-visitor-tickets.mjs";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";

const checkTime = "2026-12-30T14:30:00.000Z";
const nextTime = "2026-12-31T02:30:00.000Z";

function fixture(item) {
  const section = {
    id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment,
    admission: item.offers.map(offer => ({
      ...structuredClone(offer), checkedAt: "2026-12-12T00:00:00.000Z", url: item.previousUrl,
    })),
  };
  const facility = { id: item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
  const [page] = finnishTicketPages("fi", facility, checkTime, true);
  assert.equal(page?.item, item, item.section);
  assert.notEqual(page.url, item.previousUrl);
  // Pin a shortened fixture the same way as the complete reviewed article.
  const html = '<title>Visitor guide</title><link rel="canonical" href="' + page.url + '">' +
    '<main><p>Other activities 65 €</p><p>' + item.evidence.join(" ") + "</p></main>";
  const reviewed = { ...page, item: { ...item, digest: finnishTicketArticle(html, item.url).digest } };
  return { section, facility, html, reviewed };
}

test("visitor sauna tariffs migrate only on a fresh page check and keep unrelated offers", () => {
  const prices = new Map([
    ["fi-bodom-bar-sauna", ["Sauna (walk-in) 12 €"]],
    ["fi-harkon-sauna-tohmajarvi", ["Aikuinen 8 €", "Alle 15-vuotiaat 4 €", "5 kerran kortti 35 €", "Kausikortti 80 €"]],
    ["fi-rovaniemi-sauna-world", ["65 €"]],
  ]);
  assert.equal(finnishSaunaVisitorTickets.length, prices.size);
  for (const item of finnishSaunaVisitorTickets) {
    const { section, facility, html, reviewed } = fixture(item);
    const other = { title: "Other", prices: ["90 €"], terms: [], checkedAt: checkTime, url: "https://example.org/hire" };
    section.admission.push(structuredClone(other));
    const before = structuredClone(section);
    assert.equal(applyReviewedFinnishTickets({ market: "fi", facilities: [facility] }, item.checkedAt), false);
    assert.deepEqual(section, before);
    for (const at of [checkTime, nextTime]) {
      applyFinnishTicketPage(reviewed, section, html, at);
      const [offer, separate] = section.admission;
      assert.deepEqual(offer.prices, prices.get(item.section));
      assert.equal(offer.url, item.url);
      assert.equal(offer.checkedAt, at);
      assert.doesNotMatch(offer.terms.join(" "), /Yksityisvuoro|varauswidget/u);
      assert.deepEqual(separate, other);
    }
    prices.delete(item.section);
  }
  assert.equal(prices.size, 0);
});

test("changes to prices, conditions or page identity cannot renew a visitor ticket", () => {
  for (const item of finnishSaunaVisitorTickets) {
    const { section, html, reviewed } = fixture(item);
    const before = structuredClone(section);
    const apply = doc => applyFinnishTicketPage(reviewed, section, doc, checkTime);
    assert.throws(() => apply(""));
    assert.throws(() => apply("<title>Error</title><main>Page unavailable</main>"));
    assert.throws(() => apply(html.replace(item.url, "https://example.org/other")), /changed/u);
    assert.throws(() => apply(html.replace(item.evidence[1], "Different price 99 €")), /changed/u);
    assert.throws(() => apply(html.replace("<main>", "<main>Private events only ")), /changed/u);
    assert.throws(() => apply(html.replace("<p>" + item.evidence[0], "<p hidden>" + item.evidence[0])), /changed/u);
    assert.deepEqual(section, before);
    section.admission[0].terms.push("Different offer");
    const edited = structuredClone(section);
    apply(html);
    assert.deepEqual(section, edited);
  }
});

test("winter review limits include the full 24 hours of price visibility in Helsinki", () => {
  for (const [id, stop] of [
    ["fi-harkon-sauna-tohmajarvi", "2027-02-27T22:00:00.000Z"],
    ["fi-rovaniemi-sauna-world", "2027-03-30T21:00:00.000Z"],
  ]) {
    const item = finnishSaunaVisitorTickets.find(x => x.section === id);
    const { facility, section, reviewed, html } = fixture(item);
    const last = new Date(Date.parse(stop) - 1).toISOString();
    assert.equal(finnishTicketPages("fi", facility, last, true)[0]?.item, item);
    assert.deepEqual(finnishTicketPages("fi", facility, stop, true), []);
    assert.throws(() => applyFinnishTicketPage(reviewed, section, html, stop), /date/u);
    assert.equal(section.admission[0].url, item.previousUrl);
  }
});
