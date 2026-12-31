import { readSundlaugarWidget } from "./sundlaugar-widget-hours.mjs";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { CHRISTMAS_DATES, EDITION_END, checkEdition, interval, normalized, regularHours, splitIntervals } from "./iceland-pool-hours-shared.mjs";

export const thingeyjarsveitPoolsUrl = "https://www.thingeyjarsveit.is/is/thjonusta/stofnanir/sundlaugar-og-ithrottahus";
export const laugumPoolUrl = "https://sundlaugar.is/sundlaugasafn/sundlaugin-laugum/";
export const storutjornumPoolUrl = "https://www.storutjarnaskoli.is/is/foreldrafelag/sundlaug";
const laugum = "thingeyjarsveit-laugum", storutjornum = "thingeyjarsveit-storutjornum";
const contentText = n => normalized(n.text()).replace(/[–—]/gu, "-");
const current = (slug, requested, source, url) => {
  if (requested !== slug || source?.url !== url || !Number.isFinite(Date.parse(source.checkedAt))) {
    throw new Error("Unexpected Þingeyjarsveit pool source");
  }
  return checkEdition(source);
};
const winter = (week, today, source) => ({
  hours: [{ ...regularHours("Vetraropnun sundlaugar", "swim", week, today, EDITION_END, source), facilityOnly: true }],
  exceptions: CHRISTMAS_DATES.map(day => ({ from: day, to: day, unconfirmed: true })),
});

export function parseThingeyjarsveitLaugum(html, source, requested, municipality) {
  const today = current(laugum, requested, source, laugumPoolUrl);
  const city = load(municipality ?? "");
  const venue = city("main h3").filter((_, node) => contentText(city(node)) === "Sundlaugin á Laugum");
  const links = venue.parent().find("a").filter((_, node) => city(node).attr("href") === laugumPoolUrl);
  const widget = readSundlaugarWidget(html, source, requested);
  if (widget) {
    if (venue.length !== 1 || links.length !== 1) {
      throw new Error("Þingeyjarsveit Laugum municipal link changed; re-review");
    }
    // A yearless recurring Christmas override alone is not independent
    // confirmation of the 2026/27 holiday programme. Preserve uncertainty.
    return winter(widget.week, today, source);
  }
  const $ = load(html);
  const name = $("h1").filter((_, node) => contentText($(node)) === "Sundlaugin Laugum");
  const season = $("p").filter((_, node) => !$(node).closest("[hidden],[aria-hidden=true],template,footer").length &&
    contentText($(node)) === "Vetraropnun frá 7. september");
  const rows = season.next("ul").children("li").toArray().map(node => contentText($(node)));
  const expected = [
    "Mánudaga - fimmtudaga: 07:30 - 09:30 og 15:00 - 21:30",
    "Föstudaga: 07:30 - 09:30 og 13:00 - 19:00",
    "Laugardaga: 12:00 - 16:00",
    "Sunnudaga: Lokað",
  ];
  if (venue.length !== 1 || links.length !== 1 || name.length !== 1 || season.length !== 1 ||
      JSON.stringify(rows) !== JSON.stringify(expected) || !/Afgreiðslutími/u.test(season.parent().parent().prev().text())) {
    throw new Error("Þingeyjarsveit Laugum municipal link or winter timetable changed; re-review");
  }
  // The unyearmarked Christmas block is not safe to reuse for 2026/27.
  // Summer end dates disagree with the municipal venue page.
  return winter([0, 0, 0, 0, 1, 2, 3].map(index =>
    index === 3 ? [] : splitIntervals(rows[index].slice(rows[index].indexOf(":") + 1))), today, source);
}

const storutjornumWinter = "Vetraropnun frá 15. ágúst til 31. maí, á mánudagskvöldum frá kl. 18:30-19:30 og á fimmtudagskvöldum frá kl. 19:30 - 21:30.";
export function parseThingeyjarsveitStorutjornum(html, source, requested, municipality) {
  const today = current(storutjornum, requested, source, storutjornumPoolUrl);
  const city = load(municipality ?? "");
  const venue = city("main h3").filter((_, node) => contentText(city(node)) === "Sundlaugin á Stórutjörnum");
  const municipal = venue.parent().children("div,p").toArray().map(node => contentText(city(node)));
  const $ = load(html);
  const publicScope = $("p").filter((_, node) => !$(node).closest("[hidden],[aria-hidden=true],template,footer").length &&
    contentText($(node)) === "Sundlaug Stórutjarnaskóla er opin almenningi sem hér segir:");
  const schoolRow = contentText(publicScope.next("p"));
  if (venue.length !== 1 || municipal.filter(row => row.toLowerCase() === storutjornumWinter.toLowerCase()).length !== 1 ||
      publicScope.length !== 1 || schoolRow !== storutjornumWinter) {
    throw new Error("Stórutjarnaskóli public swimming or municipal corroboration changed; re-review");
  }
  // The school footer says Monday until 20:30, but its explicit public
  // schedule and the municipality both stop at 19:30; never extend it.
  return winter([[interval("18:30 - 19:30")], [], [], [interval("19:30 - 21:30")], [], [], []], today, source);
}

const loadMunicipalPoolDirectory = ({ fetchImpl }) => fetchNordicSource(thingeyjarsveitPoolsUrl, { fetchImpl });

export function thingeyjarsveitVenuesForRefresh() {
  return [
    { slug: laugum, url: laugumPoolUrl, extra: loadMunicipalPoolDirectory, parse: parseThingeyjarsveitLaugum },
    { slug: storutjornum, url: storutjornumPoolUrl, extra: loadMunicipalPoolDirectory, parse: parseThingeyjarsveitStorutjornum },
  ];
}
