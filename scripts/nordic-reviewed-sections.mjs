import { applyVokCurrentHoliday } from "./iceland-vok-current-holiday.mjs";
import {hiltonId,oldHiltonUrl,hiltonTransitionAt,hiltonCurrentUrl,matchesCurrentHilton} from "./iceland-hilton-transition.mjs";
import { norefjellBathAddition } from "./norwegian-norefjell-boseter.mjs";
import { reviewedPaanuAddition } from "./fi-paanu-section.mjs";
import { migrateNordicSite } from "./nordic-site-moves.mjs";
import { applyJessheimLocation, applyDalenLocation, applyOltedalContext, applyFyresdalLocation, correctedFyresdalDestination, applyGarnesLocation, correctedGaustadDestination, applyGaustadLocation139 } from "./norwegian-reviewed-location.mjs";
import { allowMariebadAmenityReview } from "./mariebad.mjs";
import { isSupersededNordicTicket } from "./nordic-reviewed-tickets.mjs";
import { applyNordicVisitorReview } from "./nordic-reviewed-visitor-facts.mjs";
import {skipSelarlaugSchoolSeedClass} from "./iceland-scoped-corrections116.mjs";
import { applyFinnishPlace, applySaunatemppeliLocation } from "./finnish-places.mjs";
import { applyNordicContactReview } from "./nordic-reviewed-contacts.mjs";
import { fenceKildeskovVisitorReview } from "./kildeskovshallen-visitor-facts.mjs";
import { createHash } from "node:crypto";
import { validateMarketCatalogue } from "./market-catalogue.mjs";
import { icelandPools } from "./iceland-pool-hours-registry.mjs";
import { aarsId, isAarsSuccessor } from "./aars-successor.mjs";
import { migrateStrandpark } from "./danish-strandpark.mjs";
import { applyDanishLocation, applySvendborgLocation } from "./danish-reviewed-locations.mjs";
import { danish42CohortIds, exactReviewedDanish42Destination } from "./danish-42-identity.mjs";
import { allowNordreFolloVisitorReview } from "./nordrefollo-visitor-facts.mjs";
import { isHelsinkiOutdoorDestination, isHelsinkiOutdoorReview } from "./helsinki-outdoor-visitor-facts.mjs";
import { isTurkuVisitorDestination, isTurkuVisitorReview } from "./turku-visitor-facts.mjs";
import { isLahtiVisitorDestination, isLahtiVisitorReview } from "./lahti-visitor-facts.mjs";
import { isVantaaVisitorDestination, isVantaaVisitorReview } from "./vantaa-visitor-facts.mjs";
import { applyPorvooLegacyPoolCorrection } from "./porvoo-pool-facts.mjs";
import { isKouvolaVisitorDestination, isKouvolaVisitorReview } from "./kouvola-visitor-facts.mjs";
import { applyOdensePoolAccessReview } from "./odense-pool-access-review.mjs";
import { applyMuurameMeasuredReview, isMuurameDestination, isMuurameMeasuredReview } from "./muurame-pool-facts.mjs";
import { retireLandalBookingPlaceholder } from "./landal-reception-pass.mjs";
import { correctSondervigBookingLink } from "./lalandia-booking-link.mjs";
import { applyHeidarborgNotice } from "./heidarborg-reopening-notice.mjs";

const newerSource = (review, active) => {
  const reviewedAt = Date.parse(review?.checkedAt ?? "");
  const activeAt = Date.parse(active?.checkedAt ?? "");
  return Number.isFinite(reviewedAt) && (!Number.isFinite(activeAt) || activeAt < reviewedAt);
};

// A dated closure / unconfirmed override is visitor-safety evidence: a
// timetable refresh or seed merge that did not itself parse that date must
// not erase it. Only a same-scope replacement exception supersedes it.
const exceptionKey = entry => [entry.from, entry.to, entry.label ?? "", entry.kind ?? ""].join("|");
const preserveProtectedExceptions = (existing, incoming = []) => {
  const keys = new Set(incoming.map(exceptionKey));
  return [...incoming, ...(existing ?? []).filter(entry =>
    (entry.unconfirmed || entry.intervals?.length === 0) && !keys.has(exceptionKey(entry)))];
};

// Danish 42 scope includes orphaned/transplanted section IDs so a wrong
// parent cannot inherit an approved seed record or gallery by section id.
const isDanish42 = (market, facility, section) => market === "dk" &&
  (danish42CohortIds.has(facility.id) || danish42CohortIds.has(section?.id));

const overlapScope = (entry, closure) =>
  (!entry.kind || !closure.kind || entry.kind === closure.kind) &&
  (!entry.label || !closure.label || entry.label === closure.label);
const shiftDate = (date, offset) => new Date(Date.parse(date + "T00:00:00Z") + offset * 86400000).toISOString().slice(0,10);
function preserveVerifiedClosures(existing, incoming = [], groups = []) {
  const closures = (existing ?? []).filter(entry => entry.intervals?.length === 0 && !entry.unconfirmed);
  if (!closures.length) return preserveProtectedExceptions(existing, incoming);
  const aroundClosures = entry => closures.reduce((pieces, closure) => pieces.flatMap(piece => {
    if (!overlapScope(piece,closure) || piece.from > closure.to || closure.from > piece.to) return [piece];
    const middle = [];
    // A closure for programme A does not settle programme B. For an
    // overlapping rule scoped more broadly than this closure, retain its
    // effect inside the overlap for each other real published programme.
    const fullyCovered = (!closure.kind || piece.kind === closure.kind) &&
      (!closure.label || piece.label === closure.label);
    if (!fullyCovered) {
      const covered = new Set();
      for (const {kind,label} of groups) {
        const scope = {kind,label}, key = JSON.stringify(scope);
        if (!overlapScope(piece,scope) || overlapScope(closure,scope) || covered.has(key)) continue;
        covered.add(key);
        middle.push({...piece,...scope,from:piece.from > closure.from ? piece.from : closure.from,
          to:piece.to < closure.to ? piece.to : closure.to});
      }
    }
    return [
      ...(piece.from < closure.from ? [{...piece,to:shiftDate(closure.from,-1)}] : []),
      ...middle,
      ...(piece.to > closure.to ? [{...piece,from:shiftDate(closure.to,1)}] : []),
    ];
  }),[entry]);
  // An unconfirmed entry takes precedence over a definite closure in the
  // availability model. Carve out all competing entries before appending
  // the exact original closure, retaining non-overlapping days and scope.
  const priorUnknown = (existing ?? []).filter(entry => entry.unconfirmed)
    .flatMap(aroundClosures);
  return [...preserveProtectedExceptions(priorUnknown,incoming.flatMap(aroundClosures)),...closures];
}
// A named old closure only governs the same programme after a refresh.
// Do not publish a renamed or removed scope without an explicit reviewed
// mapping; a renamed row otherwise makes a verified closure invisible.
function retainsNamedVerifiedClosures(section, groups) {
  return section.exceptions.filter(closure => closure.label && closure.intervals?.length === 0 && !closure.unconfirmed)
    .every(closure => {
      const intersects = group => (!group.validFrom || group.validFrom <= closure.to) &&
        (!group.validTo || group.validTo >= closure.from);
      const oldKinds = closure.kind ? [closure.kind] : [...new Set(section.hours.filter(group =>
        group.label === closure.label && intersects(group)).map(group => group.kind))];
      const sameName = groups.filter(group => group.label === closure.label && intersects(group));
      return sameName.length > 0 && oldKinds.every(kind => sameName.some(group => group.kind === kind));
    });
}
const offerKey = entry => JSON.stringify([entry.url,entry.title,entry.scope]);
function applyReviewedDanishAdmission(section, reviewed, checkedAt) {
  const previous = section.admission ?? [];
  const offers = [...previous];
  let changed = false;
  for (const entry of reviewed ?? []) {
    if (isSupersededNordicTicket(section, entry)) continue;
    const stamp = Date.parse(entry.checkedAt);
    if (!entry.prices?.length || !Number.isFinite(stamp) || stamp > Date.parse(checkedAt)) continue;
    const matches = offers.flatMap((old,i) => offerKey(old) === offerKey(entry) ? [i] : []);
    if (!matches.length) {
      offers.push(entry);
      changed = true;
    } else if (matches.length === 1 && newerSource(entry,offers[matches[0]])) {
      offers[matches[0]] = entry;
      changed = true;
    }
  }
  if (changed) section.admission = offers;
  return changed;
}

// The December 12 FI release added the electric sauna alongside the wood-fired
// sauna at the same address. Replace only the exact published predecessor.
// A new check, closure, photo or other edit must survive for manual review.
function migrateTommolansalmi(candidate, seed) {
  if (candidate.market !== "fi" || seed.market !== "fi") return false;
  const id = "fi-tommolansalmen-rantasauna-mantyharju";
  const current = candidate.facilities.find(f => f.id === id);
  const reviewed = seed.facilities.find(f => f.id === id);
  if (current?.sections.length !== 1 || reviewed?.sections.length !== 2) return false;
  const digest = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
  if (digest(current) !== "02937af5a7e775dda88ba8c0a5cc9b2a91ba90764646bed22e10fe7e956d1459" ||
      digest(reviewed) !== "e95a3ec0e919a5700be1de6e79acf7805ea456c683f942f4a02bcc6390505a34") return false;
  validateMarketCatalogue("fi", seed, true);
  current.sections = structuredClone(reviewed.sections);
  return true;
}

// Attach the reviewed lakeside sauna without replacing any live hall evidence.
function valkealaSauna(candidate, seed) {
  if (candidate.market !== "fi" || seed.market !== "fi") return;
  const id = "fi-valkealatalon-uimahalli";
  const current = candidate.facilities.find(f => f.id === id);
  const reviewed = seed.facilities.find(f => f.id === id);
  if (current?.sections.length !== 1 || reviewed?.sections.length !== 2 ||
      current.municipalityCode !== "286" || reviewed.municipalityCode !== "286") return;
  const [hall, sauna] = reviewed.sections;
  if (sauna.id !== "fi-valkealatalon-rantasauna" ||
      createHash("sha256").update(JSON.stringify(sauna)).digest("hex") !==
      "5f8b520fab28b655def4f3b6c1c8181ffdf2dfa3200501060949b2073ef8f0e1" ||
      ![current.sections[0], hall].every(s => s.id === id && s.website === sauna.website &&
        s.address === sauna.address)) return;
  return { current, sauna };
}

function addReviewedVenues(candidate, seed) {
  const split = migrateTommolansalmi(candidate, seed);
  const active = new Map(candidate.facilities.map(facility => [facility.id, facility]));
  const additions = seed.facilities.filter(facility => !active.has(facility.id));
  const addition = valkealaSauna(candidate, seed) ?? norefjellBathAddition(candidate, seed);
  const paanu = reviewedPaanuAddition(candidate,seed);
  if(candidate.market==="fi"&&seed.market==="fi"&&
      seed.facilities.some(f=>f.sections.some(s=>s.id==="fi-paanu-relax-spa"))&&
      !candidate.facilities.some(f=>f.id==="fi-harman-kylpyla"&&f.sections.some(s=>s.id==="fi-paanu-relax-spa"))&&!paanu)
    throw Error("Paanu reviewed section requires exact identity and source");
  if (!additions.length && !addition && !paanu) return split;
  const reviewedExisting = seed.facilities.filter(facility => active.has(facility.id));
  if (reviewedExisting.length !== active.size || reviewedExisting.some(reviewed => {
    const facility = active.get(reviewed.id);
    return reviewed.municipalityCode !== facility.municipalityCode ||
      reviewed.sections.length !== facility.sections.length + (addition?.current === facility ? 1 : 0) + (paanu?.current === facility ? 1 : 0) ||
      facility.sections.some(section => !reviewed.sections.some(entry => entry.id === section.id));
  })) throw new Error("Changes to existing Nordic venue identities or sections require a reseed");
  validateMarketCatalogue(candidate.market, seed, true);
  if (addition) addition.current.sections.push(structuredClone(addition.sauna));
  if (paanu) paanu.current.sections.push(structuredClone(paanu.section));
  candidate.facilities.push(...additions);
  candidate.coverage = seed.coverage;
  return true;
}

// A missing basin inventory may be filled from the reviewed record only when
// the rest of the exact destination still matches. Never replace a different
// non-empty basin inventory or apply another venue's reviewed overlay.
function matchesReviewedIcelandDestination(adapter, facility, section, reviewedFacility, reviewed) {
  if (!adapter?.destination) return true;
  const matches = adapter.reviewedDestination ?? adapter.destination;
  if (matches(facility,section)) return !reviewed || matches(reviewedFacility,reviewed);
  return Boolean(!section.pools?.length && reviewed?.pools?.length &&
    matches(reviewedFacility,reviewed) && matches(facility,{...section,pools:reviewed.pools}));
}

// OPPKOK moved this venue's page. Repair its references without advancing
// any proof timestamps or inferring opening hours from reservation slots.
function migrateElnesvagenPage(candidate, seed, facility, section, review) {
  const previous = "https://www.oppkokbadstue.no/elnesvagen";
  const current = "https://www.oppkokbadstue.no/badstuer/elnesvagen";
  const matches = (venue, entry) => venue?.id === "no-oppkok-elnesvagen" &&
    venue.municipalityCode === "1579" && venue.operator === "OPPKOK Elnesvågen" &&
    venue.name === venue.operator && entry.id === venue.id && entry.name === venue.name &&
    entry.address === "6440 Elnesvågen";
  if (seed.market !== "no" || section.website !== previous || review?.section.website !== current ||
      !matches(facility, section) || !matches(review.facility, review.section)) return false;
  section.website = current;
  if (facility.directory === previous) facility.directory = current;
  if (section.spaSource === previous) section.spaSource = current;
  for (const link of [...(section.booking ?? []), ...(section.visit?.links ?? []),
    section.amenities?.sauna?.source, section.sources?.facts, section.sources?.hours]) {
    if (link?.url === previous) link.url = current;
  }
  const coverage = candidate.coverage?.find(entry => entry.municipalityCode === facility.municipalityCode);
  if (coverage?.sources?.includes(previous)) {
    coverage.sources = coverage.sources.includes(current) ? coverage.sources.filter(url => url !== previous)
      : coverage.sources.map(url => url === previous ? current : url);
  }
  return true;
}

// Scoped one-time correction of the exact old Scandic seed. The general
// spa timetable is not new proof for every visitor group or holiday.
const scandicWaterOut = new Map([
  ["fi-kylpyla-scandic-laajavuori", {
    url: "https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla",
    hours: "ad0f0ced08a69a0f348ff611d5d532aec9a532ad712dcf9f8f35855d874b6306",
  }],
  ["fi-nokian-kylpylahotelli-eden", {
    url: "https://www.scandichotels.com/fi/hotellit/scandic-eden-nokia/kylpyla",
    hours: "8c7eca46c8a8b623f2c0261bba52f5b4ae2bb41cbdb0a55081192caeb2faa980",
    exceptions: "508f59077511cbff763dc410c2e50ff62299d5c420c54ca8573bacc350df8cff",
  }],
]);
const sha256Json = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");

function migrateScandicWaterOut(facility, section, entry, reviewed) {
  const fix = scandicWaterOut.get(facility.id);
  if (!fix || !reviewed || entry.facility.id !== facility.id || section.id !== facility.id ||
      facility.name !== entry.facility.name || facility.municipalityCode !== entry.facility.municipalityCode ||
      section.name !== reviewed.name || section.address !== reviewed.address || section.environment !== reviewed.environment ||
      [section, reviewed].some(row => row.website !== fix.url || row.sources?.hours?.url !== fix.url ||
        row.sources.hours.checkedAt !== "2026-12-11T23:41:00.000Z")) return false;
  const shortening = (active, replacement, intervals) => {
    if (!active || !replacement) return false;
    const corrected = structuredClone(active);
    for (const interval of intervals(corrected)) interval.end -= 30;
    return sha256Json(corrected) === sha256Json(replacement);
  };
  let changed = false;
  if (section.hours && sha256Json(section.hours) === fix.hours &&
      shortening(section.hours, reviewed.hours, groups => groups.flatMap(group => group.week.flat())
        .filter(Boolean))) {
    section.hours = structuredClone(reviewed.hours);
    changed = true;
  }
  if (fix.exceptions && section.exceptions && sha256Json(section.exceptions) === fix.exceptions &&
      shortening(section.exceptions, reviewed.exceptions, rows => rows.flatMap(row => row.intervals ?? []))) {
    section.exceptions = structuredClone(reviewed.exceptions);
    changed = true;
  }
  return changed;
}

function applyReviewedSections(candidate, seed, checkedAt, report = console.warn) {
  const validReview = (source, previous) => newerSource(source, previous) &&
    (candidate.market !== "is" || Date.parse(source.checkedAt) <= Date.parse(checkedAt));
  const sections = new Map(seed.facilities.filter(facility =>
    candidate.market !== "dk" || facility.id !== aarsId || isAarsSuccessor(facility))
    .flatMap(facility => facility.sections.map(section => [section.id, { facility, section }])));
  let changed = false;
  for (const facility of candidate.facilities) for (const section of facility.sections) {
    // Unexpected older Hilton data with independent evidence is never
    // overwritten by the departed tenant's reviewed seed after transition.
    if(candidate.market==="is"&&facility.id===hiltonId&&section.id===hiltonId&&
      section.website===oldHiltonUrl&&Date.parse(checkedAt)>=Date.parse(hiltonTransitionAt))continue;
    if (candidate.market === "dk" && facility.id === aarsId && !isAarsSuccessor(facility)) continue;
    const reviewedEntry = sections.get(section.id);
    if (candidate.market === "fi" && seed.market === "fi" &&
      applySaunatemppeliLocation(facility, section, reviewedEntry, checkedAt)) changed = true;
    if (candidate.market === seed.market && migrateNordicSite(candidate.market, facility, section, reviewedEntry, checkedAt)) changed = true;
    const reviewed = fenceKildeskovVisitorReview(candidate.market, facility, section, reviewedEntry?.section, checkedAt);
    if (candidate.market === "fi" && seed.market === "fi" &&
        migrateScandicWaterOut(facility, section, reviewedEntry, reviewed)) changed = true;
    // Correct only the previously published continuous weekend row. Its proof date stays unchanged.
    if (candidate.market === "fi" && section.id === "fi-valkealatalon-rantasauna" &&
        reviewed?.hours?.length === 1 && section.sources?.hours?.checkedAt === reviewed.sources?.hours?.checkedAt &&
        section.sources?.hours?.url === reviewed.sources?.hours?.url &&
        createHash("sha256").update(JSON.stringify(section.hours)).digest("hex") === "c0477ecbd48d7dc2ae6738925fe54c58982aa7ad60339efbfbff1553cb7fc6e2") {
      section.hours = structuredClone(reviewed.hours);
      changed = true;
    }
    if (candidate.market === "no" && facility.id === "no-oppkok-elnesvagen" &&
      migrateElnesvagenPage(candidate, seed, facility, section, reviewedEntry)) changed = true;
    if (candidate.market === "no" && seed.market === "no" &&
        applyDalenLocation(facility, section, reviewedEntry, checkedAt)) changed = true;
    if (candidate.market === "no" && seed.market === "no" &&
        applyOltedalContext(facility, section, reviewedEntry, checkedAt)) changed = true;
    if (candidate.market === "no" && seed.market === "no" &&
        applyFyresdalLocation(facility, section, reviewedEntry, checkedAt)) changed = true;
    if (candidate.market === "no" && seed.market === "no" &&
        applyGarnesLocation(facility, section, reviewedEntry, checkedAt)) changed = true;
    if (candidate.market === "no" && seed.market === "no" &&
        applyGaustadLocation139(facility, section, reviewedEntry, checkedAt)) changed = true;
    // Some municipalities publish one price list for several venues. Match the
    // physical site before seeding Norwegian tariffs and their associated facts.
    if (candidate.market === "no" && reviewed?.admission?.length) {
      const owner = reviewedEntry.facility;
      // The Langhus hours collector uses the municipality's short URL.
      const langhusAlias = section.id === "no-langhusbadet" &&
        reviewed.website === "https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/langhus-bad/" &&
        reviewed.sources?.visit?.url === reviewed.website &&
        reviewed.admission.every(item => item.url === reviewed.website) &&
        allowNordreFolloVisitorReview(candidate.market, facility, section, reviewed.sources.visit, checkedAt);
      if (seed.market !== "no" || facility.id !== owner.id || facility.name !== owner.name ||
          facility.municipalityCode !== owner.municipalityCode || facility.operator !== owner.operator ||
          section.name !== reviewed.name || section.environment !== reviewed.environment ||
          (section.address !== reviewed.address && !correctedFyresdalDestination(facility,section,reviewed.address) && !correctedGaustadDestination(facility,section,reviewed.address)) ||
          (section.website !== reviewed.website && !langhusAlias)) continue;
      // Preserve live tariffs and original review times. Importing the seed
      // does not independently confirm the values for another 24 hours.
      if (!section.admission?.length && reviewed.admission.every(item =>
        item.url.startsWith("https://") && Date.parse(item.checkedAt) <= Date.parse(checkedAt))) {
        section.admission = structuredClone(reviewed.admission);
        changed = true;
      }
    }
    // Danish 42 identity gate: reviewed hours, facts and prices apply
    // only when the seed entry is provably this venue (name or address
    // match, no municipality conflict), not merely filed under its id.
    // A mismatch applies nothing for the section; last-good stays.
    if (reviewed && isDanish42(candidate.market, facility, section) &&
      !exactReviewedDanish42Destination(reviewedEntry.facility, reviewed, facility, section)) {
      report(`${facility.id}: reviewed seed identity does not match catalogue venue; ` +
        "refusing to apply hours/facts/prices, keeping last-good");
      continue;
    }
    if (candidate.market === "dk" && seed.market === "dk" &&
        (applySvendborgLocation(facility,section,reviewedEntry,checkedAt)||applyDanishLocation(facility, section, reviewedEntry, checkedAt))) changed = true;
    if (candidate.market === "dk" && seed.market === "dk" &&
        migrateStrandpark(candidate, facility, section, reviewedEntry)) changed = true;
    const icelandAdapter = candidate.market === "is" && reviewed
      ? facility.id===hiltonId&&section.website===hiltonCurrentUrl?{destination:matchesCurrentHilton}:
        icelandPools.find(entry=>entry.id===facility.id) : undefined;
    // The operator's advance-booking requirement applies only to Grandi Spa, not all Center Hotels.
    // Carry it into the active catalogue without replacing timetables, notices or newer booking evidence.
    const grandiPolicy = "https://www.centerhotels.com/is/hotel-grandi-reykjavik/grandi-spa";
    const grandiBooking = "https://www.sinna.is/en/grandispa";
    if (candidate.market === "is" && facility.id === "is-grandi-spa" && section.id === facility.id
      && facility.operator === "Center Hotels" && reviewed?.reservationOnly === true
      // Check the exact destination with only the reservation flag being
      // migrated. Never let a renamed or relocated venue through.
      && icelandAdapter?.destination?.(facility,{...section,reservationOnly:true})
      && icelandAdapter.destination(reviewedEntry.facility,reviewed) && reviewed.sources?.booking?.url === grandiPolicy
      && validReview(reviewed.sources.booking, section.sources?.booking)) {
      const link = reviewed.booking?.find(item => item.url === grandiBooking);
      if (link) {
        section.reservationOnly = true;
        section.booking = [link, ...(section.booking ?? []).filter(item => item.url !== link.url)];
        section.sources = { ...section.sources, booking: reviewed.sources.booking };
        changed = true;
      }
    }
    if (!matchesReviewedIcelandDestination(icelandAdapter,facility,section,reviewedEntry?.facility,reviewed)) {
      report(facility.id + ": reviewed Icelandic source no longer matches destination; retaining last-good");
      continue;
    }
    if (isKouvolaVisitorReview(reviewed) && (!isKouvolaVisitorDestination(candidate.market, facility, section) ||
      !(Date.parse(reviewed.sources.visit.checkedAt) <= Date.parse(checkedAt)))) continue;
    const lahtiDestination = isLahtiVisitorDestination(candidate.market, facility, section);
    const allowLahtiReview = source => !isLahtiVisitorReview(section, source) ||
      (lahtiDestination && Date.parse(source.checkedAt) <= Date.parse(checkedAt));
    const vantaaDestination = isVantaaVisitorDestination(candidate.market, facility, section);
    const allowVantaaReview = source => !isVantaaVisitorReview(section, source) ||
      (vantaaDestination && Date.parse(source.checkedAt) <= Date.parse(checkedAt));
    const helsinkiOutdoorDestination = isHelsinkiOutdoorDestination(candidate.market, facility, section);
    const allowHelsinkiOutdoorReview = source => !isHelsinkiOutdoorReview(section, source) ||
      (helsinkiOutdoorDestination && Date.parse(source.checkedAt) <= Date.parse(checkedAt));
    const turkuDestination = isTurkuVisitorDestination(candidate.market, facility, section);
    const allowTurkuReview = source => !isTurkuVisitorReview(section, source) ||
      (turkuDestination && Date.parse(source.checkedAt) <= Date.parse(checkedAt));
    const muurameMeasured = isMuurameMeasuredReview(reviewed);
    if (muurameMeasured && (!isMuurameDestination(candidate.market, facility, section) ||
      !(Date.parse(reviewed.sources.poolMeasurements.checkedAt) <= Date.parse(checkedAt)))) continue;
    // The old directory paired the Arnarfjörður pool with a Hornstrandir lodging phone.
    const reykjafjardarlaug = candidate.market === "is" && facility.id === "is-reykjafjardarlaug" && section.id === facility.id;
    const arnar = "https://www.westfjords.is/en/place/reykjafjordur-in-arnarfjordur";
    const mixedDirectory = "https://laug.is/laug/reykjafjardarlaug";
    const reviewedContact = reviewed?.sources?.contact;
    if (candidate.market === "is" && Date.parse(reviewedContact?.checkedAt) <= Date.parse(checkedAt) &&
        newerSource(reviewedContact, section.sources?.contact)) {
      const fields = {};
      for (const key of ["phone", "email"]) {
        const sourceKey = key + "Source";
        if (reviewed.contact?.[key] && reviewed.contact[sourceKey] === reviewedContact.url) {
          fields[key] = reviewed.contact[key];
          fields[sourceKey] = reviewed.contact[sourceKey];
        }
      }
      if (reykjafjardarlaug && reviewedContact.url === arnar && !reviewed.contact?.phone
        && section.contact?.phone === "8921545" && section.contact.phoneSource === mixedDirectory) {
        const { phone: _phone, phoneSource: _phoneSource, ...contact } = section.contact;
        section.contact = contact.email || contact.facebook ? contact : undefined;
        section.sources = { ...section.sources, contact: reviewedContact };
        changed = true;
      }
      if (Object.keys(fields).length) {
        section.contact = { ...section.contact, ...fields };
        section.sources = { ...section.sources, contact: reviewedContact };
        changed = true;
      }
    }
    if (candidate.market === "no" && seed.market === "no" &&
        applyJessheimLocation(facility, section, reviewedEntry, checkedAt)) changed = true;
    if (candidate.market === "fi" && seed.market === "fi" &&
        applyFinnishPlace(facility, section, reviewedEntry, checkedAt)) changed = true;
    if (candidate.market === seed.market &&
        applyNordicContactReview(candidate.market, facility, section, reviewedEntry, checkedAt)) changed = true;
    const grundarfjordur = candidate.market === "is" && facility.id === "is-sundlaug-grundarfjardar" && section.id === facility.id;
    const keepReviewedClosures = candidate.market === "is" || isDanish42(candidate.market, facility, section);
    if (!grundarfjordur && reviewed?.hours?.length && validReview(reviewed.sources?.hours, section.sources?.hours)) {
      if (keepReviewedClosures && !retainsNamedVerifiedClosures(section, reviewed.hours)) {
        report(facility.id + ": named verified closure would lose its programme; keeping last-good hours");
      } else if (candidate.market === "is" && facility.id === "is-bylta" && section.id === facility.id) {
        // A facilities opening table supplies entry hours, not swimming, holidays or visitor facts.
        if (reviewed.hours.every(group => group.kind === "entry") && section.hours.every(group => group.kind === "entry")) {
          section.hours = reviewed.hours;
          section.sources = { ...section.sources, hours: reviewed.sources.hours };
          changed = true;
        }
      } else {
        Object.assign(section, {
          website: reviewed.website,
          hours: reviewed.hours,
          holidays: reviewed.holidays,
          exceptions: keepReviewedClosures ? preserveVerifiedClosures(
            icelandAdapter?.retainPriorExceptions?.(section,reviewed.sources.hours) ?? section.exceptions, reviewed.exceptions, reviewed.hours)
            : reviewed.exceptions,
          ...(candidate.market !== "fi" && !isDanish42(candidate.market, facility, section) && { visit: reviewed.visit ?? section.visit }),
          sources: { ...section.sources, hours: reviewed.sources.hours },
        });
        changed = true;
      }
    }
    if (reviewed && validReview(reviewed.sources?.poolMeasurements, section.sources?.poolMeasurements)) {
      if (muurameMeasured) {
        if (applyMuurameMeasuredReview(section, reviewed)) changed = true;
      } else {
        section.pools = reviewed.pools;
        if (reviewed.poolCount !== undefined) section.poolCount = reviewed.poolCount;
        section.sources = { ...section.sources, poolMeasurements: reviewed.sources.poolMeasurements };
        changed = true;
      }
    }
    // Finnish prices are reviewed per section. A shared operator URL does
    // not imply that the water park and the adult spa have the same prices.
    if (candidate.market === "fi" && reviewed?.admission?.length && !section.admission?.length &&
        reviewedEntry.facility.id === facility.id && reviewedEntry.facility.name === facility.name &&
        reviewedEntry.facility.municipalityCode === facility.municipalityCode &&
        reviewed.name === section.name && reviewed.environment === section.environment &&
        reviewed.admission.every(item => item.url.startsWith("https://") &&
          Date.parse(item.checkedAt) <= Date.parse(checkedAt))) {
      section.admission = structuredClone(reviewed.admission);
      changed = true;
    }
    if (candidate.market === "is" && facility.id === section.id && reviewed?.admission?.length) {
      // One tariff page can publish different prices for distinct visits or years.
      const admissionKey = ({ url, scope }) => JSON.stringify([url, scope]);
      const admission = new Map((section.admission ?? []).map(item => [admissionKey(item), item]));
      for (const item of reviewed.admission) {
        if (isSupersededNordicTicket(section, item)) continue;
        const key = admissionKey(item);
        if (!validReview(item, admission.get(key))) continue;
        admission.set(key, item);
        section.admission = [...admission.values()];
        changed = true;
      }
    }
    const karingsundSeasonUrl = "https://www.karingsund.ax/oppettider";
    const karingsundSeasonReview = reviewed?.id === "ax-karingsund-resort" && reviewed.sources?.visit?.url === karingsundSeasonUrl;
    const karingsundDestination = candidate.market === "ax" && facility.id === section.id &&
      facility.operator === "Käringsund Resort & Conference" && facility.municipalityCode === "043" &&
      section.address === "Käringsundsvägen 194, 22270 Eckerö" && section.environment === "outdoor" &&
      section.reservationOnly === true && section.website === "https://www.karingsund.ax/aktiviteter/bastu-bad-chillax";
    const alandSite = candidate.market === "ax" && facility.id === section.id &&
      reviewedEntry?.facility.id === facility.id && reviewedEntry.facility.operator === facility.operator &&
      reviewedEntry.facility.municipalityCode === facility.municipalityCode &&
      reviewed.website === section.website && reviewed.address === section.address &&
      reviewed.environment === section.environment;
    // Private hire is independent of public swim times and cannot replace an existing tariff.
    if (alandSite && section.reservationOnly && reviewed.reservationOnly &&
        (karingsundDestination || section.id === "ax-folkhalsans-allaktivitetshus") &&
        section.admission === undefined && reviewed.admission?.length &&
        reviewed.admission.every(offer => Date.parse(offer.checkedAt) <= Date.parse(checkedAt) &&
          (offer.url === section.website || section.visit?.links?.some(link => link.url === offer.url)))) {
      section.admission = structuredClone(reviewed.admission);
      changed = true;
    }
    const eckeroReview = candidate.market === "ax" && section.id === "ax-eckero-camping-stugor";
    const allowEckero = !eckeroReview || (alandSite &&
      Date.parse(reviewed.sources?.visit?.checkedAt) <= Date.parse(checkedAt) &&
      section.amenities.accessible?.available !== false);
    if (reviewed?.visit && allowEckero && (!karingsundSeasonReview || karingsundDestination &&
      Date.parse(reviewed.sources.visit.checkedAt) <= Date.parse(checkedAt)) && allowLahtiReview(reviewed.sources?.visit) && allowVantaaReview(reviewed.sources?.visit) &&
      allowHelsinkiOutdoorReview(reviewed.sources?.visit) && allowTurkuReview(reviewed.sources?.visit) &&
      allowNordreFolloVisitorReview(candidate.market, facility, section, reviewed.sources?.visit, checkedAt) &&
      validReview(reviewed.sources?.visit, section.sources?.visit)) {
      const links = new Map((reviewed.visit.links ?? []).map(link => [link.url, link]));
      for (const link of section.visit?.links ?? []) if (!links.has(link.url)) links.set(link.url, link);
      if (reykjafjardarlaug && reviewed.sources.visit.url === arnar && links.has(arnar)) links.delete(mixedDirectory);
      const grundarfjordurReviewed = grundarfjordur && reviewed.sources.visit.url === "https://www.grundarfjordur.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamidstod"
        && links.has(reviewed.sources.visit.url);
      if (grundarfjordurReviewed) links.delete("https://www.grundarfjordur.is/is/frettir-og-tilkynningar/sundlaug-grundarfjardar-lokud-yfir-paskana");
      const reviewedNotes = reviewed.visit.notes ?? [];
      const hellulaugAccessReviewed = candidate.market === "is" && facility.id === "is-hellulaug" && section.id === facility.id
        && facility.municipalityCode === "4604" && section.website === "https://www.westfjords.is/en/place/hellulaug"
        && section.address === "Vatnsfjörður við Flókalund, 451 Patreksfjörður"
        && reviewed.sources.visit.url === "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/sumarid-i-vesturbyggd/"
        && reviewedNotes.includes("Ferðavefir lýsa ókeypis baði með valfrjálsu framlagi. Sveitarfélagið segir að Hellulaug sé opin allan sólarhringinn að því gefnu að vegir séu opnir; athugið færð fyrir ferðina.");

      if (candidate.market === "is" && facility.id === "is-sundlaugin-solgordum" && section.id === facility.id
        && reviewed.sources.visit.url === "https://sotisummits.is/en/article/a-living-tradition-icelandic-pool-culture-at-soti-lodge/"
        && section.location?.[0] === 66.0525629 && section.location?.[1] === -19.1223727
        && reviewed.location?.[0] === 66.05217 && reviewed.location?.[1] === -19.11775) {
        section.location = reviewed.location;
      }
      if (karingsundSeasonReview && reviewedNotes.some(note => note.startsWith("Poolsäsong 2027 enligt Käringsund:")) &&
        section.closure?.url === karingsundSeasonUrl && section.closure.from === "2026-09-07" && section.closure.to === "2026-12-31" &&
        section.closure.text === "Utepoolerna är stängda för säsongen. Pooldatum för 2027 är ännu inte publicerade." &&
        section.sources.status?.url === karingsundSeasonUrl && section.sources.status.checkedAt === "2026-12-07T14:44:23.842Z") {
        // Correct obsolete copy, not the scope, time span or freshness of the pre-existing closure.
        section.closure = { ...section.closure, text: "Utepoolerna är stängda för säsongen 2026." };
      }
      const byltaGymPassReviewed = candidate.market === "is" && facility.id === "is-bylta" && section.id === facility.id
        && reviewed.sources.visit.url === "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/bylta/"
        && reviewedNotes.includes("Kort í þreksal gilda einnig í Bröttuhlíð á Patreksfirði samkvæmt sveitarfélaginu. Það staðfestir ekki að aðgangur í pott og gufu gildi á báðum stöðum.");
      const replacesNautholsvikPrice = candidate.market === "is" && section.id === "is-nautholsvik" &&
        reviewed.sources.visit.url === "https://reykjavik.is/en/geothermal-beach/fees" &&
        reviewedNotes.some(note => note.startsWith("Adult single admission to the managed bathing facilities is 2,100 ISK"));
      // Only retire exact previously published Center Hotels claims once newer scoped evidence replaces them.
      const midgardurAgeReviewed = candidate.market === "is" && facility.id === "is-midgardur-spa" && section.id === facility.id
        && reviewed.sources.visit.url === "https://www.centerhotels.com/is/hotel-midgardur-reykjavik-midgardur-spa"
        && reviewedNotes.some(note => note.startsWith("Enska síða hótelsins lýsir sérstökum fjölskyldutímum"));
      const thingholtPriceReviewed = candidate.market === "is" && facility.id === "is-thingholt-spa" && section.id === facility.id
        && reviewed.sources.visit.url === "https://www.centerhotels.com/is/hotel-thingholt-reykjavik-thingholt-spa"
        && reviewedNotes.some(note => note.startsWith("Stakur aðgangur kostar 4.500 kr. samkvæmt síðu Þingholts spa."));
      const editionPriceReviewed = candidate.market === "is" && facility.id === "is-reykjavik-edition-spa" && section.id === facility.id
        && reviewed.sources.visit.url === "https://www.marriott.com/en-gb/hotels/hotel-information/fitness-spa-services/rekeb-the-reykjavik-edition/"
        && reviewedNotes.includes("Spa access is 4,350 ISK for hotel guests and 10,000 ISK for non-hotel guests. The spa is for guests aged 18 and over.");
      const askjaPriceReviewed = candidate.market === "is" && facility.id === "is-natura-spa" && section.id === facility.id
        && facility.municipalityCode === "0000" && section.website === reviewed.website
        && reviewed.sources.visit.url === "https://www.reykjavikspa.is/is/reykjavik-spa-askja/"
        && reviewedNotes.includes("Reykjavík Spa Askja lists 6,900 ISK for spa admission and 3,800 ISK for hotel guests.");
      const gvendarlaugTuesdayReviewed = candidate.market === "is" && facility.id === "is-gvendarlaug" && section.id === facility.id
        && facility.municipalityCode === "4902" && section.website === "https://laugarholl.is/is/sundlaug"
        && reviewed.website === section.website && reviewed.sources.visit.url === "https://www.laugarholl.is/natural-pools"
        && reviewedNotes.includes("Laugarhóll lists different Tuesday cleaning periods on its swimming pool and natural pools pages. Check Tuesday pool access directly before travelling.");
      const geoSeaHoursReviewed = candidate.market === "is" && section.id === "is-geosea"
        && reviewed.sources.visit.url === "https://www.geosea.is/about-us/geosea"
        && reviewedNotes.some(note => note.includes("íslenska síðan opnun kl. 10:00 og enska kl. 12:00"));
      const highlandSeasonReviewed = candidate.market === "is" && section.id === "is-highland-baths"
        && reviewed.sources.visit.url === "https://highlandbase.is/highland-baths"
        && reviewedNotes.some(note => note.startsWith("The baths page advertises public day entry 1 June to 31 October"));
      const seltjarnarnesMaintenanceReviewed = candidate.market === "is" && section.id === "is-seltjarnarneslaug"
        && reviewed.sources.visit.url === "https://www.seltjarnarnes.is/is/mannlif-nattura/hreyfing-og-utivist/sundlaugin"
        && reviewedNotes.some(note => note.includes("fimm virka daga í maí"));
      const bjarnalaugConflictReviewed = candidate.market === "is" && section.id === "is-bjarnalaug"
        && reviewed.sources.visit.url === "https://www.akranes.is/is/english/sports-and-leisure-activities/swimming-pools"
        && reviewedNotes.some(note => note.includes("ósamræmda vetraropnun"));
      const jadarsbakkalaugTariffReviewed = candidate.market === "is" && section.id === "is-jadarsbakkalaug"
        && reviewed.admission?.some(item =>
          item.url === "https://www.akranes.is/is/gjaldskra-sundlauga/gjaldskra-ithrottamannvirkja"
          && item.prices.includes("Öryrkjar frítt með örorkuskírteini")
          && Date.parse(item.checkedAt) <= Date.parse(checkedAt));
      const kleppjarnsreykjumOpeningReviewed = candidate.market === "is" && section.id === "is-sundlaugin-kleppjarnsreykjum"
        && reviewed.sources.visit.url === "https://borgarbyggd.is/fundargerdir/20079"
        && reviewedNotes.some(note => note.includes("Sveitarstjórn samþykkti tillögu um opnun 12. nóvember 2026"));
      const reykjastrondSeasonReviewed = candidate.market === "is" && section.id === "is-grettislaug-reykjastrond"
        && reviewed.sources.visit.url === "https://www.visitakureyri.is/en/see-and-do/you-can-do-anything/1-32"
        && reviewedNotes.some(note => note.startsWith("Visit Akureyri birtir 08:00–22:00"));
      if (kleppjarnsreykjumOpeningReviewed) {
        const hours = section.hours.filter(group => !(
          group.kind === "swim" && group.label === "Lokað yfir veturinn"
          && group.validFrom === "2026-12-08" && group.validTo === "2027-01-31"
          && group.source?.url === "https://borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar"
          && group.notes?.includes("Summer-only pool, daily 09:00-18:00, 7 Jun-14 Aug (municipal news says to 18 Aug).")
          && group.week.every(day => Array.isArray(day) && day.length === 0)
        ));
        if (hours.length !== section.hours.length) {
          section.hours = hours;
          if (!hours.length && section.sources.hours.url === "https://borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar") {
            section.sources.hours = { ...section.sources.hours, checkedAt: "" };
          }
        }
      }
      const priorNotes = (section.visit?.notes ?? []).filter(note =>
        !(hellulaugAccessReviewed && note === "Ferðavefir lýsa ókeypis baði með valfrjálsu framlagi. Enginn staðfestur fastur opnunartími liggur fyrir.") &&
        !(grundarfjordurReviewed && note === "Winter hours per the official table: Mon–Fri 07:00–08:00 & 15:00–21:00, Sat 13:00–17:00, Sun closed — resolves the earlier ambiguous table layout.") &&
        !(byltaGymPassReviewed && note === "Kort gilda einnig í Bröttuhlíð á Patreksfirði.") &&
        !(replacesNautholsvikPrice && note.startsWith("Public day access: adults 1,500 kr, children ")) &&
        !(midgardurAgeReviewed && (note === "Bóka þarf aðgang að minnsta kosti sólarhring fyrir heimsókn. Sérstakur fjölskyldutími er í boði." ||
          note === "Family hours 06:00–11:00 ages 6–12 with an adult, from 11:30 ages 14+ with an adult — the overview page says 'adults', flagging an inconsistency.")) &&
        !(editionPriceReviewed && note === "Day visitors yes: non-residents 10,000 ISK/day, residents 4,350 ISK, free with a 30+ min treatment. Age 18+.") &&
        !(askjaPriceReviewed && (note === "Admission 6,900 ISK, hotel guests 3,800 ISK; last admission 30 minutes before closing." ||
          note === "Íslandshótel and the booking service list different adult prices. The hotel displays 5,900 ISK for one entry, while the booking service lists 6,900 ISK for an 80-minute visit. The hotel lists 3,800 ISK for hotel guests.")) &&
        !(gvendarlaugTuesdayReviewed && note === "Þrif á þriðjudögum — laugin opnar aftur 18-22.") &&
        !(geoSeaHoursReviewed && note === "Vetraropnun á forsíðu: mán-fim 16:00-22:00, fös-sun 12:00-22:00.") &&
        !(highlandSeasonReviewed && note === "Almennur aðgangur frá 15. júní til 30. september. Athugaðu færð og lausa tíma.") &&
        !(seltjarnarnesMaintenanceReviewed && note === "Sundleikfimi 4x í viku. Árleg 5 vikna vorlokun í maí.") &&
        !(bjarnalaugConflictReviewed && note === "12.5 m indoor pool with outdoor hot tub; winter only for the public (Sep–end Apr), Sat–Sun 10:00–15:00; water 33–34°C.") &&
        !(jadarsbakkalaugTariffReviewed && note === "Children free until 1 June of the year they turn 16; disabled and seniors 50% off.") &&
        !(kleppjarnsreykjumOpeningReviewed && note === "Summer only: 7 Jun–14 Aug, daily 09:00–18:00; closed the rest of the year.") &&
        !(reykjastrondSeasonReviewed && (note.startsWith("No operator website found — Facebook 'Reykir Grettislaug' only;") ||
          note === "Do NOT confuse with Grettislaug á Reykhólum (reykholar.is) — a different venue, not in this batch.")) &&
        !(thingholtPriceReviewed &&
          note === "Day visitors yes, 4,500 kr (groups of 6+ 4,700 kr incl. sparkling/beer). Age 18+; 12+ 08:00–11:00 with an adult."));
      section.visit = {
        notes: [...new Set([...priorNotes, ...reviewedNotes])],
        links: [...links.values()],
      };
      section.sources = { ...section.sources, visit: reviewed.sources.visit };
      changed = true;
    }
    if (isDanish42(candidate.market, facility, section) &&
      applyReviewedDanishAdmission(section, reviewed?.admission, checkedAt)) changed = true;
    if (applyHeidarborgNotice(candidate.market, facility, section, checkedAt)) changed = true;
    if (applyVokCurrentHoliday(candidate.market, facility, section, checkedAt)) changed = true;
    if (applyPorvooLegacyPoolCorrection(candidate.market, facility, section, reviewed, checkedAt)) changed = true;
    if (applyOdensePoolAccessReview(candidate.market, facility, section, reviewed, checkedAt)) changed = true;
    if (retireLandalBookingPlaceholder(candidate.market, facility, section, reviewed, checkedAt)) changed = true;
    if (correctSondervigBookingLink(candidate.market, facility, section, reviewed, checkedAt)) changed = true;
    if (candidate.market === seed.market &&
        applyNordicVisitorReview(candidate.market, facility, section, reviewedEntry, checkedAt)) changed = true;
    for (const [key, amenity] of Object.entries(reviewed?.amenities ?? {})) {
      if(skipSelarlaugSchoolSeedClass(candidate.market,facility,section,reviewedEntry,key,amenity,checkedAt))continue;
      if (candidate.market === "ax" && section.id === "ax-mariebad" &&
          !allowMariebadAmenityReview(alandSite, section, key, amenity, checkedAt)) continue;
      if ((candidate.market === "ax" && section.id === "ax-mariebad" && key === "babysim" ||
           eckeroReview && key === "accessible") &&
          (!alandSite || section.amenities[key]?.available != null ||
            !(Date.parse(amenity.source?.checkedAt) <= Date.parse(checkedAt)))) continue;
      if (!allowLahtiReview(amenity.source) || !allowVantaaReview(amenity.source) ||
        !allowHelsinkiOutdoorReview(amenity.source) || !allowTurkuReview(amenity.source) ||
        !allowNordreFolloVisitorReview(candidate.market, facility, section, amenity.source, checkedAt) ||
        !validReview(amenity.source, section.amenities?.[key]?.source)) continue;
      section.amenities = { ...section.amenities, [key]: amenity };
      changed = true;
    }
  }
  return changed;
}

export { newerSource, isDanish42, preserveVerifiedClosures, retainsNamedVerifiedClosures, addReviewedVenues, matchesReviewedIcelandDestination, applyReviewedSections };
