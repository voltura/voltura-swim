import { isDeepStrictEqual } from "node:util";
import { finnishTicketDocuments } from "./fi-ticket-documents.mjs";
import { finnishTicketPages, finnishTicketMigrationAge } from "./fi-ticket-pages.mjs";
import { finnishDirectMunicipalAdmissionSource, finnishPlainAdmissionSource } from "./fi-browser-source.mjs";

const halfHourMs = 30 * 60 * 1000;
const recoveryAgeMs = 18 * 60 * 60 * 1000;
export const FI_ADMISSION_RECOVERY_LIMIT = 8;
export const FI_ADMISSION_RECOVERY_MS = 45_000;
const specialReaders = new Set(["fi-uunisauna-karkkila","fi-virkistysuimala-puikkari"]);

export const finnishAdmissionAttemptKey = (adapter, page) => JSON.stringify([adapter, page.sectionId, page.url]);

function existingProof(section, adapter, page, checkedAt) {
  const { item } = page;
  const entries = (section.admission ?? []).filter(row => row.url === page.url);
  if (!entries.length || entries.some(row => !row.prices?.length ||
      !Number.isFinite(Date.parse(row.checkedAt)) || Date.parse(row.checkedAt) > Date.parse(checkedAt))) return;
  const values = entries.map(({url: _url, checkedAt: _timestamp, ...row}) => row);
  // Recover only an existing, fully owned offer: exact content, same URL.
  // New products, partial ownership and documentary migrations remain
  // the normal scheduled collector's responsibility.
  const matches = adapter === "finnishTicketDocument" ? isDeepStrictEqual(values, [item.offer]) :
    isDeepStrictEqual(values, item.updated ?? item.offers) || isDeepStrictEqual(values, item.offers);
  if (!matches) return;
  return Math.min(...entries.map(row => Date.parse(row.checkedAt)));
}

export function finnishAdmissionRecoveryGroups(candidate, checkedAt, limit = FI_ADMISSION_RECOVERY_LIMIT) {
  if (candidate.market !== "fi" || !Number.isFinite(Date.parse(checkedAt)) || limit <= 0) return [];
  const groups = new Map();
  const custom = new Map();
  for (const [index, facility] of candidate.facilities.entries()) {
    if (specialReaders.has(facility.id)) continue;
    const pages = [
      ...finnishTicketDocuments("fi", facility, checkedAt, true).map(page => ({page, adapter:"finnishTicketDocument"})),
      ...finnishTicketPages("fi", facility, checkedAt, true).map(page => ({page, adapter:"finnishTicket"})),
    ];
    for (const entry of pages) {
      const {adapter,page} = entry;
      // Document bundles and other custom/browser readers keep their ordinary
      // schedule. Only the explicitly reviewed direct migration is eligible.
      if (page.readDocument || !(finnishPlainAdmissionSource(page.url) ||
          adapter === "finnishTicket" && finnishDirectMunicipalAdmissionSource(page.url))) continue;
      const customRead = page.item.read !== undefined;
      if (customRead && (page.item.recoveryRead !== "direct" ||
          page.sectionId !== "fi-apparan-rantasauna-hameenlinna")) continue;
      const section=facility.sections.find(s=>s.id===page.sectionId);
      if (!section || section.closure || section.nonPublicAccess || facility.upcoming) continue;
      const migration = adapter === "finnishTicket" ? finnishTicketMigrationAge(page.item,section,checkedAt) : undefined;
      // A multi-request reader is recoverable only during its exact old-source migration.
      const oldSource = page.item.previousUrl && page.item.previousUrl !== page.url &&
        section.admission?.some(row=>row.url===page.item.previousUrl);
      const at=customRead || oldSource ? migration : existingProof(section,adapter,page,checkedAt);
      if (at === undefined) continue;
      const lane=customRead ? custom : groups;
      if (!lane.has(page.url)) lane.set(page.url, []);
      lane.get(page.url).push({...entry,index,at});
    }
  }
  const selected=[];
  // One Appara migration at most, every fourth hour; ordinary sources still
  // receive at least seven slots, and every other run is ordinary-only.
  if (Math.floor(Date.parse(checkedAt)/halfHourMs)%8===0) {
    for (const [url,entries] of custom) {
      const due=entries.filter(entry=>Date.parse(checkedAt)-entry.at>=recoveryAgeMs);
      if (due.length) { selected.push({url,entries:due,custom:true}); break; }
    }
  }
  const sorted=[...groups].sort(([a],[b])=>a.localeCompare(b));
  if (!sorted.length) return selected;
  // Rotate the complete registered, still-owned URL set on each half-hour.
  // Undue or already refreshed URLs consume no recovery capacity. A
  // permanently changed/failing page cannot monopolize the oldest-first
  // queue: every stable registered source gets a turn in the cycle.
  // A shortened recovery pass may process only its first source. Choose
  // a stride coprime to the group count, so even that case rotates fairly.
  const gcd = (a,b) => b === 0 ? a : gcd(b,a%b);
  let stride = Math.max(1,Math.min(limit,sorted.length));
  while (gcd(stride,sorted.length) !== 1) stride++;
  const start = Math.floor(Date.parse(checkedAt)/halfHourMs)*stride%sorted.length;
  for(let i=0;i<sorted.length&&selected.length<limit;i++){
    const [url,entries]=sorted[(start+i)%sorted.length];
    const due=entries.filter(entry=>Date.parse(checkedAt)-entry.at>=recoveryAgeMs);
    if(due.length)selected.push({url,entries:due,...(finnishDirectMunicipalAdmissionSource(url)?{directMunicipal:true}:{})});
  }
  // A shortened pass still starts the same first ordinary source, even on a
  // custom cadence; the custom migration must not starve its rotation.
  if (selected[0]?.custom && selected.length>1) [selected[0],selected[1]]=[selected[1],selected[0]];
  return selected;
}

// Recovery's custom reader has exactly three public GET destinations.
// Count actual requests (including redirects), and enforce one absolute
// abort boundary over headers AND body consumption. No browser fallback.
const apparaDestinations = new Set([
  "https://verkkokauppa.appara.fi/tuotteet/saunavuoro-kertavaraus",
  "https://www.appara.fi/ahveniston-rantasauna",
  "https://verkkokauppa.appara.fi/api/Pages/appara/tuotteet/saunavuoro-kertavaraus",
]);
export function boundedApparaRecoveryFetch(fetchImpl, until, canStartSource) {
  const signal=AbortSignal.timeout(Math.max(0,Math.floor(until-performance.now())));
  let count=0;
  return (url,options={})=>{
    if (count>=3 || !apparaDestinations.has(String(url)) || options.method && options.method!=="GET" ||
        options.body || performance.now()>=until || !canStartSource()) {
      throw Error("Appara recovery request budget reached");
    }
    signal.throwIfAborted();
    count++;
    return fetchImpl(url,{...options,signal:options.signal ? AbortSignal.any([signal,options.signal]) : signal});
  };
}

// The reviewed Finnish-header representation is a single direct public GET.
// Enforce the remaining recovery deadline over response body consumption,
// reject redirects/other URLs and never allow a second request.
export function boundedMunicipalRecoveryFetch(fetchImpl, url, until, canStartSource) {
  if (!finnishDirectMunicipalAdmissionSource(url)) throw Error("Unexpected municipal recovery source");
  const signal=AbortSignal.timeout(Math.max(0,Math.floor(until-performance.now())));
  let started=false;
  return (destination,options={})=>{
    if (started || String(destination)!==url || options.method && options.method!=="GET" ||
        options.body || performance.now()>=until || !canStartSource()) {
      throw Error("Municipal recovery request budget reached");
    }
    signal.throwIfAborted();
    started=true;
    return fetchImpl(destination,{...options,signal:options.signal ? AbortSignal.any([signal,options.signal]) : signal});
  };
}
