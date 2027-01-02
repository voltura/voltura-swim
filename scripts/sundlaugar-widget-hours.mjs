import { createHash } from "node:crypto";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { splitIntervals } from "./iceland-pool-hours-shared.mjs";

// The site's new public renderer reads a same-page application/json record
// (#slg-data) selected by the visible table's data-pool-hours identity. Bind
// only the reviewed venue, visible article and exact schedule projection;
// never use another pool in the shared array or infer a missing day.
const reviewed = new Map([
  ["gudlaug", ["https://sundlaugar.is/sundlaugasafn/gudlaug/", "Guðlaug, Akranes",
    "guðlaug, akranes", "ba8109ac1ea305cf69ba1dc724064e3d9439333b6428c563d9e35a2066d6b808",
    "3919237afa11178cf029697cbc2425f33f4300a96fad308ca74df03be730a794"]],
  ["jadarsbakki", ["https://sundlaugar.is/sundlaugasafn/jadarsbakkalaug-2/", "Jaðarsbakkalaug",
    "jaðarsbakkalaug", "af9d878deca908d528dc6db6c4368fe1a5db0d9b261cdacb6c16c6b44bde3011",
    "e706d0224f2f66af4976e92c67281245ea68db69dffbbb2335d6150bd1046fe5"]],
  ["thorlakshofn", ["https://sundlaugar.is/sundlaugasafn/thorlakshofn/", "Þorlákshöfn",
    "þorlákshöfn", "b644ca51103a8054d4955461f55042ca8a4b10d44256570a6e344bdd991267c4",
    "17df6e6e0278eda3f6d71809f9fcb847fa6f8627c0b6168da54ff11633995d3b"]],
  ["dalvik", ["https://sundlaugar.is/sundlaugasafn/dalvik/", "Dalvík",
    "dalvík", "9f27d4fed9de64a2c0c16cf1744e6d34a34becda5657690a3cc1760fef422763",
    "3076141440bed90df02c0295f641daab6f053b6391485fc783cec29411784898"]],
  ["thingeyjarsveit-laugum", ["https://sundlaugar.is/sundlaugasafn/sundlaugin-laugum/", "Sundlaugin á Laugum",
    "sundlaugin á laugum", "259e1c4b7818bbdebba23ad4f667ba07e9c1b6a6fab890c79a24f6c5a6122d57",
    "3fae462d548f4535d660153ae0f847eeef0a8b88dd406935a99fa0cc4ceeb062"]],
]);
// January 2 native rendered pages still carry identical exact widget
// projections, including each season and holiday row. Only these reviewed
// page editions are added; older fingerprints remain valid.
const januaryPages = new Map([
  ["gudlaug", ["d0dbf2a43ef5b33899e69fbd997bc14fe9124fa938f51f2ab1098e70af205c9a", "2027-01-02T04:20:26.658Z"]],
  ["jadarsbakki", ["f75ac72029c595a1e5024b909f7914ab3563fc881642def9b0841b2dc00c1874", "2027-01-02T04:20:28.832Z"]],
  ["dalvik", ["258ae72e59650d144595ef4dc9086b7d389e691a0d92668fdc0025e81dd3f789", "2027-01-02T04:20:30.950Z"]],
  ["thingeyjarsveit-laugum", ["2321a6e88f812486b46cd7171fa2354136f94baa0f7b13bb332e3a87b6bd58c6", "2027-01-02T04:20:33.087Z"]],
]);
const cell = value => value === "Lokað" ? [] : splitIntervals(value);
export function readSundlaugarWidget(html, source, slug) {
  const $ = load(html);
  if (!$("#slg-data").length) return;
  const [url, name, key, pageDigest, scheduleDigest] = reviewed.get(slug) ?? [];
  const fail = () => { throw Error("Sundlaugar reviewed venue, timetable or visible notice changed: " + slug); };
  if (source.url !== url || Date.parse(source.checkedAt) < Date.parse("2026-12-31T00:00:00Z")) fail();
  const proof = nordicPageFingerprint(html, url);
  const title = $("main h1").filter((_, node) => $(node).text().trim() === name);
  const table = $("main .slg-panel.slg-hours table[data-pool-hours]");
  const script = $("script#slg-data[type='application/json']");
  const current = januaryPages.get(slug);
  const reviewedPage = proof.digest === pageDigest ||
    (current && proof.digest === current[0] && Date.parse(source.checkedAt) >= Date.parse(current[1]));
  if (proof.canonical !== url || !reviewedPage || $("main h1").length !== 1 ||
      title.length !== 1 || table.length !== 1 || table.attr("data-pool-hours") !== key ||
      script.length !== 1 || $("#slg-data").length !== 1 ||
      !isVisibleIcelandEvidence($, title[0]) || !isVisibleIcelandEvidence($, table[0]) ||
      $("[role=alert]").length) fail();
  const data = JSON.parse(script.text());
  const candidates = Array.isArray(data.pools) ? data.pools.filter(p => p?.k === key) : [];
  if (candidates.length !== 1) fail();
  const p = candidates[0];
  const projection = [p.k,p.n,p.u,p.t,p.w,p.sp,p.p,p.x,p.no,p.c,p.la,p.ln];
  if (createHash("sha256").update(JSON.stringify(projection)).digest("hex") !== scheduleDigest ||
      p.n !== name || p.u !== url || p.x !== 0 || p.no !== "" || !Array.isArray(p.w) || p.w.length !== 7) fail();
  const week = p.w.map(cell);
  return { week, special(date) {
    const row = p.sp[date] ?? p.sp[date.slice(5)];
    return row === undefined ? undefined : cell(row.v);
  }, period: p.p };
}
