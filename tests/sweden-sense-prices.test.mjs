import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { sensePriceNote, senseSpaVisit } from "../scripts/swedish-sense-prices.mjs";

const business = { "@type":"HealthAndBeautyBusiness", name:"Sense Spa", url:"https://sensespa.se",
  address:{streetAddress:"Skeppsbrogatan 34",addressLocality:"Luleå"},
  containedInPlace:{name:"Clarion Hotel Sense"},
  offers:[
    { name:"Spa-entré för hotellgäster", price:"195", priceCurrency:"SEK", description:"2 timmars spa-upplevelse" },
    { name:"Spa-entré för externgäster, onsdag, torsdag & söndag", price:"395", priceCurrency:"SEK", description:"2 timmars spa-upplevelse" },
    { name:"Spa-entré för externgäster, fredag & lördag", price:"495", priceCurrency:"SEK", description:"2 timmars spa-upplevelse" },
  ] };
const document = (row = business, canonical = "https://sensespa.se/") => load(
  '<link rel="canonical" href="' + canonical + '"><script type="application/ld+json">' + JSON.stringify(row) + '</script>');
test("Sense derives only the two exact outside-guest packages, not hotel rates or admission hours",()=>{
  const text = "Publicerad entré för externa gäster: onsdag, torsdag och söndag 395 kr; fredag och lördag 495 kr.";
  const venue={ visit:{ notes:["Förboka."],links:[] } };
  assert.equal(sensePriceNote(document()),text);
  const known=senseSpaVisit(venue,undefined,document());
  assert.deepEqual(known,{ notes:["Förboka.",text],links:[] });
  assert.deepEqual(senseSpaVisit(venue,{visit:known},undefined),known);
  assert.deepEqual(senseSpaVisit(venue,{visit:known},document({...business,name:"Sense"})),venue.visit);
  assert.equal(sensePriceNote(document(business,"https://schema.org/")),undefined);
  assert.equal(sensePriceNote(document({...business,offers:business.offers.slice(0,2)})),undefined);
  assert.equal(sensePriceNote(document({...business,offers:[...business.offers,business.offers[1]]})),undefined);
});
test("Sense hotel-guest rates stay separate and fail independently of public tickets", () => {
  const hotel = [
    { name:"Spa-entré för hotellgäster, onsdag, torsdag & söndag", price:"195", priceCurrency:"SEK", description:"2 timmars spa-upplevelse" },
    { name:"Spa-entré för hotellgäster, fredag & lördag", price:"295", priceCurrency:"SEK", description:"2 timmars spa-upplevelse" },
  ];
  const hotelNote = "Publicerad entré för hotellgäster: onsdag, torsdag och söndag 195 kr; fredag och lördag 295 kr.";
  const publicNote = "Publicerad entré för externa gäster: onsdag, torsdag och söndag 395 kr; fredag och lördag 495 kr.";
  const venue = { visit: { notes: ["Förboka."], links: [] } };
  const page = offers => document({ ...business, offers });
  const all = [...business.offers, ...hotel];
  const known = senseSpaVisit(venue, undefined, page(all));
  assert.deepEqual(known.notes, ["Förboka.", publicNote, hotelNote]);
  assert.deepEqual(senseSpaVisit(venue, { visit: known }, undefined), known);
  assert.deepEqual(senseSpaVisit(venue, { visit: known }, page([...all, hotel[0]])).notes, ["Förboka.", publicNote]);
  assert.deepEqual(senseSpaVisit(venue, { visit: known }, page(hotel)).notes, ["Förboka.", hotelNote]);
  assert.deepEqual(senseSpaVisit(venue, { visit: known }, page(business.offers)).notes, ["Förboka.", publicNote]);
});
