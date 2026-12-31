import assert from "node:assert/strict";
import test from "node:test";
import { discoverAofCourseLeads } from "../scripts/danish-aof-course-discovery.mjs";
const today = "2026-12-31";
const pool = { id: "pool-a", address: "Stadionvej 3, 7480 Vildbjerg", environment: "indoor", pools: [{ kind: "lap" }] };
const facility = { id: "centre-a", sections: [pool] };
const catalogue = { market: "dk", facilities: [facility] };
const id = "bec703284e01dffded7bf014";
const queue = [{ id, market: "dk", facility: facility.id, section: pool.id, field: "classes", action: "research" }];
const card = { id: "123", url: "/motion-og-bevaegelse/motion-i-vand/vandgymnastik-3327104030", title: "Vandgymnastik", location: "Stadionvej 3 , Vildbjerg", date: "1/12/2027 12:00:00 AM", hasStarted: true, teacher: "Do not retain this" };
const json = data => new Response(JSON.stringify(data), { headers: { "content-type": "application/json" } });
const page = (cards, p = 0, total = cards.length) => json({ page: p, pageSize: 24, totalCount: total, cards });

test("AOF bounded public discovery finds exact address/gap leads without mutating catalogue", async () => {
  const original = structuredClone(catalogue), calls = [];
  const fetcher = async (value, options) => {
    calls.push(value);
    const url = new URL(value);
    assert.equal(url.origin + url.pathname, "https://aof.dk/api/Search/NewSearch");
    assert.equal(options.redirect, "error");
    if (url.searchParams.has("query")) return page([]);
    if (url.searchParams.get("page") === "1") return page([card], 1, 25);
    return page(Array.from({ length: 24 }, (_, i) => ({ ...card, id: String(1000+i), location: "Stadionvej 30, Vildbjerg" })), 0, 25);
  };
  const result = await discoverAofCourseLeads(catalogue, queue, { today, fetcher });
  assert.equal(calls.length, 3);
  assert.deepEqual(result.leads, [{ id, facilityId: facility.id, sectionId: pool.id, field: "classes", courseId: "123", url: `https://aof.dk${card.url}`, startDate: "2027-01-12" }]);
  assert.equal(result.uniqueQuestionLeads, 1);
  assert.equal(result.metrics[0].cards, 25);
  assert.deepEqual(catalogue, original);
});

test("AOF never treats city aliases, another street, ambiguity, invalid links, dates or existing known fields as evidence", async () => {
  const bad = [
    { ...card, location: "Stadionvej 3, Other town" }, { ...card, location: "Stadionvej 30, Vildbjerg" },
    { ...card, url: "//evil.example/123" }, { ...card, url: `${card.url}?token=bad` },
    { ...card, date: "12/30/2026 12:00:00 AM" }, { ...card, date: "2/31/2027 12:00:00 AM" },
    { ...card, title: "Unrelated class" }, { ...card, title: "Babysvømning" },
  ].map((item, i) => ({ ...item, id: String(i) }));
  const fetcher = async value => new URL(value).searchParams.has("query") ? page([]) : page(bad);
  assert.equal((await discoverAofCourseLeads(catalogue, queue, { today, fetcher })).uniqueQuestionLeads, 0);
  const unique = async value => new URL(value).searchParams.has("query") ? page([]) : page([card]);
  assert.equal((await discoverAofCourseLeads({ ...catalogue, facilities: [facility, { ...facility, id: "other", sections: [{ ...pool, id: "other-pool" }] }] }, queue, { today, fetcher: unique })).uniqueQuestionLeads, 0);
  assert.equal((await discoverAofCourseLeads(catalogue, [], { today, fetcher: unique })).uniqueQuestionLeads, 0);
});

test("AOF malformed pagination, duplicate cards, HTTP rate limits and oversized responses fail closed", async () => {
  for (const fetcher of [async () => page([card], 1), async () => page([card, card]), async () => new Response(null, {status:429}), async () => new Response("x".repeat(2_000_001), {headers:{"content-type":"application/json"}})]) {
    let calls = 0;
    await assert.rejects(discoverAofCourseLeads(catalogue, queue, { today, fetcher: async (...args) => { calls++; return fetcher(...args); } }));
    assert.equal(calls, 1);
  }
});
