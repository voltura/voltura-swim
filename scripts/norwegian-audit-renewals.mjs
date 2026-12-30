import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { norwayAuditPools, norwayAuditProgramme } from "./norway-audit-winter-hours.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { winterDocument } from "./nordic-winter-document.mjs";
import { applyRoaAccess, ownsRoaAccess, readRoaPrices } from "./roabadet-drop-in.mjs";

const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const from = "2026-12-30", through = "2027-01-31";
const at = n => n < 10 ? "2027-01-0" + n : "2026-12-" + n;
const hours = (start, end) => [{ start, end }];
const change = (a, b, intervals = []) => ({ from: at(a), to: at(b), intervals });
const unknown = (a, b) => ({ from: at(a), to: at(b), unconfirmed: true });
const newYear = () => change(31, 1);

// Ordinary weeks here are the same ones verified in the earlier winter
// editions. The full-page review also covers notices outside <main>.
function tropicana() {
  // Exit 30 min before building close. The ticket office closes 60 min before.
  return [change(30, 2, hours(600, 1110)), change(3, 3, hours(600, 990))]
    .flatMap(row => [{ ...row, kind: "swim" }, { ...row, kind: "entry",
      intervals: row.intervals.map(({ start, end }) => ({ start, end: end - 30 })) }]);
}

function jorekstad({ week }) {
  // Morning swimming remains suspended through week 1, including 5 and 8 Jan.
  return [change(30, 30, week[5]), change(31, 1, hours(600, 900)), change(2, 3, week[5]),
    change(5, 5, week[0]), change(8, 8, week[0])];
}

function sorlandsbadet({ week }) {
  const holiday = [week[0][0], { start: 600, end: 1170 }];
  return [change(30, 30, holiday), newYear(), change(2, 3, week[5]), change(4, 4, holiday)];
}

function roa() {
  const early = { start: 420, end: 480, restricted: true, note: "Early Bird Lapping" };
  return [change(30, 30, [early, ...hours(480, 1200)]),
    change(31, 31, [early, ...hours(480, 720)]), change(1, 1)];
}

// Both Furumo timetable panels agree with the previously reviewed winter
// edition for 30 Dec onward. The surrounding header contains unrelated
// off-screen links. Never follow or publish them. Pin both *entire* pages,
// except for WordPress's per-request style marker, including the header,
// notices and every href. Only recheck a matching existing timetable.
const furumo = "no-furumo-svommehall";
function furumoDocument(html) {
  const page = html.replace(/\/\*wp_block_styles_on_demand_placeholder:[a-f0-9]{13}\*\//u, "");
  return { digest: createHash("sha256").update(page).digest("hex") };
}

function readFurumo(url, fetchImpl) {
  return fetchNordicSource(url, { retries: 0, fetchImpl: async (target, options) => {
    if (target !== url) throw Error("Furumo timetable redirect rejected");
    const result = await fetchImpl(target, options);
    if (result.status !== 200 || result.url !== url || result.redirected || result.headers.has("refresh") ||
      !/^text\/html(?:;|$)/iu.test(result.headers.get("content-type"))) {
      await result.body?.cancel();
      throw Error("Unexpected Furumo response " + result.status + " for " + url);
    }
    return result;
  } });
}

export const norwegianAuditRenewals = [
  { id: furumo, proof: "97dc28cf0e869433f6c5a8781543a80b9f696b1f100d8f100330dd0b84933301",
    extraUrl: "https://furumo-svommehall.no/apningstider/jul-2026/",
    extraProof: "2646b77246102d0d3d68c82bb87657817181814816fb64d15e45387d43d93015",
    changes: ({ week }) => [change(30, 30, week[5]), change(31, 31, hours(600, 900)), change(1, 1)] },
  { id: "no-ueneshallen", proof: "75d1fbfcb662aed973607ee1d6cc5f56799730481c5a45632d6350d2e2c07f44",
    changes: () => [newYear()] },
  { id: "no-tropicana-badeland", proof: "b55eeccfbe5eb530439188b34b2955eb8b6c94b592a0372aac6833f8c41b6ab7",
    changes: tropicana },
  { id: "no-remmen-svommehall", proof: "af8f20dff19b549b68bea49f8042a8dae69102fa376e7699b219d71c2d9c553a",
    changes: () => [change(31, 2)] },
  { id: "no-hardangerbadet", proof: "15991363a47ad16260d5ea2342bc6aac6bc5a92595cf1a2ccff97116427984c8",
    changes: ({ week }) => [change(30, 30, week[5]), newYear(), change(2, 3, week[5])] },
  { id: "no-oyatun-svommehall", proof: "79a1fb122a9d7543ccd65ef576862d5a1e711202406bffd08eb22702338908d4",
    changes: ({ week }) => [change(30, 30, week[2]), newYear(), unknown(2, 3)] },
  { id: "no-lier-svommehall", proof: "721cdfa39752163724ff16d2cee6aa0b11dfa005041470538ea46639d14ade22",
    extraUrl: "https://www.lier.kommune.no/skole-og-barnehage/skole-og-sfo/skolens-ferier-og-fridager/",
    extraProof: "db3f700415ab930441e158167692da27a3da9618ad338ca1a97d475f56e3a211",
    changes: () => [change(30, 1), unknown(2, 3)] },
  { id: "no-jorekstad-fritidsbad", proof: "be4de4be96807203c4457360e0478945c1f46c89971e9ce731e5af1aaf85c5c6",
    changes: jorekstad },
  { id: "no-sorlandsbadet", proof: "506a3edac6ea1605b2822652161d0e9fb555e62b4f22c2aa6b89424ef6b57297",
    // The operator drops rows at midnight. These variants exclude only the
    // expired, dated rows in the pool and gym tables, retaining both headings.
    expiredRows: [
      [at(30), "9813a096dd8584904f5f62697905bd30c010e5595212967028e992ccbd3674fc"],
      [at(31), "e4884184ad1dd140e371dffa5f7ee2bccb34fa545d7f78e9e71c415aed37c980"],
      [at(1), "c09ca851b68b0dc9876aee8311bc6607cee645fd7da304124e5d91e933bd16ef"],
      [at(2), "0f50368eb093dbaf376abc03ab9ca4c6e852d66e9eea91ac2f1a84cf3c7ffc79"],
      [at(3), "b1776a1b66ebcacf1a565c6aa5ea47f850983fe6cd49298378c73e324e649101"],
    ], changes: sorlandsbadet },
  { id: "no-gullbringbadet", proof: "993d2fcd92dd102b3e806e26b3e2f1f668e812ebb7810ce9ee3b802c7a0c459e",
    changes: ({ week }) => [change(30, 30, week[5]), newYear()] },
  { id: "no-roa-bad", proof: "3b6a2a13d561e03c7597f09e7c31f468e48a122f44e225fb8f7fb7e8d3c76be5",
    dropIn: true, changes: roa, notes: [
      "Tidene gjelder badeavdelingen. Barn kan bade i hele den ordinære åpningstiden 21. desember 2026–3. januar 2027.",
      "Velvære har 18-årsgrense utenom familietid. Familietid 30. desember kl. 10–16, 31. desember kl. 10–12 og 2.–3. januar kl. 10–16.",
      "Fra 4. januar 2027 har Velvære familietid kl. 14–18 på hverdager og kl. 10–16 i helgene.",
    ] },
];

// Kvinnherad shuffles these five related links on each request. Preserve
// their labels and all other content, sorting only these exact list items.
function oyatunDocument(html) {
  const $ = load(html);
  const links = [
    "/prisregulativ-2026/kultur-og-fritid/symjehall",
    "/prisregulativ-2026/helse-og-omsorg/varmebasseng",
    "/prisregulativ/kultur-og-fritid/symjehall",
    "/prisregulativ/helse-og-omsorg/varmebasseng",
    "/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/varmebasseng",
  ];
  const list = $("ul.normal").filter((_, node) => $(node).find('a[href="' + links[0] + '"]').length);
  const items = links.map(url => list.children("li").has('a[href="' + url + '"]'));
  if (list.length !== 1 || list.children().length !== links.length || items.some(item => item.length !== 1) ||
    new Set(items.map(item => item[0])).size !== links.length) throw Error("Øyatun related links changed");
  for (const item of items) list.append(item);
  return winterDocument($.html());
}

function programme(spec, previous, source) {
  const values = previous.schedule();
  values.exceptions = spec.changes(values);
  if (spec.notes) values.notes = spec.notes;
  return norwayAuditProgramme(values, source, previous.name, from, through);
}

function owns(section, now, spec, previous, url) {
  const source = section.sources.hours;
  if (section.holidays.length || section.closure || section.sources.specialHours) return false;
  if (source?.checkedAt === "" && source.url === section.website && !section.hours.length &&
    !section.exceptions.length && !section.sources.hoursSupplement) return !spec.dropIn || section.memberSwimming === true;
  if (source?.url !== url || !(Date.parse(source.checkedAt) <= +now)) return false;
  const old = norwayAuditProgramme(previous.schedule(), source, previous.name, previous.from, previous.through);
  if (!section.sources.hoursSupplement && same(section.hours, old.hours) &&
    same(section.exceptions, old.exceptions ?? [])) return !spec.dropIn || section.memberSwimming === true;
  const current = programme(spec, previous, source);
  const supplement = spec.extraUrl && { url: spec.extraUrl, checkedAt: source.checkedAt };
  return same(current.hours, section.hours) && same(current.exceptions, section.exceptions) &&
    same(section.sources.hoursSupplement, supplement) && !section.memberSwimming;
}

export function norwegianAuditRenewal(id, now) {
  const spec = norwegianAuditRenewals.find(entry => entry.id === id);
  if (spec && oslo.format(now) >= from) return norwegianAuditPool(spec, now);
}

export function norwegianAuditPool(spec, now) {
  const { id } = spec;
  const previous = norwayAuditPools.find(pool => pool.id === id);
  const url = previous.url(id);
  return {
    id, through, url: previous.url, extraUrl: spec.extraUrl,
    ...(id === furumo && { async collectTimetable(source, fetchImpl) {
      const html = await readFurumo(url, fetchImpl);
      const extraHtml = await readFurumo(spec.extraUrl, fetchImpl);
      return this.parse(html, source, id, extraHtml);
    } }),
    ...(spec.dropIn && { applyAccess: applyRoaAccess, fields: ["visitor", "admission"] }),
    matches(facility, section) {
      // The former route checks the original members-only identity. Establish
      // the verified transition separately before reusing its venue checks.
      if (id === furumo && (!section.hours.length || section.notices?.length || section.sources.status ||
        facility.operator !== previous.name || section.address !== "Furumoveien, 3360 Geithus" ||
        !same(section.location, [59.939, 9.963]))) return false;
      if (spec.dropIn ? !ownsRoaAccess(section, now) : section.memberSwimming) return false;
      return !facility.upcoming && facility.name === previous.name && section.environment === "indoor" &&
        !section.reservationOnly && !section.nonPublicAccess &&
        previous.matches(facility, spec.dropIn ? { ...section, memberSwimming: true } : section) &&
        owns(section, now, spec, previous, url);
    },
    parse(html, source, key, extraHtml) {
      const today = oslo.format(new Date(source.checkedAt));
      const document = id === furumo ? furumoDocument : winterDocument;
      const { digest } = id === "no-oyatun-svommehall" ? oyatunDocument(html) : document(html);
      if (id !== key || url !== source.url || today < from || today > through ||
        digest !== spec.proof && !spec.expiredRows?.some(([day, proof]) => day < today && digest === proof) ||
        spec.extraUrl && (!extraHtml || document(extraHtml).digest !== spec.extraProof)) {
        throw Error(id + " winter opening hours or admission needs review");
      }
      return { ...programme(spec, previous, source),
        ...(spec.dropIn && { admission: readRoaPrices(html, source) }),
        ...(spec.extraUrl && { hoursSupplement: { url: spec.extraUrl, checkedAt: source.checkedAt } }) };
    },
  };
}
