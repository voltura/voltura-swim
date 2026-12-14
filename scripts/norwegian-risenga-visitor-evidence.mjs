import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const risengaEvidenceId = "no-risenga-svommehall";
export const risengaHallUrl = "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/";
const assets = "/contentassets/3f0113860d264d25a1697e0282657f3b/timeplaner/";
const documents = [
  { path: assets + "ris_vvb_h26_u52-53_1208.pdf", sha: "292821405e82ad21d4bb4da16a6af1f6ff9ca02673e6cf3443c5b045f9447efa",
    title: "Risenga – varmtvannsbassenget, uke 52–53" },
  { path: assets + "ris_25m_h26_u52-53_1208.pdf", sha: "786fa79cc1b340dc1d28c9b4ce52c187f12c20bb52148af4b69594320095755a",
    title: "Risenga – 25-meterbassenget, uke 52–53" },
].map(doc => ({ ...doc, url: new URL(doc.path, risengaHallUrl).href }));
const visitorNotes = [
      "Varmtvannsbassenget: publikumsbading 2. og 3. januar 2027 kl. 09–17.30. Dette gjelder bare varmtvannsbassenget, ikke alle basseng eller siste innslipp.",
      "25-meterbassenget er stengt for publikum 23. desember 2026 kl. 16.30–17.30 på grunn av organisert trening. Dette gjelder bare 25-meterbassenget.",
    ];
const local = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });

export function risengaEvidenceInPeriod(now) {
  const day = local.format(now);
  return day >= "2026-12-10" && day <= "2027-01-03";
}

export async function fetchRisengaVisitorEvidence(checkedAt, fetchImpl = globalThis.fetch, hallPage) {
  if (!risengaEvidenceInPeriod(new Date(checkedAt))) throw new Error("Risenga visitor evidence is outside its reviewed edition");
  const $ = load(hallPage ?? await fetchNordicSource(risengaHallUrl, { fetchImpl }));
  const main = $("main");
  if (main.find("h1").text().trim() !== "Risenga svømmehall" ||
      !documents.every(doc => main.find("a[href]").toArray().filter(node => $(node).attr("href") === doc.path).length === 1)) {
    throw new Error("Risenga operator no longer links both reviewed basin timetables");
  }
  for (const doc of documents) {
    const response = await fetchSourceResponse(doc.url, { signal: AbortSignal.timeout(8000) },
      (destination, options) => fetchImpl(destination.href, options));
    const type = response.headers.get("content-type");
    if (!response.ok || (type && !/^application\/pdf\b/iu.test(type))) {
      await response.body?.cancel();
      throw new Error("Risenga reviewed basin timetable unavailable");
    }
    const bytes = await readSourceResponse(response, "bytes");
    if (Buffer.from(bytes.subarray(0, 5)).toString("ascii") !== "%PDF-" ||
        createHash("sha256").update(bytes).digest("hex") !== doc.sha) {
      throw new Error("Risenga basin timetable changed; re-review");
    }
  }
  // These are basin occupancy facts, not verified visitor arrival windows.
  return {
    source: { url: documents[0].url, checkedAt },
    notes: visitorNotes,
    links: documents.map(({ title, url }) => ({ title, url })),
  };
}

export async function refreshRisengaEvidence(section, checkedAt, fetchImpl, hallPage) {
  if (section.id !== risengaEvidenceId || section.website !== risengaHallUrl ||
      section.address !== "Brages vei 8, 1387 Asker" || Date.parse(section.sources.visit?.checkedAt) > Date.parse(checkedAt)) return false;
  const previous = section.visit ?? {};
  const links = (previous.links ?? []).filter(item => !documents.some(doc => doc.url === item.url));
  const notes = (previous.notes ?? []).filter(note => !visitorNotes.includes(note));
  if (risengaEvidenceInPeriod(new Date(checkedAt))) {
    const evidence = await fetchRisengaVisitorEvidence(checkedAt, fetchImpl, hallPage);
    section.visit = { ...previous, notes: [...notes,...evidence.notes], links: [...links,...evidence.links] };
  } else {
    if (links.length === previous.links?.length && notes.length === previous.notes?.length) return false;
    section.visit = { ...previous, notes, links };
  }
  return true;
}
