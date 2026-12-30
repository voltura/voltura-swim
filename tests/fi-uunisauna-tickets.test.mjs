import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createUunisaunaReader, uunisaunaTickets } from "../scripts/fi-uunisauna-tickets.mjs";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";

const pages = JSON.parse(readFileSync(new URL("./fixtures/uunisauna-ticket-pages-2026-12-30.json", import.meta.url), "utf8"));
const [item] = uunisaunaTickets;
const first = "2026-12-30T15:00:00Z";
const next = "2027-01-03T15:00:00Z";

test("Uunisauna renews the ticket only after checking current public booking products", async () => {
  const section = {
    id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment,
    admission: item.offers.map(row => ({ ...structuredClone(row), url: item.url, checkedAt: "2026-12-12T04:08:00.000Z" })),
  };
  const facility = { id: item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
  const [page] = finnishTicketPages("fi", facility, first, true);
  assert.equal(page.item, item);
  assert.equal(applyReviewedFinnishTickets({ market: "fi", facilities: [facility] }, first), false);
  for (const checkedAt of [first, next]) {
    const reads = [];
    const readPage = async url => { reads.push(url); return pages[url]; };
    const options = { url: item.url, html: pages[item.url], checkedAt, canStartSource: () => true, readPage };
    const evidence = await item.read(options);
    assert.equal(item.verify(evidence, checkedAt), true);
    assert.equal(reads.length, 2);
    assert.match(reads[0], checkedAt === first ? /\/2-1-/u : /\/10-1-/u);
    assert.equal(applyFinnishTicketPage(page, section, evidence, checkedAt), true);
    assert.equal(section.admission[0].checkedAt, checkedAt);
    const previous = structuredClone(section);
    await assert.rejects(item.read({ ...options, readPage: async () => "<html>Unavailable</html>" }));
    await assert.rejects(item.read({ ...options, canStartSource: () => false }));
    await assert.rejects(item.read({ ...options, html: "<html>Unavailable</html>" }));
    assert.throws(() => applyFinnishTicketPage(page, section, { ...evidence, single: "changed" }, checkedAt));
    assert.deepEqual(section, previous);
  }
  await assert.rejects(item.read({ url: item.url, html: pages[item.url], checkedAt: "2027-01-11T15:00:00Z",
    canStartSource: () => true, readPage: async url => pages[url] }));
});

test("Uunisauna reader honors the server cooldown and never retries other hosts", async () => {
  const calls = [];
  const fetchImpl = async url => {
    calls.push(["ordinary", url]);
    const response = new Response("", { status: 429, headers: { "Retry-After": "60" } });
    Object.defineProperty(response, "url", { value: url });
    return response;
  };
  const browser = async url => { calls.push(["browser", url]); return pages[url]; };
  const wait = async ms => calls.push(["wait", ms]);
  const reader = createUunisaunaReader({ fetchImpl, canStartSource: () => true, ticketDue: true }, { browser, wait });
  assert.equal(await reader.read(item.url), pages[item.url]);
  assert.deepEqual(calls, [["ordinary", item.url], ["wait", 60000], ["browser", item.url]]);
  await assert.rejects(reader.read("https://example.com/"));
  assert.equal(calls.length, 3);
  const deferred = createUunisaunaReader({ fetchImpl, canStartSource: () => true, ticketDue: false }, { browser, wait });
  await assert.rejects(deferred.read(item.url));
  await assert.rejects(deferred.read(item.url));
  assert.equal(calls.length, 4);
});
