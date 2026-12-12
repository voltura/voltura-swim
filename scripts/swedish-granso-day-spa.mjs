import { normal } from "./stockholm.mjs";
import { makeGroup } from "./swedish-timetable.mjs";

export const gransoSpa = "https://www.granso.se/spa/";
export const gransoPass = "https://boka.granso.se/sv/extras/b090659e-699a-43be-8bda-65ce2e7774b3";

function publicPass($) {
  if (!$ || $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== gransoPass ||
      $("h1").length !== 1 || normal($("h1").text()) !== "Dagspa på Gränsö" ||
      !$(".menu-activity").toArray().some(node => $(node).text().includes("Upplevelser utan övernattning"))) return false;
  const docs = $('script[type="application/ld+json"]').toArray().flatMap(node => {
    try { return [JSON.parse($(node).text())]; } catch { return []; }
  });
  const products = docs.filter(x => x?.["@type"] === "Product");
  const businesses = docs.filter(x => x?.["@type"] === "LodgingBusiness");
  return products.length === 1 && products[0].name === "Dagspa på Gränsö" &&
    /under 3 timmar\./u.test(products[0].description ?? "") &&
    businesses.length === 1 && businesses[0].name === "Gränsö Slott Hotell, Spa och Restaurang" &&
    businesses[0].url === gransoPass;
}

function starts(from, to) {
  if (from > to || from < 0 || to > 21) throw Error("Invalid Gränsö day-spa slot bounds");
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

export function parseGransoDaySpa($, venue, source, today, booking) {
  const title = $("h1").filter((_, node) => /^Spa på Gränsö Slott\b/u.test(normal($(node).text())));
  const head = $(".content > h3").filter((_, node) => normal($(node).text()) === "Priser Dagspa");
  if (venue.id !== "granso-slott-spa" || venue.reservationOnly !== true || source.url !== gransoSpa ||
      venue.hoursCalendarUrl !== gransoPass || $("link[rel=canonical]").attr("href") !== gransoSpa ||
      title.length !== 1 || head.length !== 1 || !publicPass(booking)) {
    throw Error("Unverified Gränsö day-spa booking and venue identity");
  }
  const offer = head.parent().clone().find("script,style,template,noscript,[hidden],[aria-hidden=true i]").remove().end();
  if (offer.children("h3").filter((_, node) => normal($(node).text()) === "Priser Dagspa").length !== 1) {
    throw Error("Hidden Gränsö day-spa heading");
  }
  const paragraphs = offer.children("p").toArray();
  const price = normal($(paragraphs[0]).text());
  const slot = $(paragraphs[1]).clone().find("br").replaceWith("\n").end();
  const rows = slot.text().split("\n").map(normal).filter(Boolean);
  const ordinary = rows[1]?.match(/^Söndagar\s*[-–]\s*fredagar varje heltimme mellan (\d{1,2})\s*[-–]\s*(\d{1,2}) i mån av plats\.$/u);
  const saturday = rows[2]?.match(/^Lördagar varje heltimme mellan (\d{1,2})\s*[-–]\s*(\d{1,2}) samt (\d{1,2}) i mån av plats\.$/u);
  if (!price.includes("Dagspa avser 3 timmar") || rows.length !== 3 ||
      rows[0] !== "Bokningsbara tider:" || !ordinary || !saturday) {
    throw Error("Unverified Gränsö day-spa slot rules");
  }
  const weekdayStarts = starts(+ordinary[1], +ordinary[2]);
  const saturdayStarts = starts(+saturday[1], +saturday[2]);
  if (+saturday[3] <= +saturday[2] || +saturday[3] > 21) throw Error("Invalid Gränsö last Saturday slot");
  saturdayStarts.push(+saturday[3]);
  const slots = values => values.map(hour => ({ start: hour * 60, end: (hour + 3) * 60, restricted: true, publicBookable: true }));
  const regular = slots(weekdayStarts), weekend = slots(saturdayStarts);
  const programme = { label: "Dagspa", kind: "swim", poolKind: "leisure" };
  // The documented holiday offers for these dates include lodging and do not
  // establish which ordinary hours remain available to standalone visitors.
  const exceptions = [["2026-12-24", "2026-12-26"], ["2026-12-31", "2027-01-01"]]
    .filter(([, to]) => today <= to).map(([from, to]) => ({ from, to, label: programme.label, kind: programme.kind, unconfirmed: true }));
  return { hours: [makeGroup(programme, [regular, regular, regular, regular, regular, weekend, regular], source)], exceptions };
}
