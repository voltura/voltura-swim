import { test } from "node:test";
import assert from "node:assert/strict";
import { publicProgrammes } from "../scripts/norwegian-public-programmes.mjs";
import { isBrowserFallbackError, rjukanUrl } from "../scripts/norwegian-browser-source.mjs";
import fixtures from "./fixtures/norwegian-public-programmes.json" with { type: "json" };

// Public timetable excerpts from 2026-12-11. Each weekday counts only
// published swims, including restricted sessions, never ticket sales.
const minutes = {
  "no-muritunet-svommebasseng": [0,0,90,0,0,180,0],
  "no-andalsnes-svommehall": [270,270,210,270,240,360,0],
  "no-brattvag-svommehall": [135,0,135,0,105,0,0],
  "no-meloy-fritidsbad": [0,270,60,270,270,0,0],
  "no-kulturbadet-sandnessjoen": [0,300,300,300,360,360,360],
  "no-lambertseter-bad": [0,0,0,0,0,360,330],
  "no-kongstenbadet": [450,585,525,585,525,390,390],
  "no-badeparken-i-langesund": [300,300,300,300,300,540,600],
  "no-ulsteinbadet": [450,360,360,360,360,360,360],
  "no-rjukanbadet": [300,810,600,600,810,420,420],
};
const parse = (id, alter = text => text, checkedAt = "2026-12-11T21:30:00Z") => {
  const p = publicProgrammes.find(item => item.id === id);
  const [html, extra] = fixtures[id].map(lines => lines.join("\n"));
  return p.parse(alter(html), {url:p.url(id), checkedAt}, id, extra);
};

for (const [id, expected] of Object.entries(minutes)) {
  test(id + " accepts its programme and rejects conflicting or expired editions", () => {
    const { hours, hoursSupplement } = parse(id);
    assert.deepEqual(hours[0].week.map(day => day.reduce((n,x) => n+x.end-x.start,0)), expected);
    assert.throws(() => parse(id, html => html+"<p>Stengt i dag</p>"), /operating notice/u);
    assert.throws(() => parse(id, html => html.replace("</title>","</title><div hidden>")+"</div>"), /needs review/u);
    assert.throws(() => parse(id, undefined, hours[0].validTo+"T23:00:00Z"), /edition/u);
    if (hoursSupplement) {
      const p = publicProgrammes.find(item => item.id === id);
      assert.equal(hoursSupplement.url, p.extraUrl);
      assert.throws(() => p.parse(fixtures[id][0].join(" "),hours[0].source,id), /needs review/u);
    }
  });
}

test("Norwegian public programmes distinguish admission, age limits and holidays", () => {
  const {hours:[swim, entry], exceptions} = parse("no-kongstenbadet");
  assert.deepEqual(entry.week[1].map(x=>x.end), [450,1200]);
  assert.deepEqual(swim.week[1].map(x=>x.end), [465,1230]);
  assert.deepEqual(exceptions.filter(x=>x.from==="2027-01-04").map(x=>x.kind), ["swim","entry"]);
  assert.equal(parse("no-brattvag-svommehall").hours[0].week[0][0].restricted,true);
  assert.equal(parse("no-meloy-fritidsbad").hours[0].week[2][0].restricted,true);
  assert.equal(parse("no-badeparken-i-langesund").exceptions[0].intervals[0].end,1140);
  assert.throws(() => parse("no-badeparken-i-langesund",s=>s.replace("auto-show","disabled")), /Christmas popup/u);
  assert.deepEqual(parse("no-ulsteinbadet").exceptions[3].intervals,[]);
  assert.deepEqual(parse("no-lambertseter-bad").exceptions[1].intervals,[]);
});

test("Rjukan requires the precise shell to render and all 14 dates to publish", () => {
  const id = "no-rjukanbadet";
  assert.throws(() => parse(id, () => '<title>Rjukanbadet – Svømmehall og badeanlegg i Rjukan</title><div id="root"></div>'),
    error => isBrowserFallbackError(error,rjukanUrl));
  assert.equal(isBrowserFallbackError(Error("HTTP 500"),rjukanUrl), false);
  assert.throws(() => parse(id, s => s.replace("24. desember","25. desember")), /date order/u);
  const {exceptions} = parse(id);
  assert.equal(exceptions.length,14);
  assert.deepEqual(exceptions[3].intervals,[]);
  assert.equal(exceptions[10].intervals[0].end,960);
  assert.equal(exceptions[11].from,"2027-01-01");
});
