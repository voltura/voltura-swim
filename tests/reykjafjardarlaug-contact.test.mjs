import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const reviewedSeed = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
const select = data => data.facilities.find(facility => facility.id === "is-reykjafjardarlaug").sections[0];
const wrong = "https://laug.is/laug/reykjafjardarlaug";
const arnar = "https://www.westfjords.is/en/place/reykjafjordur-in-arnarfjordur";
const visitCheckedAt = select(reviewedSeed).sources.visit.checkedAt;
const refresh = (data, instant = visitCheckedAt) =>
  refreshNordicCatalogue(data, { reviewedSeed, now: new Date(instant), canStartSource: () => false, report: () => {} });
const baseline = () => {
  const snapshot = structuredClone(reviewedSeed);
  const old = select(snapshot);
  delete old.sources.contact;
  delete old.sources.visit;
  old.contact = { phone: "8921545", phoneSource: wrong, email: "other@example.com", emailSource: "https://example.com/retained" };
  old.visit = {
    notes: ["Keep existing note", "Sveitarfélagið segir að aðgengi sé allan sólarhringinn þegar vegir eru opnir. Athugaðu færð á vegi 63 fyrir ferðina."],
    links: [{url: wrong, title: "Mixed up"}, {url: old.website, title: "Municipality"}],
  };
  return snapshot;
};

test("the verified Arnarfjörður review retires only the wrong northern phone and link", async () => {
  const snapshot = baseline();
  const updated = await refresh(snapshot);
  const old = select(snapshot), next = select(updated);
  assert.deepEqual(next.contact, { email: old.contact.email, emailSource: old.contact.emailSource });
  assert.equal(next.sources.contact.url, arnar);
  assert.ok(next.visit.notes.includes("Keep existing note"));
  assert.match(next.visit.notes.join(" "), /veg 63.*náttúrulaug.*32 °C/u);
  assert.ok(!next.visit.notes.some(note => note.includes("allan sólarhringinn")));
  assert.ok(next.visit.links.some(link => link.url === arnar));
  assert.ok(next.visit.links.some(link => link.url === old.website));
  assert.ok(!next.visit.links.some(link => link.url === wrong));
  for (const k of ["hours", "holidays", "exceptions", "pools", "amenities", "admission", "notices", "booking", "photos", "address", "location"]) {
    assert.deepEqual(next[k], old[k], k);
  }
  assert.deepEqual(await refresh(updated), updated);
});

test("different contact evidence survives and no future review is applied", async () => {
  for (const [field, value] of [["phone", "5550000"], ["phoneSource", arnar]]) {
    const snapshot = baseline();
    const old = select(snapshot);
    old.contact[field] = value;
    assert.deepEqual(select(await refresh(snapshot)).contact, old.contact);
  }
  const snapshot = baseline();
  const old = select(snapshot);
  assert.deepEqual(select(await refresh(snapshot, "2026-12-11T02:17:59Z")).contact, old.contact);
  old.sources.contact = { url: arnar, checkedAt: "2026-12-11T02:19:00Z" };
  old.sources.visit = { url: arnar, checkedAt: new Date(Date.parse(visitCheckedAt) + 1).toISOString() };
  const newer = select(await refresh(snapshot));
  assert.deepEqual(newer.contact, old.contact);
  assert.deepEqual(newer.visit, old.visit);
});
