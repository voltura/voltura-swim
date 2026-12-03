import assert from "node:assert/strict";
import test from "node:test";
import { importRegistered } from "../scripts/registered.mjs";
import { collectActicLaneCalendar, collectMorbybadetCalendar, collectSydpoolenDetails } from "../scripts/sydpoolen.mjs";

test("Sydpoolen refreshes named pools, amenities and complete lane counts within public opening hours", async () => {
  const url = "https://www.actic.se/hitta-gym/gym-i-sodertalje/stockholm-sodertalje-sydpoolen/bad/";
  const date = "2026-12-03", stamp = date + "T10:00:00Z";
  const cafe = { available: true, source: { url: new URL("../cafe/", url).href, checkedAt: stamp } };
  const page = `<div class="page-component-center-bath"><div class="page-component-center-bath-top">
    <h1>Bada &amp; simma på Actic Sydpoolen</h1><p>Här finns motionsbassäng, vågbassäng och en vattenrutschbana.</p></div>
    <h3>Utbud</h3><div class="page-component-center-benefits"><div>Café</div><div>Bastu</div></div></div>
    <p>En bubbelpool på en annan anläggning.</p>
    <div id="bassangschema" class="page-component-bathcalendar" data-centerid="102">
    <span class="jsChangeDateBath" data-date="2026-12-03"></span></div>`;
  const slot = (range, status) => "<div><div>" + range + "</div><div>" + status + "</div></div>";
  const row = (name, lane, slots) => '<div class="page-component-bathcalendar-bath-row"><div><div>' + name + "</div><div>" +
    lane + '</div></div><div class="page-component-bathcalendar-times">' + slots + "</div></div>";
  const rows = row("Motionsbassängen", "bana 1", slot("07:00-11:00", "Ledig")) +
    row("Motionsbassängen", "bana 2", slot("08:00-09:00", "Ledig") + slot("09:00-10:00", "Upptaget")) +
    row("Undervisningsbassängen", "", slot("08:00-10:00", "Ledig"));
  const seed = () => ({ amenities: {}, sources: {}, hours: [{ label: "Bad", kind: "swim",
    week: Array(7).fill([{ start: 510, end: 660 }]) }], exceptions: [], holidays: [] });
  const refresh = async (rows, prior, today = date, start = 510, amenities = {}) => {
    const section = seed();
    section.amenities = { ...amenities };
    section.hours[0].week = Array(7).fill([{ start, end: 660 }]);
    await collectSydpoolenDetails(section, prior, url, today, prior ? date + "T10:30:00Z" : stamp, async (source, format) => {
      if (source === url) return today === date ? page : page.replace(date, today);
      assert.equal(source, "https://www.actic.se/wp-admin/admin-ajax.php?action=get_bath_calendar&centerId=102&date=" + today);
      assert.equal(format, "json");
      if (!rows) throw new Error("Calendar temporarily unavailable");
      return { html: '<div id="page-component-bathcalendar-main-holder">' + rows + "</div>" };
    }, async (_source, fn) => { try { return await fn(); } catch { return undefined; } });
    return section;
  };
  const section = await refresh(rows);
  assert.deepEqual(section.pools.map(pool => [pool.name, pool.lanes]), [
    ["Motionsbassängen", 2], ["Vågbassängen", undefined], ["Undervisningsbassängen", undefined],
  ]);
  assert.deepEqual(section.amenities, { sauna: { available: true }, cafe: { available: true } });
  assert.deepEqual((await refresh(rows, undefined, date, 510, { cafe })).amenities.cafe, cafe);
  const counts = section => section.schedules[0].windows.map(window => [window.start, window.end, window.publicLanes]);
  assert.deepEqual(counts(section), [[510, 540, 2], [540, 600, 1]]);
  const outage = await refresh(rows + row("Motionsbassängen", "bana 1", ""), section, date, 540, { cafe });
  assert.deepEqual(outage.amenities.cafe, cafe);
  assert.deepEqual(counts(outage), [[540, 600, 1]]);
  assert.equal(outage.schedules[0].checkedAt, stamp);
  assert.equal(outage.sources.details.checkedAt, stamp);
  assert.deepEqual((await refresh(undefined, section, "2026-12-04")).schedules,
    [{ title: "Bassängschema", url: url + "#bassangschema" }]);
});

test("Mörbybadet uses dated lane counts within admission hours and applies the operator's two-lane limit", async () => {
  const url = "https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/";
  const today = "2026-12-03", wednesday = "2026-12-09", stamp = today + "T10:00:00Z";
  const days = [today, wednesday, "2026-12-10"];
  const calendar = `<div id="bassangschema" class="page-component-bathcalendar" data-centerid="9271">
    <h2>När är det ledigt i våra bassänger?</h2>
    <p>Måndagar och onsdagar 17.00-18:30, samt fredagar 17:00-19:00 är det endast motionssim på våra två lediga banor.
    Bana 5 är avsedd för crawl och Bana 6 för bröstsim.</p>
    ${days.map(date => `<span class="jsChangeDateBath" data-date="${date}"></span>`).join("")}</div>`;
  const rows = Array.from({ length: 6 }, (_, index) => `<div class="page-component-bathcalendar-bath-row">
    <div><div>Motionsbassängen</div><div>bana ${index + 1}</div></div>
    <div class="page-component-bathcalendar-times"><div><div>16:00-20:00</div><div>Ledig</div></div></div></div>`).join("");
  const html = '<div id="page-component-bathcalendar-main-holder">' + rows + "</div>";
  const section = { hours: [
    { kind: "swim", label: "Bassängen", notes: [], week: Array(7).fill([{ start: 960, end: 1170 }]) },
    { kind: "entry", label: "Kassan", notes: [], week: Array(7).fill([{ start: 990, end: 1140 }]) },
  ], holidays: [], exceptions: [], pools: [{ name: "25 m", kind: "lap", length: 25, lanes: 6 }] };
  const fetched = [];
  await collectMorbybadetCalendar(section, undefined, url, today, stamp, async request => {
    if (request === url) return calendar;
    fetched.push(new URL(request).searchParams.get("date"));
    return { html };
  }, (_, fn) => fn());
  assert.deepEqual(fetched, [today, wednesday]);
  assert.equal(section.schedules[0].to, wednesday);
  assert.equal(section.schedules[0].url, url + "#bassangschema");
  assert.equal(section.schedules[0].length, 25);
  assert.deepEqual(section.schedules[0].windows.map(w => [w.date, w.start, w.end, w.publicLanes]), [
    [today, 990, 1140, 6], [wednesday, 990, 1020, 6], [wednesday, 1020, 1110, 2], [wednesday, 1110, 1140, 6],
  ]);
});

test("Actic counts explicitly grouped lanes by physical basin without making public allocations", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "actic-vaxjo-simhall");
  const config = venue.acticLaneCalendar;
  const today = "2026-12-03", stamp = today + "T10:00:00Z";
  const page = '<div id="bassangschema" class="page-component-bathcalendar" data-centerid="9262">' +
    '<span data-date="2026-12-03" class="jsChangeDateBath"></span>' +
    '<span data-date="2026-12-04" class="jsChangeDateBath"></span></div>';
  const lapLabels = ["25m bana 1-2", "25m bana 3", "25m bana 4", "25m bana 5", "25m bana 6-7"];
  const makeRows = (name, labels) => labels.map(label => '<div class="page-component-bathcalendar-bath-row">' +
    "<div><div>" + name + "</div><div>" + label + "</div></div>" +
    '<div class="page-component-bathcalendar-times"><div><div>09:00-11:00</div><div>Ledig</div></div></div></div>').join("");
  const refresh = async (secondDayLabels, prior, checkedAt = stamp) => {
    const section = { pools: venue.pools, hours: [{ label: "Motionsbassäng 25 m", kind: "swim",
      week: Array(7).fill([{ start: 540, end: 660 }]) }], exceptions: [], holidays: [] };
    await collectActicLaneCalendar(section, prior, config, today, checkedAt, async source => {
      if (source === config.url) return page;
      const date = new URL(source).searchParams.get("date");
      const labels = date === today ? lapLabels : secondDayLabels;
      if (!labels) throw new Error("Actic calendar temporarily unavailable");
      return { html: '<div id="page-component-bathcalendar-main-holder">' +
        makeRows("Motionsbassängen", labels) + makeRows("Multibassängen", ["bana 1", "bana 2", "bana 3 + 4"]) +
        makeRows("Djupdel", ["halv", "hel"]) + "</div>" };
    }, async (_source, fn) => { try { return await fn(); } catch { return undefined; } });
    return section;
  };
  const section = await refresh(lapLabels);
  assert.deepEqual(section.pools.map(pool => [pool.name, pool.lanes]), [
    ["Motionsbassäng", 7], ["Äventyrsbad", undefined], ["Barnpool", undefined], ["Multibassäng", 4],
  ]);
  assert.deepEqual(section.schedules, [{ title: "Bassängschema", url: config.url + "#bassangschema" }]);
  const unavailable = await refresh(undefined, section, today + "T11:00:00Z");
  assert.equal(unavailable.pools[0].lanesSource.checkedAt, stamp);
  const changed = await refresh([...lapLabels.slice(0, -1), "25m bana 6"], section, today + "T11:00:00Z");
  assert.equal(changed.pools[0].lanes, undefined);
  assert.equal(changed.pools[3].lanes, 4);
});

test("Grosvad shows public lap lane closures from its notices within swimming hours", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "arena-grosvad");
  const config = venue.acticLaneCalendar;
  const today = "2026-12-03", saturday = "2026-12-05", stamp = today + "T10:00:00Z";
  const page = '<main><div class="site-content"><ul><li>Leklördag – en dag full av äventyr! Varje lördag, tillsvidare, ' +
    'är det Leklördag i simhallen! Mellan kl. 12:00 och 17:00 erbjuder vi massor av roliga aktiviteter. ' +
    'Vi tar bort linorna i 25-metersbassängen, öppnar hopptornet och svikten.</li></ul></div>' +
    '<div id="bassangschema" class="page-component-bathcalendar" data-centerid="9269"><h2>Bassängschema</h2>' +
    '<p>OBS! Torsdagar kl. 17:30-19:00 är samtliga våra banor upptagna.</p>' +
    [today, "2026-12-04", saturday, "2026-12-10"].map(day => '<span data-date="' + day +
      '" class="jsChangeDateBath"></span>').join("") + "</div></main>";
  const section = { pools: venue.pools, hours: [
    { label: "Bad", kind: "swim", week: Array(7).fill([{ start: 540, end: 1080 }]) },
    { label: "Äventyrsbad", kind: "swim", week: Array(7).fill([{ start: 600, end: 1140 }]) },
  ], exceptions: [{ label: "Bad", from: saturday, to: saturday, intervals: [{ start: 780, end: 1020 }] }], holidays: [] };
  const rows = Array.from({ length: 6 }, (_, index) => '<div class="page-component-bathcalendar-bath-row">' +
    "<div><div>Motionsbassäng</div><div>bana " + (index + 1) + "</div></div>" +
    '<div class="page-component-bathcalendar-times"><div><div>09:00-20:00</div><div>Ledig</div></div></div></div>').join("");
  await collectActicLaneCalendar(section, undefined, config, today, stamp, async source =>
    source === config.url ? page : { html: '<div id="page-component-bathcalendar-main-holder">' + rows + "</div>" },
  (_source, fn) => fn());
  assert.equal(section.pools[0].lanes, 6);
  assert.equal(section.schedules[0].length, 25);
  assert.deepEqual(section.schedules[0].windows.map(window => [window.date, window.start, window.end, window.publicLanes]), [
    [today, 1050, 1080, 0], [saturday, 780, 1020, 0],
  ]);
});

test("Mörbybadet records the operator's explicit statement about an onsite gym", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "morbybadet");
  const evidenceUrl = venue.amenitiesPages.find(page => page.keys.includes("gym")).url;
  const today = "2026-12-03", checkedAt = today + "T10:00:00Z";
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const hours = label => `<ul class="page-component-center-open-hours-item"><li>${label}</li><li>
    <ul>${days.map(day => `<li>${day} 08.00–19.00</li>`).join("")}</ul></li></ul>`;
  const statement = "Mörbybadet blir den första anläggningen i Actics portfölj som inte har ett gym kopplat till simhallen.";
  const refresh = async (evidence, gym = false) => {
    const pages = new Map([
      [venue.url, `<main><div id="oppettider">${hours("Bassängen")}${gym ? hours("Gym") : ""}</div></main>`],
      [venue.contactUrl, '<div id="bassangschema" class="page-component-bathcalendar" data-centerid="9271"></div>'],
      [evidenceUrl, `<main><p>${evidence}</p></main>`],
    ]);
    const [facility] = await importRegistered(async url => pages.get(url), (key, read) =>
      key === venue.name || pages.has(key) ? read() : undefined, undefined, checkedAt, today);
    return facility.sections[0].amenities.gym;
  };
  assert.deepEqual(await refresh(statement), { available: false, source: { url: evidenceUrl, checkedAt } });
  assert.deepEqual(await refresh(statement.replace("Mörbybadet", "Ett annat bad")), { available: null });
  assert.equal((await refresh(statement, true)).available, true);
});
