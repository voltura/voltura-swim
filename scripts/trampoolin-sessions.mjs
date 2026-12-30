export const trampoolinScheduleUrl = "https://trampoolin.on-courze.app/api/oncourse-schedule/load";
export const trampoolinFacilitiesUrl = "https://trampoolin.on-courze.app/api/oncourse-facilities-map?database=trampoolin";
const facilityNumbers = "155,71,30,23,163,32,49,35,120,113,134,19,38,165,46,76";
export const trampoolinSourceUrl = "https://trampoolin.on-courze.app/sv/schedule?facilities=" + facilityNumbers;
const wanted = new Set(facilityNumbers.split(",").map(Number));
const familyTitle = "Familjesim Öppen simning 1 timme";
const familyGroups = {
  195: "Familjesim / hyr bassäng / badkalas Skåne",
  294: "Jullovsaktiviteter Storsthlm",
  396: "Familjesim",
};
export const trampoolinVenues = Object.freeze({
  120: Object.freeze({ name: "Kungsholmstorg", address: "Södra Agnegatan 20", zip: "112 21", city: "Stockholm",
    point: "(59.328856,18.041309)", groups: Object.freeze([294,396]) }),
  49: Object.freeze({ name: "Friskis & Svettis Malmö", address: "Friisgatan 45", zip: "214 21", city: "Malmö",
    point: "(55.59392,13.0097468)", groups: Object.freeze([195,396]) }),
});
// The booking UI mixes course-specific eligibility with default category ages.
// Bind each reviewed category default exactly; never promote it as an actual
// age rule for this product. Course-specific bounds must remain null.
const reviewedCategoryAges = {195:[{months:3},{years:1}],294:[{months:3},{years:99}],396:[null,null]};
const disclosure = /^Öppen simtid för alla, liten som stor\. Är barnet under 1 år rekommenderar vi att man har gått på Babysim Boka plats för alla som ska vara med och simma\. Pris: \d+(?:[,.]\d{1,2})? kr per person\.$/u;
const stockholm = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", year:"numeric", month:"2-digit",
  day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23" });
const plain = v => typeof v === "string" ? v.normalize("NFC").replace(/\s+/gu," ").trim() : "";
const object = value => Boolean(value && typeof value === "object" && !Array.isArray(value));
const isoUtc = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/u;
function clock(value) {
  if(typeof value !== "string" || !isoUtc.test(value)) return null;
  const time = Date.parse(value);
  if(!Number.isFinite(time) || new Date(time).toISOString().slice(0,19) !== value.slice(0,19)) return null;
  const fields = Object.fromEntries(stockholm.formatToParts(time).map(({type,value:part})=>[type,part]));
  return {date:fields.year+"-"+fields.month+"-"+fields.day, minute:Number(fields.hour)*60+Number(fields.minute),
    second:Number(fields.second), time, aligned:time%60000===0};
}
const uint = value => {
  if(typeof value === "string" && /^(?:0|[1-9]\d{0,6})$/u.test(value)) return Number(value);
  return Number.isSafeInteger(value) && value>=0 && value<=1_000_000 ? value : null;
};
function ageMatches(value,expected) {
  if(expected===null) return value===null;
  if(!object(value)) return false;
  const [unit]=Object.keys(expected);
  return Object.keys(value).length===1 && value[unit]===expected[unit];
}
function fail(reason) { throw new Error("Trampoolin public schedule: "+reason); }

function facilityWitness(raw) {
  if(!Array.isArray(raw)||raw.length!==1||!Array.isArray(raw[0])||raw[0].length>256) fail("facility roster format changed");
  const byId = new Map(), byName = new Map();
  for(const item of raw[0]) {
    if(!object(item)||!Number.isSafeInteger(item.facility_no)||!plain(item.facility_name)||
      byId.has(item.facility_no)||byName.has(plain(item.facility_name))) fail("ambiguous facility roster");
    byId.set(item.facility_no,item);
    byName.set(plain(item.facility_name),item.facility_no);
  }
  if([...wanted].some(n=>!byId.has(n))) fail("requested facility is missing from inventory");
  for(const [id,venue] of Object.entries(trampoolinVenues)) {
    const item = byId.get(Number(id));
    if(item.facility_name!==venue.name||item.facility_address1!==venue.address||item.facility_address2!==null||
      item.facility_zip_code!==venue.zip||item.facility_city!==venue.city||item.facility_lat_lng!==venue.point) fail("reviewed venue identity changed");
  }
  return byName;
}

export const trampoolinLapLabel = "Motionssim";
const lapTitle = "Motionssimning 1 lektion";
const lapGroup = "Motionssimning - Friskis & Svettis Parkmöllan";

function parkmollanLapSessions(rows, roster, checked) {
  const seen = new Set(), windows = new Set(), sessions = [];
  let found = false;
  for (const row of rows) {
    if (plain(row.course) !== lapTitle || roster.get(plain(row.facility)) !== 49) continue;
    if (row.group_no !== 238 || plain(row.group) !== lapGroup ||
        row.facility !== trampoolinVenues[49].name || row.facility_city !== "Malmö" ||
        row.area !== "Friskis & Svettis 2" || seen.has(row.course_no)) return;
    seen.add(row.course_no);
    if (typeof row.wait_only !== "boolean" || typeof row.timetable !== "boolean" ||
        typeof row.group_current_cust_only !== "boolean" || typeof row.group_is_product !== "boolean" ||
        !Array.isArray(row.prerequisites) || !Array.isArray(row.first_week_timeslots) ||
        row.age_min !== null || row.age_max !== null || row.course_age_min !== null || row.course_age_max !== null ||
        row.age_flex !== false || row.group_header_no !== null || row.group_header !== null ||
        typeof row.price !== "string" || !/^[1-9]\d{0,3}[.]\d\d$/u.test(row.price)) return;
    const start = clock(row.first_timeslot_start), end = clock(row.first_timeslot_end);
    const from = clock(row.course_start), to = clock(row.course_end);
    const saleFrom = clock(row.web_start), saleTo = clock(row.web_end);
    const [slot] = row.first_week_timeslots;
    if (!start?.aligned || !end?.aligned || !from || !to || !saleFrom || !saleTo ||
        end.date !== start.date || from.date !== start.date || to.date !== start.date ||
        end.time - start.time !== 3_600_000 || end.minute - start.minute !== 60 ||
        row.first_week_timeslots.length !== 1 || !object(slot) ||
        clock(slot.start)?.time !== start.time || clock(slot.end)?.time !== end.time ||
        saleTo.date !== start.date || saleTo.minute !== 0 || !saleTo.aligned || saleFrom.time >= saleTo.time) return;
    const info = plain(row.web_info);
    if (!info.startsWith("Simma i lugn miljö") || !/\bOrdinarie pris \d+(?:[,.]\d{1,2})?\s*kr[.]/u.test(info) ||
        /\b(?:endast för medlemmar|slutet sällskap|inte öppet för allmänheten)\b/iu.test(info)) return;
    found = true;
    const key = [start.date,start.minute,end.minute].join("|");
    if (windows.has(key)) return;
    windows.add(key);
    if (!row.timetable || row.wait_only || row.group_current_cust_only || row.group_is_product ||
        row.prerequisites.length || saleFrom.time > checked.time || saleTo.time <= checked.time || start.time <= checked.time) continue;
    const seats = [row.regs,row.total_quantity,row.wait_list,row.total_wait_quantity,row.max_participants].map(uint);
    if (seats.some(n => n === null)) return;
    const [registered,total,waiting,totalWaiting,maximum] = seats;
    if (!maximum || registered >= maximum || total >= maximum || waiting || totalWaiting) continue;
    sessions.push({id:row.course_no,date:start.date,start:start.minute,end:end.minute,kind:"lap",
      label:trampoolinLapLabel,restricted:true,publicBookable:true});
  }
  return found ? sessions.sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start||a.id-b.id) : undefined;
}

/** Parses a full anonymous UI response. No course dates, entry rules or prices are seeded. */
export function parseTrampoolinSessions(schedule, facilities, stamp, { independentVenues = false } = {}) {
  const personalClock = clock(stamp instanceof Date ? stamp.toISOString() : stamp);
  if(!personalClock) fail("invalid check time");
  const roster = facilityWitness(facilities);
  if(!Array.isArray(schedule)||schedule.length!==6||!Array.isArray(schedule[0])||schedule[0].length>12_000||
    !Array.isArray(schedule[1])||!Array.isArray(schedule[2])||schedule[2].length!==1||
    !object(schedule[2][0])||schedule[2][0].oc_show_all_identical_courses!=="TRUE"||
    !["TRUE","FALSE"].includes(schedule[2][0].olreg_course_full_when_regwait_exists)||
    !Array.isArray(schedule[3])||!object(schedule[4])||!Array.isArray(schedule[5])) fail("invalid or partial schedule envelope");

  const result = new Map(Object.keys(trampoolinVenues).map(value=>[Number(value),{sourceUrl:"https://trampoolin.on-courze.app/sv/schedule?facilities="+value,sessions:[]}]));
  const represented = new Set(), timed = new Set(), familyInventory = new Set(), courseIds = new Set(), emitted = new Set();
  const offered = new Set();
  for(const row of schedule[0]) {
    if(!object(row)||!Number.isSafeInteger(row.course_no)||row.course_no<=0||
      typeof row.course!=="string"||!Number.isSafeInteger(row.group_no)||typeof row.group!=="string"||
      !Object.hasOwn(row,"facility")||!Object.hasOwn(row,"first_timeslot_start")||
      !Object.hasOwn(row,"first_timeslot_end")) fail("schedule row lacks required fields");
    const id = roster.get(plain(row.facility));
    if(id!==undefined && wanted.has(id)) {
      represented.add(id);
      if(clock(row.first_timeslot_start)&&clock(row.first_timeslot_end)) timed.add(id);
    }
    const venue = trampoolinVenues[id];
    if(!venue||plain(row.course)!==familyTitle) continue;
    offered.add(id);
    if(courseIds.has(row.course_no)) fail("duplicate family activity identifier");
    courseIds.add(row.course_no);
    if(row.facility!==venue.name||row.facility_city!==venue.city) fail("reviewed activity venue identity changed");
    if(!venue.groups.includes(row.group_no)) continue;
    if(plain(row.group)!==familyGroups[row.group_no]) fail("reviewed family group identity changed");
    if(typeof row.group_current_cust_only!=="boolean"||typeof row.group_is_product!=="boolean"||
      typeof row.wait_only!=="boolean"||typeof row.timetable!=="boolean"||!Array.isArray(row.prerequisites)||
      !(Array.isArray(row.first_week_timeslots)||row.first_week_timeslots===null)||!Object.hasOwn(row,"course_age_min")||!Object.hasOwn(row,"course_age_max")) fail("reviewed family activity schema changed");
    if(row.group_current_cust_only||row.group_is_product||!row.timetable||row.prerequisites.length||
      row.course_age_min!==null||row.course_age_max!==null||row.group_header_no!==null) continue;
    const [ageMin,ageMax] = reviewedCategoryAges[row.group_no];
    if(!ageMatches(row.age_min,ageMin)||!ageMatches(row.age_max,ageMax)) fail("reviewed category ages changed");
    if(!disclosure.test(plain(row.web_info))) fail("reviewed public family disclosure changed");

    const first = clock(row.first_timeslot_start), last = clock(row.first_timeslot_end);
    if(!row.first_timeslot_start&&!row.first_timeslot_end&&!row.first_week_timeslots?.length) continue;
    if(!first||!last||!Array.isArray(row.first_week_timeslots)) fail("invalid family activity times");
    const courseFrom = clock(row.course_start), courseTo = clock(row.course_end);
    if(!courseFrom||!courseTo) fail("missing family activity date bounds");
    if(courseFrom.date!==first.date||courseTo.date!==first.date||row.first_week_timeslots.length!==1) continue;
    const slot = row.first_week_timeslots[0];
    if(!object(slot)||clock(slot.start)?.time!==first.time||clock(slot.end)?.time!==last.time) fail("conflicting family time slot");
    if(!first.aligned||!last.aligned||first.date!==last.date||last.time-first.time!==3600000||
      last.minute-first.minute!==60) continue;
    familyInventory.add(id);
    if(row.wait_only||first.time<=personalClock.time) continue;

    const saleFrom = clock(row.web_start), saleTo = clock(row.web_end);
    if(!saleFrom||!saleTo) fail("missing family activity sales window");
    if(saleFrom.time>personalClock.time||saleTo.time<personalClock.time||saleTo.date>first.date) continue;
    // The operator publishes date-like midnight bounds. Do not extrapolate
    // potential same-date bookability after that timestamp or ever expose it
    // as a latest entry time. At the exact cutoff we cannot promise a seat.
    if(saleTo.time===personalClock.time) continue;

    const seats = [row.regs,row.total_quantity,row.wait_list,row.total_wait_quantity,row.max_participants].map(uint);
    if(seats.some(value=>value===null)) fail("invalid family capacity fields");
    const [registered,total,waiting,totalWaiting,maximum] = seats;
    if(!maximum||registered>=maximum||total>=maximum||waiting||totalWaiting) continue;
    const key = [id,first.date,first.minute,last.minute].join("|");
    if(emitted.has(key)) fail("duplicate family window at one venue");
    emitted.add(key);
    result.get(id).sessions.push({id:row.course_no,date:first.date,start:first.minute,end:last.minute,kind:"family",
      label:"Familjesim",restricted:true,publicBookable:true});
  }
  // The provider exposes no count/cursor. Require both exact venues with
  // dated inventory and broad representation of the requested roster.
  // A healthy snapshot can still have zero *bookable family* sessions.
  if(represented.size<8||[...result.keys()].some(id=>!timed.has(id))) fail("requested schedules missing from inventory");
  const missing = [...result.keys()].filter(id => !familyInventory.has(id));
  if (missing.length) {
    // A venue can still list courses after its last single-entry swim is gone.
    // Only the collector can consume a result that omits an entire venue. Never
    // clear that venue's saved schedule, or infer an empty programme elsewhere.
    if (!independentVenues || missing.some(id => offered.has(id)) ||
        ![...result.values()].some(entry => entry.sessions.length)) {
      fail("reviewed family activities missing from venue inventory");
    }
    for (const id of missing) result.delete(id);
  }
  for(const {sessions} of result.values()) sessions.sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start||a.id-b.id);
  const lapSessions = parkmollanLapSessions(schedule[0], roster, personalClock);
  if (lapSessions !== undefined && result.has(49)) result.get(49).lapSessions = lapSessions;
  return result;
}

export async function collectTrampoolinSessions(fetchOfficial, stamp) {
  const facilities = await fetchOfficial(trampoolinFacilitiesUrl,"json");
  facilityWitness(facilities);
  const schedule = await fetchOfficial(trampoolinScheduleUrl,"json",{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({database:"trampoolin",facilities:facilityNumbers}),
  });
  return parseTrampoolinSessions(schedule,facilities,stamp,{ independentVenues: true });
}
