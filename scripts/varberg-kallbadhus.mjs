import { createHash } from "node:crypto";
import { load } from "cheerio";
import { addOverride, makeGroup } from "./swedish-timetable.mjs";

export const varbergColdBathOwner = "https://varbergsfastighets.se/fastigheter/fastighetsbestand/kallbadhuset";
export const varbergColdBathPdf = "https://www.framtidsfonster.se/wp-content/uploads/2026/06/Kallbadhuset-i-Varberg.pdf";
export const varbergColdBathProject = "https://varbergsfastighets.se/byggprojekt/pagaende-byggprojekt/renovering-och-underhall---kallbadhuset";
const editionDigest = "c621ff49bce9a85953f8fa28a8da173c10aad927586b1ea032af83d2e75fa8a5";
const from = "2026-11-23", to = "2026-12-31";
const closedFrom = "2027-01-01", closedTo = "2027-03-31";
const editionTitle = "Öppettider och inträde 2026";
const adultAdmission = "Vuxenentré 2026: 110 kr för bastu, kallbad, dusch och omklädning. Drop-in.";
const visitorRules = "Badkläder är valfria i havet. I torrbastun används inte badkläder; sitt på en handduk.";
const scopedNotes = [adultAdmission, visitorRules];
const projectClosure = { from: closedFrom, to: closedTo,
  text: "Stängt för underhåll 1 januari–31 mars 2027. Nya tider är inte publicerade.", url: varbergColdBathProject };

export function varbergColdBathEdition(source) {
  const window = (start, end) => [{ start: start * 60, end: end * 60 }];
  const swimWeek = [[], [], window(13, 20), [], window(11, 17), window(9, 17), window(9, 17)];
  const entry = spans => spans.map(span => ({ ...span, end: span.end - 60 }));
  const swim = { ...makeGroup({ label: "Kallbad och bastu", kind: "swim" }, swimWeek, source), validFrom: from, validTo: to };
  const gate = { ...makeGroup({ label: "Insläpp", kind: "entry" }, swimWeek.map(entry), source), validFrom: from, validTo: to };
  const exceptions = [];
  for (const [day, spans] of Object.entries({
    23: window(11, 17), 24: [], 25: window(11, 17), 26: window(9, 17),
    27: window(9, 17), 30: window(13, 20), 31: [],
  })) {
    const date = "2026-12-" + day;
    addOverride(exceptions, swim, date, spans);
    addOverride(exceptions, gate, date, entry(spans));
  }
  return { hours: [swim, gate], exceptions };
}

const mainText = ($, selector) => $(selector).toArray().map(node =>
  $(node).text().replace(/\s+/gu, " ").trim());
const exactPage = ($, url, title) =>
  $("link[rel=canonical]").attr("href") === url && mainText($, "main h1").join("") === title;

export async function collectVarbergColdBath(section, prior, fetchOfficial, trySource, checkedAt, today) {
  const holidayCheck = today <= closedTo ? await trySource(varbergColdBathProject, async () => {
    const $ = load(await fetchOfficial(varbergColdBathProject));
    const ps = mainText($, "main p");
    return exactPage($, varbergColdBathProject, "Renovering och underhåll - Kallbadhuset") &&
      ps.some(text => text.includes("badhuset att hålla stängt under perioden 1 januari–31 mars")) &&
      ps.includes("Januari - Mars 2027");
  }) : false;
  // The new listing uses reviewed gallery additions, not generic owner page media.
  section.photos = prior?.photos ?? [];
  const oldClosure = prior?.closure;
  delete section.closure;
  if (holidayCheck === true || (holidayCheck === undefined && oldClosure?.url === varbergColdBathProject &&
      oldClosure.from === closedFrom && oldClosure.to === closedTo)) section.closure = projectClosure;
  // A confirmed renovation is status evidence; it cannot refresh expired ordinary hours.
  const oldStatus = prior?.sources?.status;
  if (today >= closedFrom && today <= closedTo && section.closure) {
    if (holidayCheck === true) section.sources.status = { url: varbergColdBathProject, checkedAt };
    else if (oldStatus?.url === varbergColdBathProject && oldStatus.checkedAt) section.sources.status = oldStatus;
  } else if (section.sources.status?.url === varbergColdBathProject) delete section.sources.status;


  const verified = today >= from && today <= to ? await trySource(varbergColdBathPdf, async () => {
    const $ = load(await fetchOfficial(varbergColdBathOwner));
    if (!exactPage($, varbergColdBathOwner, "Kallbadhuset") ||
        !$("main a[href]").toArray().some(node => $(node).attr("href") === varbergColdBathPdf)) return false;
    const bytes = await fetchOfficial(varbergColdBathPdf, "bytes");
    // The operator document is image-only. Only the exact manually reviewed edition is accepted.
    return createHash("sha256").update(bytes).digest("hex") === editionDigest;
  }) : false;
  const old = prior?.sources?.hours;
  const source = verified === true ? { url: varbergColdBathPdf, checkedAt }
    : verified === undefined && old?.url === varbergColdBathPdf && old.checkedAt ? old : null;
  section.hours = [];
  section.exceptions = [];
  section.sources.hours = { url: varbergColdBathOwner, checkedAt: "" };
  const notes = (section.visit?.notes ?? []).filter(note => !scopedNotes.includes(note));
  const links = (section.visit?.links ?? []).filter(link => link.url !== varbergColdBathPdf);
  if (source) {
    Object.assign(section, varbergColdBathEdition(source));
    section.sources.hours = source;
    notes.push(...scopedNotes);
    links.push({ title: editionTitle, url: varbergColdBathPdf });
  }
  section.visit = { notes, links };
}
