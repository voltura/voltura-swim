import { load } from "cheerio";
import { trampoolinFacilitiesUrl, trampoolinScheduleUrl } from "./trampoolin-sessions.mjs";

const base = "https://trampoolin.on-courze.app";
const formatter = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short" });
const variants = new Set(["Babysimskola steg 1","Babysimskola steg 1 med 2 föräldrar i vattnet"]);

function day(value) {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:00\.000Z$/u.test(value) ||
      !Number.isFinite(Date.parse(value)) || new Date(value).toISOString()!==value) return null;
  return formatter.format(new Date(value));
}
function visible($, node) { return !$(node).closest("[hidden],[aria-hidden=true],template,script,style").length; }
export async function collectTrampoolinCourseAdmission(rule, fetchOfficial, today) {
  const spec=rule.trampoolinFacility;
  if (new URL(rule.url).origin!=="https://trampoolin.com" || !Number.isSafeInteger(spec?.number) || spec.number<1 ||
      ![spec.name,spec.address,spec.city,spec.heading].every(v=>typeof v==="string"&&v.length) || ![210,222].includes(spec.group))
    throw Error("Invalid Trampoolin course source");
  const booking=base+"/sv/schedule?facilities="+spec.number;
  const $=load(await fetchOfficial(rule.url));
  if ($("link[rel=canonical]").attr("href")!==rule.url || $("h1").first().text().trim()!==spec.heading ||
      !$("h2,h3,h4,h5").toArray().some(node=>visible($,node)&&$(node).text().trim()==="Babysim 3-12 mån") ||
      !$("a[href]").toArray().some(node=>visible($,node)&&$(node).attr("href")===booking))
    throw Error("Missing current official Trampoolin venue, age or booking link");
  const roster=await fetchOfficial(trampoolinFacilitiesUrl,"json");
  const found=Array.isArray(roster)&&roster.length===1&&Array.isArray(roster[0])
    ? roster[0].filter(row=>row?.facility_no===spec.number||row?.facility_name===spec.name):[];
  if(found.length!==1||found[0].facility_no!==spec.number||found[0].facility_name!==spec.name||
     found[0].facility_city!==spec.city||found[0].facility_address1!==spec.address)throw Error("Trampoolin course venue mismatch");
  const inventory=await fetchOfficial(trampoolinScheduleUrl,"json",{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({database:"trampoolin",facilities:String(spec.number)}),
  });
  if(!Array.isArray(inventory)||inventory.length!==6||!Array.isArray(inventory[0])||inventory[0].length>12000||
     !Array.isArray(inventory[2])||inventory[2].length!==1||inventory[2][0].oc_show_all_identical_courses!=="TRUE")
    throw Error("Invalid Trampoolin public inventory");
  const offered=new Map(),ids=new Set();
  for(const row of inventory[0]){
    if(row?.facility!==spec.name||row.facility_city!==spec.city||row.group_no!==spec.group||!variants.has(row.course))continue;
    if(row.group!=="Babysim (3 mån - 1år) "+(spec.group===210?"Storsthlm":"Skåne")||
       !Number.isSafeInteger(row.course_no)||row.course_no<=0||ids.has(row.course_no))throw Error("Invalid course identity");
    ids.add(row.course_no);
    // Category ages are implementation defaults and differ from the actual
    // advertised 3–12 months. Never promote them as actual course bounds.
    if(row.age_min?.months!==2||row.age_max?.years!==2||row.course_age_min!==null||row.course_age_max!==null||
       row.group_current_cust_only!==false||row.group_is_product!==false||row.timetable!==true||row.wait_only!==false||
       !Array.isArray(row.prerequisites)||row.prerequisites.length||row.group_header_no!==null) continue;
    const start=day(row.course_start),end=day(row.course_end),first=day(row.first_timeslot_start),saleFrom=day(row.web_start),saleTo=day(row.web_end);
    if(!start||!end||!first||!saleFrom||!saleTo||end<start||first<start||first>end||saleTo<saleFrom)throw Error("Invalid dated course");
    if(start<today||saleFrom>today||saleTo<today)continue;
    if(typeof row.price!=="string"||!/^\d{1,5}\.\d{2}$/u.test(row.price)||Number(row.price)<=0)throw Error("Invalid public course price");
    const amount=Number(row.price),price=Number.isInteger(amount)?String(amount):row.price.replace(".",",");
    const key=row.course+" – "+price+" kr per kurs";
    const dates=offered.get(key)??new Set();dates.add(start);offered.set(key,dates);
  }
  return {prices:[...offered.keys()].sort().map(key=>{
    const dates=[...offered.get(key)].sort();
    return key+" (annonserade kursstarter: "+(dates.length===1?dates[0]:"tidigast "+dates[0]+", senast "+dates.at(-1))+")";
  }),terms:offered.size?["Babysim anges för 3–12 månader på anläggningens kurssida. Förbokad kurs hos Trampoolin, inte ordinarie badentré. Se bokningen för exakt kursstart och platsstatus."]:[]};
}
