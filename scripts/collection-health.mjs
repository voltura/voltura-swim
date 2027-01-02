import {havsbadenWaterRoute163} from "./swedish-havsbaden-water163.mjs";
import {vasastanWaterRoute163} from "./swedish-vasastan-water163.mjs";
import {upperHouseDepthRoute163} from "./swedish-upperhouse-depth163.mjs";
import {smygehusGeometryRoute162} from "./swedish-smygehus-geometry162.mjs";
import {tanumAccessRoute162} from "./swedish-tanumstrand-access162.mjs";
import {hammarGeometryRoute162} from "./swedish-hammar-pool-geometry162.mjs";
import {vittangiGeometryRoute161} from "./swedish-vittangi-pool-geometry161.mjs";
import {strandangsGeometryRoute161} from "./swedish-strandangs-pool-geometry161.mjs";
import {parkenGeometryRoute161} from "./swedish-parken-pool-geometry161.mjs";
import {ramseleGeometryRoute159} from "./swedish-ramsele-pool-geometry159.mjs";
import {arvidsjaurGeometryRoute158} from "./swedish-arvidsjaur-pool-geometry158.mjs";
import {billingehusGeometryRoute155,vadstenaEntranceRoute155,lillhardalGeometryRoute155} from "./swedish-billingehus-vadstena-155.mjs";
import {sliteGeometryRoute154} from "./swedish-slite-pool-geometry-154.mjs";
import { satraBrunnRoutes } from "./swedish-satra-brunn-pool-access.mjs";
import { vastervikClubRoutes } from "./swedish-vastervik-club-amenities.mjs";
import { sharedBuildingCafeRoute } from "./swedish-shared-building-cafes.mjs";
import { arbraAccessRoute } from "./swedish-arbra-access.mjs";
import { naasDayGymRoute } from "./swedish-naas-day-gym.mjs";
import { harslovMainGeometryRoute } from "./swedish-harslov-main-geometry.mjs";
import { publicVisitorGuidanceRoute } from "./swedish-public-visitor-guidance.mjs";
import { kalkGroupRoute } from "./swedish-kalk-group-training.mjs";
import { existingWaterProvenanceRoute } from "./swedish-existing-water-provenance.mjs";
import { daftoMainGeometryRoute } from "./swedish-dafto-main-geometry.mjs";
import { partialOutdoorGeometryRoute } from "./swedish-partial-outdoor-geometry.mjs";
import { mossebergWaterRoute, snackvikenWaterRoute, snackvikenWaterReviewBy } from "./swedish-dated-spa-water.mjs";
import { vitaNetworkWaterRoute } from "./swedish-pool-network-water.mjs";
import { obieGeometryRoute } from "./swedish-reviewed-project-geometry.mjs";
import { askimCompetitionNoticeRoute } from "./askim-competition-notice.mjs";
import { kantarellGeometryRoute, tanumstrandGeometryRoute } from "./swedish-venue-geometry-followup.mjs";
import { campingMemberPoolRoute } from "./swedish-camping-member-pool.mjs";
import { ornskoldsvikProgrammeRoute } from "./swedish-ornskoldsvik-programmes.mjs";
import admissions from "../data/admission-sources.json" with { type: "json" };
import accessibility from "../data/accessibility-sources.json" with { type: "json" };
import { swedishAmenityPages } from "./swedish-amenity-article.mjs";
import {lannalodgeHoursPages} from "./swedish-lannalodge-130-hours.mjs";
import { swimOrganiserPages } from "./swim-organisers.mjs";
import { trampoolinSource } from "./trampoolin-application.mjs";
import { copperhillEntrance } from "./copperhill-adult-day-slots.mjs";
import { cloudSpaPublicPage } from "./cloud-spa-dated-sessions.mjs";
import { varbergColdBathPdf, varbergColdBathProject } from "./varberg-kallbadhus.mjs";
import { registeredSources } from "./registered-sources.mjs";
import { availability, fresh, hoursInPeriod, noticeApplies } from "../src/availability.ts";
import { markets } from "../src/markets.ts";
import { admissionVisible, amenityKeys, documentedAmenity, facilityProgrammeSource } from "../src/model.ts";
import venues from "../data/registered-venues.json" with { type: "json" };
import reviews from "../data/collection-reviews.json" with { type: "json" };

const registered = new Map(venues.map(v => [v.id, v]));
const increment = (counts, key) => { counts[key] = (counts[key] ?? 0) + 1; };

export function marketClock(market, now) {
  const format = new Intl.DateTimeFormat("en-CA", { timeZone: markets[market].zone,
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const parts = Object.fromEntries(format.formatToParts(now).map(p => [p.type, p.value]));
  return { date: [parts.year, parts.month, parts.day].join("-"), minute: Number(parts.hour) * 60 + Number(parts.minute) };
}

function status(f, sections, now, clock) {
  const result = availability(f, now, true, sections, { ...clock, localToday: clock.date });
  return result.entryUnknown ? "entryUnknown" : result.kind;
}

export async function collectionRoutes(catalogue, now, refresh) {
  const routes = new Map();
  function plan(id, field, adapter, url, keys, through) {
    if (!routes.has(id)) routes.set(id, []);
    routes.get(id).push({ field, adapter, url, keys, ...(through && {through}) });
  }
  if (!catalogue.market || catalogue.market === "se") {
    const today = marketClock("se",now).date;
    for (const f of catalogue.facilities) for (const s of f.sections) {
      for (const offer of admissions[s.id] ?? []) plan(s.id, "admission", "admission", offer.advertisedAt ?? offer.url);
      if (accessibility[s.id]) plan(s.id, "accessible", "reviewedAccessibility", accessibility[s.id].url);
      for (const page of swimOrganiserPages(f, s, today)) {
        plan(s.id, "filters", "swimOrganisers", page.url, page.keys, page.validTo);
      }
      for (const page of swedishAmenityPages(f, s, today)) {
        plan(s.id, "filters", "swedishAmenities", page.url, page.keys);
      }
      for(const page of lannalodgeHoursPages(f,s,today))plan(s.id,"hours","lannalodge130Hours",page.url,page.keys,page.validTo);
      const visitorGuidance=publicVisitorGuidanceRoute(f,s);
      if(visitorGuidance)plan(s.id,"visitor","publicVisitorGuidance",visitorGuidance);
      const askimNotice=askimCompetitionNoticeRoute(f,s,today);
      if(askimNotice)plan(s.id,"status","askimCompetitionNotice",askimNotice,undefined,"2027-01-15");
      const tanumPool=tanumstrandGeometryRoute(f,s);
      if(tanumPool)plan(s.id,"dimensions","tanumstrandPoolGeometry",tanumPool);
      const kantarellPool=kantarellGeometryRoute(f,s);
      if(kantarellPool)plan(s.id,"dimensions","kantarellPoolGeometry",kantarellPool);
      const obiePool=obieGeometryRoute(f,s);
      if(obiePool)plan(s.id,"dimensions","obieCompletedProjectGeometry",obiePool);
      const partialOutdoor=partialOutdoorGeometryRoute(f,s);
      if(partialOutdoor)plan(s.id,"dimensions","partialOutdoorCompletedGeometry",partialOutdoor);
      const harslovMain=harslovMainGeometryRoute(f,s);
      if(harslovMain)plan(s.id,"dimensions","harslovAdoptedPlanGeometry",harslovMain);
      const daftoMain=daftoMainGeometryRoute(f,s);
      if(daftoMain)plan(s.id,"dimensions","daftoCompletedMainGeometry",daftoMain);
      for(const club of vastervikClubRoutes(f,s))plan(s.id,"filters","vastervikClubCurrentAmenities",club.url,[club.key]);
      const satra=satraBrunnRoutes(f,s);
      if(satra){plan(s.id,"dimensions","satraBrunnDocumentedWarmPool",satra.measurement);plan(s.id,"filters","satraBrunnCurrentBathAccess",satra.accessible,["accessible"]);}
      const buildingCafe=sharedBuildingCafeRoute(f,s);
      if(buildingCafe)plan(s.id,"filters","sharedBuildingPublicCafe",buildingCafe,["cafe"]);
      const arbraAccess=arbraAccessRoute(f,s,today);
      if(arbraAccess)plan(s.id,"filters","arbraRegionalAndCompletedAccess",arbraAccess,["accessible"],"2027-08-31");
      const naasGym=naasDayGymRoute(f,s);
      if(naasGym)plan(s.id,"filters","naasDayPackageOutdoorGym",naasGym,["gym"]);
      const kalkGroup=kalkGroupRoute(f,s);
      if(kalkGroup)plan(s.id,"filters","kalkSeparateGroupTraining",kalkGroup,["classes"]);
      const existingWater=existingWaterProvenanceRoute(f,s);
      if(existingWater)plan(s.id,"temperature","verifiedExistingPoolWater",existingWater);
      const vitaWater=vitaNetworkWaterRoute(f,s);
      if(vitaWater)plan(s.id,"temperature","vitaNetworkWater",vitaWater);
      const snackvikenWater=snackvikenWaterRoute(f,s,today);
      if(snackvikenWater)plan(s.id,"temperature","snackvikenDatedWater",snackvikenWater,undefined,snackvikenWaterReviewBy);
      const mossebergWater=mossebergWaterRoute(f,s);
      if(mossebergWater)plan(s.id,"temperature","mossebergPublicPoolWater",mossebergWater);
      const sliteGeometry=sliteGeometryRoute154(f,s,today);
      if(sliteGeometry)plan(s.id,"dimensions","sliteOwnerQuestionnaireGeometry154",sliteGeometry,undefined,"2027-12-31");
      const billingGeometry=billingehusGeometryRoute155(f,s,today);
      if(billingGeometry)plan(s.id,"dimensions","billingehusCompletedOutdoorPair155",billingGeometry,undefined,"2027-12-31");
      const havsbadenWater=havsbadenWaterRoute163(f,s,today);
      if(havsbadenWater)plan(s.id,"temperature","havsbadenYearRoundOutdoorWater163",havsbadenWater,undefined,"2027-06-30");
      const vasastanWater=vasastanWaterRoute163(f,s,today);
      if(vasastanWater)plan(s.id,"temperature","vasastanCompletedWater163",vasastanWater,undefined,"2027-06-30");
      const upperHouseDepth=upperHouseDepthRoute163(f,s,today);
      if(upperHouseDepth)plan(s.id,"dimensions","upperHouseExactDepthOnly163",upperHouseDepth,undefined,"2027-12-31");
      const smygehusGeometry=smygehusGeometryRoute162(f,s,today);
      if(smygehusGeometry)plan(s.id,"dimensions","smygehusOriginalIndoorGeometry162",smygehusGeometry,undefined,"2027-12-31");
      const tanumAccess=tanumAccessRoute162(f,s,today);
      if(tanumAccess)plan(s.id,"filters","tanumDocumentedWarmPoolRamp162",tanumAccess,["accessible"],"2027-08-31");
      const hammarGeometry=hammarGeometryRoute162(f,s,today);
      if(hammarGeometry)plan(s.id,"dimensions","hammarDocumentedIndoorLength162",hammarGeometry,undefined,"2027-12-31");
      const vittangiGeometry=vittangiGeometryRoute161(f,s,today);
      if(vittangiGeometry)plan(s.id,"dimensions","vittangiDocumentedIndoorLength161",vittangiGeometry,undefined,"2027-12-31");
      const strandangsGeometry=strandangsGeometryRoute161(f,s,today);
      if(strandangsGeometry)plan(s.id,"dimensions","strandangsDocumentedOutdoorLength161",strandangsGeometry,undefined,"2027-12-31");
      const parkenGeometry=parkenGeometryRoute161(f,s,today);
      if(parkenGeometry)plan(s.id,"dimensions","parkenDocumentedOutdoorLength161",parkenGeometry,undefined,"2027-12-31");
      const ramseleGeometry=ramseleGeometryRoute159(f,s,today);
      if(ramseleGeometry)plan(s.id,"dimensions","ramseleDocumentedOutdoorLength159",ramseleGeometry,undefined,"2027-12-31");
      const arvidsjaurGeometry=arvidsjaurGeometryRoute158(f,s,today);
      if(arvidsjaurGeometry)plan(s.id,"dimensions","arvidsjaurDocumentedOutdoorLength158",arvidsjaurGeometry,undefined,"2027-12-31");
      const lillhardalGeometry=lillhardalGeometryRoute155(f,s,today);
      if(lillhardalGeometry)plan(s.id,"dimensions","lillhardalLocallyDocumentedLength155",lillhardalGeometry,undefined,"2027-12-31");
      const vadstenaEntrance=vadstenaEntranceRoute155(f,s,today);
      if(vadstenaEntrance)plan(s.id,"visitor","vadstenaExactSpaEntrance155",vadstenaEntrance,undefined,"2027-12-31");
      const campingPool=campingMemberPoolRoute(f,s);
      if(campingPool)plan(s.id,"dimensions","campingMemberPool",campingPool);
      const programme = ornskoldsvikProgrammeRoute(f,s);
      if(programme) plan(s.id,"filters","ornskoldsvikPublicProgramme",programme.url,programme.keys);
      const v = registered.get(s.id);
      if (v) {
        const {hours:url, facts} = registeredSources(v);
        const family = trampoolinSource(f);
        if (family) plan(s.id, "hours", "trampoolin", family);
        // These registered facts-only entries run dedicated, scope-checked
        // booking/edition collectors after the main venue import.
        if (s.id === "copperhill-level-spa") plan(s.id, "hours", "copperhillAdultDaySlots", copperhillEntrance);
        if (s.id === "hotell-ostersund-cloud-spa") plan(s.id, "hours", "cloudSpaDatedSessions", cloudSpaPublicPage);
        // The exact Lilla Sauna facts-only route also publishes its explicitly
        // recurring private sauna booking envelope (not public swim hours).
        if (f.id === "lilla-sauna-sodermalm" && s.id === f.id && v.url === "https://lillasauna.se/bastu-stockholm")
          plan(s.id, "hours", "lillaPrivateSaunaBookingWindow", v.url);
        if (f.id === "kramforsviken-bastu" && s.id === f.id && v.url === "https://kramforsviken.se/aktiviteter/")
          plan(s.id, "hours", "kramforsvikenPrivateSaunaBlocks", v.url);
        if (s.id === "varbergs-kallbadhus") {
          if (today <= "2026-12-31") plan(s.id, "hours", "varbergColdBathEdition", varbergColdBathPdf, undefined, "2026-12-31");
          if (today <= "2027-03-31") plan(s.id, "status", "varbergColdBathEdition", varbergColdBathProject);
        }
        const kind = v.format === "factsOnly" ? "facts" : ["seasonNotice", "summer"].includes(v.format) ? "status" : "venue";
        const adapter = v.format ?? "registered";
        plan(s.id, kind, adapter, url);
        if (facts !== url) plan(s.id, "facts", adapter, facts);
        if (v.exceptionsUrl) plan(s.id, "exceptions", adapter, v.exceptionsUrl);
        if (v.hoursCalendarUrl) plan(s.id, "calendar", adapter, v.hoursCalendarUrl);
        if (v.hoursWordPress) plan(s.id, "hoursSupplement", adapter, v.hoursWordPress);
        if (v.contactUrl) plan(s.id, "contact", adapter, v.contactUrl);
        for (const page of v.visitPages ?? []) {
          if (!page.validTo || page.validTo >= today) plan(s.id, "visitor", adapter, page.url);
        }
        for (const page of [...v.amenitiesPages ?? [], ...v.amenitiesPage ? [v.amenitiesPage] : []]) {
          plan(s.id, "filters", "registered", page.url, page.keys);
        }
      } else if (["Medley", "Stockholms stad"].includes(f.operator)) {
        plan(s.id, "venue", f.operator, s.sources.hours.url);
      }
    }
  } else {
    const refreshNordicCatalogue = refresh ?? (await import("./prepare-nordic-catalogue.mjs")).refreshNordicCatalogue;
    const unexpected = () => { throw new Error("Network access during collector planning"); };
    await refreshNordicCatalogue(catalogue, { plan, now, canStartSource: unexpected,
      download: unexpected, fetchImpl: unexpected, norwegianBrowser: unexpected });
  }
  return routes;
}

function gap(s, now, date) {
  const swim = s.hours.filter(g => g.kind === "swim");
  if (s.closure && noticeApplies(s.closure, date)) return "verify-closure";
  if (!swim.length) return "missing-programme";
  if (!swim.some(g => hoursInPeriod(g, date))) return "outside-period";
  // Copperhill's verified optional external offers intentionally do not
  // establish walk-up opening hours. Do not mark the fresh dated offer
  // collector broken solely because the broad venue timetable is unknown.
  if (s.id === "copperhill-level-spa" && swim.some(g => hoursInPeriod(g,date) &&
      g.facilityOnly && g.source.url === copperhillEntrance && fresh(g.source, now) &&
      g.week.some(windows => windows?.some(i => i.publicBookable)))) return "review-access-and-exceptions";
  if (!fresh(s.sources.hours, now) || !swim.some(g => hoursInPeriod(g,date) && fresh(g.source, now))) return "stale-evidence";
  if ((s.statusRequired || s.outdoorStatusRequired) && !fresh(s.sources.status, now)) return "missing-status";
  if (s.outdoorStatusRequired && !s.statusRequired && !fresh(s.sources.directory, now)) return "missing-directory";
  return s.reservationOnly ? "verify-public-booking" : "review-access-and-exceptions";
}

// Count documented features, independent of temporary closures. An activity
// covering the whole venue identifies a section only at a single-section venue.
export function recordedAmenity(f, s, key, date) {
  const programme = f.sections.length === 1 && facilityProgrammeSource(f, key, date);
  if (programme) return { available: true, source: programme };
  const entry = documentedAmenity(s, key, date);
  if (entry.source) return entry;
  if (key === "divingTower" && !s.amenities[key] && entry.available) {
    return { ...entry, source: s.sources?.facts };
  }
  if (key === "accessible" && s.sources?.accessibility) return { ...entry, source: s.sources.accessibility };
  return entry;
}

function fields(f, s, date, now) {
  const values = {};
  const add = (key, known, source) => {
    values[key] = { known, url: source?.url, checkedAt: source?.checkedAt };
  };
  const scopedBookingSource = s.id === "copperhill-level-spa" && !s.sources.hours.checkedAt
    ? s.hours.filter(g => g.kind === "swim" && g.facilityOnly && g.source.url === copperhillEntrance &&
      g.week.some(windows => windows?.some(i => i.publicBookable))).map(g => g.source)
      .sort((a,b) => b.checkedAt.localeCompare(a.checkedAt))[0] : undefined;
  add("hours", s.hours.some(g => g.kind === "swim"), scopedBookingSource ?? s.sources.hours);
  add("status", Boolean(s.sources.status?.checkedAt), s.sources.status);
  const prices = s.admission?.filter(a => a.prices?.length);
  const visible = prices?.find(source => admissionVisible(source, now));
  add("admission", Boolean(prices?.length), visible ?? prices?.[0]);
  values.admission.visible = Boolean(visible);
  add("dimensions", s.pools.some(p => (p.swimLength ?? p.length) > 0), s.sources.poolMeasurements ?? s.sources.facts);
  const pool = s.pools.find(p => p.temperatureSource || p.temperatureMinimumSource);
  add("temperature", Boolean(pool), pool?.temperatureSource ?? pool?.temperatureMinimumSource);
  add("visitor", Boolean(s.visit?.notes?.length), s.sources.visit);
  add("spa", Boolean(s.spaSource), s.spaSource && s.sources.spa?.url !== s.spaSource
    ? { url:s.spaSource } : s.sources.spa);
  for (const key of amenityKeys) {
    const a = recordedAmenity(f, s, key, date);
    add(key, typeof a?.available === "boolean", a?.source ?? s.sources.amenities);
    values[key].available = a?.available ?? null;
  }
  return values;
}

// A later published programme can already cover the end of the current
// one. Only flag the last dated programme, or an earlier adapter limit.
export function reviewWindow(groups, evidence, today) {
  const swim = groups.filter(group => group.kind === "swim");
  const last = swim.length && swim.every(group => group.validTo)
    ? swim.map(group => group.validTo).sort().at(-1) : undefined;
  const dates = [evidence.reviewBy, last].filter(date => date && date >= today).sort();
  const date = dates[0];
  if (!date || Date.parse(date) - Date.parse(today) > 30 * 86400000) return;
  return {date, reason:date === evidence.reviewBy ? "Source review" : "Last programme ends"};
}

export async function collectionHealth(catalogue, now = new Date(), previous, refresh) {
  const market = catalogue.market ?? "se";
  const clock = marketClock(market, now);
  const routes = await collectionRoutes(catalogue, now, refresh);
  const prior = new Map(previous?.facilities.map(f => [f.id, f]));
  const summary = { market, at: now.toISOString(), generatedAt: catalogue.generatedAt, facilities: catalogue.facilities.length,
    filters: Object.fromEntries(amenityKeys.map(key => [key, { yes:0, no:0, unknown:0, gained:0, lost:0, changed:0 }])),
    manualHours: [], sections: 0, upcoming: [], hoursWithoutRoute: [], newHoursWithoutRoute: [], maintenance: {}, statuses: {}, knownFields: {}, reasons: {}, gained: [], lost: [], added: [], removed: [] };
  const registry = [], queue = [], groups = new Map();
  for (const f of catalogue.facilities) {
    const current = status(f, f.sections, now, clock);
    increment(summary.statuses, current);
    const old = prior.get(f.id);
    prior.delete(f.id);
    if (previous && !old) summary.added.push(f.id);
    if (old) {
      const was = status(old, old.sections, now, clock);
      if (was === "unconfirmed" && current !== was) summary.gained.push(f.id);
      if (was !== "unconfirmed" && current === "unconfirmed") summary.lost.push(f.id);
    }
    for (const s of f.sections) {
      summary.sections++;
      const sources = routes.get(s.id) ?? [];
      const route = sources.find(r => ["hours","venue"].includes(r.field));
      const result = status(f, [s], now, clock);
      const reason = result === "unconfirmed" ? gap(s, now, clock.date) : undefined;
      const evidence = fields(f, s, clock.date, now);
      for (const [field, value] of Object.entries(evidence)) {
        const manual = reviews.find(r => r.market === market && r.section === s.id && r.field === field && r.url === value.url);
        const handles = r => r.field === field || r.keys?.includes(field);
        const handler = sources.find(r => r.url === value.url && handles(r)) ?? sources.find(handles);
        if (handler) {
          value.mode = "scheduled";
          value.adapter = handler.adapter;
          if (handler.through) value.reviewBy = handler.through;
        } else if (manual) {
          value.mode = manual.mode;
          value.reviewBy = manual.reviewBy;
          value.reason = manual.reason;
        } else value.mode = field === "hours" && route ? "venue-handler" : "unclassified";
        if (value.known) increment(summary.knownFields, field);
      }
      const previousSection = old?.sections.find(item => item.id === s.id);
      for (const key of amenityKeys) {
        const counts = summary.filters[key];
        const answer = evidence[key].available;
        counts[answer === null ? "unknown" : answer ? "yes" : "no"]++;
        if (!previousSection) continue;
        const before = recordedAmenity(old, previousSection, key, clock.date).available;
        if (before !== answer) counts[before === null ? "gained" : answer === null ? "lost" : "changed"]++;
      }
      if (!route && evidence.hours.known && evidence.hours.reason) {
        const {mode, reviewBy, reason} = evidence.hours;
        summary.manualHours.push({section:s.id, mode, reviewBy, overdue:reviewBy < clock.date, reason});
      }
      increment(summary.maintenance, evidence.hours.mode);
      const review = reviewWindow(s.hours, evidence.hours, clock.date);
      if (review) summary.upcoming.push({...review, name:f.name, section:s.id});
      if (evidence.hours.known && !route && evidence.hours.mode === "unclassified") {
        summary.hoursWithoutRoute.push(s.id);
        if (previous && !previousSection?.hours.some(g => g.kind === "swim")) summary.newHoursWithoutRoute.push(s.id);
      }
      const row = { market, facility: f.id, name: f.name, section: s.id, status: result, reason,
        reservationOnly: Boolean(s.reservationOnly), outdoor: s.environment === "outdoor",
        sources, evidence, expires: s.hours.filter(g => g.kind === "swim" && g.validTo).map(g => g.validTo).sort() };
      registry.push(row);
      if (reason) increment(summary.reasons, reason);
      const add = (priority, field, action, url) => {
        const group = url || s.website || s.sources.hours.url || "";
        if (field === "hours") groups.set(group, (groups.get(group) ?? 0) + 1);
        queue.push({ priority, market, facility: f.id, name: f.name, section: s.id, field, action,
          url: group, checkedAt: evidence[field]?.checkedAt, mode: evidence[field]?.mode, reviewReason: evidence[field]?.reason, reviewBy: evidence[field]?.reviewBy,
          adapter: evidence[field]?.adapter ?? (field === "hours" ? route?.adapter : undefined), reservationOnly: row.reservationOnly });
      };
      if (reason || (!route && evidence.hours.known)) {
        const action = evidence.hours.mode === "manual" ? "manual-review" : reason ?? "review-refresh-route";
        const priority = evidence.hours.reviewBy < clock.date ? 1 : reason === "stale-evidence" ? (route ? 1 : 2) :
          !route && evidence.hours.known ? 2 : row.reservationOnly || row.outdoor ? 4 : 3;
        add(priority, "hours", action, route?.url ?? s.sources.hours.url);
      }
      if (evidence.admission.known && !evidence.admission.visible) {
        add(2, "admission", "stale-evidence", evidence.admission.url);
      }
      for (const key of ["admission", "dimensions", "temperature", "visitor", ...amenityKeys]) {
        if (!evidence[key].known) {
          const source = sources.find(r => r.field === key || r.keys?.includes(key));
          add(source && amenityKeys.includes(key) ? 2 : 5, key, "research", source?.url ?? s.website);
        }
      }
    }
  }
  summary.removed = [...prior.keys()];
  summary.upcoming.sort((a,b) => a.date.localeCompare(b.date));
  queue.sort((a,b) => a.priority - b.priority || (groups.get(b.url) ?? 0) - (groups.get(a.url) ?? 0) ||
    a.url.localeCompare(b.url) || a.section.localeCompare(b.section));
  return { summary, registry, queue };
}
