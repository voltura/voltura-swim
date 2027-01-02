import {bookVisitHost, sourceDownloadGroup} from "./source-response.mjs";

// These ordinary admission formats always perform the same plain text GET
// in their active period. No conditional, advertised-at, calendar, POST,
// rendered or alternate-source requests are speculative. Only destinations
// present in the last published catalogue qualify.
const plainBookingFormats = new Set(["bookVisit", "bookVisitLink"]);
export function activeBookingPrefetchUrls(previousSections, rules, today) {
  const urls = new Set();
  for (const [sectionId, sectionRules] of Object.entries(rules)) {
    if (!previousSections.has(sectionId)) continue;
    for (const rule of sectionRules) {
      if (!plainBookingFormats.has(rule.format) || rule.advertisedAt || rule.calendarYear ||
          rule.validFrom && today < rule.validFrom || rule.validTo && today > rule.validTo) continue;
      let source;
      try { source = new URL(rule.url); } catch { continue; }
      if (source.protocol !== "https:" || source.port || source.username || source.password ||
          sourceDownloadGroup(source) !== bookVisitHost) continue;
      source.hash = "";
      urls.add(source.href);
    }
  }
  return [...urls];
}

// A speculative admission read can only use an otherwise available slot;
// ordinary pending reads keep precedence. Both share the *same* origin
// cap and provider pacing, including Retry-After.
export function nextSourceDownloadIndex(pending, hostDownloads) {
  const eligible = ({host}) => (hostDownloads.get(host) ?? 0) < (host === bookVisitHost ? 1 : 5);
  const normal = pending.findIndex(job => !job.background && eligible(job));
  return normal < 0 ? pending.findIndex(eligible) : normal;
}
