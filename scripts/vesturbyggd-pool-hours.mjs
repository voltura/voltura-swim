// Vesturbyggð — Brattahlíð (Patreksfjörður) + Tálknafjörður.
// Sources:
//   https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/brattahlid/
//   https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/ithrottamidstodin-a-talkanfirdi/
// Captured 2026-12-08 (search results; rendered text). The pages list
// hours as single-day lines ("Mánudag 08:00 – 21:00") under a "Sundlaug"
// heading; the gym ("Þreksalur") has different hours and is NOT parsed.
//
// Brattahlíð winter pool (1 Sep–31 May): Mon–Thu 08:00–21:00,
// Fri 08:00–19:30, Sat–Sun 10:00–15:00. Summer (municipal news
// 12 Jun 2026): Mon–Thu 08:00–21:30, Fri 08:00–20:30, weekends
// 10:00–18:00. sundlaugar.is says Fri summer 09:00–20:30 — official
// news 08:00 wins. Facilities: 16.7 m outdoor (westfjords.is says
// 16.5×8 m), 2 hot tubs, wading pool, sauna, gym 140 m² Technogym,
// sports hall 900 m²; free under 18; phone 456 1301 (sundlaugar.is
// lists 450 2350 — the municipal switchboard),
// brattahlid@vesturbyggd.is, Aðalstræti 55. Price list (current):
// single 1,378 kr (pool page still shows 1,326 kr — stale). Sale-end
// conflict: sundlaugar.is 40 min before close, westfjords.is 30 min.
// Easter 2026 (sundlaugar PDF): Skírdagur 10–15, Good Fri closed,
// Sat 10–15, Easter Day closed, Easter Mon 10–15.
// Tálknafjörður winter (from 19 Aug): Mon–Thu 08:00–20:00,
// Fri 08:00–19:00, Sat 10:00–15:00, Sun 10:00–14:00. Summer (news
// 12 Jun 2026): Mon–Fri 08:00–20:00, weekends 10:00–18:00 — note the
// news lists summer weekends 10:00–18:00, but the winter weekend lines
// are 10:00–15:00 / 10:00–14:00; the 2024 news (summer weekdays
// 09:00–20:30) is superseded. Facilities: 25 m outdoor, 2 hot tubs,
// sauna, cold tub, wading pool, slide, gym; phone 450 2356 (also
// 450 2510 / old 456-2639), sundlaugtalknafjardar@vesturbyggd.is.
// westfjords.is / visiticeland carry OLD hours (Mon–Thu 09:00–20:00,
// Fri 09:00–13:00, Sat 11:00–14:00, Sun closed) — stale.
// Bylta, Bíldudalur has NO pool (sports hall, gym, hot tub, steam
// bath) — now listed as facility entry only. Laugarneslaug (Barðaströnd) summer-only.
// Christmas 2026 municipal notice published December 17 (see adapter below).
//
// Validation status: validated against the live pages' raw HTML
// 2026-12-09. The winter lines are per-day <li> rows in the "Sundlaug"
// opening-hours tooltip (the gym, "Þreksalur", has its own tooltip
// and is not parsed). The summer hours live only in municipal news,
// NOT on these pages, so there is no summer block to assert — the
// earlier summer guard is removed. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, regularHours, unconfirmedExceptions,
  weekFromLines, normalized, interval,
} from "./iceland-pool-hours-shared.mjs";

export const vesturbyggdHoursUrls = {
  brattahlid: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/brattahlid/",
  bylta: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/bylta/",
  talknafjordur: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/ithrottamidstodin-a-talkanfirdi/",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const vesturbyggdPools = {
  brattahlid: { url: vesturbyggdHoursUrls.brattahlid },
  talknafjordur: { url: vesturbyggdHoursUrls.talknafjordur },
  bylta: { url: vesturbyggdHoursUrls.bylta },
};

export const isVesturbyggdPool = slug => Object.hasOwn(vesturbyggdPools, slug);

// Single-day lines, exactly as listed on the official pages.
const WINTER_LINES = {
  brattahlid: [
    "Mánudag 08:00 – 21:00",
    "Þriðjudag 08:00 – 21:00",
    "Miðvikudag 08:00 – 21:00",
    "Fimmtudag 08:00 – 21:00",
    "Föstudag 08:00 – 19:30",
    "Laugardag 10:00 – 15:00",
    "Sunnudag 10:00 – 15:00",
  ],
  bylta: [
    "Mánudag 09:00 – 20:00",
    "Þriðjudag 09:00 – 20:00",
    "Miðvikudag 09:00 – 20:00",
    "Fimmtudag 09:00 – 20:00",
    "Föstudag 09:00 – 19:00",
    "Laugardag 10:00 – 15:00",
    "Sunnudag Lokað",
  ],
  talknafjordur: [
    "Mánudag 08:00 – 20:00",
    "Þriðjudag 08:00 – 20:00",
    "Miðvikudag 08:00 – 20:00",
    "Fimmtudag 08:00 – 20:00",
    "Föstudag 08:00 – 19:00",
    "Laugardag 10:00 – 15:00",
    "Sunnudag 10:00 – 14:00",
  ],
};

// Municipal notice published 17 December 2026, explicitly covering all
// three named facilities. Bylta has a hot tub and steam bath but no pool.
export const vesturbyggdHolidayUrl = "https://www.vesturbyggd.is/stjornsysla/utgafa-og-auglysingar/frettir/opnunartimar-um-hatidarnar/";
const holidayDates = [...CHRISTMAS_DATES.slice(0,4),"2026-12-27",...CHRISTMAS_DATES.slice(4)];
const names = { brattahlid:["Brattahlíð","Sundlaug"], talknafjordur:["Íþróttamiðstöðin á Tálknafirði","Íþróttamiðstöð"], bylta:["Bylta","Bylta"] };
const recorded = {
  pools:["08:00–19:00","09:00–12:00",null,null,"10:00–15:00","09:00–12:00",null],
  bylta:["09:00–19:00","09:00–12:00",null,null,null,null,null],
};

function readHoliday(html, source, slug) {
  const page = reviewedArticleFingerprint(html, vesturbyggdHolidayUrl);
  if (page.digest !== "3592808d44c4b46aac529e6c304bbd63a6a9403a8d1ae9703bf5878357b5c9fb") {
    throw Error("Changed Vesturbyggð holiday notice");
  }
  const specialHours = { url: vesturbyggdHolidayUrl, checkedAt: source.checkedAt };
  return { specialHours, exceptions: holidayRows(slug,specialHours) };
}

function holidayRows(slug,specialHours) {
  return holidayDates.map((date,i)=>({
    from:date,to:date,kind:slug === "bylta" ? "entry" : "swim",
    intervals:recorded[slug==="bylta"?"bylta":"pools"][i] ? [interval(recorded[slug==="bylta"?"bylta":"pools"][i])] : [],
    source:specialHours,
  }));
}

function readVenue($,slug) {
  const [name,scope]=names[slug];
  const heading=$("h1").filter((_,e)=>normalized($(e).text())===name);
  const button=$('button[aria-label]').filter((_,e)=>$(e).attr("aria-label")===scope+" opnunartímar");
  const list=button.parent(".openinghours").find("ul.opening_hours");
  const rows=list.children("li").map((_,e)=>normalized($(e).children("span").map((_,span)=>$(span).text()).get().join(" "))).get();
  if (heading.length!==1||!isVisibleIcelandEvidence($,heading[0])||button.length!==1||!isVisibleIcelandEvidence($,button[0])||list.length!==1||!isVisibleIcelandEvidence($,list[0])||list.children("li").toArray().some(e=>!isVisibleIcelandEvidence($,e))||rows.length!==7||
    rows.some((row,i)=>row!==WINTER_LINES[slug][i])) throw Error("Changed Vesturbyggð named hours");
  if (slug==="bylta"&&!pageLines($).includes("Í íþróttamiðstöðinni Byltu á Bíldudal er íþróttasalur, þreksalur, heitur pottur og gufubað.")) {
    throw Error("Changed Bylta facilities");
  }
}

export function parseVesturbyggdPool(html, source, slug, holiday) {
  const today=checkEdition(source);
  if (!isVesturbyggdPool(slug)||slug==="bylta"&&today<"2026-12-17") throw new Error("Unknown Vesturbyggð pool: " + slug);
  const $ = load(html);
  if (today>="2026-12-17") {
    if(source.url!==vesturbyggdHoursUrls[slug])throw Error("Wrong Vesturbyggð venue");
    readVenue($,slug);
  } else assertCapturedLines(pageLines($), WINTER_LINES[slug]);
  if(today>="2026-12-17"&&today<="2027-01-01"&&!holiday)throw Error("Missing Vesturbyggð holiday notice");
  return {hours:[ordinaryGroup(slug,source)], exceptions:unconfirmedExceptions(CHRISTMAS_DATES),
    ...(holiday?readHoliday(holiday,source,slug):today>"2027-01-01"?{preserveExistingExceptions:true}:{})};
}

const byltaNote="Tímarnir eiga við íþróttamiðstöðina. Hér er heitur pottur og gufubað en engin sundlaug.";
function ordinaryGroup(slug,source) {
  const group=regularHours(slug==="bylta"?"Opnun íþróttamiðstöðvar":"Vetraropnun",slug==="bylta"?"entry":"swim",
    weekFromLines(WINTER_LINES[slug]),EDITION_START,EDITION_END,source);
  if(slug==="bylta")group.notes=[byltaNote];
  return group;
}
const destinations={
  brattahlid:{id:"is-sundlaug-patreksfjardar",name:"Sundlaug Patreksfjarðar",address:"Aðalstræti 55, 450 Patreksfirði",
    site:vesturbyggdHoursUrls.brattahlid,facts:"https://laug.is/laug/sundlaug-patreksfjardar",point:[65.596383,-23.9871991],environment:"outdoor"},
  talknafjordur:{id:"is-sundlaug-talknafjardar",name:"Sundlaug Tálknafjarðar",address:"Sveinseyri, 461 Tálknafirði",
    site:"https://laug.is/laug/sundlaug-talknafjardar",facts:"https://laug.is/laug/sundlaug-talknafjardar",point:[65.6287253,-23.8457669],environment:"outdoor"},
  bylta:{id:"is-bylta",name:"Bylta Bíldudal",address:"Hafnarbraut 15, 465 Bíldudal",
    site:vesturbyggdHoursUrls.bylta,facts:"https://laug.is/laug/bylta",point:[65.6836419,-23.6028802],environment:"indoor"},
};
function matchesDestination(f,s,slug,url) {
  const d=destinations[slug];
  return f.id===d.id&&s.id===d.id&&f.sections.length===1&&s.website===d.site&&[d.facts,url].includes(s.sources?.facts?.url)&&
    matchesNordicReviewPin(f,s,[d.name,"","4604",d.name,d.address,d.environment,false])&&
    Array.isArray(s.location)&&s.location.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-d.point[i])<0.0001)&&
    (s.sources?.hours?.url===url||(!s.sources?.hours?.checkedAt&&s.sources?.hours?.url===d.site))&&
    (slug!=="bylta"||s.pools?.length===0);
}
function withoutSource(row) {const {source:_,...value}=row;return value;}
function ownsProgramme(s,source,parsed,slug,url) {
  const old=s.sources?.hours, special=s.sources?.specialHours,stamp=Date.parse(source.checkedAt);
  if(!old||!Number.isFinite(stamp)||s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||
    s.holidays?.length||s.notices?.length||s.sources?.hoursSupplement)return false;
  // Exact original seed without reviewed hours, retaining its known site.
  if(!old.checkedAt)
    return slug!=="bylta"&&!special&&!s.hours.length&&!s.exceptions.length&&[url,destinations[slug].site].includes(old.url);
  if(old.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>stamp)return false;
  const group=ordinaryGroup(slug,old);
  if(!special) {
    if(slug==="bylta")return Boolean(parsed.specialHours)&&old.checkedAt==="2026-12-11T03:04:00.000Z"&&!s.exceptions.length&&
      same(s.hours,[{label:group.label,kind:group.kind,source:old,week:group.week,notes:[byltaNote+" Sérstakir frídagatímar hafa ekki verið staðfestir."]}]);
    return same(s.hours,[group])&&same(s.exceptions,unconfirmedExceptions(CHRISTMAS_DATES));
  }
  // The collector retains the first verified closure receipt when it
  // coalesces later identical checks. Permit that older timestamp only
  // for the exact published holiday rows from the same operator notice.
  const at=Date.parse(special.checkedAt);
  if(special.url!==vesturbyggdHolidayUrl||!Number.isFinite(at)||at>Date.parse(old.checkedAt)||
    !same(s.hours,[group]))return false;
  const rows=holidayRows(slug,special);
  return s.exceptions.length===rows.length&&
    s.exceptions.every(x=>x.source?.url===vesturbyggdHolidayUrl&&Number.isFinite(Date.parse(x.source.checkedAt))&&
      Date.parse(x.source.checkedAt)<=at&&rows.some(y=>same(withoutSource(x),withoutSource(y))))&&
    rows.every(x=>s.exceptions.some(y=>same(withoutSource(x),withoutSource(y))));
}

async function holidaySource({source,fetchImpl}) {
  const today=checkEdition(source);
  if(today<"2026-12-17"||today>"2027-01-01")return undefined;
  return fetchNordicSource(vesturbyggdHolidayUrl,{fetchImpl});
}

// One shared notice download serves the two municipal pools and Bylta entry.
export function vesturbyggdVenuesForRefresh() {
  return Object.entries(vesturbyggdPools).map(([slug, { url }]) => ({
    slug, url, extraUrl:vesturbyggdHolidayUrl, extra:holidaySource,
    destination:(f,s)=>matchesDestination(f,s,slug,url),
    owns:(section,source,parsed)=>ownsProgramme(section,source,parsed,slug,url),
    parse: (html, source, id,extra) => parseVesturbyggdPool(html, source, id,extra),
  }));
}
