import assert from "node:assert/strict";
import test from "node:test";
import { collectSavarSchoolBreaks, savarSchoolBreaks } from "../scripts/savar-school-holiday-hours.mjs";

const calendar = "https://www.umea.se/forskolaskolaochutbildning/grundskola/lasarstiderochlov.4.27a2de8b172da059ace1ee0.html";
const school = '<link rel="canonical" href="' + calendar + '"><main><h1>Läsårstider och lov</h1>'
  + "<p>Jullov: 2026-12-21–2027-01-08</p><p>Sportlov: Vecka 10, 2027-03-08–2027-03-12</p></main>";
const venue = '<link rel="canonical" href="https://www.umea.se/upplevaochgora/idrottmotionochfriluftsliv/simhallarbadhusutebassanger/savarsimhall.4.7d7d901172bb372c5d38fd.html">'
  + "<main><h1>Sävar simhall</h1><p>Ordinarie öppettider gäller inte under skollov eller röda dagar utom söndagar.</p></main>";
const water = { label: "Bad och motionssim", kind: "swim" };
const section = () => ({ hours: [water], exceptions: [], sources: {} });
const trySource = async (_, read) => { try { return await read(); } catch { return undefined; } };

test("Sävar flags the official school break without guessing hours or closing Sundays", async () => {
  const dates = savarSchoolBreaks(school, "2026-12-13");
  assert.equal(dates.size, 17);
  assert.ok(dates.has("2026-12-26") && dates.has("2027-01-06"));
  assert.ok(!dates.has("2026-12-27") && !dates.has("2027-01-03") && !dates.has("2027-01-09"));
  assert.throws(() => savarSchoolBreaks(school.replace("/grundskola/", "/old/"), "2026-12-13"), /Unrecognized/u);
  assert.throws(() => savarSchoolBreaks(school.replace("Jullov:", "Arkiverat:"), "2026-12-13"), /current Umeå Christmas/u);
  const now = section();
  now.exceptions.push({ from: "2026-12-22", to: "2026-12-23", ...water, intervals: [{ start: 600, end: 900 }] });
  const read = async url => { assert.equal(url, calendar); return school; };
  await collectSavarSchoolBreaks(now, undefined, venue, "2026-12-13", "2026-12-13T12:31:00Z", read, trySource);
  assert.equal(now.exceptions.filter(x => x.unconfirmed).length, 15);
  assert.equal(now.exceptions.some(x => x.unconfirmed && x.from === "2026-12-23"), false);
  const outage = section();
  await collectSavarSchoolBreaks(outage, now, venue, "2026-12-14", "2026-12-14T12:31:00Z",
    async () => { throw new Error("offline"); }, trySource);
  assert.deepEqual(outage.exceptions, now.exceptions.filter(x => x.unconfirmed));
  assert.deepEqual(outage.sources.status, now.sources.status);
});

test("Sävar takes the complete venue holiday edition before school-calendar holds", async () => {
  const holiday = "<div class='sv-text-portlet-content'><h2>Badets öppettider under jullovet</h2>"
    + "<p>Följande öppettider gäller från och med 19 december till och med 10 januari.</p><h3>Bad</h3><ul>"
    + ["19 december till 23 december: 11.00–15.00", "24 och 25 december: Stängt",
      "26 december till 30 december: 11.00–15.00", "31 december och 1 januari: Stängt",
      "2 januari till 5 januari: 11.00–15.00", "6 januari: Stängt", "7 januari till 10 januari: 11.00–15.00"]
      .map(row => "<li>" + row + "</li>").join("")
    + "</ul><h3>Motionssim</h3><ul><li>Inget motionssim under jullovet.</li></ul></div>"
    + "<span class='sol-toolbar-item'><time>2026-12-14</time></span>";
  const live = venue.replace("</main>", holiday + "</main>");
  const stamp = "2026-12-16T11:30:00Z";
  const replay = async (html, previous, date, time = stamp, fetch = async () => school) => {
    const out = section();
    await collectSavarSchoolBreaks(out, previous, html, date, time, fetch, trySource);
    return out;
  };
  const out = await replay(live, undefined, "2026-12-16");
  assert.equal(out.exceptions.length, 7);
  const on = (x, day) => x.exceptions.find(row => row.from <= day && row.to >= day)?.intervals;
  for (const date of ["2026-12-19", "2026-12-20", "2026-12-26", "2027-01-10"]) {
    assert.deepEqual(on(out, date), [{ start: 660, end: 900 }]);
  }
  for (const date of ["2026-12-24", "2027-01-01", "2027-01-06"]) assert.deepEqual(on(out, date), []);
  assert.match(out.notices[0].text, /Inget motionssim/u);
  const later = "2026-12-17T11:30:00Z";
  assert.deepEqual(await replay(live, out, "2026-12-17", later), out);
  const offline = async () => { throw Error("offline"); };
  assert.deepEqual(await replay(undefined, out, "2026-12-17", later, offline), out);
  assert.deepEqual((await replay(live.replace("2026-12-14", "2025-12-14"), undefined, "2026-12-17")).notices, undefined);
  assert.deepEqual((await replay(live.replace("6 januari: Stängt", "6 januari: Se receptionen"), undefined, "2026-12-17")).notices, undefined);
  assert.deepEqual((await replay(live, out, "2027-01-11", "2027-01-11T12:00:00Z")).notices, undefined);
});

test("Sävar replaces the older no-lap edition without promising walk-in access at closed reception", async () => {
  const groups = "<div class='sv-text-portlet-content'><h2>Badets öppettider under jullovet</h2>"
    + "<p>Följande öppettider gäller från och med 19 december till och med 10 januari.</p><h3>Bad</h3><ul>"
    + ["19 december till 23 december: 11.00–15.00", "24 och 25 december: Stängt",
      "26 december till 30 december: 11.00–15.00", "31 december och 1 januari: Stängt",
      "2 januari till 5 januari: 11.00–15.00", "6 januari: Stängt",
      "7 januari: Stängt (endast motionssim kl. 18.00–20.00)", "8 januari till 10 januari: 11.00–15.00"].map(x=>"<li>"+x+"</li>").join("")
    + "</ul><h3>Motionssim</h3><ul>"
    + ["22 december: 07.00–09.00", "29 december: 07.00–09.00", "5 januari: 07.00–09.00",
      "7 januari: 18.00–20.00"].map(x=>"<li>"+x+"</li>").join("")
    + "</ul><h3>Reception</h3><ul><li>Receptionens öppettider under jullovet är desamma som för bad.</li></ul></div>"
    + "<span class='sol-toolbar-item'><time>2026-12-18</time></span>";
  const official = venue.replace("</main>", groups + "</main>");
  const day = "2026-12-20", stamp = day + "T12:31:00Z";
  const wrongNotice = { from: "2026-12-19", to: "2027-01-10", text: "Inget motionssim under jullovet.",
    url: official.match(/href="([^"]+)"/u)[1] };
  const make = async (html, prior, checkedAt = stamp) => {
    const s = section();
    s.notices = [wrongNotice];
    await collectSavarSchoolBreaks(s, prior, html, day, checkedAt,
      async () => { throw Error("offline"); }, trySource);
    return s;
  };
  const ok = await make(official);
  const on = (kind,date) => ok.exceptions.find(x=>x.label===kind && x.from<=date && x.to>=date)?.intervals;
  assert.equal(ok.exceptions.length,31);
  assert.equal(ok.exceptions.filter(x=>x.label==="Motionssim" && x.intervals.length).length,4);
  assert.deepEqual(on(water.label,"2026-12-22"),[{start:660,end:900}]);
  assert.deepEqual(on(water.label,"2027-01-07"),[]);
  assert.deepEqual(on("Motionssim","2027-01-07"),[{start:1080,end:1200,restricted:true,note:"Receptionen är stängd under motionssimmet."}]);
  assert.deepEqual(on("Motionssim","2026-12-22"),[{start:420,end:540,restricted:true,note:"Receptionen är stängd under motionssimmet."}]);
  assert.equal(ok.notices.some(n=>n.text===wrongNotice.text),false);
  assert.equal(ok.sources.status.checkedAt,stamp);
  for (const partial of [undefined, official.replace(/<li>29 december[^<]+<\/li>/u,""),
    official.replace("18.00–20.00</li>","19.00–17.00</li>"), official.replace("2026-12-18","2026-12-16")]) {
    const saved = await make(partial,ok,day+"T13:30:00Z");
    assert.deepEqual(saved,ok);
  }
  assert.equal((await make(official,ok,day+"T13:30:00Z")).sources.status.checkedAt,day+"T13:30:00Z");
});
