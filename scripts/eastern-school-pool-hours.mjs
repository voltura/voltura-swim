import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const ishoej = "https://ishojsvommehal.dk/aabningstider/";
const hornslet = "https://hornsletif.dk/svoemning/svoemning-offentlig-adgang/";
const school = "https://www.syddjurs.dk/borger/dagtilbud-skole-og-uddannelse/folkeskoler/skolernes-ferieplan";
const hornsletSchool = "https://hornslet-skole.dk/praktisk/";
// The operator's reviewed direct href currently returns 404. The school itself
// explicitly links the current municipal canonical below; do not silently
// retain this fallback if the operator publishes a different destination.
const legacySchoolLink = "https://www.syddjurs.dk/da/borger/skole-og-uddannelse/folkeskoler/skolernes-ferieplan/";
const schoolDecember31 = "6d4930a1c65d9463cef113a462cc751f49d38dec146d99aa32253a9eb0926b10";
// The current school-year table confirms 19 Dec–4 Jan and no more January
// breaks. Its separate 2027/28 table contains a year typo and is not used.
const schoolRevision = "2026-12-31";
const hornThrough = day => day >= schoolRevision ? "2027-01-31" : "2027-01-10";
const pages = new Map([
  [hornsletSchool, ["Praktisk Arkiv - Hornslet Skole", ["Praktisk"], "73f45bd6aa5e7b60add1e50c295d9499f57969b33a4d2a613a4896349685127a"]],
  [ishoej, ["Åbningstider i Ishøj Svømmehal", [], ["13ae44d0ca345a09ace231ed12923321aad792ad1188632cd1ecd8830e3f45f7", "311754d52f67dce062a2acdd770021d1adca082f47996329ea7b0557404fd296"]]],
  [hornslet, ["Offentlig adgang - Hornslet IF", [], "92757a28c545c28db7bb48328df83795eae7ff9b99281259f4e8e238a726bbf2"]],
  [school, ["Skolernes ferieplan", ["Skolernes ferieplan"], ["65a53351f1196d8839d5e08e838c6cf7f09cf4ad00ce0a5bb74bc35e3482e029", schoolDecember31]]],
]);
const hash = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const norm = value => value.replace(/\s+/gu, " ").trim();

export function verifyReviewedEasternPoolPage(url, html) {
  const [title, h1, body] = pages.get(url), $ = load(html);
  const values = (selector, attr) => $(selector).toArray().map(e => attr ? $(e).attr(attr) : norm($(e).text()));
  if (hash([values("head title"), values("head link[rel~=canonical i]", "href"),
    values('head meta[property="og:url" i]', "content"), values("h1")]) !== hash([[title], [url], [url], h1]) ||
    $("head base, head meta[http-equiv=refresh i]").length) throw Error("Exact eastern Denmark source identity changed");
  const links = label => $("body a[href]").toArray().filter(e => norm($(e).text()) === label).map(e => $(e).attr("href"));
  if (url === hornslet && hash(links("Se skolens lukkedage")) !== hash([legacySchoolLink])) {
    throw Error("Hornslet operator school calendar link changed");
  }
  if (url === hornsletSchool && hash(links("Ferieplan").sort()) !== hash([school,school,school+"#new_tab",school+"#new_tab"])) {
    throw Error("Hornslet School's municipal calendar link changed");
  }
  // Include adjacent notices and assets, not just unchanged ordinary rows.
  $("script,style,template").remove();
  $("br").replaceWith(" ");
  const media = $("body img,body source,body object,body iframe,body video,body embed").toArray().map(e =>
    [e.name, ...["src","srcset","data-src","data-srcset","data","poster","alt"].map(k => e.attribs[k] ?? "")]);
  const digest = hash([norm($("body").text()), media]);
  if (!(Array.isArray(body) ? body : [body]).includes(digest)) throw Error("Reviewed eastern Denmark timetable or notice changed");
  return digest;
}

async function verify(url, fetchImpl) {
  const r = await fetchSourceResponse(url, { signal: AbortSignal.timeout(9000), headers: { accept: "text/html" } },
    (destination, options) => {
      if (destination.href !== url) throw Error("Reviewed eastern Denmark source redirected");
      return fetchImpl(destination.href, options);
    });
  if (r.url !== url || r.status !== 200 || !/^text\/html\b/iu.test(r.headers.get("content-type") ?? "")) {
    await r.body?.cancel();
    throw Error("Reviewed eastern Denmark source unavailable");
  }
  return verifyReviewedEasternPoolPage(url, await readSourceResponse(r,"text"));
}

const ordered = value => Array.isArray(value) ? value.map(ordered) : value && typeof value === "object" ?
  Object.fromEntries(Object.keys(value).sort().map(key => [key, ordered(value[key])])) : value;
const programme = section => hash(ordered([section.hours.map(({ source: _source, ...group }) => group),
  section.exceptions, section.holidays, section.notices]));
const identity = (f,s) => hash([f.id,f.name,f.municipality,f.municipalityCode,f.operator,f.directory,
  s.id,s.name,s.website,s.environment,s.address,s.location,s.pools?.map(p => [p.name,p.kind,p.length,p.restricted,p.swimLength,p.quantity])]);
const season = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const from = "2026-12-11";
const schoolHoliday = {from:"2026-12-19", to:"2027-01-04"};
// The legacy fingerprints bind December 11 immutable DK 20261211T114655155Z
// and its identical reviewed programme payload in the seed. Revised fingerprints
// establish idempotence; they cannot authorize independently changed schedules.
const records = {
  [ishoej]: { id:"dk-ishoej-svoemmehal", legacy:"56c53e85ab0aa5785ed26404a4e5058b0561c8bbe5a375b5ec78e34f8f585809", revised:"c4c26825e0e731ba1fce4bd93fb6436578d1ab3aafcf8a241d6155f4290dab0b", identity:"5fc44c951c9f9e4117b8ce4fb2d632603463799e8f2a01eb83a8e650e8b21e28",
    oldStamp:"2026-12-07T23:40:53.565Z", through:"2027-12-31" },
  [hornslet]: { id:"dk-hornslet-svoemmehal", legacy:"9374d2e981af6f880fce6f408c93039cbb88170e3645ea238d5dfdd9dc8af8a2", revised:"1a6ca4d5e13cc826b5c433035ace8e4712af4b141914010cca8ed71f9fef531a",
    extended:"4c9aa5e82c7c98dbe7747a75a6031eea16b7887340c0a8482fca0fa3a5d75a2c", identity:"568edb73a0b81994773716fa2ace07a028f50c157dd63218fb5f18e46c26fc3b",
    oldStamp:"2026-12-08T11:26:56.872Z", through:"2027-01-31" },
};

export function replayEasternPoolEdition(section, source) {
  const ish = source.url === ishoej;
  const through = ish ? records[source.url].through : hornThrough(season.format(new Date(source.checkedAt)));
  const bounded = {validFrom:from,validTo:through,source};
  const notes = ish ? [
    "Billetsalg lukker én time før hallen. Der kaldes op fra vandet 30 minutter før hallens lukketid; baderum forlades 15 minutter før, og huset forlades 5 minutter før.",
    "På helligdage med offentlig åbning er hallens tider 08.00–16.00; billetsalget lukker kl. 15.00. Sidste adgang er ikke bekræftet.",
  ] : [
    "Tiderne følger Hornslet Skoles ferieplan og lukkedage. Offentlig svømning er ikke bekræftet under skolernes juleferie 19. december til 4. januar.",
    "Svømning med banetov er et særskilt motionsprogram, ikke et løfte om ledige baner. Sidste adgang er ikke bekræftet.",
  ];
  const hours = [
    { ...section.hours[0], facilityOnly:true, ...bounded, notes:[] },
    { kind:"entry", label:"Seneste indgang ikke bekræftet", week:Array(7).fill(null), notes, ...bounded },
  ];
  // Existing swim ends are already water-specific at Ishøj. Remove every false
  // ticket-as-entry window. The holiday wording gives +hours only for public
  // holidays, not necessarily every listed school-vacation date.
  const exceptions = ish ? section.exceptions.map(rule => {
    const {from,to,kind} = rule;
    if (kind === "entry" || (kind === "swim" && from !== to)) return {from,to,kind,unconfirmed:true};
    // Staff-meeting notices give an actual closed interval, but do not
    // establish a special morning water-out. Keep only the proven late swim.
    if (kind === "swim" && rule.intervals?.length === 2) return {...rule,intervals:rule.intervals.slice(1)};
    return rule;
  }) : ["swim","entry"].map(kind => ({...schoolHoliday,kind,unconfirmed:true}));
  return {hours,exceptions,...(!ish && {hoursSupplement:{url:school,checkedAt:source.checkedAt}})};
}

export const easternSchoolPools = Object.entries(records).map(([url, record]) => ({
  id:record.id,url,async collect({fetchImpl,source,section,facility}) {
    const now = Date.parse(source.checkedAt);
    const day = Number.isFinite(now) ? season.format(new Date(now)) : "";
    const old = section?.sources?.hours;
    const shade = section?.hours ? programme(section) : "";
    const legacy = shade === record.legacy;
    const supplement = section?.sources?.hoursSupplement;
    if (source.url !== url || day < from || day > record.through || !section ||
      facility?.id !== record.id || facility.sections?.length !== 1 || facility.sections[0] !== section ||
      identity(facility,section) !== record.identity || facility.hotel || facility.upcoming ||
      section.memberSwimming || section.reservationOnly || section.statusRequired || section.outdoorStatusRequired || section.closure ||
      old?.url !== url || !(Date.parse(old?.checkedAt) <= now) ||
      !(legacy || shade === record.revised || shade === record.extended) || (legacy && old.checkedAt !== record.oldStamp) ||
      !section.hours.every(g => g.source?.url === url && g.source?.checkedAt === old.checkedAt) ||
      (url === hornslet && !legacy ? supplement?.url !== school || supplement?.checkedAt !== old.checkedAt : supplement)) {
      throw Error("Existing eastern Denmark venue, programme, or independently dated rules need review");
    }
    await verify(url,fetchImpl);
    if (url === hornslet) {
      const [,schoolDigest] = await Promise.all([verify(hornsletSchool,fetchImpl),verify(school,fetchImpl)]);
      if (day >= schoolRevision && schoolDigest !== schoolDecember31)
        throw Error("Hornslet January extension requires the current municipal school calendar");
    }
    if (legacy) return replayEasternPoolEdition(section,source);
    return {hours:section.hours.map(g => ({...g,source,...(url === hornslet && {validTo:hornThrough(day)})})),exceptions:section.exceptions,
      ...(url === hornslet && {hoursSupplement:{url:school,checkedAt:source.checkedAt}})};
  },
}));
