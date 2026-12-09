// Iceland closure records — reviewed, NOT parsers.
//
// These two venues are closed, so there are no hours to parse and no
// adapter emits a timetable for them. A closure record tells the catalogue
// to mark the venue closed (with its source) instead of leaving stale
// hours in place. Do NOT convert either record into a hours parser.
//
// Bjórböðin (Mývatn beer spa):
//   Operator site bjorbodin.is says the spa is "temporarily closed".
//   The business was sold in December 2025 to Karl Sigfússon
//   (akureyri.net, 20 Dec 2025); the hours still shown on bjorbodin.is
//   are stale pre-sale content. The Visit Akureyri Summer 2026 brochure
//   lists the spa as closed for the season. No reopening date anywhere.
//   Do NOT publish hours for this venue until the operator publishes new
//   ones after reopening.
// Reykholtslaug (Bláskógabyggð):
//   Pool + gym closed for renovation (blaskogabyggd.is); the sports hall
//   stays open. No reopening date published. Re-check the operator page
//   before relying on the closure in a later edition.
//
// Both records are validated (shape + known slugs) by
// tests/iceland-closures.test.mjs. The catalogue wiring step maps a slug
// to its catalogue venue id; these slugs are operator slugs, not
// catalogue ids. Each record carries a reviewBy date (the end of the
// reviewed edition, 2027-01-31): a closure with no expiry would go
// stale silently if the venue reopened, so validation throws once
// the review date has passed and the record must be re-checked.

export const icelandClosures = [
  {
    slug: "bjorbodin",
    name: "Bjórböðin",
    status: "closed",
    reason: "Temporarily closed after sale (Dec 2025); hours on bjorbodin.is are stale pre-sale content.",
    reopening: null,
    sources: [
      { url: "https://bjorbodin.is/", note: "Operator site: temporarily closed" },
      { url: "https://akureyri.net/", note: "Sold Dec 2025 to Karl Sigfússon (20 Dec 2025)" },
      { url: "https://www.visitakureyri.is/", note: "Visit Akureyri Summer 2026 brochure: closed for the season" },
    ],
    checkedAt: "2026-12-08",
    reviewBy: "2027-01-31",
  },
  {
    slug: "reykholtslaug",
    name: "Reykholtslaug",
    status: "closed",
    reason: "Pool and gym closed for renovation; sports hall open.",
    reopening: null,
    sources: [
      { url: "https://www.blaskogabyggd.is/", note: "Operator page: pool + gym closed for renovation" },
    ],
    checkedAt: "2026-12-08",
    reviewBy: "2027-01-31",
  },
];

export const isIcelandClosure = slug => icelandClosures.some(record => record.slug === slug);

export function validateIcelandClosures(records = icelandClosures, today = new Date().toISOString().slice(0, 10)) {
  if (!Array.isArray(records) || records.length === 0) throw new Error("Iceland closures must be a non-empty array");
  const slugs = new Set();
  for (const record of records) {
    if (typeof record.slug !== "string" || !record.slug) throw new Error("Iceland closure record missing slug");
    if (slugs.has(record.slug)) throw new Error("Duplicate Iceland closure slug: " + record.slug);
    slugs.add(record.slug);
    if (record.status !== "closed") throw new Error(`Iceland closure ${record.slug} has status ${record.status}`);
    if (!record.reason) throw new Error(`Iceland closure ${record.slug} missing reason`);
    if (!Array.isArray(record.sources) || record.sources.length === 0) {
      throw new Error(`Iceland closure ${record.slug} has no sources`);
    }
    for (const source of record.sources) {
      if (!source.url.startsWith("https://")) throw new Error(`Iceland closure ${record.slug} has a non-HTTPS source`);
      if (!source.note) throw new Error(`Iceland closure ${record.slug} source missing note`);
    }
    if (record.reopening !== null) throw new Error(`Iceland closure ${record.slug} claims a reopening date — re-verify`);
    if (!/^\d{4}-\d{2}-\d{2}$/u.test(record.checkedAt)) throw new Error(`Iceland closure ${record.slug} has no checkedAt date`);
    if (!/^\d{4}-\d{2}-\d{2}$/u.test(record.reviewBy ?? "")) throw new Error(`Iceland closure ${record.slug} has no reviewBy date`);
    if (record.reviewBy < record.checkedAt) throw new Error(`Iceland closure ${record.slug} reviewBy is before checkedAt`);
    if (today > record.reviewBy) throw new Error(`Iceland closure ${record.slug} is past its reviewBy date — re-check before relying on it`);
  }
  return records;
}
