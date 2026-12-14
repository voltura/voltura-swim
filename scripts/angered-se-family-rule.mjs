import {load} from "cheerio";
import {normal} from "./stockholm.mjs";
import {lines} from "./swedish-timetable.mjs";

export const angeredFamilyPolicyUrl =
  "https://goteborg.se/wps/portal/enheter/angered-arena/bada/familjebad-lordag-och-sondag";
const group = "Aktivitetsbad";
const policyText = "Familjebad för barn och unga med vuxen; sista insläpp 16.00.";

export function applyAngeredFamilyRule(exceptions, html, prior) {
  const $ = html ? load(html) : undefined;
  const title = $ && $("main h2").filter((_, node) => /^Familjebad$/iu.test(normal($(node).text())));
  const row = title?.next("h3");
  const proof = title?.length === 1 && row?.length === 1 &&
    /^Klockan 14[–-]17 \(sista insläpp 16[.]00\)$/iu.test(normal(row.text())) &&
    lines($,row.nextUntil("h2, h3","p")).some(text => /^Endast barn och unga som har sällskap av en vuxen[.]/iu.test(text));

  // If the sibling source is unreachable, use only the last confirmed policy
  // on the same calendar programme and named family session, never on lap swim.
  const had = !html && prior?.exceptions.some(entry => entry.label === group &&
    entry.intervals?.some(item => item.restricted === true && item.note === policyText));
  if (!proof && !had) return exceptions;
  return exceptions.map(entry => entry.label !== group || entry.kind !== "swim" ? entry : {
    ...entry,
    intervals: entry.intervals?.map(item => /^Familjebad$/iu.test(item.note ?? "") &&
      item.start === 840 && item.end === 1020 ? {...item,restricted:true,note:policyText} : item)
  });
}
