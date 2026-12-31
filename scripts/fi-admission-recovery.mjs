import { isDeepStrictEqual } from "node:util";
import { finnishTicketDocumentActivationAge, finnishTicketDocuments } from "./fi-ticket-documents.mjs";
import { finnishTicketDocumentReviews } from "./fi-ticket-documents-reviewed.mjs";
import { finnishTicketActivationAge, finnishTicketInitialPublicationAge, finnishTicketPages, finnishTicketMigrationAge } from "./fi-ticket-pages.mjs";
import { finnishDirectMunicipalAdmissionSource, finnishPlainAdmissionSource } from "./fi-browser-source.mjs";
import { expiredFinnishAnnualTicket, finnishAnnualPredecessor } from "./fi-expired-annual-tickets.mjs";

const halfHourMs = 30 * 60 * 1000;
const recoveryAgeMs = 18 * 60 * 60 * 1000;
export const FI_ADMISSION_RECOVERY_LIMIT = 8;
export const FI_ADMISSION_RECOVERY_MS = 45_000;
const specialReaders = new Set(["fi-uunisauna-karkkila","fi-virkistysuimala-puikkari"]);
// Exactly the five named, already reviewed seasonal outdoor tariffs in
// the approved 2027 Espoo/Helsinki/Turku annual fee schedules. They may
// share a GET already selected for an active venue, but never start one.
// Their published prices apply only during the season / opening hours;
// this does not change closures or supply a reopening date.
const closedOutdoorTariffs = new Map([
  ["fi-leppavaaran-maauimala",["https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit","Maauimalan hinnasto koskee kesäkauden aukioloaikoja; 2027 kauden avautumispäivää ei johdeta hinnastosta."]],
  ["fi-kumpulan-maauimala",["https://liikunta.hel.fi/fi/pages/hinnasto","Maauimalassa lippu on käytettävissä kesäkauden aukioloaikoina."]],
  ["fi-uimastadion-maauimala",["https://liikunta.hel.fi/fi/pages/hinnasto","Maauimalassa lippu on käytettävissä kesäkauden aukioloaikoina."]],
  ["fi-kupittaan-uimala",["https://www.turku.fi/liikunta/liikuntapalveluiden-hinnasto","Hinnasto koskee maauimalaa sen aukioloaikoina."]],
  ["fi-samppalinnan-maauimala",["https://www.turku.fi/liikunta/liikuntapalveluiden-hinnasto","Hinnasto koskee maauimalaa sen aukioloaikoina."]],
]);
function eligibleClosedOutdoorTariff(page,section){
  const pair=closedOutdoorTariffs.get(page.sectionId);
  const {item}=page;
  const offers=item.offer?[item.offer]:item.updated??item.offers??[];
  return pair&&pair[0]===page.url&&item.from==="2027-01-01"&&section.environment==="outdoor"&&
    !item.read&&!page.readDocument&&offers.some(row=>row.prices?.length&&row.terms?.includes(pair[1]));
}



// Each of these existing readers validates one product/tariff page and
// one fixed operator article. No dynamic destinations, API posts, browser,
// shopping cart or retries are eligible for this first-publication lane.
const linkedFirstPublications = new Map([
  ["fi-oltermannikeskuksen-uima-allas",["https://fysiotreenari.com/fysiotreenari/kuntoutuspalvelut-2/","https://fysiotreenari.com/kuntoutuspalvelut/"]],
  ["fi-viola-kodin-uima-allas",["https://tatu.myclub.fi/flow/events/11837345","https://tatu.fi/uimakoulut/uimarikoulu-6-12-v/"]],
]);
function linkedFirstPublicationAge(page,section,checkedAt){
  const pair=linkedFirstPublications.get(page.sectionId);
  const {item}=page;
  if(!pair||page.url!==pair[0]||typeof item.read!=="function"||item.correctAdmission||item.from||
      Date.parse(checkedAt)-Date.parse(item.checkedAt)>86_400_000||
      !item.offers?.length||!item.offers.every(row=>row.prices?.length))return;
  const existing=section.admission;
  // Only fully unpriced prior state. Other priced offers stay in the
  // ordinary reader's supplemental lane, even if a new product is known.
  if(existing?.some(row=>row.prices?.length))return;
  if(item.initialAdmission&&(isDeepStrictEqual(existing,item.initialAdmission)||
    (item.initialAdmissionMayBeAbsent&&item.initialAdmission.length===0&&existing===undefined))&&
    item.initialAdmission.every(row=>Date.parse(row.checkedAt)<Date.parse(checkedAt))&&
    item.updated?.length&&item.updated.every(row=>row.prices?.length))
    return Date.parse(item.checkedAt);
  const supplement=item.supplementalAdmission;
  if(supplement&&existing?.length&&existing.every(row=>row.url===supplement.url&&
    Date.parse(row.checkedAt)<Date.parse(checkedAt))&&
    isDeepStrictEqual(existing.map(({url:_url,checkedAt:_at,...row})=>row),supplement.offers))
    return Date.parse(item.checkedAt);
}

export const finnishAdmissionAttemptKey = (adapter, page) => JSON.stringify([adapter, page.sectionId, page.url]);

function existingProof(section, adapter, page, checkedAt) {
  const { item } = page;
  const historical=finnishAnnualPredecessor(item,section,checkedAt);
  if(historical){
    const originalSection={...section,admission:section.admission.map(row=>row===historical.marker?historical.original:row)};
    return existingProof(originalSection,adapter,page,checkedAt);
  }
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

// Only withdraw a still-visible explicitly expired annual rate when its
// exact reviewed successor accepts the original predecessor. Leave the
// empty, dated source marker to support later normal/failed-budget recovery.
export function withdrawExpiredFinnishAnnualTickets(candidate,checkedAt) {
  if(candidate.market!=="fi")return false;
  let changed=false;
  for(const facility of candidate.facilities)for(const section of facility.sections){
    const expired=expiredFinnishAnnualTicket(facility,section,checkedAt);
    if(!expired)continue;
    const valid=[
      ...finnishTicketPages("fi",facility,checkedAt,true).map(page=>({page,activation:finnishTicketActivationAge})),
      ...finnishTicketDocuments("fi",facility,checkedAt,true).map(page=>({page,activation:finnishTicketDocumentActivationAge})),
    ].some(({page,activation})=>page.sectionId===section.id&&page.url===expired.successor&&
      page.item.from==="2027-01-01"&&activation(page.item,section,checkedAt)!==undefined);
    if(!valid)continue;
    section.admission=section.admission.map(row=>row===expired.row?expired.marker:row);
    changed=true;
  }
  return changed;
}

export function finnishAdmissionRecoveryGroups(candidate, checkedAt, limit = FI_ADMISSION_RECOVERY_LIMIT) {
  if (candidate.market !== "fi" || !Number.isFinite(Date.parse(checkedAt)) || limit <= 0) return [];
  const groups = new Map();
  const custom = new Map();
  const activations = new Map();
  const publications = new Map();
  const linkedPublications = new Map();
  const closedOutdoorActivations = new Map();
  for (const [index, facility] of candidate.facilities.entries()) {
    if (specialReaders.has(facility.id)) continue;
    const pages = [
      ...finnishTicketDocuments("fi", facility, checkedAt, true).map(page => ({page, adapter:"finnishTicketDocument"})),
      ...finnishTicketPages("fi", facility, checkedAt, true).map(page => ({page, adapter:"finnishTicket"})),
    ];
    for (const entry of pages) {
      const {adapter,page} = entry;
      const section=facility.sections.find(s=>s.id===page.sectionId);
      if (!section || section.nonPublicAccess || facility.upcoming) continue;
      const directPage=finnishPlainAdmissionSource(page.url) ||
        adapter==="finnishTicket"&&finnishDirectMunicipalAdmissionSource(page.url);
      const customRead=page.item.read!==undefined;
      const activationAt=adapter==="finnishTicketDocument"
        ? finnishTicketDocumentActivationAge(page.item,section,checkedAt)
        : finnishTicketActivationAge(page.item,section,checkedAt);
      // A linked document is a two-request source, not a generic crawler.
      // Permit only a newly effective exact old edition, fixed distinct
      // listing/document URLs and no redirects, decisions or browser.
      const bundle=!!page.readDocument && activationAt!==undefined &&
        !!page.item.listing && page.item.listing!==page.url &&
        !page.item.publishedLink && !page.item.decisions && !!page.item.sha256 &&
        ["application/pdf","image/jpeg","image/png"].includes(page.item.type) &&
        finnishPlainAdmissionSource(page.item.listing) && finnishPlainAdmissionSource(page.url);
      if (section.closure) {
        if(activationAt!==undefined&&directPage&&eligibleClosedOutdoorTariff(page,section)){
          if(!closedOutdoorActivations.has(page.url))closedOutdoorActivations.set(page.url,[]);
          closedOutdoorActivations.get(page.url).push({...entry,index,at:activationAt});
        }
        continue;
      }
      if (activationAt!==undefined && !customRead && directPage && (!page.readDocument || bundle)) {
        if(!activations.has(page.url))activations.set(page.url,[]);
        activations.get(page.url).push({...entry,index,at:activationAt,bundle});
      }
      // Freshly reviewed first publications can use a spare priority unit,
      // but never introduce a new custom/browser or documentary read.
      const publicationAt=adapter==="finnishTicket" && !customRead && directPage
        ? finnishTicketInitialPublicationAge(page.item,section,checkedAt) : undefined;
      if(publicationAt!==undefined && activationAt===undefined && !page.readDocument){
        if(!publications.has(page.url))publications.set(page.url,[]);
        publications.get(page.url).push({...entry,index,at:publicationAt});
      }
      const linkedAt=adapter==="finnishTicket"&&customRead&&directPage
        ? linkedFirstPublicationAge(page,section,checkedAt):undefined;
      if(linkedAt!==undefined){
        linkedPublications.set(page.url,{url:page.url,entries:[{...entry,index,at:linkedAt}],
          initial:true,linkedInitial:true,sectionId:page.sectionId});
      }
      // Ordinary recovery remains exact existing plain/migration proof.
      // Document bundles are never general renewal jobs.
      if (page.readDocument || !directPage) continue;
      if (customRead && (page.item.recoveryRead !== "direct" ||
          page.sectionId !== "fi-apparan-rantasauna-hameenlinna")) continue;
      const migration = adapter === "finnishTicket" ? finnishTicketMigrationAge(page.item,section,checkedAt) : undefined;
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
  let used=0;
  // One Appara migration at most, every fourth hour; ordinary sources still
  // receive the same cadence. Effective-date activations share this budget.
  if (Math.floor(Date.parse(checkedAt)/halfHourMs)%8===0) {
    for (const [url,entries] of custom) {
      const due=entries.filter(entry=>Date.parse(checkedAt)-entry.at>=recoveryAgeMs);
      if (due.length) { selected.push({url,entries:due,custom:true});used++;break; }
    }
  }
  // Prefer broad identical public tariffs first, but rotate the first
  // attempt every half-hour: a permanently unavailable activation cannot
  // monopolize the lane. Spend at most three of the existing eight source
  // units (a two-request document counts as two), leaving ordinary progress.
  const activationBudget=Math.min(3,Math.max(0,limit-used-1));
  let activationUsed=0;
  const eligible=[...activations].filter(([,entries])=>{
    if(!entries.some(x=>x.bundle))return true;
    const a=entries[0].page.item;
    return entries.every(x=>x.bundle&&x.page.item.listing===a.listing&&
      x.page.item.type===a.type&&x.page.item.sha256===a.sha256);
  }).sort(([u,a],[v,b])=>b.length-a.length||u.localeCompare(v));
  const local=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Helsinki",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(checkedAt));
  const [hours,minutes]=local.split(":").map(Number);
  const localSlot=hours*2+Math.floor(minutes/30);
  const activationStart=eligible.length ? localSlot%eligible.length : 0;
  for(let i=0;i<eligible.length&&activationUsed<activationBudget;i++){
    const [url,entries]=eligible[(activationStart+i)%eligible.length],bundle=entries[0].bundle,cost=bundle?2:1;
    if(activationUsed+cost>activationBudget||selected.some(g=>g.url===url))continue;
    const due=bundle?[]:(groups.get(url)??[]).filter(entry=>Date.parse(checkedAt)-entry.at>=recoveryAgeMs);
    const merged=[...entries,...due.filter(x=>!entries.some(y=>x.index===y.index&&x.page.sectionId===y.page.sectionId&&x.adapter===y.adapter))];
    selected.push({url,entries:merged,effective:true,
      ...(bundle?{bundle:true,listing:entries[0].page.item.listing}:finnishDirectMunicipalAdmissionSource(url)?{directMunicipal:true}:{})});
    used+=cost;activationUsed+=cost;
  }
  // Initial publication uses at most two of the remaining three priority
  // units, after local effective-date migrations. Rotate equal-source
  // candidates so an unavailable reviewed page cannot block other prices.
  const publishing=[...publications].sort(([u,a],[v,b])=>b.length-a.length||u.localeCompare(v));
  const publicationBudget=Math.min(2,activationBudget-activationUsed);
  const publicationStart=publishing.length?localSlot%publishing.length:0;
  let publicationUsed=0;
  for(let i=0;i<publishing.length&&publicationUsed<publicationBudget;i++){
    const [url,entries]=publishing[(publicationStart+i)%publishing.length];
    if(selected.some(g=>g.url===url))continue;
    const due=(groups.get(url)??[]).filter(entry=>Date.parse(checkedAt)-entry.at>=recoveryAgeMs);
    const merged=[...entries,...due.filter(x=>!entries.some(y=>x.index===y.index&&x.page.sectionId===y.page.sectionId&&x.adapter===y.adapter))];
    selected.push({url,entries:merged,initial:true,...(finnishDirectMunicipalAdmissionSource(url)?{directMunicipal:true}:{})});
    used++;publicationUsed++;
  }
  const sorted=[...groups].sort(([a],[b])=>a.localeCompare(b));
  // Rotate the complete registered, still-owned URL set on each half-hour.
  // Undue or already refreshed URLs consume no recovery capacity.
  const gcd = (a,b) => b === 0 ? a : gcd(b,a%b);
  if(sorted.length){
    let stride = Math.max(1,Math.min(limit,sorted.length));
    while (gcd(stride,sorted.length) !== 1) stride++;
    const start = Math.floor(Date.parse(checkedAt)/halfHourMs)*stride%sorted.length;
    for(let i=0;i<sorted.length&&used<limit;i++){
      const [url,entries]=sorted[(start+i)%sorted.length];
      if(selected.some(g=>g.url===url))continue;
      const due=entries.filter(entry=>Date.parse(checkedAt)-entry.at>=recoveryAgeMs);
      if(due.length){selected.push({url,entries:due,...(finnishDirectMunicipalAdmissionSource(url)?{directMunicipal:true}:{})});used++;}
    }
  }
  // Linked first-publication proofs are opportunistic only: use one
  // pair of genuinely spare GET units after all existing lanes. They
  // cannot displace an ordinary recovery or date-effective edition.
  if(limit-used>=2&&linkedPublications.size){
    const choices=[...linkedPublications.values()].filter(g=>!selected.some(chosen=>
      chosen.entries.some(entry=>entry.page.sectionId===g.sectionId))).sort((a,b)=>a.url.localeCompare(b.url));
    const first=choices[localSlot%choices.length];
    if(first&&!selected.some(g=>g.url===first.url))selected.push(first);
  }
  // Closed-season admission facts piggyback only after the active
  // groups have been selected. They cannot influence ranking, consume
  // a source unit or cause a standalone request. Both readers use the
  // same exact shared HTML, while every venue retains its own proof.
  for(const group of selected){
    if(!group.effective||group.bundle||group.custom)continue;
    const entries=closedOutdoorActivations.get(group.url)??[];
    group.entries.push(...entries.filter(entry=>!group.entries.some(old=>
      old.index===entry.index&&old.page.sectionId===entry.page.sectionId&&old.adapter===entry.adapter)));
  }
  // Even with custom or effective-date priority, a shortened pass should
  // start its ordinary rotation on alternating half-hours.
  const ordinary=selected.findIndex(g=>!g.effective&&!g.initial&&!g.custom);
  if(ordinary>0&&(selected[0]?.custom||Math.floor(Date.parse(checkedAt)/halfHourMs)%2===1))
    [selected[0],selected[ordinary]]=[selected[ordinary],selected[0]];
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


// Exactly one public listing and its already reviewed PDF/poster. The
// collector's shared source cache supplies the same proof to other venues.
export function boundedDocumentActivationFetch(fetchImpl,url,listing,until,canStartSource){
  if(url===listing||!finnishPlainAdmissionSource(url)||!finnishPlainAdmissionSource(listing)||
    !finnishTicketDocumentReviews.some(item=>item.url===url&&item.listing===listing&&item.from&&
      !item.publishedLink&&!item.decisions&&item.sha256&&["application/pdf","image/jpeg","image/png"].includes(item.type)))
    throw Error("Unexpected Finnish document activation source");
  return boundedExactActivationFetch(fetchImpl,new Set([listing,url]),until,canStartSource);
}

export function boundedLinkedPublicationFetch(fetchImpl,sectionId,url,until,canStartSource){
  const pair=linkedFirstPublications.get(sectionId);
  if(!pair||pair[0]!==url||!pair.every(finnishPlainAdmissionSource))
    throw Error("Unexpected Finnish linked publication source");
  // Force manual redirects as well as preventing any unknown destination
  // or request repetition. The status/identity validators must still pass.
  return boundedExactActivationFetch((destination,options)=>fetchImpl(destination,
    {...options,redirect:"manual"}),new Set(pair),until,canStartSource);
}

// A newly effective plain article also honors the absolute recovery deadline
// through body consumption and may make only a single exact direct request.
export function boundedPageActivationFetch(fetchImpl,url,until,canStartSource){
  if(!finnishPlainAdmissionSource(url)&&!finnishDirectMunicipalAdmissionSource(url))
    throw Error("Unexpected Finnish page activation source");
  return boundedExactActivationFetch(fetchImpl,new Set([url]),until,canStartSource);
}
function boundedExactActivationFetch(fetchImpl,remaining,until,canStartSource){
  const signal=AbortSignal.timeout(Math.max(0,Math.floor(until-performance.now())));
  return (destination,options={})=>{
    if(!remaining.has(String(destination))||options.method&&options.method!=="GET"||
      options.body||performance.now()>=until||!canStartSource())throw Error("Finnish activation request budget reached");
    signal.throwIfAborted();remaining.delete(String(destination));
    return fetchImpl(destination,{...options,signal:options.signal?AbortSignal.any([signal,options.signal]):signal});
  };
}
