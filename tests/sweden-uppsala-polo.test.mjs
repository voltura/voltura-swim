import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { uppsalaPoloNotice } from "../scripts/uppsala-polo-notice.mjs";

const url = "https://www.uppsala.se/kultur-idrott-fritid/plats/simhallar-och-badhus/uppsala-simarena/arkiv-till-aktuellt/aktuelltposter/simning-utan-banlinor-i-50-metersbassangen-sondag-20-december/";
const exact = `<head><meta property="og:url" content="${url}"></head><main>
<h1>Simning utan banlinor i 50-metersbassängen söndag 20 december</h1>
<time datetime="2026-12-08T17:16:00+01:00"></time>
<p>Upsala simsällskap arrangerar en tävlingsmatch i vattenpolo i Uppsala simarena söndag 20 december. Det innebär att allmänheten kan simma i halva 50-metersbassängen, men utan banlinor, klockan 13.00–16.00.</p></main>`;
const laneGroup = "25-metersbanor i 50-metersbassängen";
const day = "2026-12-20";
const timetable = () => ({ hours: [
  { kind: "swim", label: laneGroup, week: [null, null, null, null, null, null, [{ start: 480, end: 1110 }]] },
  { kind: "swim", label: "50-metersbanor", week: [null, null, null, null, null, null, []] },
  { kind: "swim", label: "25-metersbassängen", week: [null, null, null, null, null, null, [{ start: 660, end: 1110 }]] },
] });

test("Uppsala polo affects only the marked lanes in the shared basin and only in the dated interval", () => {
  const result = timetable();
  uppsalaPoloNotice(result, load(exact), undefined, "2026-12-12");
  assert.deepEqual(result.hours, timetable().hours);
  assert.deepEqual(result.exceptions, [{
    from: day, to: day, label: laneGroup, kind: "swim", intervals: [{ start: 480, end: 780 }, { start: 960, end: 1110 }],
  }]);
  assert.match(result.notices[0].text, /halva.*utan banlinor/u);
  assert.equal(result.notices[0].url, url);
  const expired = timetable();
  uppsalaPoloNotice(expired, load(exact), result, "2026-12-21");
  assert.deepEqual(expired, timetable());
});

test("An unavailable or mismatched Uppsala notice cannot certify the ordinary lane layout", () => {
  for (const html of [undefined, exact.replace("2026-12-08", "2020-12-08"),
    exact.replace("13.00–16.00", "12.00–15.00"), exact.replace("<p>", "<p hidden>")]) {
    const result = timetable();
    uppsalaPoloNotice(result, html && load(html), undefined, day);
    assert.deepEqual(result.exceptions, [{ from: day, to: day, label: laneGroup, kind: "swim", unconfirmed: true }]);
    assert.deepEqual(result.hours, timetable().hours);
    assert.equal(result.notices, undefined);
  }
  const exactResult = timetable();
  uppsalaPoloNotice(exactResult, load(exact), undefined, day);
  const outage = timetable();
  uppsalaPoloNotice(outage, undefined, exactResult, day);
  assert.deepEqual(outage, exactResult);
});


test("The polo change cannot reopen or extend a separately verified same-day programme", () => {
  for (const [windows, expected] of [[[], []], [[{ start: 600, end: 810 }], [{ start: 600, end: 780 }]]]) {
    const result = timetable();
    result.exceptions = [{ from: day, to: day, kind: "swim", label: laneGroup, intervals: windows }];
    uppsalaPoloNotice(result, load(exact), undefined, day);
    assert.deepEqual(result.exceptions.at(-1).intervals, expected);
  }
  const result = timetable();
  result.exceptions = [{ from: day, to: day, kind: "swim", unconfirmed: true }];
  uppsalaPoloNotice(result, load(exact), undefined, day);
  assert.equal(result.exceptions.at(-1).unconfirmed, true);
});
