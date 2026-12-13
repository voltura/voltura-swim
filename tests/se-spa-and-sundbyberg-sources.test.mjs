import { test } from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { availability } from "../src/availability.ts";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";

const stamp = "2026-12-12T10:00:00Z";
const today = "2026-12-12";
const find = id => venues.find(venue => venue.id === id);
const guarded = async (_label, fn) => { try { return await fn(); } catch { return undefined; } };
const booking = (start, end) => ({ start, end, restricted: true, publicBookable: true });

const stranaProof = '<link rel="canonical" href="https://www.hotelstrana.com/dagspa">'
  + '<main><ul><li class="list-item"><h2>Ocean Spa Day Entrance</h2><p>Ett paket utan boende</p>'
  + '<a href="https://online.bookvisit.com/extras/7822d54c-e1f0-4a51-b736-48c519c0cdae?channelid=13b7ce7b">Boka</a></li></ul></main>';

test("Strana verifies its own spa hours without promoting hotel or reception hours to public swim", () => {
  const venue = find("hotel-strana-ocean-spa");
  const page = '<footer><div id="block-c3276c9b1a06a179aff0"><h4><a href="/strana-ocean-spa">Spa</a></h4></div>'
    + '<div id="block-8e7122438ef96a093a8e"><p>Mån-tor 11-18</p><p>Fre 11-21</p><p>Lör 09-21</p><p>Sön 09-18</p></div>'
    + '<div><h4>Reception</h4><p>Mån-tor 07-23</p></div></footer>';
  const facility = parseRegistered(venue, page, "", today, stamp, undefined, undefined, stranaProof);
  const section = facility.sections[0], group = section.hours[0];
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(group.week[0], [booking(660, 1080)]);
  assert.deepEqual(group.week[4], [booking(660, 1260)]);
  assert.deepEqual(group.week[5], [booking(540, 1260)]);
  assert.deepEqual(group.week[6], [booking(540, 1080)]);
  assert.equal(availability(facility, new Date(stamp), true).kind, "booking");
  assert.throws(() => parseRegistered(venue, page.replace("/strana-ocean-spa", "/hotel"), "", today, stamp, undefined, undefined, stranaProof), /Unrecognized/u);
  assert.throws(() => parseRegistered({ ...venue, reservationOnly: false }, page, "", today, stamp, undefined, undefined, stranaProof), /guarded public booking/u);
  assert.throws(() => parseRegistered(venue, page, "", today, stamp), /Missing independent public day-spa admission/u);
  assert.throws(() => parseRegistered(venue, page, "", today, stamp, undefined, undefined, stranaProof.replace("utan boende", "för hotellgäster")),
    /Missing independent public day-spa admission/u);
});

test("Swedish spa filter proofs cannot leak from restaurants or workshop decoys and survive transport failures", async () => {
  const cases = [
    ["trosa-stadshotell-spa", "https://www.trosastadshotell.se/spa/", "gym",
      '<div class="wysiwyg-editor"><p>En trappa ned finns Stadshotellets spa.</p><p>Det finns ett träningsrum med löpband, crosstrainers, roddmaskin samt lättare vikter.</p><p>I spareceptionen kan du självklart beställa allt i från smoothies, glass och snacks.</p></div>',
      "<main><p>Träningsrum och snacks vid restaurangen.</p></main>"],
    ["quality-hotel-oresund-rooftop-spa", "https://www.strawberry.se/spa/sverige/landskrona/rooftop-spa/", "cafe",
      "<main><p>Beställ lättare tilltugg från spareceptionen.</p></main>",
      "<main><p>Beställ lättare tilltugg från konferensreceptionen.</p></main>"],
    ["kalk-spa-face-fairy", "https://www.kalkbyfacefairy.se/klasser", "classes",
      "<main><h1>Klasser</h1><p>09:00Mindful Movementmed Samantha · 45 min · 175 kr6 platser kvar</p></main>",
      "<main><h1>Klasser</h1><p>09:00Hotellfrukostmed Samantha · 45 min · 175 kr6 platser kvar</p></main>"],
    ["vimmerby-stadshotell-spa", "https://www.vimmerbystadshotell.se/spa/faq", "cafe",
      '<main><div class="article-dynamic-template-column"><h2>Finns det mat och dryck till i spat?</h2><p>Ja, vi erbjuder både mat och dryck från vår spameny. I spat finns särskilda sittplatser för att äta och dricka.</p></div></main>',
      '<main><div class="article-dynamic-template-column"><h2>Finns det mat och dryck i restaurangen?</h2><p>Ja, vi erbjuder både mat och dryck från vår spameny. I spat finns särskilda sittplatser för att äta och dricka.</p></div></main>'],
  ];
  for (const [id, url, key, page, decoy] of cases) {
    const venue = find(id);
    const fresh = { amenities: { accessible: { available: null } }, sources: { facts: { checkedAt: stamp } } };
    const download = html => async href => href === url ? html : "<main>Annat innehåll</main>";
    const proof = await refreshSpaAmenities(fresh, undefined, venue, download(page), guarded, stamp);
    assert.deepEqual(proof[key], { available: true, source: { url, checkedAt: stamp } }, id);
    assert.deepEqual(proof.accessible, fresh.amenities.accessible, id);
    assert.notEqual((await refreshSpaAmenities(fresh, undefined, venue, download(decoy), guarded, stamp))[key]?.available, true, id);
    const outage = await refreshSpaAmenities(fresh, { amenities: proof }, venue, async () => { throw Error("offline"); }, guarded, "2026-12-12T10:30:00Z");
    assert.deepEqual(outage[key], proof[key], id);
    if (id === "trosa-stadshotell-spa") {
      const changed = await refreshSpaAmenities(fresh, undefined, venue, download(page.replace(/<p>I spareceptionen.*?<\/p>/u, "")), guarded, stamp);
      assert.equal(proof.cafe.available, true);
      assert.notEqual(changed.cafe?.available, true);
      assert.equal(changed.gym.available, true);
    }
  }
});

test("Sundbyberg pool widgets cannot advertise play through a dated swim closure", async () => {
  const home = "https://www.sundbyberg.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall-och-gym";
  const openingSlot = (day, range) => '<li class="date"><span class="date-text">' + day
    + '</span><span class="right">' + range + '</span></li>';
  const swim = openingSlot("Tisdag 15 december", "06.30-15.30") + openingSlot("Onsdag 16 december", "06.30-12.00, 15.00-20.30");
  const configHours = ["Simhallens öppettider", "Gymmets öppettider", "Kaféet och receptionens öppettider"].map((title, i) =>
    "<div><header><h2>" + title + "</h2></header>" + (i === 0 ? swim : openingSlot("Tisdag 15 december", "06.30-20.30")) + "</div>").join("");
  const poolSlot = (day, title) => '<li class="date"><span class="date-text">' + day
    + '</span><div class="right"><div class="times"><span>' + title + '</span><span class="date-time">Klockan 06.30-20.30</span></div></div></li>';
  const pools = '<main><h2>Undervisningsbassäng</h2><p>Bassängen är 17 meter lång.</p><ul><li>Djup 70–90 centimeter.</li></ul>'
    + '<div class="sv-se-soleil-openingHours-week" id="lek"><h2>Lek i undervisningsbassängen</h2><ul>'
    + poolSlot("Tisdag 15 december", "Lek") + poolSlot("Onsdag 16 december", "Ingen lek")
    + poolSlot("Torsdag 17 december", "Lek") + "</ul></div></main>";
  const run = (download, previous, time) => importRegistered(download, async (name, fn) => {
    if (name === "Sundbybergs simhall" || name.startsWith(home)) return guarded(name, fn);
  }, previous, time, today);
  const rows = new Map([[home, "<main>Simhall och gym</main>"], [home + "/oppettider", "<main>" + configHours + "</main>"], [home + "/bassanger", pools]]);
  const facilities = await run(async url => rows.get(url) ?? "", undefined, stamp);
  const section = facilities.find(facility => facility.id === "sundbybergs-simhall").sections[0];
  assert.deepEqual(section.pools.find(p => p.name === "Undervisningsbassäng").depth, [0.7, 0.9]);
  const windows = section.schedules[0].windows.map(({ date, start, end, activities }) => [date, start, end, activities[0]]);
  assert.deepEqual(windows, [
    ["2026-12-15", 390, 930, "Lek"], ["2026-12-16", 390, 720, "Ingen lek"],
    ["2026-12-16", 900, 1230, "Ingen lek"], ["2026-12-17", 390, 1230, "Lek"],
  ]);
  const past = structuredClone(facilities);
  past[0].sections[0].schedules[0].windows[0].end = 1230;
  const partial = (await run(async url => {
    if (url === home + "/bassanger") throw Error("offline");
    return rows.get(url) ?? "";
  }, { facilities: past }, "2026-12-12T10:30:00Z"))[0].sections[0];
  assert.deepEqual(partial.schedules, section.schedules);
  assert.deepEqual(partial.sources.details, section.sources.details);
  const fallback = (await run(async () => { throw Error("offline"); }, { facilities }, "2026-12-12T10:30:00Z"))[0].sections[0];
  assert.deepEqual(fallback.schedules, section.schedules);
  assert.deepEqual(fallback.sources.hours, section.sources.hours);
  assert.deepEqual(fallback.sources.details, section.sources.details);
});


test("Tyresö named leisure pools are venue-scoped and retain their original proof on outage", async () => {
  const { collectStockholmMedleyPoolFacts } = await import("../scripts/medley-stockholm-pool-facts.mjs");
  const url = "https://www.tyreso.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/simhallar.html";
  const path = new URL(url).pathname;
  const body = '<main><h2>Tyresö Aquarena</h2><p>Här finns familjebad med rutschbana, bubbelpool, strömkanal och barnbassäng.</p>'
    + '<h2>Vattenhuset</h2><p>Rehabbassäng.</p></main>';
  const page = '<link rel="canonical" href="' + path + '">' + body;
  const raw = { pools: [{ name: "Multibassäng", kind: "teaching" }, { name: "25 m", kind: "lap" }, { name: "Barnplask", kind: "leisure" }],
    poolCount: 5, sources: { details: { url: "https://www.medley.se/tyreso-aquarena/bad/familjebad/", checkedAt: stamp } } };
  const read = async (html, prior, time = stamp) => {
    const section = structuredClone(raw);
    await collectStockholmMedleyPoolFacts({ id: "tyreso-aquarena" }, section, prior, async href => {
      assert.equal(href, url);
      if (!html) throw Error("offline");
      return html;
    }, guarded, time);
    return section;
  };
  const confirmed = await read(page);
  assert.deepEqual(confirmed.pools.slice(3), [{ name: "Bubbelpool", kind: "leisure" }, { name: "Strömbassäng", kind: "leisure" }]);
  assert.equal(confirmed.poolCount, raw.poolCount);
  assert.deepEqual(confirmed.sources.details, raw.sources.details);
  assert.deepEqual(confirmed.sources.poolMeasurements, { url, checkedAt: stamp });
  assert.deepEqual(await read(undefined, confirmed, "2026-12-12T10:30:00Z"), confirmed);
  assert.deepEqual(await read(page.replace("<h2>Tyresö Aquarena", "<h2>Vattenhuset"), undefined), raw);
  assert.deepEqual(await read(page.replace(path, "/uppleva--gora/nyhet.html"), undefined), raw);
});

