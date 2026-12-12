import test from "node:test";
import assert from "node:assert/strict";
import { aggregator, buildReport, linkIssues, links, markdown, probe, validGroup } from "../scripts/audit-norway.mjs";

test("Norway audit records redirects and non-images without treating access refusal as a missing venue", async () => {
  const request = async url => url.pathname === "/a"
    ? new Response(null, { status: 301, headers: { location: "/b" } })
    : new Response("html", { headers: { "content-type": "text/html; charset=utf-8" } });
  const result = await probe("https://example.org/a#map", request);
  assert.deepEqual(result.steps.map(s => s.status), [301,200]);
  assert.deepEqual(linkIssues(result, true), ["redirect","non-image response"]);
  assert.deepEqual(linkIssues(result, false), ["redirect"]);
  assert.deepEqual(linkIssues(await probe("https://example.org/", async () => new Response(null, {status:403})), false), ["HTTP 403"]);
  assert.equal((await probe("https://example.org/", async () => new Response(null,
    {status:302, headers: {location:"/"}}))).error, "redirect loop or limit");
  assert.equal(aggregator("https://www.booking.com/"), true);
  assert.equal(aggregator("https://booking.com.example.org/"), false);
});

test("Norway audit accepts unknown and closed days but rejects invalid dates, slots and week lengths", () => {
  const group = { kind:"swim", label:"Public", source:{url:"https://example.org",checkedAt:"2026-12-11T00:00:00Z"},
    week:[null,[],[],[],[],[],[{start:0,end:1440}]] };
  assert.ok(validGroup(group));
  assert.equal(validGroup({...group, validTo:"2026-02-30"}), false);
  assert.equal(validGroup({...group, week:group.week.slice(1)}), false);
  assert.equal(validGroup({...group, week:Array(7).fill([{start:900,end:900}])}), false);
});

test("Norway audit separates directory references, booking-only venues, unknowns and explicit negatives", () => {
  const url = "https://svom.no/svommehaller";
  const facility = { id:"no-one", name:"One", municipalityCode:"0301", municipality:"Oslo", directory:url,
    sections:[{id:"no-one", website:"https://example.org/", sources:{directory:{url}}, reservationOnly:true,
      amenities:{ sauna:{available:false} }, hours:[], pools:[{name:"Pool",length:25}], photos:[]}] };
  const entry = { facility, local:facility, published:facility, refs:links(facility,"live") };
  const checks = Object.fromEntries(entry.refs.map(ref => [ref.url, {steps:[{url:ref.url,status:200,type:"text/html"}]}]));
  const input = {entries:[entry], shared:[], checks, release:"example", checkedAt:"2026-12-12T12:00:00Z"};
  const report = buildReport(input);
  assert.equal(report.summary.aggregators, 0);
  assert.equal(report.summary.noTimetable, 0);
  assert.equal(report.summary.bookingOnlyWithoutTimetable, 1);
  assert.equal(report.summary.missingTemperature, 1);
  assert.equal(report.summary.noPhotos, 1);
  assert.equal(report.summary.noAmenityAnswers, 0);
  assert.ok(!report.municipalities[0].venues[0].sections[0].unknown.includes("sauna"));
  assert.match(markdown(report), /Oslo \(0301\)/u);
  entry.refs.push({url, path:"live.sections[0].website",photo:false});
  assert.equal(buildReport(input).summary.aggregators, 1);
});
