import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { finnishTicketDocumentReviews as docs } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments, applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";

const url = "https://www.ouka.fi/media/21678/download";
const at = "2026-12-31T22:00:00.000Z";
const before = "2026-12-31T21:59:59.000Z";
const reviews = docs.filter(item => item.url === url);
const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
function site(item) {
  const f = structuredClone(seed.facilities.find(f => f.id === item.section));
  const section = f.sections.find(s => s.id === item.section);
  f.operator = item.operator;
  section.address = item.address;
  section.admission = [{
    url: item.formerUrl,
    checkedAt: item.formerOffer ? "2026-12-31T12:45:01.822Z" : "2026-12-12T07:20:00.000Z",
    ...(item.formerOffer ?? {
      title: "Hinnasto",
      prices: ["Aikuinen 6,00 €", "Aleryhmät 3,50 €", "Perhelippu (2+1–2) 14,00 €",
        "Sarjalippu 10 kpl: aikuiset 49,00 €, aleryhmät 27,00 €", "Sarjalippu 50 kpl aikuiset 215,00 €",
        "Kuukausikortti uinti tai kuntosali (30 pv): aikuiset 49,00 €, aleryhmät 27,00 €",
        "Liikuntakortti uinti + kuntosali 1 kk: aikuiset 70,00 €, aleryhmät 38,00 €",
        "Seniorikortti 65+ oululaisille ½ vuotta 33,00 €", "Päiväliikkuja uinti tai kuntosali 3 kk 33,00 €"],
      terms: ["Alle 5-vuotiaat maksutta maksavan aikuisen seurassa.", "Sarjaliput ovat voimassa 10 vuotta ostopäivästä.",
        "Seniori- ja Päiväliikkuja-kortit ma–pe klo 15.30 asti, viikonloppuisin aukioloaikoina."],
    }),
  }];
  return { f, section };
}
test("Oulu 2027 revised Finnish tariff matches three exact archived rows including same-term rechecks", () => {
  assert.equal(reviews.length, 3);
  for (const item of reviews) {
    const { f, section } = site(item);
    assert.ok(!finnishTicketDocuments("fi", f, before, true).some(p => p.url === url));
    assert.ok(finnishTicketDocuments("fi", f, at, true).some(p => p.url === url));
    assert.ok(item.offer.prices.some(s => s.includes("5–17-vuotiaat")));
    assert.ok(!item.offer.terms.some(s => s.includes("Kertamaksu sisältää uinnin")));
    section.admission[0].prices = ["Independent correction"];
    assert.ok(!finnishTicketDocuments("fi", f, at, true).some(p => p.url === url));
  }
});
test("Live linked revised Finnish Oulu document supplies three reviewed venue rows in two requests", {
  skip: process.env.VOLTURA_LIVE_FI_OULU_2027 !== "1",
}, async () => {
  const rows = reviews.map(item => site(item));
  const pages = rows.map(({ f }) => finnishTicketDocuments("fi", f, at, true).find(p => p.url === url));
  const calls = [];
  const data = await pages[0].readDocument(url, (url, opts) => { calls.push(String(url)); return fetch(url, opts); });
  assert.deepEqual(calls, [reviews[0].listing, url]);
  for (let i = 0; i < rows.length; i++) {
    assert.equal(applyFinnishTicketDocument(pages[i], rows[i].section, data, at), true);
    assert.deepEqual(rows[i].section.admission, [{ ...reviews[i].offer, url, checkedAt: at }]);
  }
});
