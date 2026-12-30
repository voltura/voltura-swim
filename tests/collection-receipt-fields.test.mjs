import assert from "node:assert/strict";
import test from "node:test";
import { journalReceipts, matchReceipts, pathId, receiptPrefix } from "../scripts/collection-receipts.mjs";

const url = "https://example.fi/uimahalli/";
const at = "2026-12-30T05:30:00.000Z";
const receipt = {
  version: 1, market: "fi", at, generatedAt: at, run: 77, facilities: 1, unknown: 1, gained: 0, lost: 0,
  attempted: 1, failed: 0, recovered: 0, diagnostics: 1, verifiedHours: 0, held: [],
};
const journal = MESSAGE => JSON.stringify({ MESSAGE, _SYSTEMD_INVOCATION_ID: "a".repeat(32) });

function replay(messages, held = [], fields = ["hours", "filters"]) {
  const sources = fields.map(field => ({ field, adapter: "test", url }));
  const summary = { market: "fi", facilities: 1, generatedAt: at };
  const registry = [{ market: "fi", facility: "fi-venue", name: "Uimahalli", section: "fi-venue", sources }];
  const report = { summary, registry, queue: [] };
  const receipts = journalReceipts([journal(receiptPrefix + JSON.stringify({ ...receipt, held })),
    ...messages.map(journal)].join("\n"));
  matchReceipts(report, receipts);
  return { ...report, sources, receipts };
}

test("a timetable parser failure does not invalidate successful filters at the same official URL", () => {
  const { queue, sources, receipts } = replay(["Uimahalli · hours · " + url + "?private=1 · Holiday hours changed · " + at]);
  assert.deepEqual(queue.map(row => [row.field, row.diagnostic]), [["hours", "notice"]]);
  assert.equal(sources[0].diagnostic, "notice");
  assert.ok(!Object.hasOwn(sources[1], "diagnostic"));
  assert.ok(!JSON.stringify(receipts).includes("private"));
  assert.ok(!JSON.stringify(receipts).includes("Uimahalli"));
  assert.ok(!JSON.stringify(receipts).includes(url));
});

test("separate parsers keep independent failures at a shared URL in either journal order", () => {
  const messages = ["Uimahalli · filters · " + url + " · Proof changed", "Uimahalli · hours · " + url + " · Exception changed"];
  for (const lines of [messages, messages.toReversed()]) {
    const { queue } = replay(lines, [], ["hours", "filters", "admission"]);
    assert.deepEqual(queue.map(row => [row.field, row.diagnostic]), [["hours", "notice"], ["filters", "source-review"]]);
  }
  const filters = replay([messages[0]]);
  assert.deepEqual(filters.queue.map(row => row.field), ["filters"]);
});

test("generic errors and real failed downloads remain visible to all collectors sharing the URL", () => {
  for (const message of ["Uimahalli · " + url + " · Unknown template", "Source refresh: " + url + ": HTTP 503"]) {
    assert.deepEqual(replay([message]).queue.map(row => row.field), ["hours", "filters"]);
  }
  const { queue } = replay(["Uimahalli · hours · " + url + " · Exception changed"], [[pathId(url), 503, 7]]);
  assert.ok(queue.every(row => row.action === "check-download" && row.download.status === 503 && row.download.streak === 7));
  assert.deepEqual(queue.map(row => [row.field, row.diagnostic]), [["hours", "notice"], ["filters", undefined]]);
  assert.deepEqual(replay(["Uimahalli · hours · " + url + " · Changed"], [], ["venue", "filters"])
    .queue.map(row => row.field), ["hours"]);
});
