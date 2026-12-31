import assert from "node:assert/strict";
import test from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const adal = venues.find(v => v.id === "adalshallen-simhall");
const bollsta = venues.find(v => v.id === "bollstahallen-simhall");
const rows = items => "<table>" + items.map(([name, value]) => "<tr><td>" + name + "</td><td>" + value + "</td></tr>").join("") + "</table>";
const ordinary = rows(["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(day => [day, "12.00-19.30"]));
const heading = "<h3>Avvikande Öppettider Jul och Nyår</h3>";
const adalDates = [["23/12","09.00-15.30"],["24/12 - 26/12","Stängt"],["30/12","09.00-15.30"],
  ["31/12","Stängt"],["Trettondagsafton 5/1","06.00-15.30"],["Trettondagen 6/1","Stängt"]];
const bollstaDates = [["23/12 - 31/12","Stängt"],["1/1","Stängt"],["5/1","12.00-14.30"],["6/1","Stängt"]];
const portlet = html => '<div class="sv-text-portlet">' + html + '</div>';
function page(venue, dates) {
  const title = "<h2>Öppettider simhallen</h2>";
  const holiday = heading + rows(dates);
  return '<link rel="canonical" href="' + new URL(venue.url).pathname + '"><main><h1>' + venue.name + '</h1>' +
    (venue === adal ? portlet(holiday + title + ordinary) : portlet(title + holiday) + portlet(ordinary)) +
    portlet("<h2>Öppettider kassan</h2>") + portlet(ordinary) +
    '<section>' + portlet(heading + rows([["23/12", "05.00-20.30"],["5/1", "05.00-20.30"]]) +
      "<h2>Öppettider styrketräningen</h2>") + portlet(ordinary) + "</section>" +
    '<footer>Uppdaterad: <time datetime="2026-12-18T10:17:55+01:00">2026-12-18</time></footer></main>';
}
const parse = (venue, html, today = "2026-12-20") => parseRegistered(venue, html, html, today, today + "T13:00:00Z").sections[0];
const on = (section, kind, date) => section.exceptions.find(r => r.kind === kind && r.from === date);

test("Kramfors scopes the new Christmas tables to each pool, not the gym or cashier", () => {
  const a = parse(adal, page(adal, adalDates)), b = parse(bollsta, page(bollsta, bollstaDates));
  assert.equal(a.exceptions.filter(r => r.kind === "swim").length, 8);
  assert.equal(b.exceptions.filter(r => r.kind === "swim").length, 12);
  for (const date of ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-06"]) {
    assert.deepEqual(on(a, "swim", date).intervals, []);
    assert.deepEqual(on(b, "swim", date).intervals, []);
  }
  assert.deepEqual(on(a, "swim", "2026-12-23").intervals, [{ start: 540, end: 930 }]);
  assert.deepEqual(on(b, "swim", "2026-12-23").intervals, []);
  assert.deepEqual(on(b, "swim", "2027-01-05").intervals, [{ start: 720, end: 870 }]);
  assert.equal(on(b, "entry", "2027-01-05").unconfirmed, true);
  assert.ok(b.exceptions.every(rule => rule.kind !== "gym"));
  assert.equal(parse(bollsta, page(bollsta, bollstaDates), "2027-01-07").exceptions.length, 0);
});

test("Kramfors rejects incomplete, wrong-venue and ambiguous holiday evidence rather than replacing hours", () => {
  assert.throws(() => parse(adal, page(adal, adalDates.slice(0, -1))), /Incomplete Kramfors pool holiday/u);
  assert.throws(() => parse(adal, page(adal, adalDates).replace(new URL(adal.url).pathname, new URL(bollsta.url).pathname)), /Unverified Kramfors/u);
  assert.throws(() => parse(bollsta, page(bollsta, [...bollstaDates, bollstaDates[0]])), /Overlapping Kramfors/u);
  assert.throws(() => parse(adal, page(adal, adalDates).replace(heading + rows(adalDates), "")), /Missing Kramfors pool holiday/u);
});

test("Ådalshallen's 30 December publication explicitly closes January 1 without mistaking the gym table for pool evidence",()=>{
  const updated=page(adal,[...adalDates,["1/1","Stängt"]]).replaceAll("2026-12-18","2026-12-30");
  const section=parse(adal,updated,"2026-12-31");
  assert.deepEqual(on(section,"swim","2027-01-01").intervals,[]);
  assert.equal(on(section,"entry","2027-01-01").unconfirmed,true);
  assert.throws(()=>parse(adal,page(adal,adalDates).replaceAll("2026-12-18","2026-12-30"),"2026-12-31"),/Incomplete Kramfors/u);
});
