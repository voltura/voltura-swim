import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fetchArcticAvailability, finnishBookingTickets } from "../scripts/fi-booking-tickets.mjs";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { saunaDocument } from "../scripts/fi-sauna-hours.mjs";
import { visitorSaunaHours } from "../scripts/fi-sauna-visitor-hours.mjs";
import { apparaEntryDays, arcticSaunaHours, arcticSaunaReview } from "../scripts/fi-booking-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const [appara, arctic] = finnishBookingTickets;
const at = "2026-12-30T14:30:00.000Z";
const next = "2026-12-31T02:30:00.000Z";

// The reader fingerprints complete descriptions. Keep the actual fingerprints
// and the relevant product facts without copying the operator's whole article.
const variant = (kind, cents) => ({
  name: "Kertalippu " + kind + " (yleinen vuoro)", unitCost: cents, startingPrice: cents, currency: "EUR",
  isAvailable: true, forSale: true, showStartingPrice: false, reservableResourceLimit: { simultaneouslyReservationAmount: 12 },
});
const lake = checkedAt => ({
  checkedAt,
  operator: "fe1daf061c54e6bd79b1121f964e3f33a5faa57edf40f1f7b71a1c0abc47571f",
  digest: "d480327a8c6a8c2f8812ab580a34f49b5c4cbece86e85ab7a79c7127bec9d159",
  variants: [variant("aikuinen", 990), variant("lapsi", 690), { name: "Yksityinen vuoro", unitCost: 500 }],
});

function sauna(checkedAt,iso="2027-01-03"){
  const d=new Date(iso),rate=1252798,money=amount=>({amount,currency:"EUR"});
  return {checkedAt,operator:"731a04b88e296ccd83091ab3b33e149f76a0b6b71210f23a10e51a42e9de0e14",
    activity:{id:240249,actualId:240249,title:" Arctic Sauna World",vendor:{id:2513,title:"Harriniva Hotels & Safaris"},
      privateActivity:false,bookingType:"DATE_AND_TIME",minAge:0,duration:2,durationType:"HOURS",defaultRateId:rate,rates:[{id:rate}],
      pricingCategories:[{id:176639,title:"Adults",defaultCategory:true,minAge:12,maxAge:0},{id:15981,title:"Children",defaultCategory:false,minAge:4,maxAge:11}],
      nextDefaultPrice:45,nextDefaultPriceMoney:money(45)},
    calendar:{year:d.getUTCFullYear(),month:d.getUTCMonth()+1,rateInfos:[{rateId:rate,available:true}],weeks:[{days:[{
      dateObj:d.valueOf(),activityAvailabilityStatus:"AVAILABLE",totalPriceByRate:[{rateId:rate,price:"€72.00",priceDetails:money(72),
        originalPrice:"€72.00",hasDiscount:false,additionalItemsPriceDetails:money(0),priceByPricingCategory:[
          {pricingCategoryId:176639,categoryPrice:"€45.00",categoryTotalPrice:"€45.00"},
          {pricingCategoryId:15981,categoryPrice:"€27.00",categoryTotalPrice:"€27.00"},
        ]}],availabilities:[{closed:false,availabilityCount:4,activityAvailability:{activityId:240249,availabilityStatus:"AVAILABLE",
          minParticipants:1,minParticipantsToBookNow:1,ratesAvailable:[rate]}}],
    }]}]},
  };
}

function fixture(item) {
  const section = {
    id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment,
    reservationOnly: item.reservationOnly, booking: item.previousBooking ? [structuredClone(item.previousBooking)] : [],
    admission: item.offers.map(row => ({ ...structuredClone(row), url: item.previousUrl, checkedAt: "2026-12-12T00:00:00Z" })),
  };
  const facility = { id: item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
  const [page] = finnishTicketPages("fi", facility, at, true);
  assert.equal(page.item, item);
  return { page, section, facility };
}

test("booking prices require new evidence on every run, including the first publication", () => {
  for (const [item, proof, prices] of [
    [appara, lake, ["Aikuinen 9,90 €", "Alle 16-vuotias 6,90 €"]],
    [arctic, sauna, ["12 vuotta täyttänyt 45 €", "4–11-vuotias 27 €", "Alle 4-vuotiaat maksutta"]],
  ]) {
    const { page, section, facility } = fixture(item);
    const before = structuredClone(section);
    assert.equal(applyReviewedFinnishTickets({ market: "fi", facilities: [facility] }, at), false);
    assert.throws(() => applyFinnishTicketPage(page, section, "<title>Loading</title>", at));
    assert.deepEqual(section, before);
    for (const checkedAt of [at, next]) {
      assert.equal(applyFinnishTicketPage(page, section, proof(checkedAt), checkedAt), true);
      assert.equal(section.admission[0].checkedAt, checkedAt);
      assert.equal(section.admission[0].url, item.url);
      assert.deepEqual(section.admission[0].prices, prices);
      assert.equal(applyFinnishTicketPage(page, section, proof(checkedAt), checkedAt), false);
    }
    const refreshed = structuredClone(section);
    assert.throws(() => applyFinnishTicketPage(page, section, proof(at), next));
    assert.deepEqual(section, refreshed);
    if (item === appara) assert.deepEqual(section.booking, [{ ...item.previousBooking, url: item.url }]);
    else assert.match(section.admission[0].title, /Esimerkki/u);
  }
});

test("Appara requires the public EUR variants, the complete article and the exact old booking link", () => {
  const { page, section } = fixture(appara);
  const before = structuredClone(section);
  for (const modify of [
    p => { p.digest = "edited"; }, p => { p.operator = "different schedule"; },
    p => { p.variants[0].unitCost = 890; }, p => { p.variants[1].currency = "USD"; },
    p => { p.variants[0].forSale = false; }, p => { p.variants[1].isAvailable = false; },
    p => { p.variants[0].showStartingPrice = true; }, p => { p.variants[0].reservableResourceLimit.simultaneouslyReservationAmount = 10; },
    p => { p.variants.push(p.variants[0]); }, p => { p.variants.splice(0, 1); },
  ]) {
    const proof = lake(at);
    modify(proof);
    assert.throws(() => applyFinnishTicketPage(page, section, proof, at));
    assert.deepEqual(section, before);
  }
  section.booking[0].title = "Separate programme";
  applyFinnishTicketPage(page, section, lake(at), at);
  assert.equal(section.booking[0].url, appara.previousBooking.url);
  const other = fixture(appara).section;
  other.sources = { booking: { url: appara.previousBooking.url, checkedAt: next } };
  applyFinnishTicketPage(page, other, lake(at), at);
  assert.equal(other.booking[0].url, appara.previousBooking.url);
});

test("Arctic requires a complete named two-person quote, matching calendar, date and total", () => {
  const proof = sauna(at);
  assert.equal(arctic.verify(proof, at), true);
  for(const mutate of [
    p=>p.activity.pricingCategories[0].minAge=13,
    p=>p.activity.pricingCategories[1].maxAge=12,
    p=>p.activity.title="Arctic package",
    p=>p.activity.vendor.id=0,
    p=>p.activity.duration=3,
    p=>p.calendar.rateInfos[0].available=false,
    p=>p.calendar.weeks[0].days[0].totalPriceByRate[0].priceByPricingCategory[0].categoryTotalPrice="€90.00",
    p=>p.calendar.weeks[0].days[0].totalPriceByRate[0].priceByPricingCategory[1].categoryPrice="€17.00",
    p=>p.calendar.weeks[0].days[0].totalPriceByRate[0].priceDetails.currency="USD",
    p=>p.calendar.weeks[0].days[0].totalPriceByRate[0].additionalItemsPriceDetails.amount=2,
    p=>p.calendar.weeks[0].days[0].availabilities[0].availabilityCount=1,
    p=>p.calendar.weeks[0].days[0].availabilities[0].closed=true,
    p=>p.calendar.weeks[0].days.push(structuredClone(p.calendar.weeks[0].days[0])),
    p=>p.operator="new season",
  ]){
    const changed=structuredClone(proof);mutate(changed);
    assert.equal(arctic.verify(changed,at),false);
  }
});

test("Arctic quotes stay within 14 Helsinki dates, through the year boundary and the end of the season", () => {
  const valid = (time, date) => arctic.verify(sauna(time, date), time);
  assert.equal(valid(at, "2026-12-29"), false);
  assert.equal(valid(at, "2026-12-31"), false);
  assert.equal(valid(at, "2027-01-01"), true);
  assert.equal(valid("2026-12-30T22:00:00Z", "2027-01-01"), false);
  assert.equal(valid(at, "2027-01-13"), true);
  assert.equal(valid(at, "2027-01-14"), false);
  assert.equal(valid("2027-02-14T20:00:00Z", "2027-02-28"), true);
  assert.equal(valid("2027-03-26T21:59:59Z", "2027-03-30"), true);
  assert.equal(valid("2027-04-08T21:00:00Z", "2027-04-11"), true);
  assert.equal(valid("2027-04-08T21:00:00Z", "2027-04-12"), false);
  assert.equal(valid("2027-04-09T21:00:00Z", "2027-04-11"), false);
  assert.equal(valid("invalid", "2027-01-01"), false);
  assert.equal(finnishTicketPages("fi", fixture(arctic).facility, "2027-04-10T21:00:00Z", true).length, 0);
});

test("wrong pages and disabled network access do not trigger product requests", async () => {
  const app = "<title>Liikuttajat</title><app-root></app-root>";
  const widget = '<title>Arctic Sauna World</title><div id="root">Loading booking engine...</div>';
  for (const [item, html] of [[appara, app], [arctic, widget]]) {
    let calls = 0;
    const context = { url: item.url, html, checkedAt: at, canStartSource: () => true, fetchImpl: globalThis.fetch,
      ordinaryDownload: true, readPage: async () => { calls++; return "Wrong operator"; } };
    for (const change of [
      { url: item.url + "?other" }, { ordinaryDownload: false }, { canStartSource: () => false },
      { html: "<title>Closed</title>" }, { html: html + "<p>Other product</p>" },
      { checkedAt: "2025-12-30T14:00:00Z" }, { html: html + '<meta http-equiv="refresh" content="0">' },
    ]) await assert.rejects(item.read({ ...context, ...change }));
    if (item === arctic) {
      await assert.rejects(item.read({ ...context, fetchImpl: null }));
      await assert.rejects(item.read({ ...context, checkedAt: "2027-04-12T00:00:00Z" }));
    }
    assert.equal(calls, 0);
    await assert.rejects(item.read(context));
    assert.equal(calls, 1);
  }
  for (const [url, type, status] of [
    [appara.website, "text/html", 302], [appara.website, "application/json", 200],
    [appara.website + "other", "text/html", 200],
  ]) {
    const fetchImpl = async target => {
      assert.equal(target, appara.website);
      const response = new Response("No active product", { status, headers: { "content-type": type } });
      Object.defineProperty(response, "url", { value: url });
      return response;
    };
    await assert.rejects(appara.read({ url: appara.url, html: app, checkedAt: at, ordinaryDownload: true,
      canStartSource: () => true, fetchImpl }), /Unexpected response/u);
  }
});

test("the Arctic reader uses only one product GET and the reviewed pair availability POST",async()=>{
  const proof=sauna(at),calls=[];
  const fetchImpl=async(url,options)=>{
    calls.push({url,method:options.method??"GET",body:options.body});
    const response=new Response(JSON.stringify(options.method==="POST"?{calendar:proof.calendar}:{activity:proof.activity}),
      {headers:{"content-type":"application/json"}});
    Object.defineProperty(response,"url",{value:url});return response;
  };
  const result=await fetchArcticAvailability(at,fetchImpl,()=>true);
  assert.equal(arctic.verify(result,at),true);
  assert.deepEqual(calls,[
    {url:"https://widgets.bokun.io/widgets/8e257c5b-fc54-4242-a659-5a51941d9ba8/activity/240249?availabilityRequired=true&currency=EUR&lang=EN",method:"GET",body:undefined},
    {url:"https://widgets.bokun.io/widgets/8e257c5b-fc54-4242-a659-5a51941d9ba8/activity/240249/2027/1?currency=EUR&lang=EN",method:"POST",
      body:'{"pricingCategories":[{"id":176639,"quantity":1},{"id":15981,"quantity":1}]}'},
  ]);
  await assert.rejects(fetchArcticAvailability(at,()=>assert.fail("no request"),()=>false));
  let attempts=0;
  await assert.rejects(fetchArcticAvailability(at,async url=>{
    attempts++;const response=new Response(null,{status:302,headers:{location:"https://example.org"}});
    Object.defineProperty(response,"url",{value:url});return response;
  },()=>true));
  assert.equal(attempts,1);
});
test("Live Arctic Sauna World price is itemized without browser or cart",{
  skip:process.env.VOLTURA_LIVE_FI_ARCTIC_WORLD_PRICE!=="1",
},async()=>{
  const checkedAt=new Date().toISOString(),html=await fetchNordicSource(arctic.url,{retries:0});let calls=0;
  const proof=await arctic.read({url:arctic.url,html,checkedAt,ordinaryDownload:true,canStartSource:()=>true,
    fetchImpl:async(u,o)=>{calls++;return fetch(u,o);},readPage:u=>fetchNordicSource(u,{retries:0})});
  assert.equal(arctic.verify(proof,checkedAt),true);assert.ok(calls>=2&&calls<=3);
});

test("the winter programme requires the Arctic operator profile and resort season, with no inferred last entry", () => {
  const review = arcticSaunaReview;
  assert.equal(finnishPools.find(x => x.id === review.id), arcticSaunaHours);
  const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const facility = seed.facilities.find(f => f.id === review.id);
  const section = facility.sections[0];
  assert.ok(arcticSaunaHours.matches(facility, section));
  assert.equal(arcticSaunaHours.matches({ ...facility, operator: "Other" }, section), false);
  const title = "Arctic Sauna World | Muonio (@arcticsaunaworld) • Instagram photos and videos";
  const profile = '<title>' + title + '</title><link rel="canonical" href="' + review.url + '">' +
    '<meta property="og:url" content="' + review.url + '"><meta property="og:type" content="profile">' +
    '<meta property="og:title" content="' + title + '"><meta name="description" content="1 Followers, 2 Following, 3 Posts - ' +
    'Arctic Sauna World | Muonio (@arcticsaunaworld) on Instagram: &quot;🇫🇮 Experience Finnish sauna in Lapland ' +
    '🔥 Unique lakeside saunas 📍Muonio 🕒 Open every day 15:00-22:00 ↓ Book your sauna experience&quot;">';
  const resort = "<title>Arctic Sauna World</title><main>Winter 28.11.2026–11.4.2027</main>";
  const entry = visitorSaunaHours({ ...review, supplement: { ...review.supplement, proof: saunaDocument(resort).digest } });
  const parse = (main = profile, extra = resort, checkedAt = at) =>
    entry.parse(main, { url: review.url, checkedAt }, review.id, extra);
  const result = parse();
  assert.ok(entry.ownsPrevious(section, result, at));
  assert.equal(entry.ownsPrevious({ ...section, exceptions: [{ from: "2027-02-01" }] }, result, at), false);
  const [sauna, entryTime] = result.hours;
  assert.equal(sauna.facilityOnly, true);
  assert.equal(sauna.validTo, "2027-04-11");
  assert.deepEqual(sauna.week, Array(7).fill([{ start: 900, end: 1320 }]));
  assert.deepEqual(entryTime.week, Array(7).fill(null));
  for (const date of ["2026-12-31", "2027-01-01", "2027-03-08", "2027-03-14", "2027-04-11"]) {
    assert.ok(result.exceptions.some(x => x.from === date && x.unconfirmed), date);
  }
  assert.throws(() => parse(profile.replace("15:00", "16:00")));
  assert.throws(() => parse(profile.replace("every day", "Friday only")));
  assert.throws(() => parse(profile, resort.replace("11.4.", "12.4.")));
  assert.throws(() => parse(profile, resort, "2027-04-11T21:00:00.000Z"));
});

test("Appara's booking-only entry days cannot replace a timetable with public clock times or changed access", () => {
  const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const facility = seed.facilities.find(f => f.id === appara.section);
  const section = facility.sections[0];
  const current = finnishPools.find(x => x.id === appara.section);
  assert.equal(typeof current.readPages, "function");
  const entry = apparaEntryDays;
  assert.ok(entry.matches(facility, section));
  assert.equal(entry.matches(facility, { ...section, reservationOnly: false }), false);
  assert.equal(entry.matches(facility, { ...section, address: "Other" }), false);
  assert.equal(entry.matches(facility, { ...section, sources: { ...section.sources, hoursExceptions: {} } }), false);
  const replacement = { hours: [], exceptions: [] };
  assert.ok(entry.ownsPrevious(section, replacement, at));
  assert.ok(entry.ownsPrevious({ ...section, hours: [], exceptions: [] }, replacement, at));
  assert.equal(entry.ownsPrevious({ ...section, hours: [{ kind: "swim", week: Array(7).fill([{ start: 600, end: 900 }]) }] },
    replacement, at), false);
  assert.throws(() => entry.parse("<title>Appara</title><p>Closed</p>", { url: entry.url, checkedAt: at }, entry.id));
});

test("the exact older seed tariff migrates without weakening the Appara edit guard", () => {
  const { page, section } = fixture(appara);
  const old = { ...structuredClone(appara.seedOffers[0]), checkedAt: "2026-12-12T04:57:40.000Z", url: appara.previousUrl };
  section.admission = [structuredClone(old)];
  section.admission[0].terms.push("Different offer");
  assert.equal(applyFinnishTicketPage(page, section, lake(at), at), false);
  assert.deepEqual(section.booking, [appara.previousBooking]);
  section.admission = [old];
  assert.equal(applyFinnishTicketPage(page, section, lake(at), at), true);
  assert.equal(section.admission[0].url, appara.url);
  assert.equal(section.booking[0].url, appara.url);
});
