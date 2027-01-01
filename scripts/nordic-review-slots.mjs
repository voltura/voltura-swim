import { createHash } from "node:crypto";
import { nordicArticleTicketBaseline } from "./nordic-article-ticket-slot-baseline.mjs";

// The Nordic publisher runs twice an hour. Assign each stable URL to one
// weekly run, with no more than ceil(unique URLs / 336) per collection.
const slotsPerWeek = 7 * 24 * 2;

export function weeklyReviewSlots(urls) {
  // 137 and 336 are coprime. A short list is spread throughout the week
  // while a full set of 336 URLs visits every half-hour exactly once.
  return new Map([...new Set(urls)].sort().map((url, index) => [url, index * 137 % slotsPerWeek]));
}

export function reviewSlot(checkedAt) {
  return Math.floor(Date.parse(checkedAt) / 1_800_000) % slotsPerWeek;
}

// Prices disappear in the visitor view after 24 hours. Recheck them twice
// daily, leaving a second chance if a run misses a source.
export function ticketReviewSlots(urls) {
  return new Map([...new Set(urls)].sort().map((url, index) => [url, index * 11 % 24]));
}

// Keep every already deployed Nordic article tariff in its exact slot.
// A new URL receives an independent, stable hash assignment rather than
// shifting all later sorted URLs and leaving otherwise current prices stale.
const articleTicketBaselines = new Map(Object.entries(nordicArticleTicketBaseline).map(([market, groups]) => {
  if (groups.length !== 24) throw Error("Invalid Nordic article tariff baseline");
  const slots = new Map();
  for (const [slot, group] of groups.entries()) {
    for (const key of group.split(" ").filter(Boolean)) {
      if (!/^[A-Za-z0-9_-]{16}$/u.test(key) || slots.has(key)) throw Error("Ambiguous Nordic article tariff baseline");
      slots.set(key, slot);
    }
  }
  return [market, slots];
}));

// New, not-yet-deployed route: its default NO hash slot 5 already has
// nine sources. The public membership evidence uses seven bounded GETs,
// so pin this single new fingerprint to the less-loaded slot 2. Keep the
// original deployed baseline and every other default hash assignment.
const norwegianArticleTicketAdditions = new Map([["dZ8pBo0XFcaAvri_", 2]]);
// Morud's new public rendered tariff defaults to DK slot 9, already at
// thirteen sources. The rendered page is more costly than a direct read.
// Pin this single not-yet-deployed route to slot 2 (nine prior sources),
// without moving any existing source or relaxing the balance limit.
const danishArticleTicketAdditions = new Map([["O4JzhuvwtNniH842", 2]]);

export function stableNordicArticleTicketSlots(market, urls) {
  const baseline = articleTicketBaselines.get(market);
  if (!baseline) throw Error("Unknown Nordic article tariff schedule");
  const slots = new Map(), fingerprints = new Map();
  for (const url of new Set(urls)) {
    const hash = createHash("sha256").update(url).digest();
    const key = hash.subarray(0, 12).toString("base64url");
    if (fingerprints.has(key) && fingerprints.get(key) !== url) throw Error("Ambiguous Nordic article tariff URL fingerprint");
    fingerprints.set(key, url);
    slots.set(url, baseline.get(key) ?? (market === "no" ? norwegianArticleTicketAdditions.get(key) : market === "dk" ? danishArticleTicketAdditions.get(key) : undefined) ?? hash.readUInt32BE(12) % 24);
  }
  return slots;
}
