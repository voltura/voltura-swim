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
