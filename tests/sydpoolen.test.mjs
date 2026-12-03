import assert from "node:assert/strict";
import test from "node:test";
import { collectSydpoolenDetails } from "../scripts/sydpoolen.mjs";

test("Sydpoolen refreshes named pools, amenities and complete lane counts within public opening hours", async () => {
  const url = "https://www.actic.se/hitta-gym/gym-i-sodertalje/stockholm-sodertalje-sydpoolen/bad/";
  const date = "2026-12-03", stamp = date + "T10:00:00Z";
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
  const refresh = async (rows, prior, today = date, start = 510) => {
    const section = seed();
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
  const counts = section => section.schedules[0].windows.map(window => [window.start, window.end, window.publicLanes]);
  assert.deepEqual(counts(section), [[510, 540, 2], [540, 600, 1]]);
  const outage = await refresh(rows + row("Motionsbassängen", "bana 1", ""), section, date, 540);
  assert.deepEqual(counts(outage), [[540, 600, 1]]);
  assert.equal(outage.schedules[0].checkedAt, stamp);
  assert.equal(outage.sources.details.checkedAt, stamp);
  assert.deepEqual((await refresh(undefined, section, "2026-12-04")).schedules,
    [{ title: "Bassängschema", url: url + "#bassangschema" }]);
});
