import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import norway from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { applyOppkokTicket, oppkokPriceArticle, oppkokTicketPages, isReviewedOppkokShellDigest } from "../scripts/oppkok-tickets.mjs";

const at = "2026-12-30T10:15:00.000Z";
const nausta = () => structuredClone(norway.facilities.find(f => f.id === "no-oppkok-nausta"));
const pages = facility => oppkokTicketPages("no", facility, at, true, () => true);
const days = count => Array.from({ length: count }, (_, i) => String(i % 31 + 1).padStart(2, "0")).join(" ");
const picker = "Desember man tir ons tor fre lør søn " + days(35);
const price = "Nausta Privat booking 1 800 kr for opptil ti personer";
const body = price + "\n" + picker + " 12:00 - 13:15 1 privat booking";

test("OPPKOK schedules all fourteen reviewed booking pages twice a day and keeps both Nausta services", () => {
  const planned = new Set(), slots = new Map();
  const scheduleAt = "2026-12-31T06:00:00.000Z";
  for (const f of norway.facilities.filter(f => f.id.startsWith("no-oppkok-"))) {
    for (const page of oppkokTicketPages("no",f,scheduleAt,true,()=>true)) {
      assert.deepEqual(page.keys, ["admission"]);
      planned.add(page.url);
    }
    for (let i = 0; i < 48; i++) {
      const now = new Date(Date.parse(scheduleAt) + i * 1_800_000).toISOString();
      for (const { url } of oppkokTicketPages("no", f, now, false, () => true)) {
        assert.ok(!slots.has(i));
        slots.set(i, url);
      }
    }
  }
  assert.equal(planned.size, 14);
  assert.equal(pages(nausta()).length, 2);
  assert.equal(slots.size, 28);
  for (const url of planned) {
    const times = [...slots.keys()].filter(i => slots.get(i) === url);
    assert.equal(times.length, 2);
    assert.equal(times[1] - times[0], 24);
  }
});

test("OPPKOK recognizes only calendar dates, times and remaining capacity after the booking terms", () => {
  assert.equal(oppkokPriceArticle(body), price);
  for (const length of [28, 35, 42]) {
    const feb = "Februar man tir ons tor fre lør søn " + days(length);
    for (const time of ["", " 07:00 - 08:15 (9)", " 09:00 - 10:00 1 Drop-in plass 11:00 - 12:00 2 Drop-in plasser"]) {
      assert.equal(oppkokPriceArticle(price.replace("1 800", "1\u00a0800") + " " + feb + time), price);
    }
  }
  for (const changed of [price, body + " 50 kr", body + " Sommerpris", body + " " + picker,
    body.replace("12:00", "25:00"), body.replace(days(35), days(29)), body.replace("01 02", "01 00")]) {
    assert.throws(() => oppkokPriceArticle(changed), /OPPKOK/);
  }
});

test("Nausta renews only the matching ticket and keeps the original evidence on any mismatch", () => {
  const f = nausta(), [s] = f.sections;
  const original = structuredClone(s);
  const { item, sectionId, url } = pages(f).find(p => p.item.offer.title === "Privat booking");
  const page = structuredClone({ item, sectionId, url });
  page.item.digest = createHash("sha256").update(price).digest("hex");
  for (const changed of [body.replace("1 800", "1 900"), body.replace("ti personer", "åtte personer"), body + " Gebyr"]) {
    assert.throws(() => applyOppkokTicket(page, s, changed, at), /OPPKOK/);
    assert.deepEqual(s, original);
  }
  const other = pages(f).find(p => p.url !== page.url);
  assert.throws(() => applyOppkokTicket({ ...page, url: other.url }, s, body, at), /OPPKOK/);
  assert.throws(() => applyOppkokTicket(page, s, body, "2026-12-30T09:00:00Z"), /OPPKOK/);
  assert.deepEqual(s, original);
  applyOppkokTicket(page, s, body, at);
  original.admission.find(ticket => ticket.url === page.url).checkedAt = at;
  assert.deepEqual(s, original);
  assert.throws(() => applyOppkokTicket(page, s, body, "2026-12-30T10:14:59Z"), /OPPKOK/);
  assert.deepEqual(s, original);
});

test("OPPKOK rejects another venue, service, tariff, destination or booking response", async () => {
  const f = nausta(), [s] = f.sections;
  const [page] = pages(f);
  assert.deepEqual(oppkokTicketPages("dk", f, at, true, () => true), []);
  assert.deepEqual(pages({ ...f, operator: "Other" }), []);
  assert.deepEqual(pages({ ...f, sections: [{ ...s, website: s.website + "/" }] }), []);
  assert.deepEqual(pages({ ...f, sections: [{ ...s, reservationOnly: false }] }), []);
  const ticket = s.admission.find(t => t.url === page.url);
  s.admission.push(structuredClone(ticket));
  assert.equal(pages(f).length, 1);
  s.admission.pop();
  ticket.terms.push("Different membership");
  assert.equal(pages(f).length, 1);
  await assert.rejects(page.readDocument(page.url + "/", () => assert.fail()), /Unexpected OPPKOK ticket URL/);
  for (const status of [200, 302, 404, 429]) {
    let calls = 0;
    await assert.rejects(page.readDocument(page.url, async (url, options) => {
      calls++;
      assert.equal(url, page.url);
      assert.equal(options.redirect, "manual");
      const response = new Response("<html>No prices</html>", { status, headers: { "content-type": "text/html" } });
      Object.defineProperty(response, "url", { value: url });
      return response;
    }), status === 200 ? /needs review/ : /Unexpected OPPKOK page response/);
    assert.equal(calls, 1);
  }
});


test("only the two independently reviewed exact Periode shell hashes are accepted", () => {
  assert.equal(isReviewedOppkokShellDigest("7d8447482216fbe24a601ce67fd34a88e1a502c9497d26b73f32e099f0418c6b"),true);
  assert.equal(isReviewedOppkokShellDigest("e0b3d20784df140932893ccc7fdd460d145fc1de86d08b77743ec0ed9c813d62"),true);
  for(const changed of ["", "e0b3d20784df140932893ccc7fdd460d145fc1de86d08b77743ec0ed9c813d63", undefined])
    assert.equal(isReviewedOppkokShellDigest(changed),false);
});
