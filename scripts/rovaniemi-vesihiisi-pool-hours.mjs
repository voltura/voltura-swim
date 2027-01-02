import { load } from "cheerio";

export const vesihiisiId = "fi-uimahalli-vesihiisi";
export const vesihiisiUrl = "https://www.rovaniemi.fi/Vapaa-aika/Liikuntapalvelut/Uimahalli";
export const vesihiisiEventUrl = "https://www.rovaniemi.fi/news/Joulun-2026-kynttilauinnit-uimahalli-Vesihiidessa/uaovucjd/8dc6120b-9183-425d-82a4-62bf24e481ce";
const from = "2026-12-10";
const winterFrom = "2026-12-30";
const januaryTo = "2027-01-31";
const tz = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const normalize = value => value.replace(/\s+/gu, " ").trim();
const required = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-31", "2027-01-01", "2027-01-06"];

function window(row) {
  const match = /^(?:(?:Ma - Pe|La - Su|Ke|Su): )?(\d{2}):([0-5]\d) - (\d{2}):([0-5]\d)$/u.exec(row);
  if (!match || Number(match[1]) > 23 || Number(match[3]) > 23) throw new Error("Unrecognized Vesihiisi pool window");
  const start = Number(match[1]) * 60 + Number(match[2]);
  const end = Number(match[3]) * 60 + Number(match[4]);
  if (end <= start) throw new Error("Invalid Vesihiisi pool window");
  return { start, end };
}

export function parseVesihiisiPool(html, source, id, eventHtml) {
  const checkedAt = new Date(source.checkedAt);
  const localDay = Number.isFinite(checkedAt.getTime()) ? tz.format(checkedAt) : "";
  const winter = localDay >= winterFrom;
  if (id !== vesihiisiId || source.url !== vesihiisiUrl || localDay < from || localDay > januaryTo) {
    throw new Error("Vesihiisi holiday edition needs review");
  }
  const $ = load(html);
  if (winter) {
    const og = $('head meta[property="og:url"]');
    if (og.length !== 1 || og.attr("content") !== source.url) throw new Error("Unrecognised Vesihiisi source");
    $("script,style,template,[hidden],[aria-hidden=true i],[style*='display:none' i],[style*='display: none' i]").remove();
  }
  const exact = (label, nodes, selector) => nodes(selector).filter((_, node) => normalize(nodes(node).text()) === label);
  const openingHeading = exact("Aukioloajat", $, "h3");
  if (exact("Uimahalli Vesihiisi", $, "h1").length !== 1 || openingHeading.length !== 1) {
    throw new Error("Unexpected Vesihiisi pool page");
  }
  const blocks = new Map();
  let label;
  for (const node of openingHeading.parent().contents().toArray()) {
    if (node.name === "div" && $(node).children("strong").length === 1) {
      label = normalize($(node).text());
      if (blocks.has(label)) throw new Error("Duplicate Vesihiisi opening hours heading");
      blocks.set(label, []);
    } else if (node.type === "text" && label && normalize(node.data)) {
      blocks.get(label).push(normalize(node.data));
    } else if (label && node.name && node.name !== "br") {
      throw new Error("Unexpected markup in Vesihiisi opening hours");
    }
  }
  const regularHeading = "Muina aikoina altaat avoinna:";
  const regular = blocks.get(regularHeading);
  if (regular?.length !== 2 || !regular[0].startsWith("Ma - Pe: ") || !regular[1].startsWith("La - Su: ")) {
    throw new Error("Incomplete Vesihiisi public week");
  }
  const weekdays = [window(regular[0])];
  const weekend = [window(regular[1])];
  const dated = new Map();
  for (const [title, rows] of blocks) {
    if (title === regularHeading) continue;
    const match = /\((\d{1,2})\.(\d{1,2})\.(20\d{2})\)$/u.exec(title);
    if (!match) throw new Error("Unrecognized Vesihiisi holiday date");
    const date = [match[3], match[2].padStart(2, "0"), match[1].padStart(2, "0")].join("-");
    const closed = title.includes("(suljettu)");
    // The municipal Suomi.fi service record now shows the two NEXT
    // New Year placeholders (31 Dec 2027 and 1 Jan 2028) alongside the
    // actual Jan 6 2027 exception. Accept only those independently
    // observed future rows, validate their exact values, and never publish
    // them as part of this bounded January 2027 timetable.
    if (winter && localDay >= "2027-01-02" && ["2027-12-31","2028-01-01"].includes(date)) {
      if (dated.has(date) || (date === "2027-12-31" ? closed||rows.length!==1||
          window(rows[0]).start!==480||window(rows[0]).end!==900 : !closed||rows.length!==0))
        throw new Error("Unexpected Vesihiisi future holiday row");
      dated.set(date,{future:true});
      continue;
    }
    if (dated.has(date) || !required.includes(date) || rows.length !== (closed ? 0 : 1)) {
      throw new Error("Unexpected Vesihiisi holiday edition");
    }
    dated.set(date, { intervals: closed ? [] : [window(rows[0])] });
  }
  // The municipality removes elapsed holiday rows. Its regular pool week
  // is independent of the candle-swim article for 18 and 22 December.
  const first = !winter ? from : localDay > "2027-01-06" ? "2027-01-07" :
    localDay > "2027-01-01" ? "2027-01-02" : "2026-12-28";
  if (required.some(day => day >= first && !dated.has(day))) throw new Error("Incomplete Vesihiisi holiday schedule");
  if (!winter) {
    const event = load(eventHtml ?? "");
    if (exact("Joulun 2026 kynttiläuinnit uimahalli Vesihiidessä", event, "h1").length !== 1 ||
        exact("Kynttiläuinti-iltoina allastilat suljetaan klo 17.30-18.00 tapahtuman valmistelua varten.", event, "p").length !== 1 ||
        exact("PE 18.12. klo 18.00-19.30 (ei musiikkia)", event, ".iw_text li").length !== 1 ||
        exact("MA 22.12. klo 6.30-10.00 & klo 16.00-19.30", event, ".iw_text li").length !== 1 ||
        exact("Ti 22.12. klo 6.30-10.00 & klo 16.00-19.30", $, "li").length !== 1 ||
        weekdays[0].start >= 1050 || weekdays[0].end !== 1170) {
      throw new Error("Vesihiisi December candle event needs review");
    }
    dated.set("2026-12-18", { intervals: [{ start: weekdays[0].start, end: 1050 }, { start: 1080, end: 1170 }] });
    // The event and venue pages disagree on the weekday, and an evening preparation
    // break would overlap an advertised 16:00 candle session. Do not promise a window.
    dated.set("2026-12-22", { unconfirmed: true });
  }
  return {
    hours: [{ label: "Altaat", kind: "swim", source, validFrom: first, validTo: winter ? januaryTo : "2027-01-06", notes: [],
      week: [...Array(5).fill(weekdays), weekend, weekend] }],
    exceptions: [...dated].filter(([date,value]) => date >= first && !value.future).sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => ({ from: date, to: date, kind: "swim", ...value })),
  };
}

export const vesihiisiPool = { id: vesihiisiId, url: vesihiisiUrl, extraUrl: vesihiisiEventUrl, parse: parseVesihiisiPool };

export function vesihiisiRoute(pool, now) {
  if (pool?.id !== vesihiisiId || tz.format(new Date(now)) < winterFrom) return pool;
  return { ...pool, extraUrl: undefined, through: januaryTo };
}
