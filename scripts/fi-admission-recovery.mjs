import { isDeepStrictEqual } from "node:util";
import { finnishTicketDocuments } from "./fi-ticket-documents.mjs";
import { finnishTicketPages } from "./fi-ticket-pages.mjs";
import { finnishPlainAdmissionSource } from "./fi-browser-source.mjs";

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
  // New products, changed sources, partial ownership, and documentary
  // migrations remain the normal scheduled collector's responsibility.
  const matches = adapter === "finnishTicketDocument" ? isDeepStrictEqual(values, [item.offer]) :
    isDeepStrictEqual(values, item.updated ?? item.offers) || isDeepStrictEqual(values, item.offers);
  if (!matches) return;
  return Math.min(...entries.map(row => Date.parse(row.checkedAt)));
}

export function finnishAdmissionRecoveryGroups(candidate, checkedAt, limit = FI_ADMISSION_RECOVERY_LIMIT) {
  if (candidate.market !== "fi" || !Number.isFinite(Date.parse(checkedAt)) || limit <= 0) return [];
  const groups = new Map();
  for (const [index, facility] of candidate.facilities.entries()) {
    if (specialReaders.has(facility.id)) continue;
    const pages = [
      ...finnishTicketDocuments("fi", facility, checkedAt, true).map(page => ({page, adapter:"finnishTicketDocument"})),
      ...finnishTicketPages("fi", facility, checkedAt, true).map(page => ({page, adapter:"finnishTicket"})),
    ];
    for (const entry of pages) {
      const {adapter,page} = entry;
      // A document bundle or multi-page booking proof can make more than
      // one official request; it keeps its ordinary schedule and reader.
      if (page.readDocument || page.item.read || !finnishPlainAdmissionSource(page.url)) continue;
      const section=facility.sections.find(s=>s.id===page.sectionId);
      if (!section || section.closure || section.nonPublicAccess || facility.upcoming) continue;
      const at=existingProof(section,adapter,page,checkedAt);
      if (at === undefined) continue;
      if (!groups.has(page.url)) groups.set(page.url, []);
      groups.get(page.url).push({...entry,index,at});
    }
  }
  const sorted=[...groups].sort(([a],[b])=>a.localeCompare(b));
  if (!sorted.length) return [];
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
  const selected=[];
  for(let i=0;i<sorted.length&&selected.length<limit;i++){
    const [url,entries]=sorted[(start+i)%sorted.length];
    const due=entries.filter(entry=>Date.parse(checkedAt)-entry.at>=recoveryAgeMs);
    if(due.length)selected.push({url,entries:due});
  }
  return selected;
}
