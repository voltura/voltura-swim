import { createHash } from "node:crypto";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { readSourceResponse } from "./source-response.mjs";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { parseInterval } from "./finnish-pool-hours-shared.mjs";
import { winterDocument } from "./nordic-winter-document.mjs";
import { kvinnheradDocument } from "./norwegian-kvinnherad-document.mjs";
import { nesoddenEventUrl, nesoddenEventDocument } from "./norwegian-nesodden-event.mjs";

const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const from = "2026-12-30", through = "2027-01-31";
const eve = "2026-12-31", newYear = "2027-01-01", saturday = "2027-01-02", sunday = "2027-01-03";

// null means unconfirmed. An empty string is reserved for an explicit closure
// or a day outside the published weekly public session list.
const day = value => value == null ? null : value === "" ? [] :
  value.split("+").map(part => {
    const [range, note] = part.split(/[|~]/u);
    return { ...parseInterval(range), ...(note && { note }), ...(part.includes("|") && { restricted: true }) };
  });
const week = (...values) => values.map(day);
const period = (first, last, value) => ({ from: first, to: last,
  ...(value === null ? { unconfirmed: true } : { intervals: day(value) }) });
const special = (date, value) => period(date, date, value);
const closed = (a, b) => period(a, b, "");
const newYearBreak = () => closed(eve, newYear);
const holiday = value => [special(from, value), newYearBreak()];

function programme(spec, source) {
  const edition = spec.latest && oslo.format(new Date(source.checkedAt)) >= spec.latest.from ? spec.latest : spec;
  const { swim, notes = [], entry, entryNotes = [], changes = [], entryChanges } = edition.schedule();
  const base = { source, validFrom: edition === spec ? from : edition.from, validTo: spec.through ?? through };
  const hours = [{ ...base, kind: "swim", label: spec.label ?? "Publikumsbading", week: swim, ...(spec.waterHours ? {} : { facilityOnly: true }), notes }];
  const exceptions = changes.map(change => ({ ...change, kind: "swim" }));
  if (entry) {
    hours.push({ ...base, kind: "entry", label: "Siste innslipp", week: entry, notes: entryNotes });
    for (const change of entryChanges ?? changes) {
      // A holiday opening must never silently inherit a normal last entry.
      if (!entryChanges && change.intervals?.length) throw Error("Missing holiday entry evidence");
      exceptions.push({ ...change, kind: "entry" });
    }
  }
  if (hours.some(h => h.week.length !== 7)) throw Error("Incomplete Norwegian swimming week");
  return { hours, exceptions, ...(spec.visitNoteReplacement && { visitNoteReplacement: spec.visitNoteReplacement }),
    ...(spec.extraUrl && { hoursSupplement: { url: spec.extraUrl, checkedAt: source.checkedAt } }) };
}

// This route replaces an expired edition only. Retain independently published
// dates and any more recent manual programme, even from the same authority.
function owns(spec, section, now) {
  const source = section.sources.hours;
  if (spec.previousClosure) {
    // The municipal status article changed. This does not recheck the
    // separate timetable page or authorise replacing a later reopening.
    return source?.url === spec.website && source.checkedAt === "" &&
      !section.hours.length && !section.holidays.length && !section.exceptions.length &&
      [spec.previousClosure, spec.closure].some(notice => same(section.closure, notice) &&
        section.sources.status?.url === notice.url && Date.parse(section.sources.status.checkedAt) <= +now);
  }
  // A new checked-in venue starts with a blank website source. Let
  // its first collection run only when no schedule or other evidence
  // could be displaced. Amenity planning also uses this identity.
  if (!spec.closure && source?.checkedAt === "" && source.url === section.website &&
      !section.hours.length && !section.holidays.length && !section.exceptions.length &&
      !section.closure && !section.sources.hoursSupplement && !section.sources.specialHours) return true;
  if (section.holidays.length || source?.url !== spec.url || !(Date.parse(source.checkedAt) <= +now)) return false;
  if (spec.closure) return (!section.closure || same(section.closure, spec.closure)) &&
    (!section.sources.status || section.sources.status.url === spec.url && Date.parse(section.sources.status.checkedAt) <= +now);
  const expired = section.hours.every(h => h.validTo && h.validTo < from && h.source?.url === spec.url) &&
    section.exceptions.every(ex => ex.to < from || ex.unconfirmed && ex.to <= newYear);
  const oldSupplement = spec.previousExtraUrl && expired && section.sources.hoursSupplement?.url === spec.previousExtraUrl &&
    section.sources.hoursSupplement.checkedAt === source.checkedAt;
  if (section.closure || section.sources.hoursSupplement && section.sources.hoursSupplement.url !== spec.extraUrl && !oldSupplement) return false;
  if (expired) return true;
  const next = programme(spec, source);
  if (same(section.hours, next.hours) && same(section.exceptions, next.exceptions)) return true;
  // A dated programme may have been collected earlier on its revision day.
  // Permit only an exact prior owned edition, before the witnessed update,
  // with the same independently checked supplement. A new manual timetable
  // or more recent source must never be displaced.
  if (!spec.latest?.priorCheckedBefore || !(Date.parse(source.checkedAt) < Date.parse(spec.latest.priorCheckedBefore)) ||
      oslo.format(new Date(source.checkedAt)) !== spec.latest.from || !spec.extraUrl ||
      section.sources.hoursSupplement?.url !== spec.extraUrl ||
      section.sources.hoursSupplement.checkedAt !== source.checkedAt) return false;
  const previous = programme({...spec, latest: undefined}, source);
  return same(section.hours, previous.hours) && same(section.exceptions, previous.exceptions);
}

// These municipalities publish timetables inside expandable FAQ panels.
// Only include the selected paired headings, never arbitrary hidden markup.
// The digest covers labels, ordering and content after expanding them.
export function norwegianScheduleDocument(html, spec, today) {
  if (spec.voss) {
    // The operator's rolling exception table removes dates after they pass.
    // Normalize only this exact table; unknown or changed public closures
    // must still trigger a fresh review rather than inherit ordinary hours.
    const $=load(html), tables=$("table");
    const table=tables.filter((_,n)=>$(n).find("th").first().text().trim()==="Avvikende opningstider");
    const body=table.children("tbody"), seen=new Set();
    const known=new Map([["Torsdag - 31.12.26Nyttårsafta",eve],["Fredag - 01.01.271 Januar",newYear]]);
    const reject=()=>{throw Error("Vossabadet rolling holiday table needs review");};
    if (tables.length!==2||table.length!==1||body.length!==1||!today||today<eve||today>through||
      table.closest("[hidden],[inert],[aria-hidden=true i]").length||table.find("[hidden],[inert],[aria-hidden=true i]").length||
      [...table.parents().toArray(),...table.find("[style]").toArray(),table[0]].some(n=>/(?:display\s*:\s*none|visibility\s*:\s*hidden)/iu.test($(n).attr("style")??"")))reject();
    const rows=body.children("tr");
    if (rows.length!==body.children().length||rows.length===0)reject();
    for (const n of rows.toArray()) {
      const cells=$(n).children("td"), content=cells.map((_,c)=>$(c).text().replace(/\s+/gu," ").trim()).get();
      if (cells.length!==$(n).children().length)reject();
      if (rows.length===1&&content.length===1&&content[0]==="Me har for tida ingen avvikande opningstider"&&today>newYear)continue;
      const date=known.get(content[0]);
      if (content.length!==2||content[1]!=="closed"||!date||seen.has(date))reject();
      seen.add(date);
    }
    for (const date of known.values())if(date>=today&&!seen.has(date))reject();
    body.empty();
    return winterDocument($.html());
  }
  if (spec.kvinnherad) return kvinnheradDocument(html);
  if (spec.url === nesoddenEventUrl) return winterDocument(nesoddenEventDocument(html));
  if (!spec.panels && !spec.skien) return winterDocument(html);
  const $ = load(html);
  if (spec.panels) {
    for (const label of spec.panels) {
      const control = $(".faq > .divFaqSporsmal").filter((_, node) => $(node).text().trim() === label);
      const region = control.next("div.divFaqSvar[aria-hidden=true]");
      const button = control.find("button.js-toggle-faq-button");
      if (control.length !== 1 || region.length !== 1 || !/^faq_[a-f0-9-]+_svar_\d+$/u.test(region.attr("id")) ||
        (button.length ? button.length !== 1 || button.attr("aria-controls") !== region.attr("id") ||
          button.attr("aria-expanded") !== "false" : spec.id !== "no-sivdammen-helsebasseng")) {
        throw Error("Municipal swim panel needs review");
      }
      region.removeAttr("aria-hidden");
    }
  }
  if (spec.skien) {
    // All three rolling date selectors must agree with the posted week and
    // holiday table. Exclude only their daily navigation from that proof.
    const building = new Map([
      [from, "10:00-21:00"], [eve, "Stengt"], [newYear, "12:00-18:00"],
      [saturday, "10:00-19:00"], [sunday, "10:00-19:00"],
    ]);
    const widgets = $(".openingHoursWidget");
    const dates = new Set();
    for (const widget of widgets) {
      const date = $(widget).find(".openingHoursWidget__day").attr("data-date");
      dates.add(date);
      if (!building.has(date) || $(widget).find(".openingHoursWidget__activity").text().trim() !== "Bad" ||
          $(widget).find(".openingHoursWidget__activityTime").text().trim() !== building.get(date) ||
          $(widget).find("[role=alert]").length) throw Error("Skien daily hours need review");
    }
    if (widgets.length !== 3 || dates.size !== 1) throw Error("Skien date selectors need review");
    widgets.remove();
  }
  return winterDocument($.html());
}

function pinnedNorwegianPosters(html,spec) {
  const $=load(html),main=$("main");
  if(main.length!==1||main.find("[role=alert]").length)throw Error("Norwegian image timetable needs review");
  const actual=main.find("img[src]").toArray().map(node=>{
    if($(node).closest("[hidden],[inert],[aria-hidden=true i]").length||[node,...$(node).parents().toArray()].some(n=>/(?:display\s*:\s*none|visibility\s*:\s*hidden)/iu.test($(n).attr("style")??"")))throw Error("Norwegian image timetable hidden");
    const address=new URL($(node).attr("src"),spec.url);
    if(address.origin!==new URL(spec.url).origin)throw Error("Unexpected timetable origin");
    return address.href;
  });
  if(!same(actual,spec.posters.map(x=>x[0])))throw Error("Norwegian timetable images changed");
}
async function norwegianPosterDigest(url,fetchImpl) {
  const response=await fetchImpl(new URL(url),{redirect:"manual",headers:{"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal:AbortSignal.timeout(16000)});
  if(response.status!==200||response.url!==url||response.headers.has("refresh")||
      !/^image\/png(?:;|$)/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();throw Error("Unverified Norwegian timetable image");
  }
  return createHash("sha256").update(await readSourceResponse(response,"bytes")).digest("hex");
}
export function winterNorwegianPool(spec, now) {
  const { id, code, name, url, website = url, proof, extraUrl, extraProof } = spec;
  const parse=(html,source,key,extraHtml)=>{
    const today=oslo.format(new Date(source.checkedAt));
    const edition=spec.latest&&today>=spec.latest.from?spec.latest:spec;
    if(key!==id||source.url!==url||today<from||today>(spec.through??through)||
      ![edition===spec?proof:edition.proof,edition.alternate,...(edition.alternates??[])].includes(norwegianScheduleDocument(html,spec,today).digest)||
      (extraUrl&&!spec.posters&&(!extraHtml||(spec.extraPlain?winterDocument(extraHtml):norwegianScheduleDocument(extraHtml,spec)).digest!==extraProof)))throw Error(id+" winter opening hours or published notices need review");
    if(spec.posters){
      pinnedNorwegianPosters(html,spec);
      if(!same(extraHtml,spec.posters.map(x=>x[1])))throw Error("Norwegian timetable image bytes changed");
    }
    return spec.closure?{closure:{...spec.closure}}:programme(spec,source);
  };
  return {
    id, through: spec.through ?? through, url: key => key === id ? url : undefined,
    ...(spec.posters&&{async collectTimetable(source,fetchImpl){
      const html=await fetchNordicSource(url,{fetchImpl});
      pinnedNorwegianPosters(html,spec);
      const hashes=await Promise.all(spec.posters.map(([address])=>norwegianPosterDigest(address,fetchImpl)));
      return parse(html,source,id,hashes);
    }}),
    ...(extraUrl && { extraUrl }), ...(spec.closure && { statusOnly: true }),
    matches(facility, section) {
      return facility.id === id && facility.name === name && facility.municipalityCode === code &&
        facility.sections.length === 1 && section.name === name && section.id === id && section.website === website &&
        section.environment === (spec.environment ?? "indoor") && (!spec.address || section.address === spec.address) &&
        (!spec.operator || facility.operator === spec.operator) && (!spec.location || same(section.location,spec.location)) &&
        !facility.upcoming && !section.memberSwimming &&
        (spec.publicBooking ? section.reservationOnly===true && section.nonPublicAccess==="bookingRequired" &&
          section.booking?.length===1 && section.booking[0].url===spec.publicBooking :
          !section.reservationOnly && !section.nonPublicAccess) && owns(spec, section, now);
    },
    parse,
  };
}

function narvik() {
  const evening = "17-19:30";
  return {
    swim: week(evening, "7-8:30", evening, "7-8:30", evening, "", ""),
    changes: [special(from, "9-14"), closed(eve, sunday)],
    notes: [
      "Badetiden er én time. I juleukene gjelder åpningstidene fellesbad for alle aldersgrupper.",
      "Ordinære tider viser fellesbad og morgenbad. Voksensvømming, lekedag og babybad har egne tider.",
    ],
  };
}

function bjerkvik() {
  return {
    swim: week("", "17-19", "", "17-19", "", "", ""),
    changes: [special(from, "9-14"), closed(eve, sunday)],
    notes: [
      "Badetiden er én time. I juleukene gjelder åpningstidene fellesbad for alle aldersgrupper.",
      "Ordinær voksensvømming fra 16 år foregår separat tirsdag og torsdag kl. 19–21.",
    ],
  };
}

function raholt() {
  const long = "6:30-8:30~Morgensvømming+11-20", short = "14-20";
  const swim = week(long, short, long, short, long, "9-17", "9-17");
  const early = rows => rows.map(slot => ({ ...slot, end: slot.end - 30 }));
  return {
    swim, entry: swim.map(early),
    changes: [...holiday("6:30-8:30~Morgensvømming+10-20"), period(saturday, sunday, "9-17")],
    entryChanges: [...holiday("6:30-8+10-19:30"), period(saturday, sunday, "9-16:30")],
    entryNotes: ["Billettsalg og innslipp stenger 30 minutter før hver oppgitt sluttid."],
  };
}

function frolandia() {
  return {
    swim: week("16-20|Kun voksne", "6:30-11+15-17+17-20|Fra 17 år", "9-11+15-20", "8:30-11+15-20", "15-20", "11-17", "11-17"),
    changes: [...holiday("11-17"), period(saturday, sunday, "11-17"), special("2027-01-04", "")],
    notes: [
      "Ved ordinær åpning er terapibassenget stengt mandag kveld. Badstua er åpen.",
      "Varmtvannsbassenget er opptatt tirsdag, onsdag og torsdag kl. 10–11 og onsdag kl. 15–15.30. Dette gjelder ikke babybassenget.",
    ],
  };
}

function leknes() {
  const evening = "16-19~Familiebading+19-21|Kun svømmere", morning = "6:30-8~Morgensvømming+";
  return {
    swim: week(evening, "14-15:30|Honnør- og pensjonistsvømming+" + evening, morning + evening,
      evening, morning + evening, "10-17~Familiebading", "11-17~Familiebading"),
    changes: holiday("11-17"),
    notes: ["Billettluken og kafeen stenger én time før badeanlegget. Onsdag kl. 19–20 er det også vannaerobic."],
  };
}

function osbadet() {
  const weekday = "8:30-20:45";
  return {
    swim: week(weekday, weekday, "6:30-20:45", weekday, "8:30-19:45", "10-16:45", "10-16:45"),
    changes: holiday("10-16:45"),
    notes: [
      "Badetida sluttar 15 minutt før stengetid. Sjå kalenderen for utleige av hovudbassenget og terapibassenget.",
      "Stupebrettet er stengt under babysymjing.",
    ],
  };
}

function vennesla() {
  const normal = "15-20:30";
  return {
    swim: week("", normal, normal, "6-7:45+15-20:30", normal, "11-17:30", "11-17:30"),
    changes: [...holiday("11-17:30"), period(saturday, sunday, "11-17:30")],
    notes: [
      "Svømmeklubben bruker to baner i 25-metersbassenget tirsdag kl. 19.30–21, onsdag kl. 18.30–20 og torsdag kl. 18–19.30.",
      "Stupetårnene på 3 og 5 meter er stengt under klubbtreningen.",
    ],
  };
}

function sanitetsbadet() {
  const open = "17-18:15+18:15-19:30|Voksne over 16 år", entry = "17-18:15+18:15-18:30|Voksne over 16 år";
  return {
    swim: week("", open, "", open, "", "", ""), entry: week("", entry, "", entry, "", "", ""),
    changes: [closed(from, "2027-01-04")], notes: ["Siste innslipp kl. 18.30."],
  };
}

function atlanterhavsbadet() {
  const early = "6:30-8+10-20:30";
  return {
    swim: week("14-20:30", early, "10-20:30", early, "10-20:30", "10-17:30", "10-17:30"),
    changes: [...holiday("10-17:30"), period(saturday, sunday, "10-17:30")],
    notes: ["Badetiden slutter 30 minutter før stengetid. Ingen morgenbading i romjulen."],
  };
}

function fjellhamar() {
  const wednesday = "19-22|Fra 16 år";
  return {
    swim: week("", "", wednesday, "", "", "11-16", "11-16"),
    changes: [special(from, wednesday), period(eve, newYear, null)],
    notes: ["Kjenn folkebad har et annet billettsystem."],
  };
}

function andalsnes() {
  const regular = "16-18|Barn og ungdom+18-20:30|Voksne";
  return {
    swim: week(regular, regular, "17-18|Barn og ungdom+18-20:30|Voksne", regular,
      "16-20~Familiebading", "9-10~Rolig time+10-15~Familiebading, minst én voksen", ""),
    changes: [closed(from, sunday)],
    notes: ["Badstua er for damer tirsdag, torsdag, fredag og lørdag og for herrer mandag, onsdag, fredag og lørdag."],
  };
}

function sunnmore() {
  const morning = "6:30-8:30+", all = "15-20", late = all + "+20-21|Vaksenbading";
  return {
    swim: week(morning + all + "+20-22|Damebading", all + "+20-22|Vaksenbading", morning + late,
      morning + "12:30-14|Seniorbading+" + late, late, "10-18", "10-18"),
    changes: [special(from, "10-18"), special(eve, "10-14"), period(newYear, sunday, "10-18")],
    notes: [
      "Vassgymnastikk er ikkje med i opningstidene.",
      "Stupetårna er stengde når hinderløypa er i bruk 30. desember og 1. januar kl. 12–14. Deltakarane må vere minst 6 år og symjedyktige.",
    ],
  };
}

function revisedSunnmore() {
  const morning = "6:30-8:30+", all = "15-20", late = all + "+20-21|Vaksenbading";
  return {
    // The operator identifies January 4 explicitly as an all-day opening.
    // Other Mondays are not confirmed by the new dated announcement.
    swim: week(null, all + "+20-22|Vaksenbading", morning + late,
      "12:30-14|Seniorbading+" + late, morning + late, "10-18", "10-18"),
    changes: [special(eve, "10-14"), period(newYear, sunday, "10-18"),
      special("2027-01-04", "6:30-8:30~Morgonbading+8:30-20+20-22|Damebading")],
    notes: [
      "Måndag 4. januar er det ope heile dagen på grunn av skuleferie og planleggingsdag. Andre måndagar må stadfestast.",
      "Vassgymnastikk er ikkje med i opningstidene.",
      "Stupetårna er stengde når hinderløypa er i bruk 1. januar kl. 12–14. Deltakarane må vere minst 6 år og symjedyktige.",
    ],
  };
}

function sunndalYearEnd() {
  // The autumn timetable explicitly marks Friday and weekend of week 1
  // closed. Its other weekday hours are not a spring 2027 programme.
  return {
    swim: Array(7).fill(null),
    changes: [special(from, "17-19+19-20|18 år"), closed(eve, newYear),
      closed("2027-01-08", "2027-01-10")],
    notes: ["Ordinære åpningstider for våren 2027 er ikke publisert. Kommunens høstprogram oppgir stengt fredag og helg i uke 1. Siste innslipp er ikke oppgitt."],
  };
}

function kvinabadet() {
  // The operator shows just the current week. No January extrapolation.
  return { swim: Array(7).fill(null), changes: [special(from, "12-17"), special(eve, ""), period(newYear, sunday, "12-17")] };
}

function kulturbadet() {
  return {
    swim: week("", "15-20", "15-20", "14-19", "14-20", "10-16", "12-18"),
    changes: [special(from, null), newYearBreak()],
    notes: [
      "Folkebad. Gruppeaktiviteter har egne tider. På dager med mange besøkende kan det bli puljebading.",
      "Actiontårn og volleyballbane er i vannet de første tre timene lørdag og søndag og ved utvidet åpningstid i skoleferiene.",
    ],
  };
}

function muritunet() {
  return {
    swim: week("", "", "17:30-19", "", "", "14-15:30+16-17:30", ""),
    // «til 6.januar» leaves that Wednesday ambiguous.
    changes: [closed(from, "2027-01-05"), special("2027-01-06", null)],
    notes: ["Onsdag kl. 16–17.15 er det helsebading før den offentlege badinga."],
  };
}

function hitra() {
  return {
    swim: week("", "", "16-20", "16-20", "16-20", "11-17", "11-17"),
    changes: [period(from, sunday, null)],
  };
}

export const norwegianWinterEditions = [
  { id: "no-ballangen-svommehall", code: "1806", name: "Ballangen svømmehall",
    url: "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",
    proof: "ff3b2e6f50f57bb25ca03c1f01f9ec84e99992910be84b68e30a1275fa07ef9f",
    closure: { from: "2026-12-15", url: "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",
      text: "Ballangen svømmehall er stengt inntil videre. Kommunen har ikke meldt noen gjenåpningsdato." } },
  { id: "no-bjerkvik-svommehall", code: "1806", name: "Bjerkvik svømmehall",
    url: "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/bjerkvik-svommehall/",
    proof: "3a889e26d692f31c27c02fab56457361052d757c45024185ffa1f5bf09ae076b",
    extraUrl: "https://www.narvik.kommune.no/nyheter/juleapent-i-narvik-og-bjerkvik-svommehall-fellesbad-for-hele-familien.12252.aspx",
    extraProof: "09409f9b539d84554b2766af911aa6aefd66e3d9c2a3db9c38c66c541239ffb5",
    schedule: bjerkvik },
  { id: "no-narvik-svommehall", code: "1806", name: "Narvik svømmehall",
    url: "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/narvik-svommehall/",
    proof: "16d546130d0bdb90a167bd24c196415a2d687c1bfa29d90047fb301bcc3c35ca",
    extraUrl: "https://www.narvik.kommune.no/nyheter/juleapent-i-narvik-og-bjerkvik-svommehall-fellesbad-for-hele-familien.12252.aspx",
    extraProof: "09409f9b539d84554b2766af911aa6aefd66e3d9c2a3db9c38c66c541239ffb5",
    schedule: narvik },
  { id: "no-raholt-bad", code: "3240", name: "Råholt Bad",
    url: "https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/",
    proof: "bf9557f6ae4b7035e773e58d8c7a49b0ed5fe34abca273518d213860b640786c",
    extraUrl: "https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/julen-pa-raholt-bad/",
    extraProof: "9d4263feb8cdf0cf1e77289a5de2ca002ad4c4d1f192ba71519e007aa0d57c8a",
    schedule: raholt },
  { id: "no-frolandia-bad", code: "4214", name: "Frolandia bad",
    website: "https://www.froland.kommune.no/frolandia/",
    url: "https://www.froland.kommune.no/frolandia/bad/apningstider/",
    proof: "4b5f4066185ac70fef618164186ed69acf27438fed94be2096f5617fc7cc9d3f",
    schedule: frolandia },
  { id: "no-leknes-svommehall", code: "1860", name: "Lofoten Arena svømmehall",
    website: "https://www.vestvagoy.kommune.no/samfunn-og-fritid/fritid-frivillighet/svommehall-lofoten-arena/",
    url: "https://www.lofotenarena.com/apningstider",
    proof: "4be7827844a0d89ebb3522d2482795f6fcfddbc85d85731f6bb40289dd323d77",
    schedule: leknes },
  { id: "no-osbadet", code: "4624", name: "Osbadet",
    website: "https://www.osbadet.no/",
    url: "https://www.osbadet.no/opningstider",
    proof: "2c7d4dfa109bb4877db5029436ae872a986cacfd6b69945f3c7cebff009c120d",
    schedule: osbadet },
  { id: "no-vennesla-svommehall", code: "4223", name: "Vennesla Svømmehall",
    website: "https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/",
    url: "https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/apningstider-og-priser/",
    proof: "9d9065dff8c28f86e564eff1ed25c400a07a4ca752aa82811d82128ad38db3bb",
    schedule: vennesla },
  { id: "no-sanitetsbadet-hammerfest", code: "5603", name: "Sanitetsbadet",
    website: "https://hammerfest.kommune.no/tjenester/kultur-fritid-friluftsliv/kff/svommehaller/",
    url: "https://hammerfest.kommune.no/tjenester/kultur-fritid-friluftsliv/kff/svommehaller/sanitetsbadet/",
    proof: "fa97a76b8b721d8cafc593440b0a08e6365234e70a384f0d1c3200918d882f3d",
    label: "Sanitetsbadet", schedule: sanitetsbadet },
  { id: "no-atlanterhavsbadet", code: "1505", name: "Atlanterhavsbadet",
    website: "https://www.atlanterhavsbadet.no/",
    url: "https://www.atlanterhavsbadet.no/apningstider/",
    proof: "6bf818dacb27bd9e8b29e6eaf3312bf54c2ab27ef2bf75d9eeb5d6a145e77ce4",
    extraUrl: "https://www.atlanterhavsbadet.no/apningstider/ferier-i-atlanterhavsbadet/juleferie-2026-27/",
    extraProof: "b4324203f00368593b0595fa9bf2f1bf002cdd9b0f02f2f652ef101bfd41a7e7",
    label: "Atlanterhavsbadet", schedule: atlanterhavsbadet },
  { id: "no-fjellhamar", code: "3222", name: "Fjellhamar",
    website: "https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/",
    url: "https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/apningstider-og-priser/",
    proof: "3fb5894b46182431cdcd34a72b6fa376928f5f5d6d45442bc11da3e3109f8c87",
    label: "Fjellhamar", schedule: fjellhamar },
  { id: "no-andalsnes-svommehall", code: "1539", name: "Åndalsnes svømmehall",
    url: "https://www.rauma.kommune.no/tjenester/kultur-fritid-og-friluftsliv/fritid-idrett-og-friluftsliv/idrett/svommehall/",
    proof: "a163e67f81880428e7979fbeb1a7426b21f1eea109c7420ef3d16386d94cde3a",
    schedule: andalsnes },
  { id: "no-sunndal-svommehall", code: "1563", name: "Sunndal svømmehall", operator: "Sunndal kommune",
    url: "https://www.sunndal.kommune.no/toppmeny/apningstider/sunndal-svommehall/",
    proof: "663327b5d97151ee2191b678c3bd2d9890f6221a83d2617cee9dd92281042e23",
    previousExtraUrl: "https://www.sunndal.kommune.no/aktuelt/",
    extraUrl: "https://www.sunndal.kommune.no/aktuelt/apningstider-jula-2026.24789.aspx",
    extraProof: "7ebfc06aca28f11b55b28fe21aa1380d465fbc74345d29d956bbaf40c729ba7e",
    schedule: sunndalYearEnd, through: "2027-01-10" },
  { id: "no-sunnmorsbadet-fosnavag-as", code: "1515", name: "Sunnmørsbadet Fosnavåg",
    website: "https://www.sunnmorsbadet.no/",
    url: "https://www.sunnmorsbadet.no/opningstider",
    proof: "691d77dc740fb07b4790f6e12bd63afe254b27409c29032ed2b127c2c1107152",
    extraUrl: "https://www.sunnmorsbadet.no/opningstider-i-feriar",
    extraProof: "d70c04ae40733c462666ee9f0c8371a486f1533a390c9479f6e205fab3e800db",
    latest: { from: eve, priorCheckedBefore:"2026-12-31T12:22:11.413Z", proof: "71ea474061f88f131874a8f618a55a6fbe040044f036930d723887af18f46042", schedule: revisedSunnmore },
    label: "Sunnmørsbadet Fosnavåg", schedule: sunnmore },
  { id: "no-kvinabadet", code: "4227", name: "Kvinabadet",
    website: "https://kvinabadet.no/",
    url: "https://kvinabadet.no/informasjon/apningstider/",
    proof: "cba50451f179cd647380d7c5ce0a57b018593962437ca600b27cd6d1f47a6163",
    // On the morning of 30 December the operator replaced the previous
    // Tuesday row. The remaining five dated rows through Sunday are unchanged.
    alternate: "0bd7d9bbea23388a36aafc47eb537e2a24b6a6e7198d4e7d7b1d6f5640960d1d",
    // The operator revised the current week again on 31 December. The
    // earlier Wednesday reading is no longer reasserted in this edition.
    latest:{from:eve,proof:"9ecf3a4e133d5a61c561977991267251b08b347f79a019e71a1c955e5d31e972",
      schedule:()=>({swim:Array(7).fill(null),changes:[special(eve,""),period(newYear,sunday,"12-17")]})},
    label: "Kvinabadet", through: sunday, schedule: kvinabadet },
  { id: "no-kulturbadet-sandnessjoen", code: "1820", name: "Kulturbadet Sandnessjøen",
    website: "https://www.kulturbadet.no/basseng",
    url: "https://www.kulturbadet.no/apningstider-badeanlegg",
    proof: "ec14e5cffb59803c7b08f2f4abe8060a8062f2bc5dd13bdc9772fd78080e47d4",
    schedule: kulturbadet },
  { id: "no-muritunet-svommebasseng", code: "1578", name: "Muritunet symjebasseng",
    url: "https://www.muritunet.no/offentleg-bading",
    proof: "912fde6616e3d4f722e18e63195077d953cfb5b61fa970f8f9854e71e862b3f5",
    label: "Offentleg bading", schedule: muritunet },
  { id: "no-hitrahallen-svommebasseng", code: "5056", name: "Hitrahallen svømmehall",
    website: "https://www.hitrahallen.com/svommehall/",
    url: "https://www.hitrahallen.com/apningstider/",
    proof: "919612438a82bc71e20f63f0d9294c02ca7fb1e78513cc12af1cce2e84104878",
    schedule: hitra },
];

// First verified programmes for venues registered without any hours.
// Activity labels do not imply that individual lanes or attractions are open.
function nordlandsbadet() {
  const training = "6:30-8:30~Morgentrening+8:30-21";
  return {
    swim: week("15-21", training, "15-21", "15-21", training, "10-18", "10-18"),
    changes: [...holiday("11-18"), special(saturday, "11-18")],
    notes: ["Velvære og Flytsonen har egne ordinære åpningstider."],
  };
}

function bybadet() {
  const early = "6:30-20:30", late = "10-20:30", weekend = "10-17:30";
  const ticket = "6:30-19:45", dayTicket = "10-19:45", weekendTicket = "10-16:45";
  return {
    swim: week(early, late, early, late, early, weekend, weekend),
    changes: [special(from, "10-17:30"), special(eve, "9-12:30"), special(newYear, "")],
    notes: [
      "Badetiden slutter 30 minutter før anlegget stenger. Skliene starter kl. 10 mandag, onsdag og fredag.",
      "I 50-metersbassenget brukes tre baner mandag kl. 16.45–19.45 og fredag kl. 17–18.15. To baner brukes tirsdag kl. 18–20, onsdag kl. 17–20 og torsdag kl. 16.45–20. Tidene kan variere.",
      "Deler av terapibassenget brukes til barnehage- og babysvømming på hverdager.",
    ],
    entry: week(ticket, dayTicket, ticket, dayTicket, ticket, weekendTicket, weekendTicket),
    entryChanges: [period(from, eve, null), special(newYear, "")],
  };
}

function fordehuset() {
  const morning = "7-8:45|Morgonsymjing med billett kjøpt på førehand",
    evening = "18-20~Familiebading+20-21|Vaksensymjing";
  return {
    swim: week(morning, evening, morning + "+" + evening, evening, morning + "+" + evening,
      "10-16~Familiebading", "12-16~Familiebading"),
    changes: [...holiday("12-16"), special(saturday, "12-16"), special(sunday, "14-18")],
    notes: ["Ingen billettsal om morgonen. Bruk sesongkort, klippekort eller enkeltbillett kjøpt på førehand."],
  };
}

function fronBadeland() {
  return {
    swim: week("", "16-20:30", "7-15", "16-20:30", "16-20", "12-18", "12-18"),
    changes: [...holiday("14-20"), period(saturday, sunday, "12-18")],
  };
}

function stord() {
  const evening = "17-19~Ope for alle+19-20~Symjing";
  return {
    swim: week("10-12~Symjing", evening, evening, "10-12~Symjing+" + evening, evening,
      "10-11~Symjing+11-14~Ope for alle", ""),
    changes: [special(from, "11-12~Symjing+12-15"), period(eve, sunday, null)],
    notes: [
      "Frå januar 2027 er symjinga måndag og torsdag flytta til kl. 10–12.",
      "Stupetårnet og vassklia er mellombels stengde.",
    ],
  };
}

function vannkanten() {
  return {
    swim: week("16-20", "10-20", "10-20", "10-20", "10-20", "10-18", "10-18"),
    changes: [newYearBreak()],
    notes: ["Voksensvømming kl. 20–21 har 18-årsgrense. Sjekk med badelandet hvilke dager den tilbys."],
  };
}

function ankerskogen() {
  return {
    swim: Array(7).fill(null), changes: holiday("10-16:30"),
    notes: [
      "30. desember avsluttes badingen kl. 16.30 og anlegget stenger kl. 17. Sjekk timeplanen for 25-metersbassenget før besøket.",
      "50-metersbassenget med stupetårn og stor blå sklie og varmebassenget er stengt under rehabiliteringen.",
    ],
  };
}

function beitostolen() {
  return {
    swim: week("", "", "18-21", "", "", "14-16:30", ""),
    changes: [closed(from, "2027-01-05")],
  };
}

function elverum() {
  const evening = "16-20:30", morning = "6:30-8~Morgenbad";
  return {
    swim: week(evening, morning, evening, morning, evening, "12-15:30", "12-16:30"),
    changes: holiday(evening),
    notes: ["Tidene viser når du må gå ut av bassenget. Hallen stenger 15 minutter senere ved morgenbad og 30 minutter senere ellers."],
  };
}

function nannestad() {
  const morning = "6:15-8";
  return {
    swim: week(morning, morning, "15-20", morning, "14-20", "10-16", "10-16"),
    changes: [special(from, "14-20"), special(eve, "8:30-15"), special(newYear, ""), period(saturday, sunday, "10-16")],
    notes: [
      "Sklien stenger 30 minutter før bassengene. På fredager prioriteres dypt vann i opplæringsbassenget kl. 14–15.",
      "Hinderløypa ligger ute på søndager og som en prøveordning på onsdager.",
    ],
  };
}

function brekstad() {
  const late = "16-19:30+19:30-21|Voksensvømming fra 16 år";
  return {
    swim: week("6-8:30", "16-21", late, "", late, "9-13", ""),
    changes: [closed(from, eve), special(newYear, null)],
  };
}

function tonsberg() {
  const morning = "6:15-8:30~Morgensvømming", common = "15-20:30~Fellesbad",
    weekend = "11-15~Fellesbad", entryMorning = "6:15-8", entryCommon = "15-20", entryWeekend = "11-14:30";
  return {
    swim: week(morning, common, morning + "+15-17|Damebad fra 16 år, nedre basseng+17-20:30~Fellesbad i nedre basseng",
      common, morning + "+" + common, "9-11|Herrebad fra 16 år, nedre basseng+" + weekend, weekend),
    changes: holiday("10-14"),
    notes: [
      "Øvre basseng stenger kl. 08 ved morgensvømming og kl. 19.30 ved fellesbad på hverdager. Onsdag kveld er kun nedre basseng åpent.",
      "Badstua stenger kl. 08.40 ved morgensvømming, kl. 20.40 ved fellesbad på hverdager og kl. 15.10 ved fellesbad i helgene.",
    ],
    entry: week(entryMorning, entryCommon, entryMorning + "+17-20", entryCommon, entryMorning + "+" + entryCommon,
      entryWeekend, entryWeekend),
    entryChanges: [special(from, null), newYearBreak()],
    entryNotes: ["Billettluka ved morgensvømming og fellesbad. Sjekk innslipp til herre- og damebad separat."],
  };
}

function totenbadet() {
  const early = "6-16|Fra 16 år+16-20:30", weekend = "11-18:30";
  return {
    swim: week("9-16|Fra 16 år+16-20:30", early, early, early, early, weekend, weekend),
    changes: holiday("11-19"),
    notes: [
      "På vanlige hverdager er det 16-årsgrense før kl. 16. Badelandet åpner kl. 16 på vanlige hverdager og kl. 11 i helgene.",
      "Stupetårn og stupebrett er stengt under svømmetrening på hverdager kl. 16–18, til kl. 18.30 på tirsdager.",
      "Garderobene holder åpent i 30 minutter etter at bassengene stenger.",
    ],
  };
}

function skien() {
  return {
    swim: Array(7).fill(null),
    changes: [special(from, "10-20:30"), special(eve, ""), special(newYear, "12-17:30"), period(saturday, sunday, "10-18:30")],
    notes: ["Uke 53. Alle må opp av vannet 30 minutter før stengetid. Ingen morgensvømming i skoleferien."],
  };
}

function barentsbadet() {
  return {
    swim: Array(7).fill(null), changes: holiday("13-19"),
    notes: ["Anlegget stenger en halvtime etter at badetiden er slutt."],
  };
}

function ardalshallen() {
  const ordinary = "17-18:45~Barn og familie+19-21|Vaksne";
  return {
    swim: week("", "", ordinary, ordinary, ordinary, "12-16", ""),
    changes: [special(from, "15-18~Alle+18-19|Vaksne"), closed(eve, saturday)],
  };
}

function asnes() {
  return {
    swim: week("", "18-20", "", "", "18-20", "11-14", ""),
    changes: [closed(from, newYear), special(saturday, null)],
    notes: ["Stengt i skolens ferier. På mandager er det bare vannaerobic."],
  };
}

function smia() {
  return {
    swim: week("", "", "", "", "", "", "12-15"),
    changes: [special(sunday, null)],
    notes: ["Leksvik IL arrangerer folkebad. Sjekk eventuelle endringer hos idrettslaget."],
  };
}

function solaSpa() {
  const session = "7-11|Familiebading for overnattingsgjester+11-22|Spa fra 16 år, sjekk ledige tider";
  return {
    swim: week(session, session, session, session, session, session, session),
    changes: [period(from, sunday, null)],
    notes: ["Spa-inngang gjelder i to timer. Familiebading kl. 07–11 er bare for overnattingsgjester."],
  };
}

function sorAurdal() {
  const publicSwim = "18-19~Innslipp kun kl. 18+19-20~Innslipp kun kl. 19";
  return {
    swim: week("", publicSwim, "", publicSwim, "", "", ""),
    // Entry is at two exact instants. Do not manufacture a continuous
    // arrival window (or a fictitious minute of grace) between those.
    entry: week("", null, "", null, "", "", ""),
    changes: [period(from, sunday, null)],
    entryNotes: ["Innslipp bare kl. 18 og kl. 19. Ingen påmelding."],
    notes: ["Én time per besøk, inkludert badstue. Stengt i skoleferiene."],
  };
}

function sorOdal() {
  return {
    swim: week("", "", "17-21", "", "17-21", "", ""),
    changes: [closed(from, "2027-01-05")],
    notes: ["Bassenget er åpent for alle. Badstua er for damer onsdag og for menn fredag."],
  };
}

function sortlandshallen() {
  return {
    swim: week("17-21", "", "17-21", "", "17-21", null, ""),
    changes: [closed(from, sunday)],
    notes: ["Stengt i skolens juleferie. Lørdager i 2027 er ikke bekreftet."],
  };
}

function eid() {
  const evening = "17-20+20-21|Vaksne";
  return {
    swim: week("", evening, "", evening, evening, "", ""),
    changes: [closed(from, "2027-01-04")],
  };
}

function stryn() {
  return { swim: Array(7).fill(null), changes: holiday("12-16") };
}

function sykkylven() {
  const family = "17:30-19:15~Familiebading";
  return {
    swim: week("", family + "+19:15-21|Damebading", "", "", family + "+19:15-21|Herrebading", "", ""),
    changes: [closed(from, sunday)],
    notes: ["Sauna under damebading tysdag og herrebading fredag. Måndag kveld brukar revmatikarforeininga hallen."],
  };
}

function sivdammen() {
  return {
    swim: week("18-19:30|Over 50 år", "", "18:30-20:30~Familiebading",
      "18-19:30|Tilrettelagt bading med påmelding+19:30-21|Vaksne over 16 år", "",
      "12-17~Familiebading", "13-17~Familiebading"),
    changes: [closed(from, sunday)],
    entry: week(null, "", null, null, "", null, null),
    entryNotes: ["Nye badeøkter startar kvar heile time. Sjekk starttid på billetten for kveldsøktene."],
    notes: [
      "Maks éin time i bassenget. Du kan betala med kort i døra eller kjøpa billett på førehand.",
      "Billettar til familiebading onsdag, laurdag og sundag vert lagde ut kvar måndag kl. 12 for ei veke om gongen.",
    ],
  };
}

function tynset() {
  return {
    swim: week("", "18-21", "", "17-20:30", "17-20:30", "", ""),
    changes: [closed(from, sunday)],
    notes: ["Badstua er for menn tirsdag og kvinner torsdag. Fredag er den for kvinner i partallsuker og menn i oddetallsuker."],
  };
}

function grevlingen() {
  return {
    swim: week("", "16-21", "", "", "16-20", "10-15", "11-17"),
    changes: [period(from, sunday, null)],
    notes: ["Folkebadet holder stengt i forbindelse med jul og nyttår. Sjekk datoene med kommunen."],
  };
}

// Freshly identified municipal venues, each directly named in the current
// operating documents. Keep the first published review bounded to January.
const revetal = () => ({
  swim:week("","17-20","","17-20","","",""),
  changes:[closed(from,"2027-01-04")],
  notes:["Bassenget stenger kl. 20.00; hallen kl. 21.00. Siste innslipp er ikke oppgitt."],
});
const engerdal = () => ({
  swim:week("18-19|Familie og små barn 0–9 år+19-21","","19-21","","","",""),
  changes:[closed(from,sunday)],
  notes:["Måndagens første økt er for familiar og små barn; eldre sysken kan vere med. Frå kl. 20 setst 1–2 baner av til trening. Onsdag kl. 18–19 er reservert Engerdal mottak.", "Stengt i skuleferien; fyrste skuledag 4. januar. Siste innslepp er ikkje oppgitt."],
});
const valer = () => ({
  swim:week("","17-20","","17-20","","",""),
  changes:[closed(from,"2027-01-04")],
  notes:["Hver billett gjelder én time. Billett ved ankomst. Det er ikke oppgitt siste innslipp eller separat tid for oppstigning."],
});
const haugesund = () => ({
  swim:week("7-8:15~Fire baner ledige","19-21:30","7-8:15+12:30-14|Damebading+19-21:30","","7-8:15+17-21","14-17","14-16"),
  changes:[special(from,"7-8:15+19-21:30"),closed(eve,newYear),special(saturday,"14-17"),special(sunday,"14-16")],
  notes:["Gratis inngang. Mandag morgen er fire baner oppgitt ledige; andre tider er ikke en banegaranti. Siste innslipp er ikke oppgitt."],
});
const fjordline = () => ({
  swim:week("","7-8~Morgenbading+15-16|Pensjonistbading+16-19~Familiebading+19-21|Voksenbading","19:30-21|Voksenbading","","7-8~Morgenbading+16-19~Familiebading+19-21|Voksenbading","10-13~Familiebading",null),
  changes:[special(eve,null),special(newYear,"")],
  notes:["Publikumsbading i kommunal regi. Siste innslipp og tid for oppstigning er ikke oppgitt. Svømmeklubben har også annonsert Åpen hall annenhver søndag; datoene er ikke bekreftet."],
});
const kongsberg = () => ({
  swim:week(null,null,null,null,null,null,null),
  changes:[special(from,"6:30-7:45+12-14:45"),closed(eve,newYear)],
  notes:["Anlegget er stengt 31.12 og 01.01. Den ordinære tabellen er merket 05.10–20.12.2026; nytt ukesprogram er ikke bekreftet. Opp av vannet 15 minutter før stengetid."],
});
// Ås publishes separate child/adult ticket cutoffs; the later adult
// window is not a general family admission window. Holiday cutoffs unknown.
function asPool(nordby) {
  const evening="17-21", entry="17-19:15+19:15-20|Kun voksne";
  const weekend=nordby?"9-14":"12-16", weekendEntry=nordby?"9-13":"12-15";
  const changes=nordby?[special(from,evening),closed(eve,newYear),special(saturday,weekend)]:
    [closed(from,newYear),special(saturday,weekend),special(sunday,null)];
  const entryChanges=nordby?[special(from,null),closed(eve,newYear),special(saturday,null)]:
    [closed(from,newYear),special(saturday,null),special(sunday,null)];
  return {
    swim:nordby?week("","",evening,"",evening,weekend,""):week("","","",evening,"",weekend,"10-14"),
    entry:nordby?week("","",entry,"",entry,weekendEntry,""):week("","","",entry,"",weekendEntry,"10-13"),
    changes,entryChanges,
    notes:["Maks én time for badetiden, inkludert garderobe og badstue. De publiserte tidene er hallens åpningstider."],
    entryNotes:["På hverdager stenger billettsalget for barn kl. 19.15 og for voksne kl. 20. Ferieprogrammets innslipp er ikke bekreftet."],
  };
}
const naerbo = () => ({
  swim:week("17:30-19:30~Familiebading","17-18|Jenter 10–16 år+18-20:30|Kvinner over 16 år","","17-18|Gutar 10–16 år+18-20:30|Menn over 16 år","","",""),
  changes:[closed(from,sunday)],
  notes:["Følgjer skuleruta; fyrste skuledag etter jul er 4. januar. Siste innslepp er ikkje oppgitt."],
});
const stampen = () => ({
  swim:week("17-18:30|Familiebading for barn med funksjonsnedsettelse+18:30-20|Over 60 år+20-21:30|Vaksenbading",
    "18-19:30|Familiebading+19:30-20:30|Bading for menn+20:30-21:30|Vaksenbading",
    "19-20|Damebading+20-21|Vaksenbading","17:30-18:30|Familiebading+19:30-20:30|Vaksenbading",
    "16:30-18|Familiebading+18-19:30|Familiebading",
    "13-14:30|Familiebading+14:30-16|Familiebading+16-17:30|Familiebading",
    "13-14:30|Familiebading+14:30-16|Familiebading+16-17:30|Familiebading"),
  changes:[period(from,sunday,null)],
  notes:["Alle må kjøpe billett på førehand. Tidene er dei publiserte programvindauga, ikkje eit løfte om ledig billett eller samanhengande badetid. Sjekk varigheita på billetten; garderobetid er inkludert.","Badstova er ikkje open under familiebading."],
});
const enebakk = () => ({
  swim:week("","","","18-21","18-21","10-12|Voksne og personer med funksjonsnedsettelse (alle aldre)+12-14",""),
  changes:[closed(from,newYear),special(saturday,null)],
  notes:["Kommunalt folkebad torsdag og fredag. Lørdager arrangeres av Enebakk Lions med egne adgangsregler og priser. Lørdagen i skoleferien er ikke bekreftet.", "Torsdag og fredag følger skoleruta. Barn under 10 år må ha følge av voksen; på lørdag gjelder dette alle til og med 14 år. Siste innslipp er ikke oppgitt."],
});
const skiptvet = () => ({
  swim:week("","","","17-21|Kvinner og jenter","17-21|Menn og gutter","","12-13|Eldre og personer med behov for rolige omgivelser+13-16"),
  changes:[closed(from,newYear),special(sunday,null)],
  notes:["Stengt i juleferien; gjenåpning søndag 3. januar er ikke bekreftet.", "Barn under 12 år må ha følge med foresatte. Fra kl. 19 torsdag og fredag må barn ha voksenfølge; barn av annet kjønn kan følge foresatt fram til sju år. Siste innslipp er ikke oppgitt."],
});
const nesodden = () => ({
  swim:week("","16-21","","18-21","14:30-20","10-18","10-18"),
  changes:[closed(eve,newYear),closed("2027-03-25","2027-03-28"),
    special("2027-05-01",""),special("2027-05-06",""),closed("2027-06-01","2027-08-31")],
  notes:["Tidene følger kommunens detaljerte programtekst, ikke Friskus' generelle gjentakende klokkeslett. Siste innslipp er ikke oppgitt. Sjekk arrangøren for eventuelle ekstra endringer."],
});
const klepphallen = () => {
  const family="12-13:30|Familiebading+13:30-15|Familiebading+15-17|Familiebading";
  const weekday="16-17:30|Familiebading+17:30-19|Familiebading+19-21|Vaksenbading";
  return {
    swim:week("14-15:30|Oss over 60",weekday,"19-20|Damebading+20-21:30|Vaksenbading",weekday,"18-20|Familiebading",family,family),
    changes:[period(from,newYear,null)],
    notes:["Førehandstinga billett er obligatorisk. Tidene er programvindauge, ikkje ein lovnad om ledig billett eller samanhengande symjetid. Vel billett til rett basseng ved familiebading.", "Billettkalenderen viste familiebading 2. og 3. januar, over 60-bading 4. januar og familiebading 5. januar. Opning fram til nyttår er ikkje stadfesta."],
  };
};
const rakkestad = () => ({
  swim:week("16:45-18:15|Barnetid jenter/gutter+18:30-20:15|Damer/jenter","","17-20:30|Familiebading","16:45-18:15|Barnetid jenter/gutter+18:15-20:15|Familiebading","16:30-19|Herrer/gutter+19-20:30|Herrer, voksentid fra videregående","",""),
  entry:week("16:45-18:15|Barnetid jenter/gutter+18:30-19:15|Damer/jenter","","17-19:30|Familiebading","16:45-18:15|Barnetid jenter/gutter+18:15-19:15|Familiebading","16:30-19|Herrer/gutter+19-19:30|Herrer, voksentid fra videregående","",""),
  changes:[closed(from,sunday)],
  notes:["Folkebadet følger skoleplanen, med vanlig åpning i uke 8 og uke 40. Første skoledag etter juleferien er 4. januar.", "Onsdag 15.45–17 er varmtvannstrening reservert revmatikere og ikke ordinært familiebad. Badstua er ikke åpen onsdag. Barn som kommer alene må være inne før 17.15 for å få full badetime; dette er ikke oppgitt som en generell siste innslippstid."],
  entryNotes:["Dørene stenger 19.15 mandag/torsdag og 19.30 onsdag/fredag. Egne tider gjelder for barn, kvinner og menn."],
});
const sandefjord = () => {
  const ordinary=week("14-20:30","14-17:30","6:30-8:30+12-20:30","14:10-17:30","6:30-8:30+14-20:30","10-15","10-15");
  const early=rows=>rows.map(slot=>({...slot,end:slot.end-45}));
  const holidays=[period(from,eve,"10-15"),special(newYear,""),period(saturday,sunday,"10-15"),special("2027-01-04","10-20:30")];
  const entryHolidays=[period(from,eve,"10-14:15"),special(newYear,""),period(saturday,sunday,"10-14:15"),special("2027-01-04","10-19:45")];
  return {swim:ordinary,entry:ordinary.map(early),changes:holidays,entryChanges:entryHolidays,
    notes:["Ordinære tider viser hovedbassenget eller hele svømmehallen. Varmtvannsbassenget stenger kl. 16 tirsdag og torsdag; onsdag er det åpent 06.30–08.30 og 14.00–20.30.", "Juleprogrammet gjelder familiebad, uten vanngymaktiviteter. Ordinært program fra 5. januar. Billetten gjelder én time."],
    entryNotes:["Billettsalget avsluttes 45 minutter før svømmehallens stengetid. Varmtvannsbassenget har egne tider enkelte dager."]};
};
const andebu = () => ({
  swim:week("","","17-20|Familiesvømming","","16-20|Familiesvømming","",""),
  changes:[closed(from,"2027-01-04"),closed("2027-02-22","2027-02-26")],
  notes:["Åpent fra 14. oktober til 17. mars, stengt i skoleferiene; skolen starter 5. januar. Barn under 13 år må ha følge med en voksen. Siste innslipp er ikke oppgitt."],
});
const bokemoa = () => {
  const family="17-19+19-20|Kun over 13 år";
  return {swim:week(family,"",family,"","16-19|Barn i følge med voksen+19-20","",""),
    changes:[period(from,"2027-01-04",null),period("2027-02-22","2027-02-26",null)],
    notes:["Folkebadet drives av Stokke IL mellom høstferie og påskeferie. Åpning i juleferien og vinterferien er ikke særskilt bekreftet. Barn under 13 år må ha følge med en voksen; fredag kl. 16–19 bare barn i følge med voksen. Siste innslipp er ikke oppgitt."]};
};
const moheia = () => ({
  swim:week("9:30-10:30|Babytimen 3 måneder–2 år+15-19+19-20:15|Damenes aften, fra 16 år","15-20:15","15-20:15","15-20:15","6-8~Morgenbad+15-19:15","11-15:15","11-15:15"),
  changes:[special(from,"11-15:15"),closed(eve,newYear),period(saturday,sunday,"11-15:15")],
  notes:["Publiserte badetider slutter 45 minutter før anleggets ordinære stengetid. Fredagens morgenbad er oppgitt kl. 06–08; alle må være ute av anlegget kl. 08.20.", "Mandag etter kl. 19 er badet kun for kvinner fra 16 år. Babytimen er egen bading med foreldre uten instruktør. Siste billettsalg er ikke oppgitt. Sjekk billettkalenderen for egne reservasjoner av varme-/terapibassenget."],
});
const vossabadet = () => ({
  swim:week("6:30-20","7:30-20","6:30-20","7:30-20","7:30-20","11-17","11-17"),
  changes:[special(from,null),newYearBreak()],
  notes:["Vossabadet oppgir at alle må ut av bassenget 30 minutter før hallens stengetid. Badet har minst to baner for publikum ifølge operatøren. Siste billettsalg er ikke oppgitt."],
});
const smolaPool = () => ({
  swim:week("","","18-19+19-20+20-21|Kun damer","","","","16-17+17-18+18-19|Kun herrer"),
  changes:[closed(from,"2027-01-05")],
  notes:["Offentlig bading i Vestsmøla samfunnshus. Kommunen oppgir egne badetimer med pris per time og egne tider for damer onsdag og herrer søndag. Første åpningsdag etter jul er 6. januar 2027. Badet er stengt i skoleferiene."],
});
const melhusSchoolCalendar="https://www.melhus.kommune.no/tjenester/barn-og-opplaering/skole/skoleruta-planleggingsdager-for-sfo-og-barnehager";
const melhusPoolHolidays=()=>[closed(from,"2027-01-04"),closed("2027-02-22","2027-02-26"),closed("2027-03-22","2027-03-29")];
const melhusPoolNotes=["Badetiden er én time per person inkludert garderobe, dusj og badstue; man må opp av vannet 15 minutter før puljen avsluttes. Tidene er publiserte programvinduer, ikke garantert tid i vannet."];
const eidMelhus = () => ({
  swim:week("17-17:45|Småbarnsparti+18-18:45|Småbarnsparti+19-19:45|Helsebad",
    "17-17:45+18-18:45+19-19:45|Ikke adgang for barn","17-17:45+18-18:45+19-19:45|Ikke adgang for barn","","","",""),
  entry:week(null,null,null,null,null,null,null),changes:melhusPoolHolidays(),notes:melhusPoolNotes,
});
const lundamoMelhus = () => ({
  swim:week("16-18:15|Småbarnsparti+18:30-19:45|Vanntrim, over 16 år",
    "16-16:45+17-17:45+18-18:45|Damebading, over 16 år+18:45-19:45|Damebading, over 16 år",
    "16-16:45+17-17:45+18-18:45+18:45-19:45|Over 16 år","16-16:45+17-17:45+18-18:45+18:45-19:45|Over 16 år","","",""),
  entry:week(null,null,null,null,null,null,null),changes:melhusPoolHolidays(),notes:[...melhusPoolNotes,"Mandag er det lengre programvinduer for småbarnsparti og vanntrim; samme oppgitte individuelle badetid gjelder."],
});
const rorosHotel = () => ({
  swim:week("7-21","7-21","7-21","7-21","7-22","7-22","7-21"),
  entry:week(null,null,null,null,null,null,null),
  changes:[period(from,newYear,null)],
  notes:["Publiserte tider for det innendørs badeanlegget, som er åpent for dagsgjester når hotellet er åpent. Avvik på høytidsdager kan forekomme; presise nyttårstider og siste innslipp er ikke bekreftet. Utendørsbasseng og boblebad ute er stengt i vintersesongen."],
});
const snasaPool=()=>({
  swim:week("","17:30-19+19-20:30~Svømming/trening","17:30-19+19-20:30~Svømming/trening","","17:30-19+19-20:30~Svømming/trening","11-13~Familiebading",""),
  changes:[period(from,sunday,null)],
  notes:["Publisert ordinært program; første pulje er for alle, siste pulje tirsdag, onsdag og fredag for alle som vil svømme eller trene. Badstua følger egne kjønnsdelte tider. Nyttårsperiodens særskilte tider og siste innslipp er ikke bekreftet."],
});
const oppdalWinter=()=>({
  swim:week("16-19:45","7-11:15~Morgenbad+16-19:45","16-18:45+19-20:45|Voksenbad","15-15:45|Seniorbad/babybad+16-19:45","16-19:45","12-17:45","12-17:45"),
  changes:[special(from,"12-17:45"),newYearBreak(),period(saturday,sunday,"12-17:45")],
  notes:["Publiserte åpningstider inkluderer garderobe. Basseng og badstue avsluttes 15 minutter før stengetid. Siste billettinnslipp er ikke oppgitt."],
});
const borkenesPool=()=>({
  swim:week("","16:30-20","","16:30-20","","",""),
  changes:[closed(from,"2027-01-04")],
  notes:["Offentlig svømming starter 5. januar 2027 etter juleferien. Det er ikke oppgitt separat tid for siste innslipp eller opp av vannet. Skolens øvrige ferier kan påvirke åpningstidene."],
});
const lillesandPool=()=>({
  swim:week("","6:30-8|Morgenbad fra 16 år","17:45-19:15|Voksenbad fra 16 år+19:15-20:30|Damebad fra 16 år","6:30-8|Morgenbad fra 16 år+16-19~Fellesbad","17:15-19:15~Fellesbad+19:15-20:30|Herrebad fra 16 år","9:45-13:30~Fellesbad","9:45-13:30~Fellesbad"),
  changes:[closed(from,"2027-01-04")],
  notes:["Billetten gir adgang til basseng og badstue i én time. Egne tider for siste innslipp eller opp av vannet er ikke oppgitt. Søndagsåpent etter høstferien og søndagsstengt etter påske."],
});
const bomloHolidayPoster="https://www.bomlo.kommune.no/handlers/bv.ashx/i1cfc03f9-bbb7-41db-b91f-8a70b0344fe8/w1200/q6698/kb8b373db8044/opningstider-jul-og-nyttar-stor-skrift.png";
const bomloRegularPoster="https://www.bomlo.kommune.no/handlers/bv.ashx/i9cab8849-de36-40de-98e5-d4d1d8c06478/w1200/q6501/k893538d0b87e/opningstider-bomlo-symjehallredigert-2.png";
const bomloSaturday="9-12|Symjing i banar frå 16 år / småbarn 0–4 år med føresett+12-16:15~Familiebading";
const bomloPool=()=>({
  swim:week("","6:30-7:45~Morgonsymjing+17-20~Familiebading+20-20:45|Symjing i banar frå 16 år","12:15-13:45|Seniorsymjing+18-19:45|Symjing i banar frå 16 år","15-17|Symjing i banar frå 16 år+17-19:45~Familiebading","6:30-7:45~Morgonsymjing+17-19:45~Familiebading",bomloSaturday,"12-16:15~Familiebading"),
  changes:[special(from,"12-16:15~Familiebading"),newYearBreak(),special(saturday,bomloSaturday),special(sunday,"12-16:15~Familiebading")],
  notes:["Bassenget må forlatast 15 minutt før hallen stenger; ved overgang direkte mellom publikumsparti gjeld den publiserte programtida. Laurdag før 12: 25-metersbassenget for banesymjing frå 16 år, opplæringsbassenget for 0–4 år med føresette. Barn frå 5 år nyttar familiebading. Hinderløype i oddetalshelger, stupetårn i partalshelger. Aqua Gym har eigne tider, siste innslipp er ikkje oppgitt."],
});
const lundbadetPool=()=>({
  swim:week("17-19~Alle+19-20|Voksne","","6-8~Morgenbading+17-19~Alle+19-20|Voksne","18-21|Voksne","17-20~Alle","13-16~Alle","16-19~Alle"),
  entry:week("17-18:50","",null,"18-19:50","17-18:50",null,null),
  changes:[period(from,sunday,null)],
  notes:["Publiserte bassengtider; barn under 12 år må på fredag kl. 19–20 bade saman med vaksen i bassenget. Terapiavdelinga er open i svømmehallens opningstid. Nyttårsperiodens særskilte opningstider er ikkje bekrefta."],
  entryNotes:["Ved bading siste time må du kome seinast 10 minutt før resepsjonen stenger: måndag, onsdag kveld og fredag kl. 18.50, torsdag kl. 19.50. Onsdag morgon og helg: siste innslipp er ikkje oppgitt."],
});
const melkarnPool=()=>({
  swim:week("","17-19+19-21|Kun menn","17-19+19-21|Kun kvinner","","","11-15",""),
  entry:week("","17-17:15+18-18:15+19-19:20|Kun menn","17-17:15+18-18:15+19-19:20|Kun kvinner","","","11-11:15+12-12:15+13-13:30",""),
  changes:[period(from,sunday,null)],
  notes:["Offentlig bad. Badetida er to timar inkludert av- og påkledning. Særskilde nyttårstider er ikkje bekrefta, og kommunen oppgir ikkje separat tid for å gå opp av vatnet."],
  entryNotes:["Kommunen publiserer separate innslippsvindauge, av omsyn til den førebelse betalingsløysinga. På tysdag og onsdag er siste vindauge berre for respektive menn og kvinner. Sjekk billettvilkåra før besøk."],
});
const skjakPool=()=>({
  swim:week("17-21","17-21","","","17-21","10-14",""),
  notes:["Kommunen oppgir vanlege opningstider også i jula, inkludert 1. og 2. januar 2027. På kveldar med offentleg bading er 25-metersbassenget berre for banesymjing og trening etter kl. 20.00; dette gjeld ikkje heile anlegget. Siste innslipp eller opp-av-vatnet-tid er ikkje oppgitt."],
});
const dalePublicSession="17-18:45~Familie+19-20:15|Ungdom og vaksne";
const dalebadetPool=()=>({
  swim:week(dalePublicSession,"",dalePublicSession,"",dalePublicSession,"",""),
  changes:[period(from,sunday,null)],
  notes:["Bading i 45 minutt; 15 minutt er sett av til garderobe. Familiar må vere ute av garderoben innan kl. 19, ungdom og vaksne innan kl. 20.30. Tidene over viser seinaste opp-av-vatnet-tid for kvart program; siste innslipp er ikkje oppgitt. Særskilde nyttårstider er ikkje bekrefta på den gjeldande sida."],
});
const ostersundPool=()=>({
  swim:week("","","","","","11-15:45~Familiebad",""),
  entry:week("","","","","","11-15:15",""),
  changes:[closed(from,"2027-01-08")],
  notes:["Folkebadet tek juleferie og opnar igjen laurdag 9. januar. Ordinær badetid er éin time. Basseng og badstue stenger 15.45."],
  entryNotes:["Ytterdøra stenger kl. 15.15."],
});
export const norwegianFirstProgrammes = [
  { id:"no-hatlestrand-svommehall",code:"4617",name:"Hatlestrand symjehall",operator:"Kvinnherad kommune",
    address:"Tongavegen 20, 5635 Hatlestrand",location:[60.05827286866517,5.917926325373733],
    url:"https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    proof:"79a1fb122a9d7543ccd65ef576862d5a1e711202406bffd08eb22702338908d4",kvinnherad:true,
    publicBooking:"https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    schedule:()=>({swim:week("","17-18|Familiebading+18-19|Familiebading+19-20|Over 12 år+20-21|Over 12 år","","","","",""),
      changes:[closed(from,newYear),period(saturday,sunday,null)],
      notes:["Påmelding tysdag kl. 15–16 med SMS til kommunen sitt oppgitte nummer. Ei badestund varer 45 minutt; dei oppgitte timane er øktvindauge, ikkje stadfesta opp-av-vatnet-tider. Opning i skuleferiar og på heilagdagar krev særskild kunngjering."]}) },
  { id:"no-rosendal-svommehall",code:"4617",name:"Rosendal symjehall",operator:"Kvinnherad kommune",
    address:"Øyro 20, 5470 Rosendal",location:[59.98321689756353,6.009012382413539],
    url:"https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    proof:"79a1fb122a9d7543ccd65ef576862d5a1e711202406bffd08eb22702338908d4",kvinnherad:true,
    schedule:()=>({swim:week("","17-18|Familie med born opp til 12 år+18-19|Familie med born under 16 år+19-20|Over 16 år","18-19|Familie med born opp til 12 år+19-20+20-21|Over 16 år","18-19|Familie med born opp til 12 år+19-20+20-21|Kvinner over 16 år","","",""),
      changes:[closed(from,newYear),period(saturday,sunday,null)],
      notes:["Born under 12 år må ha vaksen tilsynsperson; born som ikkje kan symje må ha ein vaksen i vatnet. Kvar badetime varer 45 minutt; dei oppgitte timane er øktvindauge, ikkje stadfesta opp-av-vatnet-tider. Opning i skuleferiar og på heilagdagar krev særskild kunngjering."]}) },
  { id:"no-undarheim-svommehall",code:"4617",name:"Undarheim symjehall",operator:"Kvinnherad kommune",
    address:"Røsslandsvegen 5, 5460 Husnes",location:[59.85361828257312,5.7472190016578475],
    url:"https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    proof:"79a1fb122a9d7543ccd65ef576862d5a1e711202406bffd08eb22702338908d4",kvinnherad:true,
    schedule:()=>({swim:week("","19-21|Over 16 år","","17-18|Familiebad+18-19|Familiebad+19-21|Over 16 år","","10:30-11:30|Familiebad+11:30-12:30|Familiebad+12:30-13:30","14-17"),
      changes:[closed(from,newYear),period(saturday,sunday,null)],
      notes:["Badstove for menn tysdag og damer torsdag; laurdag og sundag for menn i partalsveker og damer i oddetalsveker. Kvar badetime varer 45 minutt; dei oppgitte tidene er øktvindauge, ikkje stadfesta opp-av-vatnet-tider. Opning i skuleferiar og på heilagdagar krev særskild kunngjering."]}) },
  { id:"no-bykle-samfunnshus-symjehall",code:"4222",name:"Bykle samfunnshus symjehall",operator:"Bykle kommune",
    address:"Sarvsvegen 18, 4754 Bykle",location:[59.35707471579063,7.35819694998139],
    url:"https://bykle.friskus.com/events/54d6bded-d2ac-4f73-b6c5-de7e23529513",
    proof:"382a349240654e02129cbfe1749a52e6c9a820f8789e5e867412e5735897d113",
    extraUrl:"https://www.bykle.kommune.no/aktuelt/kommunale-opningstider-i-bykle-i-jola.10596.aspx",
    extraProof:"4e912bb652d376b9ee93a8227e561cb290a8815482e1187244065cea24eeb730",
    schedule:()=>({swim:week("","","16:30-17:45~Familiebading+18-19|Vaksenbading","","","",""),
      changes:[closed(from,"2027-01-05")],
      notes:["Gratis med badevakt, inga påmelding. Berre dei oppgitte onsdagane 6., 13., 20. og 27. januar; følg skuleruta og sjekk nye datoar. Siste innslipp er ikkje oppgitt."]}) },
  { id: "no-brunla-svommehall", code: "3909", name: "Brunla svømmehall", operator: "Larvik kommune",
    address: "Vardeveien 34, 3292 Stavern", location: [59.003369506396616,10.021929269057495],
    url: "https://www.larvik.kommune.no/kultur-idrett-og-frivillighet/idrettsanlegg-og-svoemmehaller/gratis-svoemmetilbud-paa-brunla-og-hedrum/",
    proof: "b9ec0860a08d7719f9dfa897484c968e6574e99b7e57dd5acc308221b292a3ef",
    extraUrl: "https://brunla.larvik.kommune.no/om-skolen/fakta-om-skolen/",
    extraProof: "3ac1390c17985745ea5838d3824054f2f0623a20b1ef525a4024cd106e29bd8b",
    through: "2027-06-27",
    schedule: () => ({ swim: week("", "18-20~Familiebad+20-21|Voksenbad", "", "", "", "", ""),
      changes: [closed(from,"2027-01-17"),closed("2027-02-22","2027-02-28"),closed("2027-03-22","2027-03-28")],
      notes: ["Gratis svømmetilbud fra uke 3 til uke 25. Maks én time badetid; svømmedyktige eller i følge med voksen. Stengt i uke 8 og 12. Siste innslipp er ikke oppgitt."] }) },
  { id:"no-ostersund-svommehall",code:"3205",name:"Østersund svømmehall",operator:"Fet Svømmeklubb",
    address:"Kirkeveien 97, 1900 Fetsund",location:[59.92103646963835,11.167540461934351],
    website:"https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/ostersund-svommehall/",
    url:"https://www.fetsk.no/folkebad/",
    proof:"2f1e1b602f783861eb16630259f20706ff4729cfcce12ea08acbc163d489cc7f",
    extraUrl:"https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/ostersund-svommehall/",
    extraProof:"3a0e84ec166796c0378afad410eaf7c1d06b7294215d90c1684a4c4b04318ed1",extraPlain:true,
    waterHours:true,label:"Familiebad",schedule:ostersundPool },
  { id:"no-dalebadet",code:"4628",name:"Dalebadet",operator:"Vaksdal kommune",
    address:"Dalseidvegen 7, 5722 Dalekvam",location:[60.591451499794175,5.819219855350192],
    url:"https://www.vaksdal.kommune.no/artikkel/dalebadet-paa-dale-skule",
    proof:"10cc971161225f0f2fb6187ab4e8a4db1744755a9307a16b85dcbc5adb02634c",waterHours:true,
    label:"Publikumsbading",schedule:dalebadetPool },
  { id:"no-skjak-svommehall",code:"3433",name:"Skjåk svømmehall",operator:"Skjåk kommune",
    address:"Ålmenningsvegen 4, 2690 Skjåk",location:[61.8824571,8.261377],
    url:"https://www.skjaak.kommune.no/kultur-idrett-og-fritid/idrett/svommehall/",
    proof:"ec62acad693212f692b0a51e4d8c43b64ce59559005334a5fcf487d2d51b9852",
    label:"Publikumsbading",schedule:skjakPool },
  { id:"no-melkarn-svommehall",code:"5632",name:"Melkarn svømmehall",operator:"Båtsfjord kommune",
    address:"Skolegata 62, 9990 Båtsfjord",location:[70.63202725469016,29.70615500744617],
    website:"https://www.batsfjord.kommune.no/alle-tjenester/kultur-idrett-og-fritid/basseng",
    url:"https://www.batsfjord.kommune.no/alle-tjenester/kultur-idrett-og-fritid/basseng/apningstider",
    proof:"3cc9a80d0067067f5d1e6479d803dac31fcd068946b425e0f221fe20f90d53ce",
    label:"Offentlig bad",schedule:melkarnPool },
  { id:"no-lundbadet",code:"1112",name:"Lundbadet",operator:"Lund kommune",
    address:"Nygårdsveien 6, 4460 Moi",location:[58.45025115495873,6.5515871800148195],
    url:"https://www.lund.kommune.no/lundbadet-ny.608607.no.html",
    proof:"e0e72ffd07bd80328754bb6aa94d3451ff7c1039e452d85c4d6bcf8258806c4a",waterHours:true,
    label:"Publikumsbading",schedule:lundbadetPool },
  { id:"no-bomlo-symjehall",code:"4613",name:"Bømlo symjehall",operator:"Bømlo kommune",
    address:"Idrettsvegen 89, 5430 Bremnes",location:[59.792021084846176,5.187410421840864],
    website:"https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/",
    url:"https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/opningstider-i-symjehallen/",
    proof:"84febdf26f681e7640af8ca5ed6730e68ca828bb7414d23284d0a5f91991465e",extraUrl:bomloHolidayPoster,
    posters:[[bomloHolidayPoster,"d0c4d2951e1a01c48f1464059603f357e9c5df7f938bc48a882580ccc7b2af23"],[bomloRegularPoster,"8e025920b78f5052c1cbb7353f75b8909f9018b7acdc9f2c2e07a72af80cf03d"]],
    waterHours:true,label:"Publikumssymjing",schedule:bomloPool },
  { id:"no-lillesand-svommehall",code:"4215",name:"Lillesand svømmehall",operator:"Lillesand kommune",
    address:"Prestholt 30, 4790 Lillesand",location:[58.26122157611291,8.364394528873373],
    url:"https://www.lillesand.kommune.no/svommehall.html",
    proof:"f2986815c2b8e32aef09b260fb2cca64b677a3ded89789297fb382fdb2a7781c",
    label:"Publikumsbad",schedule:lillesandPool },
  { id:"no-borkenes-svommehall",code:"5510",name:"Borkenes svømmehall",operator:"Kvæfjord kommune",
    address:"Husbyveien 3, 9475 Borkenes",location:[68.77292977378801,16.178981739556992],
    url:"https://www.kvafjord.kommune.no/tjenester/kultur-og-fritid/borkenes-svommehall",
    proof:"05bcc9a04f11c6fa13cbd98bf3542b05b5fce99eaebce192a4dbce73c4957958",
    label:"Offentlig svømming",schedule:borkenesPool },
  { id:"no-oppdal-kulturhus-badeanlegg",code:"5021",name:"Oppdal kulturhus badeanlegg",operator:"Oppdal kommune",
    address:"Inge Krokanns veg 2, 7340 Oppdal",location:[62.59510153225403,9.68757068761256],
    website:"https://oppdalkulturhus.no/badeanlegget",url:"https://oppdalkulturhus.no/apningstider-i-badet",
    proof:"467b53141b4cbdc50272205a73db3adb47fb415140614a6dc7122d2c57ecf72d",waterHours:true,
    label:"Publikumsbad",schedule:oppdalWinter },
  { id:"no-snasa-svommebasseng",code:"5041",name:"Snåsa svømmebasseng",operator:"Snåsa kommune",
    address:"Ella Holm Bulls veg 4, 7760 Snåsa",location:[64.24747006035898,12.363970307569339],
    url:"https://www.snasa.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng/",
    proof:"223a43f6dfcd6849f11fddf95dc0a7e38e8637f74e3996d83eb39f64bd405192",
    label:"Publikumsbading",schedule:snasaPool },
  { id:"no-roros-hotell-badeanlegg",code:"5025",name:"Røros Hotell badeanlegg",operator:"Røros Hotell AS",
    address:"An-Magritt-veien 120, 7374 Røros",location:[62.57941248944916,11.37920357854649],
    url:"https://www.roroshotellene.no/roroshotell/basseng",
    proof:"acf998998f735d788f437f2fcb0115e5828d78275d37c9157d070e0cc5d04e5e",
    // Current operator article retains the same indoor programme and explicitly
    // allows holiday variations; neither edition proves exact New Year times.
    alternates:[
      // Two complete current editions differ only in the hotel's unrelated
      // summer/winter tourism recommendation cards.
      "ed7e486db05e9adb98d15c275516d569d95bc373e07341bf888522b9851099dd",
      "666ebc0275bf63ba7e1ae0cc358863580bd5fe464c6c235d941e85e5f01ed350",
    ],
    label:"Innendørs badeanlegg",schedule:rorosHotel },
  { id:"no-eid-melhus-svommehall",code:"5028",name:"Eid svømmehall",operator:"Melhus kommune",
    address:"Hølondvegen 1920, 7212 Korsvegen",location:[63.169601713639324,10.113280230587494],
    url:"https://www.melhus.kommune.no/tjenester/kultur-og-fritidsaktiviteter/haller-og-samfunnshus/svommehaller/eid-svommehall",
    proof:"4a8bf6d1cb98d06d3c9e67be22cee9d689630a3d168aee25fe0fd9536bfc1ed8",
    extraUrl:melhusSchoolCalendar,extraProof:"65d2767a84afc6a1dc23972695b8136d6e64e9c2d9ab1679f5e8d61985914a50",
    through:"2027-04-30",label:"Publikumsbad – publisert program",schedule:eidMelhus },
  { id:"no-lundamo-svommehall",code:"5028",name:"Lundamo svømmehall",operator:"Melhus kommune",
    address:"Horghallvegen 10, 7232 Lundamo",location:[63.15079342854047,10.284798384723679],
    url:"https://www.melhus.kommune.no/tjenester/kultur-og-fritidsaktiviteter/haller-og-samfunnshus/svommehaller/lundamo-svommehall",
    proof:"0ed21a071bc47da6ab8c6a543299c06ea274b8a3808da0fcf6f84d41778804d8",
    extraUrl:melhusSchoolCalendar,extraProof:"65d2767a84afc6a1dc23972695b8136d6e64e9c2d9ab1679f5e8d61985914a50",
    through:"2027-04-30",label:"Publikumsbad – publisert program",schedule:lundamoMelhus },
  { id:"no-smola-svommehall",code:"1573",name:"Smøla svømmehall",operator:"Smøla kommune",
    address:"Vestsideveien 2565, 6570 Smøla",location:[63.422799503174346,7.850165917030097],
    url:"https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/",
    proof:"224c3ad23bfe8f534ca714dd52dbf7fd5aebc940150b3a283c30de383f509fbc",waterHours:true,
    label:"Publikumssvømming",schedule:smolaPool },
  { id:"no-vossabadet",code:"4621",name:"Vossabadet",operator:"Vossabadet og Voss Idrettshall KF",
    address:"Idrottsvegen 14, 5700 Voss",location:[60.62605006718972,6.423933167009729],website:"https://vossabadet.no/",
    url:"https://vossabadet.no/opningstider/",voss:true,proof:"ce66e7ec43e074a6ae2152d526598ccb2695a4b62cac3e5886044dfb691357e8",
    extraUrl:"https://vossabadet.no/sporsmal-og-svar/",extraProof:"b334bb94e65976d931b9451ac47862e8477ffda162cf31626af8b9de0b88688d",extraPlain:true,
    waterHours:true,label:"Publikumsbading",schedule:vossabadet },
  { id:"no-moheia-bad",code:"1833",name:"Moheia bad",operator:"Rana kommune",
    address:"Øvre Idrettsvei 4, Mo i Rana",location:[66.31135851869513,14.152802056768525],
    url:"https://www.rana.kommune.no/vare-tjenester/kultur-park-og-fritid/moheia-bad-og-fritidspark/moheia-bad/",
    proof:"1dd99e21ec801ddfe9ea68abb722cc6b7bb69f4388443286f45ddb427855bebe",
    waterHours:true,label:"Badetider",schedule:moheia },
  { id:"no-sandefjord-svommehall",code:"3907",name:"Sandefjord svømmehall",operator:"Sandefjord kommune",
    address:"Stadionveien 15, Sandefjord",location:[59.134500699835364,10.192968914599124],
    url:"https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/sandefjord-svommehall.1064.aspx",
    proof:"d359a5d4b4196f0bf61400925651c5edef3536029a43d4aac072436c58e9d8e7",
    panels:["Åpningstider julen 2026","Åpningstider – ordinære"],label:"Hovedbasseng og fellesbad",schedule:sandefjord },
  { id:"no-andebu-svommehall",code:"3907",name:"Andebu svømmehall",operator:"Sandefjord kommune",
    address:"Andebu Sentrum 8, 3158 Andebu",location:[59.30475588614467,10.171857657938027],
    url:"https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/andebu-svommehall.30739.aspx",
    proof:"99d91d77dca0abea775c71d76d5efac1fad8e40de477c0b4aba27971bdf3caa9",
    panels:["Åpningstider og priser"],
    extraUrl:"https://www.sandefjord.kommune.no/barnehage-skole-sfo/skole/ferie-og-fridager/skolerute/",
    extraProof:"60ef00aa6f870f261a02576ba0b73da5e56ff3e411fcd78c768e2dc88f81146c",extraPlain:true,
    through:"2027-03-17",label:"Familiesvømming",schedule:andebu },
  { id:"no-bokemoa-svommehall",code:"3907",name:"Bokemoa svømmehall",operator:"Stokke IL",
    address:"Frydenbergveien 14, 3160 Stokke",location:[59.221074186203786,10.290545146430947],
    url:"https://stokkeil.no/bokemoa-svommehall",
    proof:"bd1a5491d66e5ede28dc7d963014192da773fffb540b5bce2599d81862bc04ca",
    extraUrl:"https://www.sandefjord.kommune.no/barnehage-skole-sfo/skole/ferie-og-fridager/skolerute/",
    extraProof:"60ef00aa6f870f261a02576ba0b73da5e56ff3e411fcd78c768e2dc88f81146c",
    through:"2027-03-21",label:"Folkebad",schedule:bokemoa },
  { id:"no-klepphallen-symjehall",code:"1120",name:"Klepphallen symjehall",operator:"Klepp kommune",
    address:"Stasjonsvegen 26A, 4350 Kleppe",location:[58.77609050137567,5.642614316966205],
    url:"https://klepp.kommune.no/artikkel/klepphallen",
    proof:"eef5b6d6dae447180a167294baa30be7bb4f4bc76c338b3032f431d2f7185f25",
    publicBooking:"https://ebillett.no/events?search=klepphallen",label:"Førehandstinga bading",schedule:klepphallen },
  { id:"no-rakkestad-folkebad",code:"3120",name:"Rakkestad folkebad",operator:"Rakkestad kommune",
    address:"Skoleveien 12, 1890 Rakkestad",location:[59.42541740976568,11.35019850047627],
    url:"https://www.rakkestad.kommune.no/kommunen-var/kultur-og-fritidstilbud/badet",
    proof:"e77cadfea61057cdc64b63bee1db66c9698f2cfc960da2b930815370103836e3",
    extraUrl:"https://www.rakkestad.kommune.no/kommunen-var/barnehage-og-skole/skole/skolerute",
    extraProof:"43a5c9371215ee8034a169dcd86ff1c04f6e413a67591360ce58ab8538aa19e5",
    label:"Folkebad",schedule:rakkestad },
  { id:"no-nesodden-folkebad",code:"3212",name:"Nesodden folkebad",operator:"Nesodden kommune",
    address:"Bjørnemyrveien 11, 1453 Bjørnemyr",location:[59.83454991921849,10.639865272811598],
    url:nesoddenEventUrl,proof:"1e96a3ce46bc3b146dd580c116ff151a39a7aabbeda23594fe24942ca7eccc76",
    through:"2027-08-31",label:"Folkebad",schedule:nesodden },
  { id:"no-enebakk-folkebad",code:"3220",name:"Enebakk folkebad",operator:"Enebakk kommune",
    address:"Lotterudveien 4, 1912 Kirkebygda",location:[59.7648890947867,11.149712793608028],
    url:"https://www.enebakk.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-friluftsliv/idrettshaller-og-bad/folkebadet/",
    proof:"b9bf4949a2af5cef6fb4cc9221cef343775cde2645362fb975a39138dc6f228e",
    extraUrl:"https://www.enebakk.kommune.no/tjenester/barnehage-og-skole/skole/fridager-i-skolen/",
    extraProof:"4d10542489e9bd54d9428221a717e6ae479f88c2ac9492677f09a3a25ca4865b",
    label:"Folkebad",schedule:enebakk },
  { id:"no-skiptvet-folkebad",code:"3116",name:"Skiptvet folkebad",operator:"Skiptvet kommune",
    address:"Sundåsveien 9, 1816 Skiptvet",location:[59.47101696286118,11.171176248512097],
    url:"https://www.skiptvet.kommune.no/tjenester/kultur-fritid-og-folkehelse/folkebadet",
    proof:"5f2e4febf9060238cd72e84e707c1d282698800ad4b74ad31fd80d8203594e44",
    label:"Folkebad",schedule:skiptvet },
  { id:"no-as-svommehall",code:"3218",name:"Ås svømmehall",operator:"Ås kommune",
    address:"Langbakken 45, 1434 Ås",location:[59.6699188,10.7989860],
    url:"https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall",
    proof:"8007f95a7f49dd4886c745723e64875c8f3e801418fef494c631c01b1c5b5cb6",
    label:"Folkebad",schedule:()=>asPool(false) },
  { id:"no-nordby-svommehall",code:"3218",name:"Nordby svømmehall",operator:"Ås kommune",
    address:"Emily Kirkeruds vei 6, 1407 Vinterbro",location:[59.7251289,10.7639969],
    url:"https://www.as.kommune.no/tjenester/idrett-og-folkehelse/nordby-svommehall",
    proof:"95e974f43d876c6c4a365cee6d9304cf64264569c2427b61554013a47a69ecf4",
    label:"Folkebad",schedule:()=>asPool(true) },
  { id:"no-naerbo-symjehall",code:"1119",name:"Nærbø symjehall",operator:"Hå kommune",
    address:"Torlandsvegen 2, 4365 Nærbø",location:[58.6702164,5.6390702],
    url:"https://www.ha.no/kultur-og-fritid/fritid/symjehallar/symjehallen-pa-narbo/",
    proof:"d18c3127730ea35876d6056e1111caca76bb9467d6de5c638f7f10973c6ea7a7",
    extraUrl:"https://www.ha.no/barn-unge-og-familie/skule-og-sfo/skulerute/",
    extraProof:"c8547716ff48273c4259b725099a60d7e4e0becc2732ac896cf5bfe4178bf624",
    label:"Offentleg bading",schedule:naerbo },
  { id:"no-stampen-terapibasseng",code:"1119",name:"Stampen terapibasseng",operator:"Hå kommune",
    address:"Lyngvegen 14, 4365 Nærbø",location:[58.6673595,5.6354255],
    url:"https://www.ha.no/kultur-og-fritid/fritid/symjehallar/stampen-terapibasseng/",
    proof:"f2911116729e47e7db15c381981be70c7996ecdc1df0f9ad22e93ec38708ebf8",
    panels:["Kjøp av billettar","Opningstider","Prisar","Reglar og nyttig info","Babysymjing og gravidbading"],
    publicBooking:"https://stampen.ticketco.events/no/nb/e/stampen",
    through:"2027-01-28",label:"Bading med førehandstinging",schedule:stampen },

  { id:"no-haraldshallen-svommehall",code:"1106",name:"Haraldshallen svømmehall",operator:"Haugesund kommune",
    address:"Hanne Hauglands veg 8, 5519 Haugesund",location:[59.4236543,5.2799081],
    url:"https://www.haugesund.kommune.no/kultur-og-fritid/fritid/svommehall/",
    proof:"ca5d4508bb7ad60b65216e83e28e93a7281fd5aaa3a331c9f9a10ea5a06d8916",
    label:"Publikumsbading",schedule:haugesund },
  { id:"no-fjord-line-hallen",code:"1101",name:"Fjord Line-hallen",operator:"Eigersund kommune",
    address:"Sjukehusveien 26, 4373 Egersund",location:[58.4650022,6.0141288],
    website:"https://www.eigersund.kommune.no/organisasjon/tekniske-tjenester/svommehaller",
    url:"https://www.eigersund.kommune.no/artikler/2018/q4/2018-11-30-offentlig-bading-i-fjord-line-hallen",
    proof:"5598de3f178ca5763980057dbcbe59b063e62143884f775fd5bab32530c9eb1d",
    extraUrl:"https://www.eigersund.kommune.no/organisasjon/tekniske-tjenester/svommehaller",
    extraProof:"cf89022564bbc8eb69a82c517cc83d9b8be9a4acba041dcf4312425d75310406",
    label:"Offentlig bading",schedule:fjordline },
  { id:"no-kongsberg-svommehall",code:"3303",name:"Kongsberg svømmehall",operator:"Kongsberg kommune",
    address:"Glabak 14, 3611 Kongsberg",location:[59.6715924,9.6420318],
    url:"https://kongsberg.kommune.no/artikkel/idretts--og-svoemmehall",
    proof:"fb83f3be7b326059d0a3195c2228c7f9de9cddbd400565a74ee603eff729186b",
    extraUrl:"https://kongsberg.kommune.no/nyhet/4a51d0ac-9348-4da4-be3d-df0bce2a008b",
    extraProof:"1fc67e59e1207131a1d0f6cf2d87636d14013686595dcec5f2d509a7d3e5010a",
    through:newYear,label:"Publikumsbading",schedule:kongsberg },

  { id: "no-revetal-svommehall",code:"3905",name:"Revetal svømmehall",operator:"Tønsberg kommune",
    address:"Kåpeveien 24, 3174 Revetal",location:[59.3737474,10.2676714],
    url:"https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/revetal-svommehall/",
    proof:"d89e77560f8d2e6020438c426943849fc63dada52a7b32c4f5906179df58ca32",
    extraUrl:"https://www.tonsberg.kommune.no/aktuelt/apningstider-i-julen-2026.43151.aspx",
    extraProof:"e413088f87eb539dcd0817b2d4a6d4d926ec5eb17928c32628053d52e3dd1602",
    label:"Publikumsbading",schedule:revetal },
  { id: "no-engerdal-svommehall",code:"3425",name:"Engerdal svømmehall",operator:"Engerdal kommune",
    address:"Skoleveien 17, 2440 Engerdal",location:[61.8193196,11.9210649],
    url:"https://www.engerdal.kommune.no/kultur/tjenester/engerdalshallen-og-svommehallen/svommehallen/",
    proof:"fba33fa8e3f1a5480f7de156bc461f08526f7db233daafb285659c35c88b7a1d",
    extraUrl:"https://www.engerdal.kommune.no/ebus/tjenester/skole/skoleruta/",
    extraProof:"9379da7b20f1572d979d492721ddd5738a75eda7abdd32647492b6dc6628244a",
    label:"Offentlig bad",schedule:engerdal },
  { id: "no-valer-ostfold-svommehall",code:"3114",name:"Våler svømmehall",operator:"Vansjø/Svinndal IL",
    address:"Skoleveien 1, 1592 Våler i Østfold",location:[59.4899637,10.8579052],
    url:"https://www.valer.kommune.no/aktuelt/na-apnes-svommehallen-pa-valer-ungdomsskole",
    proof:"32e95b5c904a838200d277cc11e64e9ca5343057e9a617e85af56ada1e93229c",
    extraUrl:"https://www.valer.kommune.no/aktuelt/publikumsvommingen-er-stengt-for-aret",
    extraProof:"54a74782da05e156a89710efe07e136f89a19bde6e12f9f8cbdd209bedd0f229",
    label:"Publikumssvømming",schedule:valer },

  { id: "no-nordlandsbadet", code: "1804", name: "Nordlandsbadet",
    environment: "mixed",
    website: "https://bodospektrum.no/nordlandsbadet/",
    url: "https://bodospektrum.no/nordlandsbadet/priser-og-apningstider/",
    proof: "414f88e346824c968d5a30211feab2a7bfce03fb5e2f8fdb0226dd65b5fe9bc4",
    label: "Nordlandsbadet", schedule: nordlandsbadet },
  { id: "no-bybadet", code: "1508", name: "Bybadet",
    website: "https://bybadet.no/",
    url: "https://bybadet.no/apningstider",
    proof: "6baf27e8a8399936c0d1381d2bf3ef89b1d41239a3f2dc5fa6d62f7131e73f82",
    label: "Bybadet", schedule: bybadet },
  { id: "no-fordehuset-svommehall", code: "4647", name: "Førdehuset svømmehall",
    url: "https://fordehuset.no/symjehallen",
    proof: "33190ed1c105ac795e84fbee8d835617728e95d4d7968d76ccd760ee65222c3a",
    label: "Offentleg symjing", schedule: fordehuset },
  { id: "no-fron-badeland", code: "3438", name: "Fron Badeland",
    website: "https://fronbadeland.no/",
    url: "https://fronbadeland.no/apningstider/",
    proof: "08f7454ba0ffa206a2e307c9e2abffa9957582777f764e80bfe5b6f5a24ad399",
    label: "Fron Badeland", schedule: fronBadeland },
  { id: "no-stord-svommehall", code: "4614", name: "Stord Svømmehall",
    url: "https://stord.kulturhus.no/symjehallen",
    proof: "4d98007ed616b608f195f47924b71af1e1f858cbc8579841c9d716dc98f35ffc",
    label: "Offentleg bading", schedule: stord },
  { id: "no-vannkanten-badeland", code: "4601", name: "Vannkanten badeland",
    website: "https://vestkantenopplevelser.no/badeland",
    url: "https://vestkantenopplevelser.no/apningstider",
    proof: "8f496b8339baf615ef45006f7d178061db25de8a29d7b7582342d36ea0cd8299",
    label: "Badeland", schedule: vannkanten },
  { id: "no-ankerskogen-svommehall-og-idrettspark", code: "3403", name: "Ankerskogen svømmehall",
    website: "https://www.ankerskogen.no/",
    url: "https://www.ankerskogen.no/avvikende-apningstider/",
    proof: "81c0db27cd1ab0379be25f5624135fc30c1cf533d8e8d383a20b054598be4c2f",
    through: newYear,
    visitNoteReplacement: {
      before: "50-metersbassenget og stup er stengt for rehabilitering. Familiebadet og 25-metersbassenget er åpne.",
      after: "I juleprogrammet for 2026 melder Ankerskogen at 50-metersbassenget og varmebassenget er stengt under rehabilitering. Familieavdelingen stenger 4. januar 2027 for vedlikehold. Sjekk dagens tilbud før besøket.",
    },
    label: "Familieavdeling og 25-metersbasseng", schedule: ankerskogen },
  { id: "no-beitostolen-helsesportsenter", code: "3453", name: "Beitostølen helsesportsenter",
    url: "https://www.bhss.no/utleie/offentlig-bading",
    proof: "6e23fed9050fba93727696cb41a6be7b906c56a1e55177f53f316b14af6cabcd",
    label: "Offentlig bading", schedule: beitostolen },
  { id: "no-elverum-svommehall", code: "3420", name: "Elverum svømmehall",
    url: "https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/",
    proof: "028e067ea650c0cb744ace047ccefe0631cc74a5d2ada13566cf91a76b140ef7",
    // The operator removed its elapsed Christmas/New Year display. On 2 Jan
    // 2027 the full public ordinary table and its water-exit times were
    // rechecked; the previously documented past exceptions remain intact.
    alternate: "454abf46bd197a2a41f05773090f246779f3b2db954b1a7808c6bfdc6772a690",
    label: "Svømmehallen", schedule: elverum },
  { id: "no-nannestad-svommehall", code: "3238", name: "Nannestad svømmehall",
    url: "https://www.nannestad.kommune.no/tjenester/kultur-og-aktivitet/kultur-fritid-og-idrett/svommehallen/",
    proof: "9187837425971bdc84041515bb3f937a9cc567ae51a1db77472323f84e98eb00",
    label: "Nannestad svømmehall", schedule: nannestad },
  { id: "no-orland-svommehall", code: "5057", name: "Ørland svømmehall",
    address: "Kirkeveien 3A",
    url: "https://www.orland.no/idrett-og-aktiviteter/svomming",
    proof: "0d6a0b41cf9fdc96c2251c458e60f187a088b867c6226bb6736417ba315f0513",
    label: "Brekstad svømmehall", schedule: brekstad },
  { id: "no-tonsberg-svommehall", code: "3905", name: "Tønsberg svømmehall",
    url: "https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/tonsberg-svommehall/",
    proof: "3415aee21bc5b66fa3af807bab1be65680dda0eb9eb4337789809702b257f6a8",
    label: "Morgensvømming og publikumsbad", schedule: tonsberg },
  { id: "no-totenbadet", code: "3443", name: "Totenbadet",
    website: "https://www.totenbadet.no/",
    url: "https://www.totenbadet.no/%C3%A5pningstider",
    proof: "acb59cf176e0014bcd43700ed2e1873d2236eb275dfb325c0fe25341bb726a89",
    label: "Svømmehall og Relax", schedule: totenbadet },
  { id: "no-skien-fritidspark", code: "4003", name: "Skien fritidspark",
    website: "https://skienfritidspark.no/",
    url: "https://skienfritidspark.no/aktiviteter/bad",
    proof: "9c56b821c7c84818804df354e7e8c103281ec11ea7b82b95ab7c7c634aa2c30c",
    skien: true, through: sunday,
    extraUrl: "https://skienfritidspark.no/om-oss/apningstider-ferie",
    extraProof: "55e3071fb66cd4e16f422369cdd40f324346c34c856685b5ef429d40fb34186a",
    label: "Badeland", schedule: skien },
  { id: "no-barentsbadet", code: "5605", name: "Barentsbadet",
    url: "https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/",
    proof: "efc77173b61a3d0d85c77ee6563597b9a94e7f976e753368b8a0abd075d99d2c",
    panels: ["Åpningstider"],
    through: newYear,
    label: "Barentsbadet", schedule: barentsbadet },
  { id: "no-ardalshallen", code: "4643", name: "Årdalshallen svømmebasseng",
    url: "https://www.ardal.kommune.no/tenester/kultur-idrett-og-fritid/idrett/idrett-og-fritid/idrettsanlegg/basseng/ardalshallen/",
    proof: "3b9fc6c3025feb663e6a5f430c8d550cabccd4201e67b46b70d8e854214ed279",
    extraUrl: "https://www.ardal.kommune.no/aktuelt/juleferien-2026-innebassenget-i-ardalshallen.11269.aspx",
    extraProof: "a2474c56473559018b98448a2477b1f0593550943163d2073c0af0babc3ed5f9",
    label: "Symjehallen", schedule: ardalshallen },
  { id: "no-asnes-svommehall", code: "3418", name: "Åsnes svømmehall",
    url: "https://www.asnes.kommune.no/tjenester/kultur-idrett-og-fritid/asnes-svommehall/",
    proof: "7607802db83b6a433590b2cf53daf823bd3c177aa8d8521e51c9eac40978e08a",
    extraUrl: "https://www.asnes.kommune.no/tjenester/barn-og-utdanning/skoler/skoleruten-ferie-og-fridager/skolerute-2026-2027/",
    extraProof: "b995d8520116fdf4b6921f2484172bb3d5e751ef75251673aa2ba2cdb7245c84",
    label: "Offentlig bading", schedule: asnes },
  { id: "no-smia-svommehall", code: "5054", name: "Smia svømmehall",
    url: "https://www.indrefosen.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/",
    proof: "178c18b57ca5c48d46dfdfaa4c3dd8daf1089abef38c8457fb726d514af2709c",
    panels: ["Svømmehallen i Smia"],
    label: "Folkebad i Smia", schedule: smia },
  { id: "no-sola-strand-spa", code: "1124", name: "Sola Strand Spa",
    url: "https://www.solastrandhotel.no/sola-strand-spa",
    proof: "51918d6581ff56924922c70cb7221feb466733598b377aa499f74711884e0383",
    label: "Sola Strand Spa", schedule: solaSpa },
  { id: "no-sor-aurdal-folkebad", code: "3449", name: "Sør-Aurdal folkebad",
    url: "https://www.sor-aurdal.kommune.no/tjenester/kultur-idrett-og-fritid/sor-aurdal-folkebad-svommehallen/",
    proof: "eacd39c7498a033186635f941de0345b9ab1e58df2563865e4c47a1439552b74",
    label: "Folkebad", schedule: sorAurdal },
  { id: "no-sor-odal-svommehall", code: "3415", name: "Sør-Odal svømmehall",
    url: "https://www.sor-odal.kommune.no/kultur-idrett-fritid/idrett-og-aktivitetstilbud/svommehallen/",
    proof: "af7440bbbbcdf93ad1cccd14b75c8ac79e9acbdbf677aa93640aca728ca7f205",
    label: "Offentlig bading", schedule: sorOdal },
  { id: "no-sortlandshallen-svommehall", code: "1870", name: "Sortlandshallen svømmehall",
    url: "https://www.sortland.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/svommehall/",
    proof: "06ef0de2bb51cd92d13005e7bb4470fbcd677d480175255fce6524d4d23da69c",
    extraUrl: "https://www.sortland.kommune.no/tjenester/barn-og-skole/grunnskole/skolerute/",
    extraProof: "9ee23d98ee437a46805bee452c3b32e6c093fd424b4a051f4e8af31186f6eea9",
    label: "Offentlig bading i Sortlandshallen", schedule: sortlandshallen },
  { id: "no-eid-svommehall", code: "4649", name: "Eid Svømmehall",
    url: "https://www.stad.kommune.no/tenester/kultur-idrett-og-fritid/svommehall/",
    proof: "85a73c903ac56d3f3c658bcec06f1f643c7f38b54ec388392fb753bbe0aa7472",
    label: "Offentleg bading", schedule: eid },
  { id: "no-stryn-symjehall", code: "4651", name: "Stryn symjehall",
    url: "https://www.strynkulturhus.no/informasjon/om-symjehallen",
    proof: "9cd0d4bce8a5415cd13a49906321aef5ff2ddb2d8a5866a4af5d8a4223acabfc",
    through: newYear,
    label: "Julebading", schedule: stryn },
  { id: "no-sykkylven-svommehall", code: "1528", name: "Sykkylven Svømmehall",
    url: "https://www.sykkylven.kommune.no/tenester/kultur-idrett-og-friluftsliv/idrett-og-friluftsliv/idrettsanlegg/sykkylven-symjehall/",
    proof: "b94c1893d26fef2602346f085e70cf7fc01f011cee61635cba5ecbdd8a47ab52",
    label: "Offentleg bading", schedule: sykkylven },
  { id: "no-sivdammen-helsebasseng", code: "1121", name: "Sivdammen helsebasseng",
    url: "https://www.time.kommune.no/tenester/kultur/symjehallar/sivdammen-helsebasseng/",
    proof: "cb0026505623e3059d9ee1a7055c6ef9b22700503450210c371150419d5e9bbc",
    panels: ["Opningstider", "Kjøp billett"],
    label: "Sivdammen helsebasseng", schedule: sivdammen },
  { id: "no-tynset-svommehall", code: "3427", name: "Tynset svømmehall",
    url: "https://www.tynset.kommune.no/tjenester/kultur-fritid-og-turistinformasjon/idrett-og-mosjon/svommehallen/",
    proof: "46ba989eadb2fd2ec99c3dbcc254a805592f60216e1077ba2c3c87f30fb3c4a4",
    extraUrl: "https://www.tynset.kommune.no/aktuelt/apningstider-jul-og-nyttar-2026.33976.aspx",
    extraProof: "6834a79fa4e4fb1482e494a3ce5ffe17d622123b21900801b9ad1a8fbfa60aea",
    label: "Offentlig bading", schedule: tynset },
  { id: "no-grevlingen-svommehall", code: "3216", name: "Grevlingen svømmehall ",
    url: "https://www.vestby.kommune.no/tjenester/kultur-og-idrett/svommehall",
    proof: "c25cd5d56c4466bde43521f75d7ae02f6c78dea094a572c2b2c9d9802163a9db",
    label: "Folkebad", schedule: grevlingen },
];

const algardStatus = "https://www.gjesdal.kommune.no/aktuelt/status-algard-svommehall.534530.aspx";
// "Ingen svømmeaktivitet i hallen våren 2027" gives no reopening date.
// The end of April is a review deadline, not a date on the visitor notice.
export const algardWinter = {
  id: "no-algard-svommehall", code: "1122", name: "Ålgård svømmehall", address: "Solåsveien 27",
  website: "https://www.gjesdal.kommune.no/tjenester/kultur-og-fritid/fritid/svommehall/",
  url: algardStatus, through: "2027-04-30",
  proof: "207bc5be13520a00b8e92d0b1b4cea9e2bc3e4c95cd24ba911923999276d742a",
  previousClosure: { from: "2026-04-13", to: "2026-12-31",
    url: "https://www.gjesdal.kommune.no/aktuelt/algard-svommehall-pusses-opp-slik-at-innbyggere-vil-far-mye-bedre-svommeopplevelser.534265.aspx",
    text: "Stengt for rehabilitering ut 2026. Offentlig bading er flyttet til Oltedal. Gjenåpningsdato er ikke fastsatt." },
  closure: { from: "2026-04-13", url: algardStatus,
    text: "Fortsatt stengt for rehabilitering. Det blir ingen svømming i Ålgård svømmehall våren 2027. Kommunen viser til et alternativt tilbud ved Oltedal skole." },
};

export function norwegianWinterRoute(id, now) {
  const spec = id === algardWinter.id ? algardWinter :
    norwegianWinterEditions.find(row => row.id === id) ?? norwegianFirstProgrammes.find(row => row.id === id);
  return spec && oslo.format(now) >= from ? winterNorwegianPool(spec, now) : undefined;
}
