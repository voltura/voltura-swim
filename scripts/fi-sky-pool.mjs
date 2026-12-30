import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { dateIn, parseInterval } from "./finnish-pool-hours-shared.mjs";
import { saunaTimetableKey } from "./fi-sauna-hours.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const id = "fi-hype-sky-pool";
const url = "https://hypeareena.fi/fi/hype-sun-deck/hype-sky-pool";
const firstCheck = "2026-12-30T04:23:58.090Z";
const through = "2027-01-31";
// Wednesday and Thursday exchanged closing times on the operator's page.
// Accept the previous edition only for evidence captured before the update.
const revisedAt = "2026-12-30T07:36:52.743Z";
const previous = "23404a89557fa879161e6e60766faa53068eda7e3a3d6cef9db94dae3afc3093";
const approved = "3005b7aa04ab049cebf1cf4d10f8b52f4adc08a46a3114ecbb28026d22b67754";
const headings = ["Aukioloajat", "Hinnasto", "Altaan tiedot", "Maksu liikuntaeduilla",
  "Lapset & ikäraja", "Saapuminen", "Pyyhkeet", "Pukukaapit", "Säännöt ja ehdot"];
const normalize = text => text.replace(/\s+/gu, " ").trim();
const digest = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");

// The visible FAQ controls are backed by a Next.js data record. Decode
// only its JSON arrays. Scripts from the operator are never executed.
export function skyPoolDocument(html) {
  const article = nordicPageFingerprint(html, url);
  if (article.canonical !== url || article.title !== "Sky Pool Sauna & Swim" ||
      !isDeepStrictEqual(article.headings, ["SKY POOL SAUNA & SWIM"]) ||
      !article.text.includes(["Usein kysyttyä", ...headings].join(" "))) {
    throw Error("Hype Sky Pool identity or FAQ controls changed");
  }
  const $ = load(html);
  const fragments = [];
  for (const script of $("script:not([src])").toArray()) {
    const raw = $(script).text().trim();
    if (!raw.startsWith("self.__next_f.push(")) continue;
    const match = /^self\.__next_f\.push\((\[[\s\S]*\])\);?$/u.exec(raw);
    if (!match) throw Error("Unexpected Sky Pool data wrapper");
    const payload = JSON.parse(match[1]);
    if (payload[0] === 1 && typeof payload[1] === "string") fragments.push(payload[1]);
  }
  const groups = [];
  for (const record of fragments.join("").split("\n")) {
    if (!record.includes("accordionItem") || !record.includes("blockId") || !/^[0-9a-f]+:\[/iu.test(record)) continue;
    const root = JSON.parse(record.slice(record.indexOf(":") + 1));
    const components = root?.[3]?.children?.[1];
    if (!Array.isArray(components)) continue;
    for (const component of components) {
      const props = component?.[3];
      if (props?.additionalFields?.blockId === "ukk" && props.title === "Usein kysyttyä") groups.push(props);
    }
  }
  if (groups.length !== 1 || groups[0].items?.length !== headings.length) throw Error("Missing or duplicate Sky Pool FAQ");
  const items = groups[0].items.map((item, index) => {
    if (item._type !== "accordionItem" || normalize(item.title) !== headings[index] ||
        !Array.isArray(item.content) || !item.content.length) throw Error("Sky Pool FAQ order changed");
    return item.content.map(block => {
      if (block._type !== "block" || block.style !== "normal" || !Array.isArray(block.children)) {
        throw Error("Unexpected Sky Pool answer");
      }
      return block.children.map(span => {
        if (span._type !== "span" || typeof span.text !== "string") throw Error("Unexpected Sky Pool text");
        return [normalize(span.text), span.marks];
      });
    });
  });
  const answers = items.map(blocks => blocks.map(b => normalize(b.map(([text]) => text).join(" "))));
  return { answers, digest: digest([article.digest, items]) };
}

function checkedPage(html, source) {
  if (source.url !== url || !(Date.parse(source.checkedAt) >= Date.parse(firstCheck)) || dateIn(source) > through) {
    throw Error("Sky Pool winter edition needs review");
  }
  const page = skyPoolDocument(html);
  const edition = Date.parse(source.checkedAt) < Date.parse(revisedAt) ? previous : approved;
  if (page.digest !== edition) throw Error("Sky Pool hours, access rules or tariff changed");
  return page.answers;
}

function sectionMatches(section) {
  return section?.id === id && section.name === "Hype Sky Pool" && section.environment === "outdoor" &&
    section.website === url && section.address === "Vanha Jorvaksentie 3, 02320 Espoo" &&
    !section.reservationOnly && !section.memberSwimming && !section.nonPublicAccess &&
    (!section.closure || section.closure.url === url && section.closure.from === "2026-12-14" && section.closure.to === "2026-12-16");
}

export const skyPool = {
  id, url, through,
  matches(facility, section) {
    return facility.id === id && facility.name === "Hype Sky Pool" && facility.operator === "Hybridiarena Hype" &&
      facility.municipalityCode === "049" && facility.sections.length === 1 && sectionMatches(section) &&
      section.sources.hours?.url === url && !section.sources.hoursSupplement;
  },
  ownsPrevious(section, replacement, now) {
    if ([section.sources.hours, ...section.hours.map(h => h.source)].some(s =>
      s?.checkedAt && !(Date.parse(s.checkedAt) <= +new Date(now)))) return false;
    const key = saunaTimetableKey(section);
    return key === "8f3d3f1436e6c9a620bd0172e71fade19c6f3abd027ca770c20c8ba3341c3829" ||
      key === "ecf646d2d9e1d50de85527cfc7f9c655cfcc47c664ac146df3e5959ab9a00737" ||
      key === saunaTimetableKey(replacement);
  },
  parse(html, source, key) {
    if (key !== id) throw Error("Unexpected Sky Pool destination");
    const [opening] = checkedPage(html, source);
    const week = ["Ma", "Ti", "Ke", "To", "Pe", "La", "Su"].map((weekday, index) => {
      const [day, range] = opening[index + 1].split(" ");
      if (weekday !== day) throw Error("Unexpected Sky Pool weekday");
      return [parseInterval(range)];
    });
    const dates = { validFrom: "2026-12-30", validTo: through, source };
    const hours = [
      { ...dates, kind: "swim", label: "Sky Pool ja pihasauna", week, notes: [
        "Tarkista vapaat ajat varauskalenterista. Allas voi olla yksityiskäytössä.",
        "Altaalla ei ole uimavalvontaa. Veteen hyppääminen on kielletty.",
      ] },
      { ...dates, kind: "entry", label: "Viimeistä sisäänpääsyä ei ole vahvistettu", week: Array(7).fill(null), notes: [] },
    ];
    const exceptions = ["2026-12-31", "2027-01-01", "2027-01-06"].map(from => ({ from, to: from, unconfirmed: true }));
    return { hours, exceptions };
  },
};

export function skyPoolPage(facility, checkedAt) {
  if (!skyPool.matches(facility, facility.sections[0]) || !(Date.parse(checkedAt) >= Date.parse(firstCheck)) ||
      dateIn({ checkedAt }) > through) return;
  return { sectionId: id, url, skyPool: true, keys: ["dimensions", "temperature", "babysim", "divingTower", "admission"] };
}

const measured = source => ({
  name: "Kattoallas (talvikausi)", length: 16, width: 4, depthApproximate: 1.5,
  temperatureRangeApproximate: [8, 10], temperatureSource: source,
});
const offer = source => ({
  ...source, title: "Sky Pool ja pihasauna, 2 h",
  prices: [
    "Ennakkoon verkossa HYPE- ja HYBRID-jäsenille 9,90 €",
    "Muille ennakkoon ma–to 12,90 € ja pe–su 15,90 €",
    "Paikan päältä 19,90 €, jos vuorolla on tilaa",
    "Henkilökohtainen 10 kerran kortti jäsenille 90 € ja muille 119 €, voimassa 6 kk",
    "Pyyhevuokra 10 €",
  ],
  terms: ["Lapsille ja aikuisille on samat hinnat.",
    "Alle 15-vuotiaan on oltava vähintään 120 cm pitkä ja uimataitoinen. Huoltajan on oltava mukana."],
});

export function applySkyPoolPage(section, html, checkedAt) {
  const source = { url, checkedAt };
  checkedPage(html, source);
  if (!sectionMatches(section)) throw Error("Sky Pool section changed");
  const renew = previous => previous?.url === url && Date.parse(previous.checkedAt) >= Date.parse(firstCheck) &&
    Date.parse(previous.checkedAt) <= Date.parse(checkedAt);
  const prior = section.sources.poolMeasurements;
  if (section.poolCount === undefined && (!prior && isDeepStrictEqual(section.pools, [{ name: "Kattoallas" }]) ||
      renew(prior) && isDeepStrictEqual(section.pools, [measured(prior)]))) {
    section.pools = [measured(source)];
    section.sources.poolMeasurements = source;
  }
  for (const [field, note] of [
    ["babysim", "Alle 15-vuotiailta vaaditaan vähintään 120 cm:n pituus, uimataito ja huoltajan seura."],
    ["divingTower", "Altaaseen hyppääminen on kielletty."],
  ]) {
    const old = section.amenities[field];
    if (old?.validTo || old?.guidance && old.guidance !== note) continue;
    if (old?.available == null && !old?.source && !old?.note && !old?.guidance ||
        old?.available === false && old.note === note && renew(old.source)) {
      section.amenities[field] = { available: false, note, guidance: note, source };
    }
  }
  // The old manually issued price list could not confirm which card
  // belonged to members. Only that exact list or our own edition can renew.
  const [old] = section.admission ?? [];
  if (!section.admission?.length || digest(section.admission) === "ceba9c11f3a95b65d7c17d55db066b31536ecabe4520363a0dc2d626b4bfd674" ||
      section.admission.length === 1 && renew(old) && isDeepStrictEqual(old, offer({ url, checkedAt: old.checkedAt }))) {
    section.admission = [offer(source)];
  }
}
