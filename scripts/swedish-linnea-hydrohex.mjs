import {load} from "cheerio";

const site = "https://linneassimskola.se/linneabassangen";
const linkedPage = "https://linneassimskola.se/hydrohex-vattentraning";
const publicSite = "https://www.hydrohex.se/";
const booking = publicSite + "#schema";
const api = publicSite + "api/sessions";
const label = "Hydrohex – bokningsbar vattenträning";
const formats = new Set(["Move", "Power", "Cardio"]);
const clean = value => String(value).replace(/\s+/gu, " ").trim();
const hidden = "[hidden],[aria-hidden=true i],[inert],template,script,style,[style*=\"display:none\" i],[style*=\"display: none\" i]";
const visible = ($, node) => !$(node).closest(hidden).length;
const zone = "Europe/Stockholm";
const formatter = new Intl.DateTimeFormat("sv-SE", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const integer = value => Number.isSafeInteger(value) && value >= 0;
function dateClock(time) {
  const p = Object.fromEntries(formatter.formatToParts(time).map(part => [part.type, part.value]));
  return { date: p.year + "-" + p.month + "-" + p.day, minute: Number(p.hour) * 60 + Number(p.minute),
    offset: Math.round((Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)-Math.floor(time/60000)*60000)/60000) };
}
function utc(value) {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:00\.000Z$/u.test(value)) throw Error("Missing Hydrohex session time");
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) throw Error("Invalid Hydrohex session time");
  return parsed;
}
function exactText($, selector, text) { return $(selector).toArray().some(node => visible($,node) && clean($(node).text()) === text); }
function linkProven(linkHtml, homeHtml) {
  const l = load(linkHtml), h = load(homeHtml);
  if (l("link[rel=canonical]").attr("href") !== linkedPage || !exactText(l,"main h1","Hydrohex vattenträning") ||
      !l("main a[href]").toArray().some(n => visible(l,n) && clean(l(n).text()) === "Boka ditt Hydrohex-pass här!" && l(n).attr("href") === "https://hydrohex.se") ||
      h("link[rel=canonical]").attr("href") !== publicSite || !exactText(h,"main p","Virtuell vattenträning · Linnéabassängen") ||
      !exactText(h,"main dd","Märstagatan 4") || h("#schema").length !== 1 || !visible(h,h("#schema")[0]) ||
      !h("a[href=\"mailto:info@linneassimskola.se\"]").toArray().some(n => visible(h,n))) throw Error("Unverified Linnéabassängen Hydrohex booking identity");
}

export function parseLinneaHydrohexSessions(payload, stamp, today) {
  const now=Date.parse(stamp), p=payload?.policy, sessions=payload?.sessions;
  if (!Number.isFinite(now) || dateClock(now).date!==today || !Array.isArray(sessions) || sessions.length>1000 ||
      !Number.isInteger(p?.bookingHorizonDays) || p.bookingHorizonDays<1 || p.bookingHorizonDays>30 ||
      typeof p.hiddenFormats!=="string" || p.hiddenFormats.length>200 || !integer(p.defaultDropInPriceOre) || p.defaultDropInPriceOre===0) throw Error("Invalid public Hydrohex inventory");
  // The customer UI opens sessions N local calendar days in advance, not
  // every future row merely advertised in the schedule feed.
  const nominal=now+p.bookingHorizonDays*86400000;
  const localHorizon=nominal-(dateClock(nominal).offset-dateClock(now).offset)*60000;
  const hiddenFormats=new Set(p.hiddenFormats.split(",").map(clean).filter(Boolean));
  const slots=new Map(), ids=new Set();
  for(const s of sessions){
    if (!s || typeof s.id!=="string" || !s.id.length || s.id.length>120 || ids.has(s.id) ||
        typeof s.format!=="string" || typeof s.title!=="string" || typeof s.status!=="string" ||
        typeof s.subscribersOnly!=="boolean" || ![s.durationMinutes,s.capacity,s.bookedCount,s.waitlistCount,s.spacesLeft,s.dropInPriceOre].every(integer) ||
        s.capacity===0 || s.capacity>200 || s.bookedCount>s.capacity || s.spacesLeft!==s.capacity-s.bookedCount) throw Error("Malformed public Hydrohex session");
    ids.add(s.id);
    // The independently linked customer site covers one named facility;
    // its current feed leaves location null. A new named location must be
    // reviewed explicitly rather than assumed to be the same pool.
    if (s.location!==null || !formats.has(s.format) || hiddenFormats.has(s.format) || s.title!=="Hydrohex "+s.format ||
        s.status!=="scheduled" || s.subscribersOnly || s.spacesLeft===0 || s.waitlistCount>0 || s.durationMinutes!==45 || s.dropInPriceOre===0) continue;
    const start=utc(s.startsAt);if(start<=now||start>localHorizon)continue;
    const a=dateClock(start), b=dateClock(start+s.durationMinutes*60000);
    if(a.date!==b.date||a.minute>=b.minute)throw Error("Invalid Hydrohex local session span");
    const day=slots.get(a.date)??[];
    if(day.some(x=>x.start<b.minute&&x.end>a.minute))throw Error("Overlapping Hydrohex sessions");
    const amount=(s.dropInPriceOre/100).toLocaleString("sv-SE",{maximumFractionDigits:2});
    day.push({start:a.minute,end:b.minute,restricted:true,publicBookable:true,note:s.title+" – "+amount+" kr per pass, förbokning krävs"});slots.set(a.date,day);
  }
  return [...slots].sort(([a],[b])=>a.localeCompare(b)).map(([date,periods])=>{
    const week=Array(7).fill(null), day=(new Date(date+"T00:00:00Z").getUTCDay()+6)%7;
    week[day]=periods.sort((a,b)=>a.start-b.start);
    return {kind:"swim",label,facilityOnly:true,bookingSlots:true,validFrom:date,validTo:date,week,
      notes:["Ledigt bokningsbart Hydrohex-pass vid källkontrollen. Inte allmän badtid."],source:{url:booking,checkedAt:stamp}};
  });
}
function owns(section){return section?.id==="linneabassangen-uppsala"&&section.sources.hours.url===booking&&section.hours.every(g=>g.source?.url===booking&&g.label===label&&g.bookingSlots===true&&g.facilityOnly===true&&g.validFrom===g.validTo);}
export async function collectLinneaHydrohex(section, fetchOfficial, trySource, stamp, today){
  if(section.id!=="linneabassangen-uppsala"||section.address!=="Märstagatan 4"||section.website!==site||section.reservationOnly!==true||
      !section.booking.some(b=>b.url===booking)||(!owns(section)&&(section.hours.length||section.sources.hours.checkedAt)))return;
  const result=await trySource(booking,async()=>{
    const [linked,home]=await Promise.all([fetchOfficial(linkedPage),fetchOfficial(publicSite)]);linkProven(linked,home);
    return parseLinneaHydrohexSessions(await fetchOfficial(api,"json"),stamp,today);
  });
  // Availability can change immediately; never republish a stale available
  // booking or turn an incomplete/empty schedule into a closure claim.
  section.hours=result??[];
  section.sources.hours=result?.length?result[0].source:{url:site,checkedAt:""};
}
