import { isDeepStrictEqual } from "node:util";
import { markets } from "../src/markets.ts";
import { sourceDiagnostic } from "./source-response.mjs";
import { reviewSlot, weeklyReviewSlots } from "./nordic-review-slots.mjs";

// A booking link or a national provider's course description does not establish
// which pool offers a course. Scope each reviewed statement to its exact venue,
// pool section and environment, even when several venues share a course page.
function matches(review, facility, section) {
  if (facility.id !== review.facilityId || section.id !== review.sectionId) return false;
  // A registered venue can move to a verified municipal page or gain a named
  // operator. Check the URL and operator together, including the original path.
  const operator = facility.operator ?? "";
  const matchesOriginal = section.website === review.website && operator === review.destination[1];
  const matchesAlternate = typeof review.alternateWebsite === "string" && review.alternateWebsite.startsWith("https://") &&
    section.website === review.alternateWebsite && operator === (review.alternateOperator ?? review.destination[1]);
  if (!matchesOriginal && !matchesAlternate) return false;
  const identity = [facility.name, operator, facility.municipalityCode ?? "", section.name,
    section.address ?? null, section.environment, Boolean(section.reservationOnly)];
  return identity.length === review.destination.length && identity.every((value, i) =>
    i === 1 || value === review.destination[i] || (i === 4 && typeof review.alternateAddress === "string" &&
      review.alternateAddress.trim() !== "" && value === review.alternateAddress));
}

function datesCover(review, today) {
  return review.checkedAt.slice(0, 10) <= today && (!review.validFrom || review.validFrom <= today) &&
    (!review.validTo || today <= review.validTo);
}

function owned(value, review) {
  return value?.available === (review.available ?? true) && value.source?.url === review.url && value.validTo === review.validTo &&
    Date.parse(value.source.checkedAt) >= Date.parse(review.checkedAt);
}

function sectionIndex(facilities) {
  return new Map(facilities.flatMap(f => f.sections.map(s => [s.id, { f, s }])));
}

// Keep the surrounding wording and website identity in the comparison. A
// programme can be cancelled or moved even when its original name survives.
function checkArticle(html, url, reviews, article) {
  const { digest, text } = article(html, url);
  if (reviews.some(review => digest !== review.digest || !text.includes(review.proof))) {
    throw new Error("Article changed. Review the venue, dates and visitor conditions.");
  }
}

export function reviewedFilterArticles(reviews, article, adapter) {
  const bySection = Map.groupBy(reviews, r => r.sectionId);
  const slots = new Map();
  for (const [market, rows] of Map.groupBy(reviews, r => r.market)) {
    slots.set(market, weeklyReviewSlots(rows.map(r => r.url)));
  }

  function pages(facility, section, today) {
    return (bySection.get(section.id) ?? []).filter(r => matches(r, facility, section) && datesCover(r, today))
      .map(r => ({ url: r.url, keys: [r.key], validTo: r.validTo }));
  }

  async function collect({ market, facilities, previous, seed, checkedAt, today, download, trySource, canStartSource }) {
    const pending = new Map();
    const slot = reviewSlot(checkedAt);
    let changed = false;
    for (const facility of facilities) for (const section of facility.sections) {
      for (const r of bySection.get(section.id) ?? []) {
        if (r.market !== market || !matches(r, facility, section) || !(Date.parse(r.checkedAt) <= Date.parse(checkedAt))) continue;
        const { key, url, validTo } = r;
        // An explicitly reviewed partial-access note is not a filter.
        // Preserve the operator's actionable warning without promoting
        // wheelchair access or changing another source's evidence date.
        if (r.noteOnly) {
          if (key !== "visitor" || market !== "se" || !datesCover(r,today) || !r.guidance || !r.linkTitle) continue;
          if (seed) {
            const target = seed.get(section.id);
            if (!target || !matches(r,target.f,target.s)) continue;
          }
          const visit = section.visit ?? {notes:[],links:[]};
          const notes = visit.notes ?? [], links = visit.links ?? [];
          const visitSource = section.sources?.visit;
          if (!notes.includes(r.guidance) || !links.some(l=>l.url===url)) {
            section.visit = {
              ...visit, notes:[...new Set([...notes,r.guidance])],
              links:links.some(l=>l.url===url)?links:[...links,{url,title:r.linkTitle}],
            };
            // Only own an otherwise empty visit record; never restamp
            // unrelated existing visitor information.
            if (!visitSource && !notes.length && section.sources)
              section.sources.visit={url,checkedAt:r.checkedAt};
            changed=true;
          }
          if (slots.get(market).get(url) !== slot || visitSource?.checkedAt === checkedAt) continue;
          if (!pending.has(url)) pending.set(url,[]);
          pending.get(url).push({section,review:r});
          continue;
        }
        const current = section.amenities[key];
        if (!datesCover(r, today)) {
          // A rebuilt section can still carry yesterday's last-known result.
          if (owned(current, r) && validTo && today > validTo) {
            section.amenities[key] = { available: null };
            changed = true;
          }
          continue;
        }
        if (seed) {
          const target = seed.get(section.id);
          if (!target || !matches(r, target.f, target.s)) continue;
        }
        // An explicitly re-reviewed source edition may replace its one exact
        // archived observation. All independently sourced or changed evidence
        // stays protected. The new timestamp is the authored real observation,
        // never the current collector time without a verified download.
        const ownsPredecessor = r.reviewedPredecessor !== undefined &&
          isDeepStrictEqual(current, r.reviewedPredecessor);
        if (current?.available != null && !owned(current, r) && !ownsPredecessor) continue;
        const prior = previous?.get(section.id)?.amenities?.[key];
        const available = r.available ?? true;
        // Only an expressly identified exact archived predecessor may be
        // superseded when its formerly reviewed boolean is corrected. A
        // differently sourced or more recently reviewed contrary value wins.
        const ownsPriorPredecessor = r.reviewedPredecessor !== undefined &&
          isDeepStrictEqual(prior, r.reviewedPredecessor);
        if (typeof prior?.available === "boolean" && prior.available !== available && !ownsPriorPredecessor) continue;
        if (!available && key === "babysim" && facility.babysim && (!facility.babysim.validTo || today <= facility.babysim.validTo)) continue;
        // A reviewed observation has its own check time. A successful hours
        // import, missing page or altered article cannot make it newer.
        const evidence = [current, prior].filter(item => owned(item, r))
          .map(item => item.source.checkedAt).filter(at => Date.parse(at) <= Date.parse(checkedAt))
          .sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? r.checkedAt;
        if (Date.parse(current?.source?.checkedAt) > Date.parse(checkedAt) ||
            Date.parse(prior?.source?.checkedAt) > Date.parse(checkedAt)) continue;
        if (!owned(current, r) || current.source.checkedAt !== evidence || current.guidance !== r.guidance) {
          section.amenities[key] = { available, source: { url, checkedAt: evidence },
            ...(validTo && { validTo }), ...(r.guidance && { guidance: r.guidance }) };
          changed = true;
        }
        if (slots.get(market).get(url) !== slot || evidence === checkedAt) continue;
        if (!pending.has(url)) pending.set(url, []);
        pending.get(url).push({ section, review: r });
      }
    }

    for (const [url, entries] of pending) {
      if (canStartSource && !canStartSource()) break;
      const label = [...new Set(entries.map(entry => entry.section.name))].join(", ") + " · " + url;
      const verified = await trySource(label, async () => {
        checkArticle(await download(url), url, entries.map(entry => entry.review), article);
        return true;
      });
      if (!verified) continue;
      for (const { section, review } of entries) {
        if (review.noteOnly) {
          if (section.sources?.visit?.url === url && section.visit?.notes?.length === 1 &&
              section.visit.notes[0] === review.guidance)
            section.sources.visit={url,checkedAt};
        } else section.amenities[review.key] = { ...section.amenities[review.key], source: { url, checkedAt } };
      }
      changed = true;
    }
    return changed;
  }

  function refreshSweden(facilities, previousSections, fetchOfficial, trySource, stamp, today) {
    return collect({ market: "se", facilities, previous: previousSections, download: fetchOfficial, trySource, checkedAt: stamp, today });
  }

  async function refreshNordic({ candidate, reviewedSeed, checkedAt, plan, canStartSource, sharedDownload, report }) {
    const { market, facilities } = candidate;
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: markets[market].zone }).format(new Date(checkedAt));
    if (plan) {
      for (const f of facilities) for (const s of f.sections) {
        for (const page of pages(f, s, today)) {
          plan(s.id, "filters", adapter, page.url, page.keys, page.validTo);
        }
      }
      return false;
    }
    if (!reviewedSeed || reviewedSeed.market !== market) return false;
    const trySource = async (label, action) => {
      try { return await action(); }
      catch (error) { report(label + " · " + sourceDiagnostic(error.message)); }
    };
    return collect({ market, facilities, seed: sectionIndex(reviewedSeed.facilities), checkedAt, today,
      download: sharedDownload, trySource, canStartSource });
  }

  return { pages, refreshSweden, refreshNordic };
}
