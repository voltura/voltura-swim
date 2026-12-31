import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync as read } from "node:fs";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTariffArticle } from "../scripts/fi-ticket-documents-proof.mjs";
import { finnishTicketDocuments, applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";

const item = finnishTicketDocumentReviews.find(row => row.section === "fi-monitoimikeskus-virtaalan-uima-allas");
const listing = read(new URL("./fixtures/fi-virtaala-ticket-2026-12-31/listing.projected.html", import.meta.url), "utf8");
const at = "2026-12-31T09:34:00.000Z";
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
function destination() {
  const admission = [{
    url: item.formerUrl, checkedAt: "2026-12-12T10:34:00.000Z", title: "Sisäänpääsy", prices: [],
    terms: [
      "Terapia- ja vesiliikunta-allas on maksullinen; asiakasmaksut tarkistetaan Monitoimikeskus Virtaalasta — hintaa ei ole julkaistu kunnan sivuilla.",
      "Allas 130 cm (madallettavissa 90 cm), vesi 29 °C (nostettavissa 35 °C vauvauintiin).",
      "Koko allaspuolen voi varata omaan/ryhman kayttoon maksua vastaan; altaalla jarjestettya vesijumppaa, vauvauintia ja uimakouluja, myos omatoiminen kaytto (ristijarvi.fi).",
      "Kulkulatka pantti 20 EUR (oikeuttaa kuntosali- ja liikuntasalikaynteihin, ei allasta erikseen mainittu).",
    ],
  }];
  const section = {
    id: item.section, name: item.name, address: item.address, website: item.website, environment: item.environment,
    reservationOnly: true, admission,
  };
  const facility = { id: item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
  return { facility, section };
}

test("Virtaala pins the linked therapy-pool poster and the exact formerly unknown admission row", () => {
  const { facility, section } = destination();
  assert.equal(finnishTariffArticle(listing, item).digest, item.digest);
  assert.equal(item.sha256, "dc666c0f12e2baef73ceab109822df20f4602fd62304367e6442dc17f673e302");
  const page = finnishTicketDocuments("fi", facility, at, true).find(p => p.item === item);
  assert.ok(page);
  const before = structuredClone(section);
  const bytes = new Uint8Array([1, 2, 3]);
  assert.throws(() => applyFinnishTicketDocument(page, section, { html: listing, bytes }, at), /document changed/u);
  assert.deepEqual(section, before);
  // Synthetic bytes test the listing and ownership guards without copying
  // the actual operator poster into the repository.
  const testPage = { ...page, item: { ...item, sha256: digest(bytes) } };
  for (const changed of [
    listing.replace("hinnasto22.png", "hinnasto11.png"),
    listing.replace('<img alt=""', '<img hidden alt=""'),
    listing.replace('<img alt=""', '<img srcset="tiedostot/hinnasto11.png 2x" alt=""'),
    listing.replace("Hinnasto Tmi", "Hinnasto uusi Tmi"),
  ]) {
    assert.notEqual(changed, listing);
    assert.throws(() => applyFinnishTicketDocument(testPage, section, { html: changed, bytes }, at));
    assert.deepEqual(section, before);
  }
  const edited = structuredClone(section);
  edited.admission[0].terms.push("Independent correction");
  assert.equal(applyFinnishTicketDocument(testPage, edited, { html: listing, bytes }, at), false);
  assert.equal(applyFinnishTicketDocument(testPage, section, { html: listing, bytes }, at), true);
  assert.deepEqual(section.admission, [{ ...item.offer, url: item.url, checkedAt: at }]);
  assert.ok(section.admission[0].prices.includes("Aikuinen 6,00 €"));
  assert.ok(section.admission[0].prices.includes("Alle 7-vuotiaat maksutta"));
  assert.equal(applyFinnishTicketDocument(testPage, section, { html: listing, bytes }, at), false);
  assert.equal(finnishTicketDocuments("fi", { ...facility, sections: [{ ...section, reservationOnly: false }] }, at, true)
    .some(p => p.item === item), false);
});
