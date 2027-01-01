import { load } from "cheerio";
import { pepparrotsBabysimEnd } from "./pepparrotsbadet-babysim.mjs";

const stockholm = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short" });

function courseDay(value) {
  if (typeof value !== "string") return null;
  const date = /^\d{4}-\d{2}-\d{2}(?=T|$)/u.exec(value)?.[0];
  if (!date || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) return null;
  if (!/(?:Z|[+-]\d{2}:\d{2})$/u.test(value)) return date;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? stockholm.format(timestamp) : null;
}

function medleyEventsUrl(businessUnitId) {
  const query = new URLSearchParams({ businessUnitIds: String(businessUnitId), nameWildcard: "*babysim*" });
  return "https://api-brp.medley.se/Products/ExtendedEventProducts?" + query;
}

async function medleyBabysim(businessUnitId, url, fetchOfficial, today) {
  const data = await fetchOfficial(url, "json");
  const groups = Array.isArray(data) ? data.flat() : null;
  if (!groups || groups.some(group => !Array.isArray(group?.events))) {
    throw new Error("Unexpected Medley event response");
  }
  const dates = [];
  for (const { events } of groups) {
    for (const event of events) {
      if (event?.businessUnit?.id !== businessUnitId || !/\bbabysim/iu.test(event.name ?? "") ||
        event.cancelled || /cancelled|canceled|inställt/iu.test(event.status ?? "")) continue;
      const start = courseDay(event.duration?.start);
      const end = courseDay(event.duration?.end);
      if (!start || !end || end < start) throw new Error("Missing valid dates in Medley babysim event");
      if (end >= today) dates.push(end);
    }
  }
  return dates.sort().at(-1);
}

const monaBase = "https://mona.on-courze.app";
const monaRosterUrl = monaBase + "/api/oncourse-facilities-map?database=mona";
const monaInventoryUrl = monaBase + "/api/oncourse-schedule/load";

async function monaBabysim(spec, url, fetchOfficial, today) {
  if (new URL(url).origin !== "https://monasimskola.com" || !Number.isSafeInteger(spec.number) ||
      spec.number < 1 || typeof spec.name !== "string" || typeof spec.city !== "string" || typeof spec.address !== "string" ||
      typeof spec.heading !== "string") throw Error("Invalid Mona babysim source");
  const booking = monaBase + "/sv/schedule?facilities=" + spec.number;
  const $ = load(await fetchOfficial(url));
  if ($("link[rel=canonical]").attr("href") !== url || $("h1").first().text().trim() !== spec.heading ||
      !$("a[href]").toArray().some(node=>$(node).attr("href")===booking)) throw Error("Missing exact Mona venue booking link");
  const roster=await fetchOfficial(monaRosterUrl,"json");
  const candidates=Array.isArray(roster)&&roster.length===1&&Array.isArray(roster[0])?
    roster[0].filter(row=>row?.facility_no===spec.number||row?.facility_name===spec.name):[];
  if(candidates.length!==1||candidates[0].facility_no!==spec.number||candidates[0].facility_name!==spec.name||
      candidates[0].facility_city!==spec.city||candidates[0].facility_address1!==spec.address)throw Error("Mona facility identity not verified");
  const inventory=await fetchOfficial(monaInventoryUrl,"json",{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({database:"mona",facilities:String(spec.number)}),
  });
  if(!Array.isArray(inventory)||inventory.length!==6||!Array.isArray(inventory[0])||inventory[0].length>5000)
    throw Error("Unexpected Mona booking inventory");
  const dates=[];
  for(const row of inventory[0]){
    if(row?.facility!==spec.name||row.facility_city!==spec.city||
      row.group_no!==1||row.group!=="Babysim steg 1"||row.course?.trim()!=="Babysim steg 1")continue;
    if(row.age_min?.months!==3||row.age_max?.months!==6||row.timetable!==true||row.wait_only!==false||
      row.group_is_product!==false||row.group_current_cust_only===true||!Array.isArray(row.prerequisites)||row.prerequisites.length||
      !Number.isSafeInteger(row.course_no)||row.course_no<=0)continue;
    const start=courseDay(row.course_start),end=courseDay(row.course_end);
    const first=courseDay(row.first_timeslot_start),saleFrom=courseDay(row.web_start),saleTo=courseDay(row.web_end);
    if(!start||!end||!first||!saleFrom||!saleTo||end<start||first<start||first>end||saleTo<saleFrom)
      throw Error("Missing valid Mona course dates");
    if(end>=today&&saleFrom<=today&&saleTo>=today)dates.push(end);
  }
  return dates.sort().at(-1);
}

export async function refreshBabysim(id, source, prior, fetchOfficial, trySource, checkedAt, today) {
  if (source.validTo && source.validTo < today) return null;
  const { url, evidence, medleyBusinessUnitId, monaFacility, validTo: publishedEnd } = source;
  const evidenceUrl = medleyBusinessUnitId === undefined ? url : medleyEventsUrl(medleyBusinessUnitId);
  const datedRehab = id === "pepparrotsbadet" && source.pepparrotsRehab === true;
  const verified = await trySource("Babysim at " + id + " " + evidenceUrl, async () => {
    if (datedRehab) {
      const validTo = pepparrotsBabysimEnd(await fetchOfficial(url),url,today);
      return validTo ? {url,checkedAt,validTo} : null;
    }
    if (monaFacility !== undefined) {
      const validTo = await monaBabysim(monaFacility,url,fetchOfficial,today);
      return validTo ? {url,checkedAt,validTo} : null;
    }
    if (medleyBusinessUnitId !== undefined) {
      if (!Number.isSafeInteger(medleyBusinessUnitId) || medleyBusinessUnitId < 1) throw new Error("Invalid Medley business unit");
      const validTo = await medleyBabysim(medleyBusinessUnitId, evidenceUrl, fetchOfficial, today);
      return validTo ? { url, checkedAt, validTo } : null;
    }
    if (typeof evidence !== "string" || !evidence.trim()) throw new Error("Missing babysim source evidence");
    const $ = load(await fetchOfficial(url));
    $("script,style,noscript").remove();
    const text = ($("main").text() || $("body").text()).replace(/\s+/gu, " ");
    return new RegExp(evidence, "iu").test(text)
      ? { url, checkedAt, ...(publishedEnd && { validTo: publishedEnd }) }
      : null;
  });
  if (verified !== undefined || prior?.url !== url) return verified;
  if (datedRehab) return courseDay(prior.validTo) === prior.validTo && prior.validTo >= today &&
    Number.isFinite(Date.parse(prior.checkedAt)) && Date.parse(prior.checkedAt)<=Date.parse(checkedAt) ? prior : null;
  if (medleyBusinessUnitId === undefined && monaFacility === undefined) {
    const validTo = [prior.validTo, publishedEnd].filter(Boolean).sort()[0];
    return !validTo || validTo >= today ? (validTo ? { ...prior, validTo } : prior) : null;
  }
  if (prior.validTo >= today) return prior;
  return null;
}
