import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { fauskebadetId as id, fauskebadetUrl as url, isFauskebadet } from "./norwegian-fauskebadet-facts.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const from = "2027-01-04", through = "2027-01-31";
const destination = ["Fauskebadet","Fauske kommune","1841","Fauskebadet","Kirkeveien 32, 8200 Fauske","indoor",false];
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const plain = value => value.replace(/\s+/gu, " ").trim();
const adult = { start: 1200, end: 1260, restricted: true, note: "Voksensvømming (16+)" };
const slot = (start,end) => ({start,end,note:"Familiebad"});

function programme(source) {
  // The municipality lists a general family programme and a separately
  // named adult 16+ session on the final hour of Tuesday and Friday.
  // Do not suggest family access during the more specific adult session.
  // The ordinary week is not confirmation of Christmas/New Year opening.
  const hours = [{ kind:"swim", label:"Publikumsbading", facilityOnly:true,
    validFrom:from, validTo:through, source,
    notes:["Ordinære tider – særskilte romjuls- og nyttårstider er ikke oppgitt."],
    week:[[],[slot(1020,1200),adult],[],[slot(420,510)],[slot(960,1200),adult],[slot(720,1020)],[]] }];
  return {hours,exceptions:[]};
}

export function parseFauskebadetHours(html,source,venue) {
  const local = day.format(new Date(source.checkedAt));
  if (venue !== id || source.url !== url || local < "2026-12-30" || local > through)
    throw Error("Fauskebadet review period or venue changed");
  const $ = load(html);
  $("script,style,noscript,template,nav,footer,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,node)=>/display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test(node.attribs.style)).remove();
  const main = $("main");
  const heading = main.find("h2 > a").filter((_,node)=>plain($(node).text()) === "Åpningstider Fauskebadet og Sulitjelma Bad");
  const target = heading.attr("aria-controls");
  const panel = main.find("[id]").filter((_,node)=>$(node).attr("id") === target);
  const family = panel.find("h2").filter((_,node)=>plain($(node).text()) === "Familiebad:");
  const adultHeading = panel.find("h2").filter((_,node)=>plain($(node).text()) === "Voksensvømming (16+):");
  const prices = main.find("h2").filter((_,node)=>plain($(node).text()) === "Priser").closest(".sv-custom-module.sv-marketplace-sitevision-nkm-price-list");
  if (main.length !== 1 || plain($("head > title").text()) !== "Svømmehaller - Fauske kommune" ||
      $("link[rel=canonical]").length !== 1 || new URL($("link[rel=canonical]").attr("href"),url).href !== url ||
      heading.length !== 1 || !target || heading.attr("href") !== "#" + target || panel.length !== 1 ||
      family.length !== 1 || adultHeading.length !== 1 ||
      plain(family.prev("p").text()) !== "Fauskebadet:" ||
      plain(family.next("p").text()) !== "Tirsdag 17-21Torsdag 07-8.30Fredag 16-21Lørdag 12-17" ||
      family.next("p").find("br").length !== 3 ||
      plain(adultHeading.next("p").text()) !== "Tirsdag og fredag 20-21" ||
      prices.length !== 1) throw Error("Fauskebadet programme or identity changed");
  // Tariffs are reviewed independently. Any other text change, including
  // a new closure or holiday note outside the timetable, needs re-review.
  prices.remove();
  const digest = createHash("sha256").update(plain(main.text())).digest("hex");
  if (digest !== "4a64dd459e54c0b7ad35d93eb97a53954848dfab8fa26db342451922bc0a5efa")
    throw Error("Fauskebadet public information changed");
  return programme(source);
}

export const fauskebadetPool = {
  id, url: key=>key === id ? url : undefined, parse: parseFauskebadetHours, through,
  due(now) { const local=day.format(now); return local >= "2026-12-30" && local <= through; },
  matches(facility,section) {
    if (!isFauskebadet("no",facility,section) || !matchesNordicReviewPin(facility,section,destination) ||
        section.closure || section.reservationOnly) return false;
    const source=section.sources.hours;
    if (source.url !== url) return false;
    if (!section.hours.length && !section.exceptions.length) return !source.checkedAt;
    const previous=programme(source);
    return Boolean(source.checkedAt) && isDeepStrictEqual(section.hours,previous.hours) &&
      isDeepStrictEqual(section.exceptions,previous.exceptions);
  },
};
