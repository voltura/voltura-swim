import { load } from "cheerio";

const base = "https://mona.on-courze.app";
const rosterUrl = base + "/api/oncourse-facilities-map?database=mona";
const inventoryUrl = base + "/api/oncourse-schedule/load";
const formatter = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short" });

function localDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:00\.000Z$/u.test(value) ||
      !Number.isFinite(Date.parse(value)) || new Date(value).toISOString() !== value) return null;
  return formatter.format(new Date(value));
}
function visibleLinks($, booking) {
  return $("a[href]").toArray().filter(node => !$(node).closest("[hidden],[aria-hidden=true],template,script,style").length &&
    $(node).attr("href") === booking);
}

export async function collectMonaCourseAdmission(rule, fetchOfficial, today) {
  const spec = rule.monaFacility;
  if (new URL(rule.url).origin !== "https://monasimskola.com" || !Number.isSafeInteger(spec?.number) || spec.number < 1 ||
      ![spec.name,spec.city,spec.address,spec.heading].every(value=>typeof value==="string"&&value.length)) throw Error("Invalid Mona facility spec");
  const booking = base + "/sv/schedule?facilities=" + spec.number;
  const $ = load(await fetchOfficial(rule.url));
  if ($("link[rel=canonical]").attr("href") !== rule.url || $("h1").first().text().trim() !== spec.heading ||
      !visibleLinks($, booking).length) throw Error("Missing exact official Mona course link");
  const roster = await fetchOfficial(rosterUrl, "json");
  const matches = Array.isArray(roster) && roster.length === 1 && Array.isArray(roster[0])
    ? roster[0].filter(row=>row?.facility_no===spec.number||row?.facility_name===spec.name) : [];
  if (matches.length!==1 || matches[0].facility_no!==spec.number || matches[0].facility_name!==spec.name ||
      matches[0].facility_city!==spec.city || matches[0].facility_address1!==spec.address) throw Error("Mona facility identity mismatch");
  const inventory = await fetchOfficial(inventoryUrl,"json",{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({database:"mona",facilities:String(spec.number)}),
  });
  if (!Array.isArray(inventory) || inventory.length!==6 || !Array.isArray(inventory[0]) || inventory[0].length>5000 ||
      !Array.isArray(inventory[2]) || inventory[2].length!==1) throw Error("Unexpected Mona public course inventory");
  const groups = new Map(), ids = new Set();
  for (const row of inventory[0]) {
    if (row?.facility !== spec.name || row.facility_city !== (spec.inventoryCityNull === true ? null : spec.city) ||
        row.group_no !== 1 || row.group !== "Babysim steg 1" || row.course?.trim() !== "Babysim steg 1") continue;
    if (!Number.isSafeInteger(row.course_no) || row.course_no<=0 || ids.has(row.course_no)) throw Error("Invalid Mona course identifier");
    ids.add(row.course_no);
    if (row.age_min?.months !== 3 || row.age_max?.months !== 6 || row.timetable !== true || row.wait_only !== false ||
        row.group_is_product !== false || ![null,false].includes(row.group_current_cust_only) ||
        !Array.isArray(row.prerequisites) || row.prerequisites.length) continue;
    const start=localDate(row.course_start),end=localDate(row.course_end),first=localDate(row.first_timeslot_start),
      saleFrom=localDate(row.web_start),saleTo=localDate(row.web_end);
    if (!start||!end||!first||!saleFrom||!saleTo||end<start||first<start||first>end||saleTo<saleFrom) throw Error("Invalid Mona course dates");
    if (start<today || saleFrom>today || saleTo<today) continue;
    if (typeof row.price !== "string" || !/^[1-9]\d{0,4}\.\d{2}$/u.test(row.price)) throw Error("Invalid public Mona course price");
    const amount=Number(row.price);
    const price=Number.isInteger(amount)?String(amount):row.price.replace(".",",");
    const key=start+" – "+end+" – "+price+" kr per kurs";
    groups.set(key,start);
  }
  return {
    prices:[...groups.keys()].sort().map(key=>"Babysim steg 1 (3–6 månader) – "+key),
    terms:groups.size?["Förbokad kurs hos Monas Simskola; inte ordinarie badentré. Se bokningen för platsstatus."]:[],
  };
}
