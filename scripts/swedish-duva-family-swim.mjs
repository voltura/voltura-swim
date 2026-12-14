import { load } from "cheerio";

const base = "https://mona.on-courze.app";
const site = "https://duvapool.se/familjesim/";
const booking = base + "/sv/schedule?facilities=11&groups=103";
const rosterUrl = base + "/api/oncourse-facilities-map?database=mona";
const inventoryUrl = base + "/api/oncourse-schedule/load";
const label = "Familjesim";
const formatter = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short", timeStyle: "short" });

function dateClock(value) {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:00(?:\.000)?Z$/u.test(value)) return;
  const time = Date.parse(value);
  if (!Number.isFinite(time) || new Date(time).toISOString() !== value.replace(/(?<![.]000)Z$/u, ".000Z")) return;
  const parts = Object.fromEntries(formatter.formatToParts(time).map(part => [part.type, part.value]));
  return { date: parts.year + "-" + parts.month + "-" + parts.day, minute: Number(parts.hour) * 60 + Number(parts.minute), time };
}
const uint = value => /^\d{1,5}$/u.test(String(value)) ? Number(value) : NaN;
const dayIndex = date => (new Date(date + "T00:00:00Z").getUTCDay() + 6) % 7;

export function parseDuvaFamilySessions(roster, inventory, stamp) {
  const pattern = /^\d{4}-\d\d-\d\d$/u;
  const day = formatter.formatToParts(new Date(stamp));
  const parts = Object.fromEntries(day.map(part => [part.type, part.value]));
  const today = parts.year + "-" + parts.month + "-" + parts.day;
  const now = Date.parse(stamp);
  if (!Number.isFinite(now) || !pattern.test(today)) throw Error("Invalid Duva source time");
  const venues = Array.isArray(roster) && roster.length === 1 && Array.isArray(roster[0])
    ? roster[0].filter(row => row?.facility_no === 11 || row?.facility_name === "Duva pool") : [];
  const venue = venues[0];
  const atVenue = row => row?.facility === venue.facility_name && (!Object.hasOwn(row, "facility_no") || row.facility_no === 11);
  if (venues.length !== 1 || venue.facility_no !== 11 || venue.facility_name !== "Duva pool" || venue.facility_city !== "Linköping" ||
      venue.facility_address1 !== "Snickaregatan 34 B") throw Error("Duva facility identity not verified");
  if (!Array.isArray(inventory) || inventory.length !== 6 || !Array.isArray(inventory[0]) || inventory[0].length > 5000 ||
      !Array.isArray(inventory[2]) || inventory[2].length !== 1 || !inventory[4] || typeof inventory[4] !== "object" ||
      !inventory[0].some(atVenue)) {
    throw Error("Missing witnessed Duva schedule inventory");
  }
  const slots = new Map(), ids = new Set();
  for (const row of inventory[0].filter(row => atVenue(row) && row.group_no === 103)) {
    if (!Number.isSafeInteger(row.course_no) || row.course_no <= 0 || ids.has(row.course_no) || row.facility !== venue.facility_name ||
        row.group !== label || typeof row.course !== "string" || typeof row.timetable !== "boolean" ||
        typeof row.wait_only !== "boolean" || typeof row.group_current_cust_only !== "boolean" ||
        typeof row.group_is_product !== "boolean" || !Array.isArray(row.prerequisites)) throw Error("Invalid Duva family swim record");
    ids.add(row.course_no);
    if (row.course !== label || !row.timetable || row.wait_only || row.group_current_cust_only || row.group_is_product ||
        row.prerequisites.length || row.group_header_no !== null ||
        [row.age_min, row.age_max, row.course_age_min, row.course_age_max].some(value => value !== null) ||
        typeof row.web_info !== "string" || !/\bför hela familjen\b/iu.test(row.web_info) ||
        /(?:hyr hela|medlemmar|endast för skola|privat grupp)/iu.test(row.web_info)) continue;
    const start = dateClock(row.first_timeslot_start), end = dateClock(row.first_timeslot_end);
    const from = dateClock(row.course_start), to = dateClock(row.course_end);
    const saleFrom = dateClock(row.web_start), saleTo = dateClock(row.web_end);
    if (!start || !end || !from || !to || !saleFrom || !saleTo || !Array.isArray(row.first_week_timeslots)) {
      throw Error("Missing dated Duva family swim boundaries");
    }
    const [session] = row.first_week_timeslots;
    if (row.first_week_timeslots.length !== 1 || start.date !== end.date || start.date !== from.date ||
        start.date !== to.date || dateClock(session?.start)?.time !== start.time || dateClock(session?.end)?.time !== end.time ||
        end.minute <= start.minute || saleTo.date !== start.date || saleTo.minute !== 0 || saleFrom.time >= saleTo.time ||
        start.date <= today || saleFrom.time > now || saleTo.time <= now) continue;
    const [regs, total, wait, totalWait, max] = [row.regs, row.total_quantity, row.wait_list, row.total_wait_quantity, row.max_participants].map(uint);
    if (![regs, total, wait, totalWait, max].every(Number.isSafeInteger) || !max) throw Error("Invalid Duva family swim inventory counts");
    if (regs >= max || total >= max || wait || totalWait) continue;
    const slotsForDay = slots.get(start.date) ?? [];
    if (slotsForDay.some(slot => start.minute < slot.end && end.minute > slot.start)) throw Error("Overlapping family swim slots");
    slotsForDay.push({ start: start.minute, end: end.minute, restricted: true, publicBookable: true });
    slots.set(start.date, slotsForDay);
  }
  return [...slots].sort(([a],[b]) => a.localeCompare(b)).map(([date, periods]) => {
    const week = Array(7).fill(null);
    week[dayIndex(date)] = periods.sort((a,b) => a.start - b.start);
    return { kind: "swim", label, facilityOnly: true, bookingSlots: true, validFrom: date, validTo: date,
      week, notes: [], source: { url: booking, checkedAt: stamp } };
  });
}

function owns(section) {
  return section?.sources.hours?.url === booking && typeof section.sources.hours.checkedAt === "string" &&
    section.hours.every(group => group.source?.url === booking && group.label === label && group.bookingSlots === true &&
      group.facilityOnly === true && group.validFrom === group.validTo);
}

export async function collectDuvaFamilySwim(section, prior, fetchOfficial, trySource, stamp, today) {
  if (section.id !== "duva-pool-motion" || section.address !== "Snickaregatan 34 B" ||
      section.website !== site || section.reservationOnly !== true || !section.booking.some(link => link.url === booking) ||
      (!owns(section) && (section.hours.length || section.sources.hours?.checkedAt))) return;
  const verified = await trySource(booking, async () => {
    const $ = load(await fetchOfficial(site));
    if ($('h1').first().text().trim() !== label || !$("a[href]").toArray().some(node => $(node).attr("href") === booking)) {
      throw Error("Missing current official Duva family swim booking link");
    }
    const roster = await fetchOfficial(rosterUrl, "json");
    const inventory = await fetchOfficial(inventoryUrl, "json", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ database: "mona", facilities: "11" }),
    });
    return parseDuvaFamilySessions(roster, inventory, stamp);
  });
  const retained = owns(prior) ? prior.hours.filter(group => group.validTo > today) : [];
  const hours = verified ?? retained;
  section.hours = hours;
  if (hours.length) section.sources.hours = hours[0].source;
  else if (owns(section)) section.sources.hours = { url: site };
}
