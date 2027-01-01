import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseSteamPoolClubAdmission, steamPoolClubOfferUrl } from "../scripts/steam-pool-club-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(await readFile(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const id = "steam-hotel-voltage-lounge";
const rule = rules[id][0];
const book = "https://online.bookvisit.com/extras/d6f9c25a-de41-40a1-bf18-b40fa59a473f?channelid=8739994d-d5c9-4599-a9ea-7273c61bab6a&category=Pool+Club+dagsentr%C3%A9";
const page = '<html><head><title>Biljetter &amp; Erbjudanden - Actionpark</title><link rel="canonical" href="' + steamPoolClubOfferUrl + '"></head><body>' +
  '<div class="fusion_builder_column"><p>Fr. 149 kr/person</p><h4>Entrébiljetter</h4></div>' +
  '<div class="fusion_builder_column"><p>Fr. 330 kr/person</p><h4>Entré &amp; Pool Club – paket</h4></div>' +
  '<div class="fusion_builder_column"><p>Fr. 135 kr/person</p><div class="fusion_builder_column_inner"><h4>Dagspa till Steam Hotel</h4>' +
  '<p>Paket inkluderar:<br>-Entré till vår Pool Club<br>-Lån av rock, tofflor och handduk<br>-Tillgång till vårt Power House Gym</p>' +
  '<p>16 år i målsmans sällskap fram till kl. 13:30. Övriga tider: 18 år</p></div>' +
  '<a href="' + book + '">Läs mer &amp; Boka</a></div></body></html>';

test("Kokpunkten's exact Steam day-spa card advertises a starting price for the named package, not other admission", () => {
  const parse = html => parseSteamPoolClubAdmission(html, rule);
  const a = parse(page);
  assert.deepEqual(a.prices, ["Dagspa inklusive gym – från 135 kr/person"]);
  assert.match(a.terms.join(" "), /Power House Gym.*16 år i målsmans sällskap.*inte fast pris/);
  assert.throws(() => parse(page.replace("Fr. 135 kr/person", "135 kr/person")), /starting price/);
  assert.throws(() => parse(page.replace("<p>Fr. 135", "<p hidden>Fr. 135")), /scope/);
  assert.throws(() => parse(page.replace("Tillgång till vårt Power House Gym", "Entré till Actionbadet")), /scope/);
  assert.throws(() => parse(page.replace("16 år i målsmans", "12 år i målsmans")), /scope/);
  assert.throws(() => parse(page.replace("d6f9c25a-de41-40a1-bf18-b40fa59a473f", "unrelated")), /scope/);
  assert.throws(() => parse(page.replace("Dagspa till Steam Hotel", "Annat dagspa")), /card/);
  assert.throws(() => parse(page.replace("Fr. 135 kr/person", "<del>Fr. 135 kr/person</del>")), /starting price/);
  assert.throws(() => parse(page.replace(steamPoolClubOfferUrl, "https://example.test/")), /page/);
  assert.throws(() => parse(page.replace("category=Pool", "session=opaque&category=Pool")), /scope/);
});

test("registered admission attaches only the exact Steam facility, retains scoped live source, and never opens a booking link", async () => {
  const f = {id, sections:[{id, website:"https://www.steamhotel.se/voltage-lounge-spa/day-pass/"}]};
  const wrong = {id:"wrong", sections:[{id}]};
  const calls = [], failures = [];
  const fetchOfficial = async url => { calls.push(url); assert.equal(url,steamPoolClubOfferUrl); return page; };
  const attempt = async (label, run) => { try { return await run(); } catch(error) { failures.push(error.message); } };
  const stamp = "2027-01-01T08:30:00Z";
  await refreshAdmission([f,wrong], rules, new Map(), fetchOfficial, attempt, stamp, "2027-01-01");
  assert.deepEqual(calls, [steamPoolClubOfferUrl]);
  assert.match(failures[0], /Incorrect Steam Hotel/);
  assert.equal(wrong.sections[0].admission, undefined);
  const offers=f.sections[0].admission;
  assert.equal(offers.length,1);
  assert.equal(offers[0].checkedAt,stamp);
  assert.match(offers[0].scope,/Annonserat frånpris.*gym/);
  assert.deepEqual(offers[0].prices,["Dagspa inklusive gym – från 135 kr/person"]);
});
