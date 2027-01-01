import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const nordmalingWinterUrl = "https://www.nordmaling.se/nyhetsarkiv/2026-12-17-vinterlovet-2026";
const label = "Vinterlovsbad";
const from = "2027-01-04", to = "2027-01-09";
const rows = [
  ["2027-01-04", [[660, 780], [960, 1200]]],
  ["2027-01-05", [[660, 900]]],
  ["2027-01-07", [[780, 1200]]],
  ["2027-01-09", [[540, 900]]],
];
const exactProgramme = "4/1 mån. Kl. 11-13 & 16-20 5/1 tis. Kl. 11-15 7/1 tor. Kl. 13-20 8/1 fre. Vuxensim 9/1 lör. Kl. 9-15";

export function parseNordmalingWinterProgramme(html, stamp) {
  const article = nordicPageFingerprint(html, nordmalingWinterUrl);
  const blocks = article.text.split("Hammarhallens simhall ");
  const pool = blocks.length === 2 ? blocks[1].split(" Hammarhallens idrottshall ") : [];
  if (article.canonical !== nordmalingWinterUrl || article.title !== "Vinterlovet 2026 | Nordmalings kommun" ||
      article.headings.length !== 1 || article.headings[0] !== "Vinterlovet 2026" || pool.length !== 2 ||
      !pool[0].startsWith("19/12 lör. Kl. 9-15 ") ||
      !pool[0].endsWith("2/1 lör. Kl. 9-15 " + exactProgramme) ||
      pool[0].match(/\b[1-9]\/1\b/gu)?.join("|") !== "2/1|4/1|5/1|7/1|8/1|9/1") {
    throw Error("Missing exact Nordmaling winter pool programme");
  }
  return {
    group: { label, kind: "swim", validFrom: from, validTo: to, notes: ["8 januari anges vuxensim, utan publicerade klockslag."],
      week: Array(7).fill(null), source: { url: nordmalingWinterUrl, checkedAt: stamp } },
    exceptions: rows.map(([date, periods]) => ({ from: date, to: date, label, kind: "swim",
      intervals: periods.map(([start, end]) => ({ start, end })) })),
  };
}

const owned = group => group?.label === label && group.source?.url === nordmalingWinterUrl;

export async function collectNordmalingWinterProgramme(section, prior, fetchOfficial, trySource, stamp, today) {
  if (section.id !== "hammarhallens-simhall") return;
  const existing = section.hours.find(owned);
  const current = section.hours.some(group => group.kind === "swim" && !owned(group) &&
    (!group.validTo || group.validTo >= from) && (!group.validFrom || group.validFrom <= to));
  if (today > to || current) {
    if (existing) {
      section.hours = section.hours.filter(group => !owned(group));
      section.exceptions = section.exceptions.filter(item => item.label !== label);
    }
    return;
  }
  if (today < "2026-12-17") return;
  const verified = await trySource(nordmalingWinterUrl, async () =>
    parseNordmalingWinterProgramme(await fetchOfficial(nordmalingWinterUrl), stamp));
  const previous = prior?.hours?.find(owned);
  const group = verified?.group ?? existing ?? previous;
  if (!group) return;
  const exceptions = verified?.exceptions ?? (existing ? section.exceptions : prior?.exceptions)?.filter(item => item.label === label) ?? [];
  section.hours = [...section.hours.filter(item => !owned(item)), group];
  section.exceptions = [...section.exceptions.filter(item => item.label !== label), ...exceptions];
}
