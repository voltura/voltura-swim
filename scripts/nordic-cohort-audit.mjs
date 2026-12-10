import { availability, fresh, hoursFor, hoursInPeriod, noticeApplies, plannedSwimWindows, publicHoursFor } from "../src/availability.ts";
import { markets } from "../src/markets.ts";

export const nordicMarkets = ["ax","dk","fi","is","no"];
const compare = (a,b) => a < b ? -1 : a > b ? 1 : 0;
const sorted = set => [...set].sort(compare);
const states = ["missing_public_schedule","admission_unconfirmed","prerequisite_stale","stale_regular",
  "dated_only","out_of_period","restricted_only","reservation_only","confirmed_closure","fresh_regular"];
const publicIntervals = intervals => (intervals ?? []).filter(i=>!i.restricted);
const review = ["missing_public_schedule","admission_unconfirmed","restricted_only","out_of_period"];
const isPoolScoped = ({poolLength,poolName,poolKind})=>Boolean(poolLength||poolName||poolKind);
const shiftDate = (date, offset) => new Date(Date.parse(date+"T00:00:00Z")+offset*86400000).toISOString().slice(0,10);

function sourceUrl(value) {
  try {
    const url = new URL(value);
    if (!["http:","https:"].includes(url.protocol)) return undefined;
    // Keep a useful public source link without credentials, fragments, or
    // tracking/private query parameters; the cohort key never includes a query.
    url.username = "";
    url.password = "";
    url.hash = "";
    for (const key of new Set(url.searchParams.keys())) if (!["id","omr","nodeId","tilf"].includes(key)) url.searchParams.delete(key);
    return url;
  } catch {
    return undefined;
  }
}
const hostOf = url => url.hostname.replace(/^www\./u,"");
const nonspecific = new Set(["creativecommons.org","facebook.com","instagram.com","maps.google.com","google.com","visitdenmark.com",
  "svomning.dk","swimrankings.net","api.lipas.fi","lipas.fi","laug.is","svom.no","openstreetmap.org","booking.com","halbooking.dk","sportadmin.se"]);

function leadFor(facility, section) {
  const sources = [section.sources.hours?.url, section.website, section.sources.status?.url,
    ...(section.visit?.links ?? []).map(l=>l.url), section.sources.facts?.url].map(sourceUrl).filter(Boolean);
  const genericDirectory = sourceUrl(facility.directory);
  const candidate = sources.find(url=>!nonspecific.has(hostOf(url)) &&
    !(genericDirectory && hostOf(genericDirectory)===hostOf(url) && url.pathname === "/" && !facility.operator));
  const location = facility.municipalityCode || facility.municipality || facility.id;
  return { ownerKey:candidate ? hostOf(candidate) : "unresolved:"+location,
    ownerBasis:candidate ? "source hostname; verify owner and reuse" : "no likely operator source; grouped by municipality",
    ownerUrl:candidate?.href ?? "", sourceUrls:[...new Set(sources.map(url=>url.href))] };
}

function local(market, now) {
  const zone = markets[market].zone;
  const date = new Intl.DateTimeFormat("en-CA",{timeZone:zone}).format(now);
  const parts = new Intl.DateTimeFormat("en-GB",{timeZone:zone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now);
  return {date,minute:Number(parts.find(p=>p.type==="hour").value)*60+Number(parts.find(p=>p.type==="minute").value)};
}

function measure(facility, section, now, clock, horizon) {
  const {date} = clock;
  const {sources} = section;
  const swim = section.hours.filter(g=>g.kind==="swim");
  const regular = swim.filter(g=>g.week.some(intervals=>publicIntervals(intervals).length));
  const relevant = regular.filter(g=>horizon.some(day=>hoursInPeriod(g,day)));
  const current = regular.filter(g=>hoursInPeriod(g,date));
  const gates = section.hours.filter(g=>g.kind==="entry");
  const flags = new Set();
  const app = availability(facility,now,true,[section],clock).kind;
  const confirmedNotice = section.closure && noticeApplies(section.closure,date) &&
    [sources.hours,sources.status,sources.directory,sources.details].some(s=>s?.url===section.closure.url && fresh(s,now));
  const outlook = horizon.flatMap(day=>swim.flatMap(group=> {
    const raw = publicIntervals(hoursFor(section,group,day));
    if (!raw.length) return [];
    const arrivals = publicIntervals(publicHoursFor(section,group,day));
    const gateStarts = arrivals.map(i=>i.start);
    const candidateStarts = new Set([...raw.map(i=>i.start),...gateStarts]);
    const plans = [...candidateStarts].some(minute=>plannedSwimWindows(section,group,now,{date:day,minute,duration:30}).length);
    return [{day,group,arrivals:arrivals.length,plans}];
  }));
  const posted = outlook.length;
  const admitted = outlook.some(row=>row.arrivals);
  const thirtyMinute = outlook.some(row=>row.plans);
  const validDated = section.exceptions.some(x=>(!x.kind||x.kind==="swim") && x.to>=date &&
    (x.unconfirmed || x.intervals || x.cap!==undefined || x.floor!==undefined));
  const datedOnly = !current.length && Boolean(validDated || posted);
  const scopeRisk = outlook.some(({group,arrivals})=>arrivals && !isPoolScoped(group)) &&
    (section.pools.some(p=>p.kind==="teaching" || p.restricted) ||
      new Set(section.pools.map(p=>p.swimLength??p.length).filter(x=>x>0)).size>1);
  if (section.exceptions.some(x=>x.unconfirmed && horizon.some(day=>noticeApplies(x,day)))) flags.add("dated_hours_unconfirmed");
  if(scopeRisk && !section.reservationOnly) flags.add("review_unscoped_basin_matches");
  if(posted&&!admitted&&gates.length) flags.add("no_confirmed_arrival_window");
  else if(admitted&&!thirtyMinute) flags.add("no_30_minute_plan_in_horizon");
  if(section.statusRequired && !fresh(sources.status,now)) flags.add("status_source_stale_or_missing");
  if(section.outdoorStatusRequired && (!fresh(sources.status,now) || !section.statusRequired && !fresh(sources.directory,now))) flags.add("outdoor_status_prerequisite_stale_or_missing");
  if ((!fresh(sources.hours,now) || current.length && current.every(g=>!fresh(g.source,now))) && (current.length || posted)) flags.add("hours_check_stale_or_missing");
  // The actual app pulls in some generic basin matches; this flag is a
  // review candidate, not an assertion that the scope is wrong.
  if(!section.reservationOnly && outlook.some(row=>row.group.notes?.some(s=>/kassa|ticket desk|billetsalg/iu.test(s)))) flags.add("read_ticket_scope_notes");

  let state;
  const datedClosure = section.exceptions.some(x=>(!x.kind||x.kind==="swim") && noticeApplies(x,date) && x.intervals?.length===0);
  if (confirmedNotice || datedClosure && fresh(sources.hours,now) && swim.length &&
      swim.every(g=>Array.isArray(hoursFor(section,g,date)) && hoursFor(section,g,date).length===0)) state="confirmed_closure";
  else if (section.reservationOnly) state="reservation_only";
  else if (gates.length && posted && !admitted) state="admission_unconfirmed";
  else if ((current.length || posted) && (flags.has("status_source_stale_or_missing") || flags.has("outdoor_status_prerequisite_stale_or_missing"))) state="prerequisite_stale";
  else if (current.length) state=fresh(sources.hours,now) && current.some(g=>fresh(g.source,now)) ? "fresh_regular" : "stale_regular";
  else if (datedOnly) state="dated_only";
  else if (relevant.length || regular.length) state="out_of_period";
  else if (swim.some(g=>g.week.some(w=>w?.some(i=>i.restricted)))) state="restricted_only";
  else state="missing_public_schedule";

  return {state,app,flags:sorted(flags),programmeGroups:swim.length,
    upcomingWaterProgrammes:posted, hasArrivalWindow:admitted, hasThirtyMinuteEvidence:thirtyMinute,
    hoursCheckedAt:sources.hours?.checkedAt ?? ""};
}

export function buildNordicCohortReport(market, catalogue, {at, snapshot, days=7}) {
  if (!nordicMarkets.includes(market) || !Number.isInteger(days) || days<1 || days>31) throw new Error("Invalid market or 1–31 day horizon");
  const now=new Date(at);
  if (!Number.isFinite(now.getTime())) throw new Error("An explicit audit instant is required");
  const clock=local(market,now);
  const horizon=Array.from({length:days},(_,i)=>shiftDate(clock.date,i));
  const cohorts = new Map(), rows = [];
  for(const facility of catalogue.facilities) for(const section of facility.sections) {
    const lead = leadFor(facility,section);
    const row={facilityId:facility.id,sectionId:section.id,facility:facility.name,
      municipality:facility.municipality,operator:facility.operator,...lead,...measure(facility,section,now,clock,horizon)};
    rows.push(row);
    const cohort = cohorts.get(row.ownerKey) ?? {ownerKey:row.ownerKey, ownerBasis:row.ownerBasis,
      facilities:new Set(), repair:new Set(), refresh:new Set(), byState:Object.fromEntries(states.map(state=>[state,new Set()])),
      scopeReview:new Set(), operators:new Set(), urls:new Set()};
    cohort.facilities.add(row.facilityId);
    cohort.byState[row.state].add(row.facilityId);
    if(row.operator) cohort.operators.add(row.operator);
    if(row.ownerUrl) cohort.urls.add(row.ownerUrl);
    if(review.includes(row.state)) cohort.repair.add(row.facilityId);
    if(row.state==="stale_regular" || row.state==="prerequisite_stale") cohort.refresh.add(row.facilityId);
    if(row.flags.includes("review_unscoped_basin_matches")) cohort.scopeReview.add(row.facilityId);
    cohorts.set(row.ownerKey,cohort);
  }
  rows.sort((a,b)=>compare(a.facilityId,b.facilityId)||compare(a.sectionId,b.sectionId));
  const owners=[...cohorts.values()].map(({facilities,repair,refresh,byState,scopeReview,operators,urls,...c})=>({
    ...c,facilities:facilities.size,repairLeads:repair.size,refreshLeads:refresh.size,scopeReviewLeads:scopeReview.size,
    byState:Object.fromEntries(states.map(state=>[state,byState[state].size])),
    operators:sorted(operators),sourceUrls:sorted(urls),examples:sorted(repair.size?repair:refresh.size?refresh:facilities).slice(0,5),
  })).sort((a,b)=>Number(a.ownerKey.startsWith("unresolved:"))-Number(b.ownerKey.startsWith("unresolved:")) ||
    b.repairLeads-a.repairLeads || b.refreshLeads-a.refreshLeads || b.scopeReviewLeads-a.scopeReviewLeads || compare(a.ownerKey,b.ownerKey));
  const sectionStates = Object.fromEntries(states.map(state=>[state,rows.filter(r=>r.state===state).length]));
  return {market,snapshot,generatedAt:catalogue.generatedAt,auditAt:now.toISOString(),localDate:clock.date,days,
    facilities:catalogue.facilities.length,sections:rows.length,sectionStates,
    caveat:"Source-host cohorts are research leads, not verified owner identity, shared programme or confirmed coverage.",
    cohorts:owners,rows};
}

const csvCell = value => {
  const str = Array.isArray(value)?value.join(" | "):String(value??"");
  const safe = /^[=+\-@\t\r]/u.test(str.trimStart()) || /^[\t\r]/u.test(str) ? "'"+str : str;
  return '"'+safe.replaceAll('"','""')+'"';
};
export function cohortCsv(report, detail=false) {
  const columns=detail ? ["facilityId","sectionId","facility","municipality","operator","ownerKey","ownerBasis","ownerUrl",
    "state","app","flags","programmeGroups","upcomingWaterProgrammes","hasArrivalWindow","hasThirtyMinuteEvidence","hoursCheckedAt","sourceUrls"] :
    ["ownerKey","ownerBasis","facilities","repairLeads","refreshLeads","scopeReviewLeads",...states,"operators","sourceUrls","examples"];
  const rows=detail?report.rows:report.cohorts.map(row=>({...row,...row.byState}));
  const prefix=["market","snapshot","generatedAt","auditAt","localDate","days"];
  return [[...prefix,...columns].map(csvCell).join(","),...rows.map(row=>[...prefix.map(k=>report[k]),...columns.map(k=>row[k])].map(csvCell).join(","))].join("\r\n")+"\r\n";
}
