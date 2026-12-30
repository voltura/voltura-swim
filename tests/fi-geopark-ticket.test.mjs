import assert from "node:assert/strict";
import { test } from "node:test";
import { admissionVisible } from "../src/model.ts";
import { finnishGeoparkTickets } from "../scripts/fi-geopark-ticket.mjs";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
import {
  applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages,
} from "../scripts/fi-ticket-pages.mjs";

const [item] = finnishGeoparkTickets;
const when = "2026-12-30T14:30:00.000Z";
const next = "2026-12-31T02:30:00.000Z";
const html = "<title>Neva-Lylyn sauna</title><main><h1>Neva-Lylyn sauna</h1>" +
  "<p>Saunassa, joka on kävijöiden vapaassa käytössä.</p><p>Rakenteista vastaa Karvian kunta.</p>" +
  "<p>Kohteen tyyppi Sauna</p><p>Hinnasto Ilmainen</p><p>Pysäköinti Ilmainen</p></main>";

function fixture() {
  const section = {
    id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment,
    admission: [{ ...structuredClone(item.offers[0]), checkedAt: "2026-12-12T05:24:00.000Z", url: item.previousUrl }],
    visit: { notes: ["Omatoiminen lämmitys.", "Polttopuut puuvarastossa."], links: [{ url: item.website }] },
  };
  const facility = { id: item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
  const [page] = finnishTicketPages("fi", facility, when, true);
  assert.equal(page.item, item);
  // Pin a shortened fixture the same way as the full Geopark page.
  const digest = finnishTicketArticle(html, item.url).digest;
  return { section, facility, page: { ...page, item: { ...item, digest } } };
}

test("Neva-Lyly migrates only after a live check, preserving the operator's separate heating instructions", () => {
  const { section, facility, page } = fixture();
  const priorVisit = structuredClone(section.visit);
  const other = { title: "Muu palvelu", prices: ["10 €"], url: "https://example.org/", checkedAt: item.checkedAt };
  section.admission.push(structuredClone(other));
  assert.equal(applyReviewedFinnishTickets({ market: "fi", facilities: [facility] }, when), false);
  assert.equal(section.admission[0].url, item.previousUrl);
  assert.equal(applyFinnishTicketPage(page, section, html, when), true);
  assert.deepEqual(section.admission, [
    { title: "Saunamaksu", prices: ["Maksuton, vapaasti käytettävä"], terms: [], url: item.url, checkedAt: when }, other,
  ]);
  assert.equal(applyFinnishTicketPage(page, section, html, when), false);
  assert.equal(applyFinnishTicketPage(page, section, html, next), true);
  assert.equal(applyFinnishTicketPage(page, section, html, when), false);
  assert.equal(section.admission[0].checkedAt, next);
  assert.equal(admissionVisible(section.admission[0], new Date("2027-01-01T02:30:00.001Z")), false);
  assert.deepEqual(section.visit, priorVisit);
});

test("a free car park cannot renew Neva-Lyly after a price, eligibility, venue or visibility change", () => {
  const { section, page } = fixture();
  assert.equal(applyFinnishTicketPage(page, section, html, when), true);
  const previous = structuredClone(section);
  for (const changed of [
    html.replace("Hinnasto Ilmainen", "Hinnasto 5 €"),
    html.replace("Hinnasto Ilmainen", ""),
    html.replace("<p>Hinnasto", "<p hidden>Hinnasto"),
    html.replace("Karvian kunta", "Toinen kunta"),
    html.replace("Saunassa", "Pysäköinnissä"),
    html.replace("</main>", "<p>Vain jäsenille</p></main>"),
    '<meta http-equiv="refresh" content="0">' + html,
    "",
  ]) {
    assert.throws(() => applyFinnishTicketPage(page, section, changed, next));
    assert.deepEqual(section, previous);
  }
  section.admission[0].terms = ["Muuttunut ehto"];
  assert.equal(applyFinnishTicketPage(page, section, html, next), false);
  assert.equal(section.admission[0].checkedAt, when);
});

test("only the matching Karvia venue gets a twice-daily review of the Geopark page", () => {
  const { section, facility } = fixture();
  const times = Array.from({ length: 48 }, (_, index) => new Date(Date.parse(when) + index * 1_800_000).toISOString());
  const slots = times.filter(at => finnishTicketPages("fi", facility, at).some(page => page.url === item.url));
  assert.equal(slots.length, 2);
  assert.equal(Date.parse(slots[1]) - Date.parse(slots[0]), 43_200_000);
  assert.deepEqual(finnishTicketPages("fi", facility, "2026-12-30T13:18:24.288Z", true), []);
  for (const [object, key] of [[facility, "operator"], [facility, "name"], [facility, "municipalityCode"],
    [section, "address"], [section, "website"], [section, "reservationOnly"]]) {
    const original = object[key];
    object[key] = "changed";
    assert.deepEqual(finnishTicketPages("fi", facility, when, true), []);
    object[key] = original;
  }
});
