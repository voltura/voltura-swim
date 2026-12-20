import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { aquaFamilyPolicy, aquaFamilyBooking, parseAquaFamily } from "../scripts/swedish-family-booking.mjs";

const source = { url: aquaFamilyPolicy, checkedAt: "2026-12-12T17:57:44.089Z" };
const venue = { id:"vattenkompaniet-goteborg", hoursCalendarUrl:aquaFamilyBooking, reservationOnly:true };
const policy = '<link rel="canonical" href="' + aquaFamilyPolicy + '"><main><div class="et_pb_text_inner">' +
  '<p>Välkommen till Öppet Bad på Vattenkompaniet – med härlig badtid utanför simlektionerna, arrangerad av Aqua Barn.</p>' +
  '<p>Minst en vuxen per barn i vattnet krävs.</p><a href="' + aquaFamilyBooking + '">Boka</a></div></main>';
const headings = '<div class="container text-center"><h1>Välj bassäng</h1><p>Öppet Bad</p></div>';
const row = (id, clock, capacity = 16) => '<li><div data-toggle="collapse" data-target="#activity-id-' + id + '">' +
  '<div><div class="font-weight-bold">14 december 2026</div><div class="font-size-sm">Måndag ' + clock + '</div></div>' +
  '<div><span class="badge">' + capacity + ' kvar</span><span title="Pris">100/90 kr</span></div></div>' +
  '<div class="collapse" id="activity-id-' + id + '"><div class="js-collapse-outside"><dl><dt>Platser kvar</dt><dd>' +
  capacity + ' kvar</dd><dt>Pris (vuxen)</dt><dd>100 kr</dd><dt>Pris (barn)</dt><dd>90 kr</dd></dl>' +
  '<div class="alert alert-info">För att boka en aktivitet behöver du registrera dig som kund.<br>' +
  '<a href="https://boka.aquabarn.se/bli-kund">Bli kund</a> eller <a href="https://boka.aquabarn.se/logga-in">Logga in</a>.</div></div></div></li>';
const card = (name, rows) => '<div class="card"><div class="card-header"><h3>' + name +
  '</h3><p>Banehagsgatan 10, 414 51, Göteborg</p></div><ul id="activities">'+ rows + '</ul></div>';
const a = card("Vattenkompaniet VA - Aquabassängen, varmbassäng", row(1,"10:00 - 11:00"));
const b = card("Vattenkompaniet VK - Kupolbassängen, varmbassäng",
  row(2,"10:00 - 11:00")+row(3,"11:00 - 11:30")+row(4,"12:00 - 13:00",0));
const replay = (html = headings+a+b, rules = policy, today = "2026-12-12") =>
  parseAquaFamily(load(rules), venue, source, today, load(html));
test("Aqua Barn family slots match exact two basin cards and deduplicate only identical advertised sessions",()=>{
  const output = replay();
  assert.equal(output.hoursSource.url,aquaFamilyBooking);
  assert.equal(output.hours.length,1);
  const group=output.hours[0];
  assert(group.facilityOnly && group.bookingSlots);
  assert.equal(group.validFrom,"2026-12-14");
  assert.equal(group.validTo,"2026-12-14");
  assert.deepEqual(group.week[0],[{start:600,end:660,restricted:true,publicBookable:true},{start:660,end:690,restricted:true,publicBookable:true}]);
  assert(group.week.slice(1).every(x=>x===null));
  assert.deepEqual(replay(undefined,undefined,"2026-12-15").hours,[]);
});
test("Aqua Barn missing venue, family policy, local date, available seats or anonymous booking fails closed",()=>{
  for (const html of [headings+a, headings+a+b.replace("414 51","444 44"), headings+a+b.replace("100/90 kr","1/9 kr"),
    headings+a+b.replace("Måndag","Tisdag"), headings+a+b.replace("/bli-kund","/invite"), headings+a+b.replace("16 kvar","Fullbokat"),
    headings+a+b.replace("#activity-id-2","#activity-id-3"), headings+a+b.replace("<li>","<li hidden>")]) {
    assert.throws(()=>replay(html), /Unverified Vattenkompaniet/u);
  }
  assert.throws(()=>replay(undefined,policy.replace("i vattnet krävs","i vattnet rekommenderas")),/Unverified Vattenkompaniet/u);
});

test("A larger Aqua Barn season preserves the near-term horizon and still verifies every row",()=>{
  const later = (id) => row(id,"10:00 - 11:00").replace("14 december 2026","25 mars 2027").replace("Måndag","Torsdag");
  const kupol = name => card("Vattenkompaniet VK - Kupolbassängen, varmbassäng", name);
  const extended = Array.from({length:184},(_,i)=>later(i+100)).join("");
  const longEdition = headings+a+kupol(row(2,"11:00 - 11:30")+extended);
  assert.deepEqual(replay(longEdition), replay(headings+a+b));
  assert.throws(()=>replay(longEdition.replace("25 mars 2027","26 mars 2027")), /Unverified Vattenkompaniet/u);
  const tooLarge = Array.from({length:513},(_,i)=>later(i+1000)).join("");
  assert.throws(()=>replay(headings+a+kupol(tooLarge)), /Unverified Vattenkompaniet/u);
});
