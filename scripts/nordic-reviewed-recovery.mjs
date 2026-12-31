import { createHash } from "node:crypto";
import { danishMidnightRecovery } from "./danish-midnight-recovery.mjs";
import { admissionVisible, amenityKeys, documentedAmenity, facilityProgrammeSource } from "../src/model.ts";
import { markets } from "../src/markets.ts";
import { nordicReviewedArticles, applyNordicReviewedArticle, norwegianNewYearOpportunity } from "./nordic-reviewed-articles.mjs";
import { recordNordicPoolReview } from "./nordic-reviewed-pools.mjs";
import { recordNordicTicket } from "./nordic-reviewed-tickets.mjs";
import { recordNordicVisitorFacts } from "./nordic-reviewed-visitor-facts.mjs";
import { validateMarketCatalogue } from "./market-catalogue.mjs";
import { fetchSourceResponse, readSourceResponse, sourceDiagnostic } from "./source-response.mjs";

const marketsInScope = new Set(["ax", "dk", "no", "is"]);
const slotMs = 30 * 60_000;
const slots = 12; // At most one extra ordinary request per exact source per six hours.
export const REVIEWED_RECOVERY_LIMIT = 3;
export const REVIEWED_RECOVERY_MS = 15_000;
const requestMs = 4_000;

function known(facility, section, field, now, date) {
  if (field === "admission") return Boolean(section.admission?.some(offer => offer.prices?.length && admissionVisible(offer, now)));
  if (field === "dimensions") return section.pools.some(pool => (pool.swimLength ?? pool.length) > 0);
  if (field === "temperature") return section.pools.some(pool => pool.temperatureSource || pool.temperatureMinimumSource);
  if (field === "visitor") return Boolean(section.visit?.notes?.length);
  if (!amenityKeys.includes(field)) return true;
  return Boolean(facility.sections.length === 1 && facilityProgrammeSource(facility, field, date)) ||
    typeof documentedAmenity(section, field, date).available === "boolean";
}

function missing(facility, section, page, now, date) {
  return page.keys.filter(key => !known(facility, section, key, now, date));
}

function prospectiveFields(facility, section, page, now, date, checkedAt) {
  const unknown = missing(facility, section, page, now, date);
  if (!unknown.length) return [];
  // A private draft is solely an eligibility check: only a fetched current
  // article matching all exact section/edition proofs may publish anything.
  const draft = structuredClone(section);
  const source = {url:page.url, checkedAt};
  for (const rule of page.rules) {
    if (rule.pools) recordNordicPoolReview(draft, rule, source, true);
    else if (rule.offer) recordNordicTicket(draft, rule, source, true);
    else recordNordicVisitorFacts(draft, rule, source, true);
  }
  return unknown.filter(key => known(facility, draft, key, now, date));
}

export function reviewedRecoveryGroups(candidate, checkedAt, limit = REVIEWED_RECOVERY_LIMIT) {
  if (!marketsInScope.has(candidate.market)) return [];
  const at = Date.parse(checkedAt);
  if (!Number.isFinite(at)) return [];
  const now = new Date(at);
  const date = new Intl.DateTimeFormat("en-CA", { timeZone:markets[candidate.market].zone }).format(now);
  const absolute = Math.floor(at / slotMs);
  const currentSlot = absolute % slots;
  const groups = new Map();
  const priority = new Set();
  for (const [index, facility] of candidate.facilities.entries()) {
    for (const page of nordicReviewedArticles(candidate.market, facility, checkedAt, true)) {
      // Only ordinary HTML: no extra PDF, browser, API or booking request.
      if (page.readDocument || page.slot === absolute % page.interval) continue;
      const hash = createHash("sha256").update(page.url).digest().readUInt16BE();
      const section = facility.sections.find(item => item.id === page.sectionId);
      if (candidate.market==="no" && norwegianNewYearOpportunity(facility,section,page,checkedAt)) continue;
      const early = danishMidnightRecovery(candidate.market, section, page, checkedAt);
      if (!early && hash % slots !== currentSlot) continue;
      let fields;
      try { fields = prospectiveFields(facility, section, page, now, date, checkedAt); }
      catch { continue; }
      if (!fields.length) continue;
      if (early && fields.includes("admission")) priority.add(page.url);
      else if (hash % slots !== currentSlot) continue;
      const group = groups.get(page.url) ?? {url:page.url, entries:[], count:0};
      group.entries.push({index, page, fields});
      group.count += fields.length;
      groups.set(page.url, group);
    }
  }
  // Prefer higher yield, and rotate equal-yield candidates so repeated
  // failing pages cannot permanently starve another source in the slot.
  const period = Math.floor(absolute / slots);
  const rank = group => createHash("sha256").update(period + "\n" + group.url).digest().readUInt32BE();
  return [...groups.values()].sort((a,b) => Number(priority.has(b.url))-Number(priority.has(a.url)) || b.count-a.count || rank(a)-rank(b)).slice(0, Math.max(0,Math.min(limit,REVIEWED_RECOVERY_LIMIT)));
}

async function ordinaryHtml(url, timeout, fetchImpl) {
  const response = await fetchSourceResponse(url, {signal:AbortSignal.timeout(timeout),headers:{accept:"text/html"}},
    (destination, options) => {
      if (destination.href !== url) throw Error("Unexpected recovery redirect");
      return fetchImpl(destination.href, options);
    });
  if (!response.ok || response.url !== url || response.redirected ||
      !/^text\/html\b/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw Error("HTTP " + response.status);
  }
  return readSourceResponse(response, "html");
}

export async function recoverReviewedArticles(candidate, {checkedAt, canStartSource, sourceDeadline, fetchImpl, priorPage, report, readPage=ordinaryHtml}) {
  if (!marketsInScope.has(candidate.market) || !canStartSource()) return 0;
  // Recovery is last, never consumes time reserved for normal hours, and
  // never starts a new request past either its own budget or the run's.
  const until = Math.min(sourceDeadline, performance.now()+REVIEWED_RECOVERY_MS);
  const now = new Date(checkedAt);
  const date = new Intl.DateTimeFormat("en-CA", {timeZone:markets[candidate.market].zone}).format(now);
  let recovered=0;
  for (const group of reviewedRecoveryGroups(candidate,checkedAt)) {
    if (!canStartSource() || performance.now() >= until) break;
    let html;
    try {
      html = await priorPage(group.url);
      if (html === undefined) {
        const timeout = Math.min(requestMs, Math.floor(until-performance.now()));
        if (timeout <= 0 || !canStartSource()) break;
        html = await readPage(group.url,timeout,fetchImpl);
      }
    } catch (error) {
      report("Reviewed article recovery · " + sourceDiagnostic(group.url) + " · " + sourceDiagnostic(error.message));
      continue;
    }
    if (!canStartSource() || performance.now() >= until || typeof html !== "string" || !html.trim()) break;
    for (const {index,page} of group.entries) {
      if (!canStartSource() || performance.now() >= until) break;
      const current=candidate.facilities[index], original=current.sections.find(s=>s.id===page.sectionId);
      const unknown=missing(current,original,page,now,date);
      if (!unknown.length) continue;
      const draft=structuredClone(current), section=draft.sections.find(s=>s.id===page.sectionId);
      try {
        applyNordicReviewedArticle(page,section,html,checkedAt);
        const count=unknown.filter(field=>known(draft,section,field,now,date)).length;
        if (!count) continue;
        validateMarketCatalogue(candidate.market,{...candidate,cardThumbnails:undefined,facilities:[draft]});
        candidate.facilities[index]=draft;
        candidate.generatedAt=checkedAt;
        recovered+=count;
      } catch (error) {
        report("Reviewed article recovery · " + current.id + " · " + sourceDiagnostic(group.url) + " · " + sourceDiagnostic(error.message));
      }
    }
  }
  return recovered;
}
