import { createHash } from "node:crypto";
import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import { readSourceResponse } from "./source-response.mjs";

const records = {
  nebel: {
    pools: [
      {name:"25m bassin",kind:"lap",length:25,lanes:5,temperature:[28,28]},
      {name:"Varmtvandsbassin",kind:"leisure",temperature:[34,34]},
      {name:"Soppebassin",kind:"leisure"},
    ],
    id: "dk-noerre-nebel-svoemmehal", name: "Nørre Nebel Svømmehal", address: "Klintingvej 21, 6830 Nørre Nebel",
    municipalityCode: "573", operator: "", location: [55.7759828, 8.2888947], website: "https://www.formogfritid.dk/",
  },
  vorbasse: {
    pools: [
      {name:"Svømmebassin 25x12",kind:"lap",length:25,lanes:6,temperature:[28,28]},
      {name:"Børnebassin 9x7",temperature:[31.9,31.9]},
      {name:"Soppebassin 2x7",temperature:[31.9,31.9]},
    ],
    id: "dk-vorbasse-svoemmehal", name: "Vorbasse Svømmehal", address: "Drivvejen 1, 6623 Vorbasse",
    municipalityCode: "530", operator: "Vorbasse Fritidscenter", location: [55.6274084, 9.0824318],
    website: "https://vorbasse.dk/sport-fritid/fritidscenter/svoemmehal.html",
  },
};
const origin = "https://vorbasse.dk";
const nebelUrl = records.nebel.website + "svoemmehal/aabningstider";
const holidayUrl = nebelUrl + "-ferie-og-helligdage";
const vorbasseUrl = records.vorbasse.website.replace(/\.html$/u, "/aabningstider.html");
const posters = [
  ["4/6/csm_aaben23_24766363c8.jpg", "image/jpeg", "08474bdd035abed972cd114925b2e366a9746754bda96d9663c9866da1715801"],
  ["4/6/csm_aaben23_db52f9e5e1.jpg", "image/jpeg", "22b48646cd078293964cfba2cc6aadb561bc90d8b931c396b37416a5d6c2f297"],
  ["9/2/csm_AAbningstider_svoemmehal_og_cafe_omkring_jul_2026_35d60242f4.png", "image/png", "328b4196eb9f1e90440263e6c8b7fd7f978f1bd975c4edc5d726ab485b5c507d"],
  ["9/2/csm_AAbningstider_svoemmehal_og_cafe_omkring_jul_2026_d62e0575c2.png", "image/png", "5f2399ebedd398af01351b6e528864590ee33d55304895bf1cd594714310f36b"],
].map(([path,type,sha]) => ({ path: "/fileadmin/_processed_/" + path,type,sha }));
const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone:"Europe/Copenhagen" });
const reviewUntil = "2027-01-17"; // Do not turn this observed edition into a year-round public calendar.
const norm = value => String(value ?? "").replace(/\s+/gu," ").trim();
const digest = value => createHash("sha256").update(value).digest("hex");
const fail = reason => { throw new Error(reason + "; retain last-good public swimming"); };
const clock = value => {
  const match = /^(\d{1,2})[.:](\d{2})$/u.exec(value);
  if (!match || +match[1] > 23 || +match[2] > 59) fail("Invalid swim clock");
  return +match[1] * 60 + +match[2];
};
const water = (start,end,note) => ({start,end:end-15,...(note ? {note} : {})});
const label = "Offentlig svømning";
const noLastEntry = "Sidste indgang er ikke bekræftet";
const christmasPay = "Julearrangement: Entré betales; klippekort og medlemskaber kan ikke benyttes.";
const waterNote = "Opkald fra vandet 15 minutter før den annoncerede lukketid.";
const schedule = (source, id, validFrom, week, exceptions, supplement) => {
  if (source.url !== (id === records.nebel.id ? nebelUrl : vorbasseUrl) ||
      !Number.isFinite(Date.parse(source.checkedAt))) fail("Wrong dated source identity");
  const checkedDay = dayFormat.format(new Date(source.checkedAt));
  if (checkedDay < "2026-12-11" || checkedDay > reviewUntil) fail("Edition requires a new review");
  const bounds = { source,validFrom,validTo:reviewUntil };
  return {
    hours: [
      {kind:"swim",label, ...bounds, week, notes:[], facilityOnly:true},
      {kind:"entry",label:noLastEntry, ...bounds, week:Array(7).fill(null), notes:[waterNote,noLastEntry + "."]},
    ],
    exceptions,
    hoursSupplement:{url:supplement,checkedAt:source.checkedAt},
  };
};
const closed = day => ({from:day,to:day,intervals:[]});
const dated = (day,values) => values.length ? {from:day,to:day,kind:"swim",label,intervals:values} : closed(day);
// Independently reviewed temperature source stamps do not alter the physical venue.
// Retain every other pool field in the identity comparison.
const target = ({facility,section}, record) => {
  if (facility?.id !== record.id || facility.name !== record.name || facility.municipalityCode !== record.municipalityCode ||
      facility.operator !== record.operator || facility.upcoming || facility.hotel ||
      facility.sections?.length !== 1 || facility.sections[0] !== section || section?.id !== record.id || section.name !== record.name ||
      section.address !== record.address || section.website !== record.website || section.environment !== "indoor" ||
      section.reservationOnly || section.memberSwimming || section.statusRequired || section.outdoorStatusRequired ||
      section.location?.length !== 2 || !record.location.every((n,i) => section.location[i] === n) || !same(section.pools.map(pool=>{const identity={...pool};delete identity.temperatureSource;return identity;}),record.pools)) fail("Venue no longer matches exact destination");
};
const orderedExceptions = values => values?.toSorted((a,b)=>a.from.localeCompare(b.from) || a.to.localeCompare(b.to));
function owned(section,record,source,parsed) {
  const prior = section.sources?.hours;
  const priorTime = Date.parse(prior?.checkedAt);
  const proof = section.sources?.hoursSupplement;
  if (!same(section.holidays,[]) || section.closure || section.sources?.specialHours)
    fail("Independent closure or holiday evidence");
  if (same(prior,{url:record.website,checkedAt:""}) && proof === undefined &&
      same(section.hours,[]) && same(section.exceptions,[])) return;
  if (prior?.url !== source.url || !Number.isFinite(priorTime) || priorTime > Date.parse(source.checkedAt) ||
      !same(proof,{url:parsed.hoursSupplement.url,checkedAt:prior.checkedAt}) ||
      !same(section.hours,parsed.hours.map(h=>({...h,source:prior}))) ||
      !same(orderedExceptions(section.exceptions),orderedExceptions(parsed.exceptions)))
    fail("Existing timetable or verification is not owned by this adapter");
}
const hidden = "[hidden],[inert],[aria-hidden=true],template,script,noscript,.hidden-xs.hidden-sm.hidden-md.hidden-lg";
const explicitlyHidden = node => /(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))/iu.test(node.attr("style") ?? "");
const isVisible = ($,node) => !node.closest(hidden).length &&
  ![node,...node.parents().toArray().map(e => $(e))].some(explicitlyHidden);
function page(html,url) {
  const $ = load(html);
  if ($("meta[http-equiv]").toArray().some(e => /^refresh$/iu.test(norm($(e).attr("http-equiv")))) ||
      ($("base[href]").length > 1 || $("base[href]").toArray().some(e => url !== vorbasseUrl || $(e).attr("href") !== origin)) || $("link[rel=canonical]").toArray().some(e => $(e).attr("href") !== url)) fail("Conflicting page identity");
  // An explicit operational alert outside the editorial node can supersede an otherwise unchanged timetable.
  if ($("[role=alert],[role=status],[aria-live]").toArray().some(e => {
    const n = $(e);
      if (!isVisible($,n) || n.attr("aria-live")==="off") return false;
    const media = "img,svg,video,picture,canvas,object,embed,[role=img],[style*=background],[role=presentation][aria-label]";
    const accessible = [n,...n.find("[aria-label],[alt],[title]").toArray().map(child=>$(child))]
      .filter(child=>isVisible($,child)).flatMap(child=>["aria-label","alt","title"].map(name=>child.attr(name)));
    // No request is made for unknown alert media: even a poster without text or alt
    // can supersede current public hours, so an explicit visible alert requires review.
    return n.is(media) || n.find(media).toArray().some(child=>isVisible($,$(child))) ||
      /lukket|lukning|åbningstider|aflys|svøm|bassin/iu.test(norm([n.text(),...accessible].join(" ")));
  })) fail("Additional operational alert");
  return $;
}
async function exact(url,mime,fetchImpl,format) {
  const response = await fetchImpl(url,{ redirect:"manual",signal:AbortSignal.timeout(15000),headers:{accept:mime} });
  if (!response.ok || response.status !== 200 || (response.url && response.url !== url) ||
      response.headers.has("refresh") || response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== mime) {
    await response.body?.cancel();
    fail("Missing reviewed source " + url);
  }
  return readSourceResponse(response,format);
}

const days = ["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"];
const christmasDays = ["Man. 21/12","Tirs. 22/12","Ons. 23/12","Tors. 24/12","Fre. 25/12","Lør. 26/12","Søn. 27/12",
  "Man. 28/12","Tirs. 29/12","Ons. 30/12","Tors. 31/12","Fre. 1/1"];
const nebelHeading = "1. september 2026 - 30. juni 2027";
const christmasHeading = "Jul og nytår: 21. december - 1. januar 2027";
const changeovers = "Der fløjtes op af vandet 15 min. før lukketid. Sidste 15 min. er til omklædning!";
const holidayFoot = "* Julearrangement: Entré betales. Klippekort og diverse medlemskaber kan ikke benyttes.";
function nebelTable(html,holiday) {
  const $ = page(html,holiday ? holidayUrl : nebelUrl);
  const a = $("article.site-main__content");
  if (a.length !== 1 || !isVisible($,a) || !norm($("body").text()).includes("Klintingvej 21 6830 Nørre Nebel")) fail("Missing Nebel public timetable");
  const h1 = holiday ? "Åbningstider ferie og helligdage" : "Åbningstider normale";
  const h2 = holiday ? christmasHeading : nebelHeading;
  a.find(".hidden-xs.hidden-sm.hidden-md.hidden-lg").remove(); // Unpublished historical editions.
  const table = a.find("table");
  const heading = a.find("h2");
  if (table.length !== 1 || heading.length !== 1 || !isVisible($,table) || !isVisible($,heading) ||
      norm(a.find("h1").text()) !== h1 || norm(heading.text()) !== h2 ||
      heading.nextAll("table")[0] !== table[0] ||
      a.find("img,iframe,object,embed,[style*=background],[role=img],[aria-label]").length) fail("Unclear Nebel table scope");
  const rows = table.find("tr").toArray().map(row => $(row).children("td,th").toArray().map(cell => norm($(cell).text())));
  const expected = holiday ? christmasDays : days;
  if (rows[0]?.join("|") !== "Dag|Morgen|Formiddag/eftermiddag|Aften" ||
      rows.length !== expected.length+1 || rows.slice(1).some((r,i) => r.length !== 4 || r[0] !== expected[i])) fail("Incomplete or conflicting Nebel days");
  const expectedText = norm([h1,h2,...rows.flat(), ...(holiday ? [holidayFoot,changeovers] :
    [changeovers,"Bemærk omkring ferier og helligdage er der særskilte åbningstider.","Klik her"])].join(" "));
  if (norm(a.text()) !== expectedText || (!holiday && a.find(`a[href="/svoemmehal/aabningstider-ferie-og-helligdage"]`).length !== 1)) fail("New text or changed policy beside Nebel hours");
  return rows.slice(1).map(([, ...cells], i) => {
    const vals = cells.filter(Boolean);
    if (holiday && vals.length === 1 && vals[0] === "LUKKET") return [];
    if (!vals.length) fail("Empty or partial Nebel day");
    return vals.map((value,j) => {
      const match = /^(\*)?(\d{1,2}[.:]\d{2})\s*[-–]\s*(\d{1,2}[.:]\d{2})$/u.exec(value);
      if (!match || Boolean(match[1]) !== (holiday && i === 3)) fail("Ambiguous Nebel interval");
      const start = clock(match[2]), end = clock(match[3]);
      if (end-start<=15 || (j && start < clock(vals[j-1].split(/[-–]/u).at(-1).trim()))) fail("Overlapping Nebel public intervals");
      return water(start,end,match[1] ? christmasPay : undefined);
    });
  });
}
const dayAt = (year,month,day) => new Date(Date.UTC(year,month-1,day)).toISOString().slice(0,10);

function vorbasseLinks(html) {
  const $ = page(html,vorbasseUrl);
  const scope = $(".row.main > .col-md-9"), root = scope.children("#c3118");
  if (norm($("title").text()) !== "Åbningstider" || scope.length !== 1 || root.length !== 1 ||
      !isVisible($,root) || norm(scope.text()) !== "" || scope.children().length !== 2 ||
      scope.children("#c3472").children().length || scope.find("iframe,object,embed,[style*=background],[aria-label]").length)
    fail("Missing reviewed Vorbasse poster scope");
  const figures = root.find("figure").toArray().map(e => $(e));
  if (figures.length !== 2 || root.find("img").length !== 2 || root.find("a[href]").length !== 2 ||
      figures.some((f,i) => {
        const a = f.find("a.prettyPhoto"), image = a.children("img");
        return a.length !== 1 || image.length !== 1 || !isVisible($,a) || !isVisible($,image) ||
          a.attr("href") !== posters[i*2].path || image.attr("src") !== posters[i*2+1].path ||
          image.attr("srcset") || image.parent().parent().is("picture");
      })) fail("Vorbasse public schedule images changed");
}

const vrWeek = [[],["19:00-21:00"],["15:00-17:00","19:00-21:00"],["19:00-21:00"],["19:00-21:00"],["10:00-14:00"],["12:30-16:30"]];
const vrDates = ["19:00-21:00","10:00-14:00","12:30-16:30","16:00-20:00","16:00-20:00",null,null,null,null,"12:30-16:30",
  "16:00-20:00","16:00-20:00","16:00-20:00",null,null,"10:00-14:00","12:30-16:30","16:00-20:00"];
const fromPoster = value => water(...value.split("-").map(clock));
const nebel = {
  id:records.nebel.id, url:nebelUrl,
  async extra(ctx) {
    target(ctx,records.nebel);
    const holiday = await exact(holidayUrl,"text/html",ctx.fetchImpl,"text");
    owned(ctx.section,records.nebel,ctx.source,nebel.parse(ctx.html,ctx.source,nebel.id,holiday));
    return holiday;
  },
  parse(html,source,id,holiday) {
    if (id !== records.nebel.id) fail("Wrong Nebel facility id");
    const week = nebelTable(html,false), days = nebelTable(holiday,true);
    return schedule(source,id,"2026-09-01",week,days.map((blocks,i) => dated(dayAt(2026,12,21+i),blocks)),holidayUrl);
  },
};
const vorbasse = {
  id:records.vorbasse.id, url:vorbasseUrl,
  async extra(ctx) {
    target(ctx,records.vorbasse);
    vorbasseLinks(ctx.html);
    const hashes = await Promise.all(posters.map(async ({path,type}) => digest(await exact(origin+path,type,ctx.fetchImpl,"bytes"))));
    owned(ctx.section,records.vorbasse,ctx.source,vorbasse.parse(ctx.html,ctx.source,vorbasse.id,hashes));
    return hashes;
  },
  parse(html,source,id,hashes) {
    if (id !== records.vorbasse.id) fail("Wrong Vorbasse facility id");
    vorbasseLinks(html);
    if (!Array.isArray(hashes) || hashes.length !== posters.length || posters.some(({sha},i) => hashes[i] !== sha)) fail("Vorbasse public schedule bytes changed");
    return schedule(source,id,"2026-12-11",vrWeek.map(day => day.map(fromPoster)),
      vrDates.map((value,i) => dated(dayAt(2026,12,18+i),value === null ? [] : [fromPoster(value)])),origin+posters[2].path);
  },
};

export const nebelVorbassePools = [nebel,vorbasse];
