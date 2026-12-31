import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const website = "https://invisibleforestlodge.com/fi/kylpyla";
const booking = "https://invisibleforestlodge.com/spa-booking?item=experience-937890";
const widget = "https://widgets.bokun.io/online-sales/31f58064-cb0a-4e8c-907e-87475b53fa0d/experience/937890";
const api = "https://widgets.bokun.io/widgets/31f58064-cb0a-4e8c-907e-87475b53fa0d/activity/937890";
const operatorProof = "99aeb27beba82fe6f6765da90efeb30225c008fdb2da3e7f42cc143f77ae1b2d";
const bookingProof = "c5493e690830a0e1a9297102e2ffe24e09c4321cd6df585a25d47626596ab660";
const checkedAt = "2026-12-31T15:10:00.000Z";
const through = "2027-03-15";
const localDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" });
const amount = value => value?.amount === 125 && value.currency === "EUR";
const rate = 1808479, category = 791240;

function sample(checked) {
  const ms = Date.parse(checked);
  if (!(ms >= Date.parse(checkedAt))) return [];
  const start = Date.parse(localDay.format(ms));
  return Array.from({ length: 13 }, (_, i) => new Date(start + (i + 2) * 86400000))
    .filter(date => date.toISOString().slice(0, 10) <= through);
}

export function verifyArcticForestQuote(proof, checked) {
  const dates = sample(checked);
  if (!dates.length || proof?.checkedAt !== checked || proof.operator !== operatorProof || proof.booking !== bookingProof) return false;
  const { activity: a, calendar: c } = proof;
  if (!a || !c || a.id !== 937890 || a.actualId !== 937890 || a.title !== "Arctic Spa Experience" ||
      a.vendor?.id !== 97733 || a.vendor.title !== "Invisible Forest Lodge & Spa" ||
      a.privateActivity !== false || a.bookingType !== "DATE_AND_TIME" || a.minAge !== 14 || a.duration !== 2 || a.durationType !== "HOURS" ||
      a.defaultRateId !== rate || a.rates?.length !== 1 || a.rates[0].id !== rate ||
      a.pricingCategories?.length !== 1 || a.pricingCategories[0].id !== category || a.pricingCategories[0].title !== "Adults" ||
      a.pricingCategories[0].defaultCategory !== true || a.nextDefaultPrice !== 125 || !amount(a.nextDefaultPriceMoney) ||
      c.rateInfos?.length !== 1 || c.rateInfos[0].available !== true || c.rateInfos[0].rateId !== rate || !Array.isArray(c.weeks)) return false;
  // The anonymous calendar displays one participant’s price. Require a real
  // bookable date in the next two weeks, matching the same product and rate.
  const allowed = new Set(dates.filter(d => d.getUTCFullYear() === c.year && d.getUTCMonth() + 1 === c.month).map(d => d.valueOf()));
  const days = c.weeks.flatMap(w => w?.days ?? []);
  return days.some(d => {
    if (!d || !allowed.has(d.dateObj) || days.filter(x => x?.dateObj === d.dateObj).length !== 1 ||
        d.activityAvailabilityStatus !== "AVAILABLE" || d.totalPriceByRate?.length !== 1 || !Array.isArray(d.availabilities)) return false;
    const p = d.totalPriceByRate[0];
    return p.rateId === rate && p.price === "€125.00" && amount(p.priceDetails) && p.hasDiscount === false &&
      p.additionalItemsPriceDetails?.amount === 0 && p.additionalItemsPriceDetails.currency === "EUR" && p.priceByPricingCategory?.length === 1 &&
      p.priceByPricingCategory[0].pricingCategoryId === category && p.priceByPricingCategory[0].categoryPrice === "€125.00" &&
      p.priceByPricingCategory[0].categoryTotalPrice === "€125.00" && d.availabilities.some(v => {
        const x = v.activityAvailability;
        return v.closed === false && v.availabilityCount > 0 && x?.activityId === 937890 && x.availabilityStatus === "AVAILABLE" &&
          x.minParticipants === 1 && x.minParticipantsToBookNow === 1 && x.ratesAvailable?.includes(rate);
      });
  });
}

async function json(url, options, fetchImpl) {
  const result = await fetchSourceResponse(url, { ...options, signal: AbortSignal.timeout(6000), headers: {
    "User-Agent": "VolturaSwim/1.0 (+https://swim.voltura.se)", ...options.headers,
  } }, (target, init) => {
    if (target.href !== url) throw Error("Unexpected Arctic Forest Spa API redirect");
    return fetchImpl(target.href, init);
  });
  if (result.status !== 200 || result.url !== url || result.headers.has("refresh") ||
      result.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    await result.body?.cancel(); throw Error("Unexpected Arctic Forest Spa API response");
  }
  return JSON.parse(await readSourceResponse(result, "text"));
}

async function read({ url, html, checkedAt: checked, ordinaryDownload, canStartSource, readPage, fetchImpl }) {
  const dates = sample(checked);
  if (url !== website || !ordinaryDownload || !dates.length || !canStartSource() || typeof readPage !== "function" ||
      typeof html !== "string" || html.length > 2000000) throw Error("Unexpected Arctic Forest Spa admission request");
  const operator = nordicPageFingerprint(html, website).digest;
  const $ = load(html);
  if (operator !== operatorProof || $('a[href="/spa-booking?item=experience-937890"]').length !== 1) throw Error("Arctic Forest Spa product changed");
  const bookingHtml = await readPage(booking);
  const bp = nordicPageFingerprint(bookingHtml, booking).digest;
  const $$ = load(bookingHtml);
  if (bp !== bookingProof || $$('div[data-ifl-bokun-booking][data-src="' + widget + '?lang=en' + '"]').length !== 1 || !canStartSource())
    throw Error("Arctic Forest Spa booking link changed");
  const {activity} = await json(api + "?availabilityRequired=true&currency=EUR&lang=EN", {}, fetchImpl);
  // This is the widget’s public availability request, not checkout,
  // shopping-cart creation, a reservation or a customer-data request.
  const month = dates[0];
  if (!canStartSource()) throw Error("Arctic Forest Spa review deadline reached");
  const {calendar} = await json(api + "/" + month.getUTCFullYear() + "/" + (month.getUTCMonth()+1) + "?currency=EUR&lang=EN", {
    method: "POST", headers: { "content-type": "application/json" }, body: '{"pricingCategories":[{"id":791240,"quantity":1}]}',
  }, fetchImpl);
  return { checkedAt: checked, operator, booking: bp, activity, calendar };
}

export const arcticForestSpaTicket = {
  section: "fi-arctic-forest-spa-rovaniemi", owner: "Arctic Forest Spa", operator: "Invisible Forest Lodge", code: "698",
  name: "Arctic Forest Spa", website, address: "Ketavaarantie 21, 96900 Rovaniemi", environment: "mixed", reservationOnly: true,
  url: website, checkedAt, through, read, verify: verifyArcticForestQuote, initialAdmission: [], offers: [],
  updated: [{ title: "Arctic Spa Experience – esimerkkihinta (2 h)", prices: ["1 henkilö (14 vuotta täyttänyt) 125 €"],
    terms: ["Tarkistettu vapaan lähiajan vuoron yhden henkilön hinta. Tarkista oman vuorosi hinta ja saatavuus varauskalenterista.",
      "Talvikaudella 1.11.–15.3. vain 14 vuotta täyttäneille. Pyyhe, kylpytakki ja tossut sisältyvät; oma uima-asu tarvitaan."] }],
};
