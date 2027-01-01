import { createHash } from "node:crypto";
import { load } from "cheerio";
import { sourceChecks } from "./source-response.mjs";

// Kansalaisopistojen liitto's public course catalogue displays individual
// course records from the same-origin JSON endpoint. Only reviewed IDs are
// fetched; no credentials, authenticated interface, registrations or search.
const base = "https://kurssit.kansalaisopistot.fi";
const municipalBase = "https://linnunrata.fi";
// The full public Linnunrata catalogue also publishes municipality-owned
// Kuntapalvelut courses. Pin the exact identity where the venue and street
// are supplied together in one public location label.
const municipalLocations = new Map([
  ["tampere.kuntapalvelut.fi-12915", "Tesoman Uimahalli, Tuomarinkatu 7"],
  ["tampere.kuntapalvelut.fi-12931", "Tampereen uintikeskus, Joukahaisenkatu 7"],
]);
const baseFor = id => municipalLocations.has(id) ? municipalBase : base;
export const adultEducationCourseUrl = id => baseFor(id) + "/fi/course/" + id;
const reviewed = new Set([
  "sataopisto.opistopalvelut.fi-13425",
  "revontuliopisto.opistopalvelut.fi-18718",
  "ilmajoki.opistopalvelut.fi-6232",
  "taivalkoski.opistopalvelut.fi-4264",
  "kolari.opistopalvelut.fi-3458",
  ...municipalLocations.keys(),
]);
export const isAdultEducationCourse = url =>
  typeof url === "string" && [...reviewed].some(id => adultEducationCourseUrl(id) === url);
const idFrom = url => isAdultEducationCourse(url) ? [...reviewed].find(id => adultEducationCourseUrl(id) === url) : null;
const maxBytes = 65_536;
const scalar = value => typeof value === "string" ? value.normalize("NFC").replace(/\s+/gu," ").trim() : "";
function visible(value) {
  if (value == null) return "";
  if (typeof value !== "string" || value.length > 12_000) throw Error("Unexpected course text");
  const $ = load(value);
  $("script,style,template,noscript,svg,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
  $("[style]").filter((_, node) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style"))).remove();
  $("p,br,li,div").each((_, node) => { $(node).before(" ").after(" "); });
  return scalar($("body").text());
}
const date = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/u.test(value);
const clock = value => typeof value === "string" && /^\d{2}:\d{2}$/u.test(value);

export function adultEducationCourseArticle(payload, url) {
  const id = idFrom(url);
  if (!id || typeof payload !== "string" || Buffer.byteLength(payload) > maxBytes)
    throw Error("Unexpected public adult education course");
  let c;
  try { c = JSON.parse(payload); } catch { throw Error("Invalid public adult education course"); }
  if (c?.id !== id || c.tenant !== id.split("-").slice(0,-1).join("-") ||
      !Array.isArray(c.statuses) || c.statuses.length !== 1 ||
      !["NOT_YET_STARTED","IN_PROGRESS"].includes(c.statuses[0]) ||
      !scalar(c.name) || !scalar(c.code) || !date(c.begins) || !date(c.ends) || c.begins > c.ends ||
      !(municipalLocations.has(id) ? c.location?.name === municipalLocations.get(id) :
        ["name","address","city","postalcode"].every(key => scalar(c.location?.[key]))) ||
      !Array.isArray(c.periods) || !c.periods.length || !Array.isArray(c.days) || !c.days.length ||
      !Array.isArray(c.notifications) || !Array.isArray(c.prices))
    throw Error("Public adult education course identity or availability changed");
  if (c.periods.some(p => !date(p.begins) || !date(p.ends) || p.begins > p.ends || !scalar(p.name)) ||
      c.days.some(d => !Number.isInteger(d.weekday) || d.weekday < 1 || d.weekday > 7 || !clock(d.begins) || !clock(d.ends) || d.begins >= d.ends))
    throw Error("Unexpected adult education course schedule");
  const description = visible(c.description);
  if (!description) throw Error("Missing public adult education course description");
  // Include all actual course conditions that support the claim, not transient
  // enrollment counts, participant or teacher data. Ordinary start status is
  // allowed to progress; a cancelled or otherwise changed course is rejected.
  const text = [
    c.name,c.location.name,c.location.address,c.location.city,c.location.postalcode,c.begins,c.ends,
    ...c.periods.map(p => [p.name,p.begins,p.ends].join(" ")),
    ...c.days.map(d => [d.weekday,d.begins,d.ends].join(" ")),
    description,visible(c.additionalinfo),
    ...c.notifications.map(n => [visible(n.label),visible(n.text)].join(" "))
  ].map(scalar).join(" ");
  const digest = createHash("sha256").update(JSON.stringify([url,id,c.tenant,c.code,text])).digest("hex");
  return { digest,text };
}

export async function fetchAdultEducationCourse(url, fetchImpl=globalThis.fetch) {
  const id = idFrom(url);
  if (!id) throw Error("Unknown adult education course");
  const endpoint = baseFor(id) + "/v1/fi/courses/" + id;
  const response = await fetchImpl(endpoint,{headers:{accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(10_000)});
  sourceChecks.publish({key:url,status:response.status,ok:response.ok});
  if (response.status !== 200 || response.url !== endpoint ||
      !/^application\/json(?:;|$)/iu.test(response.headers.get("content-type") ?? "") ||
      Number(response.headers.get("content-length")) > maxBytes || !response.body) {
    await response.body?.cancel();
    throw Error("Unverified public adult education course response");
  }
  // Never send the raw JSON to shared HTML caches, diagnostics or disk.
  const reader = response.body.getReader(), parts=[];
  let bytes=0;
  try {
    for(let read=await reader.read();!read.done;read=await reader.read()) {
      bytes += read.value.byteLength;
      if (bytes > maxBytes) { await reader.cancel(); throw Error("Public adult education course exceeded size limit"); }
      parts.push(read.value);
    }
    return adultEducationCourseArticle(Buffer.concat(parts,bytes).toString("utf8"),url);
  } finally { reader.releaseLock(); }
}
