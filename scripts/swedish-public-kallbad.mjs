import { normal } from "./stockholm.mjs";
import { clockRanges, fullClock, lines, makeGroup, weekdays } from "./swedish-timetable.mjs";

const lysekil = "https://lysekilkallbadhus.se/bastu/";
const ulricehamn = "https://www.ulricehamnskallbad.se/bad/";
const canonical = ($, source, url) => source.url === url && $('link[rel="canonical"]').attr("href") === url;
const named = ($, title) => $("h4.et_pb_toggle_title").filter((_, x) => normal($(x).text()) === title)
  .parent().children(".et_pb_toggle_content");

export function lysekilPublicSauna($, _venue, source, today) {
  const block = named($, "Bastutider");
  const fees = named($, "Pris för icke-medlemmar");
  const terms = lines($, named($, "Trivselregler"));
  const body = lines($, fees).join(" ");
  const start = "2026-04-01";
  if (!canonical($, source, lysekil) || block.length !== 1 || fees.length !== 1 || today < start ||
      !lines($, block).includes("Gäller från och med 1 april 2026") ||
      !/Icke-medlemmar kan prova på att bada med eller utan bastu vid enstaka tillfällen under ordinarie öppettider/iu.test(body) ||
      !/Efter Swish-betalning skickas koden till din e-postadress/iu.test(body) ||
      !fees.find('a[href="https://forms.moln-it.se/lysekilskallbadhus_enstaka_bastubad/"]').length ||
      !terms.some(row => /nakenbad|badkläder/iu.test(row))) throw Error("Missing Lysekil public nonmember hours or access terms");
  const labels = new Map([["Dam", "Dambastu"], ["Herr", "Herrbastu"], ["Mix", "Mixbastu"]]);
  const week = new Map([...labels.keys()].map(label => [label, weekdays.map(() => [])]));
  const seen = new Set();
  for (const node of block.children("p").toArray()) {
    const row = $(node), name = normal(row.children("strong").first().text()).toLowerCase();
    const day = weekdays.indexOf(name);
    if (day < 0) continue;
    if (seen.has(day)) throw Error("Duplicate Lysekil weekday");
    seen.add(day);
    const cloned = row.clone();
    cloned.children("strong").remove();
    const value = normal(cloned.text());
    let last = 0, count = 0;
    for (const piece of value.split(",")) {
      const match = /^(Dam|Herr|Mix|Städtid)\s+(\d{1,2}(?:[.:]\d\d)?\s*[-–]\s*\d{1,2}(?:[.:]\d\d)?)$/u.exec(piece.trim());
      const window = match && clockRanges(fullClock(match[2]));
      if (window?.length !== 1 || window[0].start < last) throw Error("Unrecognized or overlapping Lysekil sauna hours");
      last = window[0].end;
      if (match[1] === "Städtid") continue;
      week.get(match[1])[day].push({ ...window[0], ...(match[1] !== "Mix" && { restricted: true }) });
      count++;
    }
    if (!count) throw Error("Missing Lysekil public sauna hours");
  }
  if (seen.size !== 7) throw Error("Incomplete Lysekil public sauna week");
  return { hours: [...labels].map(([key, label]) => ({
    ...makeGroup({ label, kind: "swim" }, week.get(key), source), validFrom: start,
  })) };
}

export function ulricehamnPublicSauna($, _venue, source) {
  const info = lines($, $("main p, article p"));
  const opening = info.flatMap(row => row.match(
    /Därför är Ulricehamns Kallbadhus öppet varje dag mellan (\d{1,2}:\d\d\s*[–-]\s*\d{1,2}:\d\d), året om [–-] utan undantag[.]$/iu)?.[1] ?? []);
  const ranges = opening.length === 1 && clockRanges(opening[0]);
  if (!canonical($, source, ulricehamn) || ranges?.length !== 1 ||
      !info.some(row => /Vuxna och barn över 12 år.*kr per person/iu.test(row)) ||
      !info.some(row => /betala med bankkort direkt vid dörren/iu.test(row))) throw Error("Missing Ulricehamn year-round public admission hours");
  return { hours: [makeGroup({ label: "Kallbad med bastu", kind: "swim" }, weekdays.map(() => ranges), source)] };
}
