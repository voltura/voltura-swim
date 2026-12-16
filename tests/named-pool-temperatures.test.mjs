import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { hagabadetPoolDetails, himlabadetOutdoorDetails, huddingePoolDetails, piteaPoolDetails, refreshNamedPoolLaneCounts, refreshNamedPoolTemperatureMinimums, refreshNamedPoolTemperatures, svedalaOutdoorPoolDetails } from "../scripts/registered-pool-details.mjs";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

test("Gottsundabadet attributes the three published water temperatures to the identified basins", () => {
  const venue = venues.find(v => v.id === "gottsundabadet");
  const source = { url: venue.factsUrl, checkedAt: "2026-12-03T22:00:00Z" };
  const section = { pools: venue.pools };
  const html = "<main><p>Stora bassängen: 28 grader<br>Undervisningsbassängen (Bredvid stora bassängen): 32 grader<br>"
    + "Träningsbassängen (Den rostfria bassängen): 32 grader</p><p>Barnpool: 37 grader</p></main>";
  refreshNamedPoolTemperatures(section, undefined, venue.poolTemperatures, html, source);
  assert.deepEqual(section.pools.map(pool => [pool.name, pool.length, pool.temperature?.[0]]),
    [["25 m", 25, 28], ["Undervisningsbassäng", 10, 32], ["Träningsbassäng", 7, 32]]);
  assert.ok(section.pools.every(pool => pool.temperatureSource === source));
});

test("Storsjöbadet attributes relax temperatures only to separately ticketed pools", () => {
  const venue = venues.find(v => v.id === "storsjobadet");
  const source = { url: venue.poolTemperatures.url, checkedAt: "2026-12-13T12:15:00Z" };
  const section = { pools: venue.pools.map(pool => ({ ...pool })) };
  const html = '<div class="elementor-widget-theme-post-content"><p>Motionsbassäng 27°</p>'
    + '<p>Bubbelpool nere 32°</p><p>Bubbelpool ute relax 32°</p><p>Stilla pool inne relax 37°</p></div>'
    + '<aside><p>Stilla pool inne relax 42°</p></aside>';
  refreshNamedPoolTemperatures(section, undefined, venue.poolTemperatures, html, source);
  assert.deepEqual(section.pools.slice(-3).map(pool => [pool.name, pool.temperature, pool.restricted ?? false]), [
    ["Bubbelpool vid äventyrsbadet", [32, 32], false],
    ["Bubbelpool utomhus i Relaxen", [32, 32], true],
    ["Stilla pool inomhus i Relaxen", [37, 37], true],
  ]);
  assert.ok(section.pools.slice(-3).every(pool => pool.temperatureSource === source));
});

test("Stenungsund keeps the named teaching pool minimum without borrowing the paddling-pool reading", () => {
  const venue = venues.find(v => v.id === "stenungsund-arena");
  const source = { url: venue.poolTemperatureMinimums.url, checkedAt: "2026-12-13T13:06:00Z" };
  const section = { pools: venue.pools.map(pool => ({ ...pool })) };
  const html = "<main><h2>Lilla bassängen</h2><p>Temperatur: 32 grader eller varmare Längd: 12,5 meter</p>"
    + "<h2>Plaskpoolen</h2><p>Temperatur: 32 grader Djup: 17 centimeter</p></main>";
  refreshNamedPoolTemperatureMinimums(section, undefined, venue.poolTemperatureMinimums, html, source);
  const small = section.pools.find(pool => pool.name === "Lilla bassängen");
  assert.equal(small.temperatureMinimum, 32);
  assert.equal(small.temperature, undefined);
  assert.equal(small.temperatureMinimumSource, source);
  assert.equal(section.pools.find(pool => pool.name === "Plaskpoolen")?.temperatureMinimum, undefined);
});

test("Huddinge keeps actual basin depths scoped to the named pools", () => {
  const html = load("<main><h2>Våra bassänger</h2><ul>"
    + "<li>25-metersbassäng: åtta banor, 27 grader, djup mellan 130 cm - 150 cm.</li>"
    + "<li>Hoppbassäng: 27 grader, 3,5 meter djup. Där finns en enmeterssvikt.</li>"
    + "<li>Djungellandet: 32 grader.</li></ul></main>");
  const { pools } = huddingePoolDetails(html);
  assert.deepEqual(pools.map(p => [p.name, p.depth]), [
    ["25-metersbassäng", [1.3, 1.5]], ["Hoppbassäng", [3.5, 3.5]], ["Djungellandet", undefined],
  ]);
});

test("Fyrishov keeps the closure indefinite and reports the operator's reopening estimate", async () => {
  const venue = venues.find(v => v.id === "fyrishov");
  const projectUrl = "https://fyrishov.se/bad/";
  const hours = '<main><table class="tablepress-id-92"><thead><tr><th class="column-2">Hela badet är stängt</th></tr></thead></table></main>';
  const project = `<link rel="canonical" href="${projectUrl}"><main><h3>När kommer planeringen för åtgärderna av Fyrishovs bad att vara klar?</h3>
    <p>Vår uppskattning just nu är att badet öppnar igen under första delen av 2028.</p>
    <h3>Kommer sommarbadet också att vara stängt?</h3><p>Sommarbadet kommer att vara stängt för åtgärder sommaren 2027.</p></main>`;
  const refresh = async (today, page, previous) => {
    const pages = new Map([[venue.hoursUrl, hours]]);
    if (page) pages.set(projectUrl, page);
    return importRegistered(async url => pages.get(url), (label, read) =>
      label === venue.name || pages.has(label) ? read() : undefined, previous, today + "T22:00:00Z", today);
  };
  const first = await refresh("2026-12-03", project);
  const closure = first[0].sections[0].closure;
  assert.equal(closure.to, undefined);
  assert.equal(closure.url, projectUrl);
  assert.match(closure.text, /kan öppna tidigt 2028.*stängt sommaren 2027/u);
  const legacy = { ...first[0], sections: [{ ...first[0].sections[0], closure: { ...closure,
    url: "https://fyrishov.se/om-oss/renovering-av-fyrishovs-bad/" } }] };
  const outage = await refresh("2026-12-04", undefined, { facilities: [legacy] });
  assert.deepEqual(outage[0].sections[0].closure, closure);
  const expire = await refresh("2028-07-01", undefined, { facilities: first });
  assert.deepEqual(expire[0].sections[0].closure, { text: venue.closureText, url: venue.hoursUrl, unavailableAmenities: ["relaxArea"] });
});

test("Attarpsbadet imports the 50 m pool and the published outdoor water temperature", async () => {
  const venue = venues.find(item => item.id === "attarpsbadet");
  const date = "2026-12-03", checkedAt = date + "T22:00:00Z";
  const temperatureUrl = venue.poolTemperatures.url;
  const season = `<main><p>${venue.closedPattern} 2026 och öppnar i mitten av maj 2027.</p></main>`;
  const temperatures = `<main><h2>Utomhusanläggning med flera pooler</h2>
    <p>Attarpsbadet är ett utomhusbad med tempererade bassänger. Här håller vattnet alltid 27 grader.
    Badet erbjuder allt från sportbassäng och hoppbassäng till plaskbassäng.</p>
    <h2>En annan anläggning</h2><p>Här håller vattnet alltid 35 grader.</p></main>`;
  const sources = new Map([[venue.url, season], [temperatureUrl, temperatures]]);
  const imported = await importRegistered(async url => sources.get(url),
    (label, read) => label === venue.name || sources.has(label) ? read() : undefined, undefined, checkedAt, date);
  const section = imported.find(item => item.id === venue.id).sections[0];
  assert.deepEqual(section.pools.map(pool => [pool.name, pool.kind, pool.length]), [
    ["50-metersbassäng", "lap", 50],
    ["Undervisningsbassäng", "teaching", undefined],
    ["Hoppbassäng", "diving", undefined],
    ["Plaskbassäng", "leisure", undefined],
  ]);
  for (const pool of section.pools) {
    assert.deepEqual(pool.temperature, [27, 27]);
    assert.deepEqual(pool.temperatureSource, { url: temperatureUrl, checkedAt });
  }
  assert.equal(section.closure.text, "Stängt för säsongen");
});

test("Fjärran Höjderbadet keeps the operator's approximate temperatures on the named indoor basins", () => {
  const venue = venues.find(v => v.id === "fjarran-hojderbadet");
  const section = { pools: venue.pools };
  const source = { url: venue.factsUrl, checkedAt: "2026-12-03T22:00:00Z" };
  const html = `<main><p>I familjebadet finns två pooler med en temperatur på cirka 30 grader.</p>
    <p>Undervisningsbassängen används ofta av skolor och föreningar. Vattnet är extra varmt, cirka 34 grader.</p>
    <p>I simhallen finns en 25-metersbassäng med läktare. Vattnet håller en temperatur på cirka 26 grader.</p>
    <p>Vattnet håller en temperatur på cirka 37 grader i relaxen.</p></main>`;
  refreshNamedPoolTemperatures(section, undefined, venue.poolTemperatures, html, source);
  assert.deepEqual(section.pools.map(pool => [pool.temperature, pool.temperatureApproximate]),
    [[undefined, 26], [undefined, 30], [undefined, 34]]);
  assert.ok(section.pools.every(pool => pool.temperatureSource === source));
  assert.equal(section.pools[1].quantity, 2);
});

test("Himlabadets utebad scopes three depths and the named outdoor temperature", () => {
  const venue = venues.find(v => v.id === "himlabadet-utebad");
  const date = "2026-12-03", checkedAt = date + "T22:00:00Z";
  const html = `<main><h2>Sommarbad mitt i stan!</h2><p>Utomhusbadet håller 28 grader varmt. Här finns tre bassänger.</p>
    <p>50-metersbassängen 120-180 cm djup.<br>Mellanbassängen 60-90 cm djup.<br>Barnplasken 0-30 cm djup.</p>
    <h2>Annat bad</h2><p>Utomhusbadet håller 35 grader varmt. 50-metersbassängen 100-160 cm djup.</p></main>`;
  const section = { pools: venue.pools };
  refreshNamedPoolTemperatures(section, undefined, venue.poolTemperatures, html, { url: venue.url, checkedAt });
  assert.deepEqual(section.pools.map(pool => pool.temperature?.[0]), [28, 28, 28]);
  const details = himlabadetOutdoorDetails(load(html), venue.url, venue);
  assert.deepEqual(details.notes, ["50-metersbassängen är 120–180 centimeter djup.",
    "Mellanbassängen är 60–90 centimeter djup.", "Plaskbassängen är 0–30 centimeter djup."]);
});

test("Vattnets Hus Kalmar keeps teaching, rehabilitation and water-park readings with their pool cards", async () => {
  const date = "2026-12-04", checkedAt = "2026-12-04T08:30:00Z";
  const hall = venues.find(item => item.id === "vattnets-hus-kalmar");
  const park = venues.find(item => item.id === "vattnets-hus-kalmar-vattenlandet");
  const card = (name, ...lines) => `<div class="styles_contentContainer__example"><p>${name}</p>${lines.map(line => `<p>${line}</p>`).join("")}</div>`;
  const facts = "<main>" +
    card("Babypool", "Djup: 0,3 meter", "Temperatur: 33 grader") +
    card("Barnpool", "Djup: 0,0-0,6 meter", "Temperatur: 33 grader") +
    card("Bubbelpool", "Djup: 0,9 meter", "Temperatur: 33 grader") +
    card("Aktivitetspool", "Djup: 0,5-1,20 djup", "Temperatur: 30 grader") +
    card("Rehab-bassäng", "Höj-och sänkbar botten: 0-2 meter", "Temperatur: 33 grader.", "Leta efter Multibassäng 3 Regionen.") +
    card("Träningbassäng", "Djup: 1,20 m -3,80 m", "Temperatur: 28 grader") +
    card("Undervisningsbassänger", "Höj-och sänkbar botten: 0-2 meter", "Temperatur: 33 grader.") +
    card("Spa", "Djup: 0,5 meter", "Temperatur: 40 grader") + "</main>";
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const schedule = days.map(day => `<p>${day}</p><p>10.00–18.00</p>`).join("");
  const hours = `<main><div><h2>Motionssim</h2>${schedule}</div><div><h2>Vattenlandet</h2>${schedule}</div>
    <p>Receptionen stänger 30 minuter före bassängerna.</p><div id="Avvikande"></div></main>`;
  const sources = new Map([[hall.url, facts], [hall.hoursUrl, hours]]);
  const imported = await importRegistered(async url => sources.get(url),
    (label, read) => [hall.name, park.name].includes(label) || sources.has(label) ? read() : undefined, undefined, checkedAt, date);
  const facility = imported.find(item => item.id === hall.id);
  const [training, leisure] = [hall, park].map(venue => facility.sections.find(section => section.id === venue.id));
  assert.deepEqual(training.pools.map(pool => pool.temperature), [[28, 28], [33, 33], [33, 33]]);
  assert.deepEqual(leisure.pools.map(pool => pool.temperature), [[30, 30], [33, 33], [33, 33], [33, 33]]);
  assert.ok([...training.pools, ...leisure.pools].every(pool => pool.temperatureSource?.url === hall.url));
  assert.equal(training.pools.find(pool => pool.name === "Rehabbassäng").restricted, true);
  assert.ok(training.visit.notes.includes("Motionsbassängen är 1,20–3,80 meter djup."));
  assert.ok(training.visit.notes.includes("Rehabbassängen har ställbart djup på 0–2 meter. Se Multibassäng 3 Regionen i bassängschemat."));
  assert.deepEqual(leisure.visit.notes.filter(note => note.endsWith("meter djup.")), [
    "Aktivitetspoolen är 0,5–1,20 meter djup.", "Barnpoolen är 0–0,6 meter djup.",
    "Babypoolen är 0,3 meter djup.", "Bubbelpoolen är 0,9 meter djup.",
  ]);
});

test("Halmstad Arena reads water temperatures without taking the air readings", () => {
  const venue = venues.find(item => item.id === "halmstad-arena-bad");
  const section = { pools: venue.pools };
  const source = { url: venue.factsUrl, checkedAt: "2026-12-04T08:30:00Z" };
  const card = (name, description) => `<div class="lp-faq-q">${name}</div><div class="lp-faq-a">${description}</div>`;
  const html = "<main>" +
    card("Motionsbassäng", "Bassängen är 25 meter lång. Vattentemperaturen håller 28 grader och lufttemperaturen ligger runt 29 grader.") +
    card("Äventyrsbassäng", "Äventyrsbassängen innehåller en bassäng med en vattentemperatur på 30 grader. Även lufttemperaturen håller 31 grader.") +
    card("Hoppbassäng", "Vattnet i den något ovala bassängen håller 30 grader och djupet är 3,80 meter.") +
    card("Undervisningsbassäng", "Vattentemperaturen är 32 grader och lufttemperaturen är 30 grader.") +
    card("Bubbelpool", "I äventyrsbaddelen finns bubbelpoolen vars 37-gradiga vatten ger skön avkoppling.") +
    card("Bastu", "Vattentemperaturen är 40 grader.") + "</main>";
  refreshNamedPoolTemperatures(section, undefined, venue.poolTemperatures, html, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[28, 28], [30, 30], [30, 30], [32, 32], [37, 37]]);
  assert.ok(section.pools.every(pool => pool.temperatureSource === source));
  assert.equal(section.pools.find(pool => pool.name === "Undervisningsbassäng").restricted, true);
});

test("Halmstad scopes the named outdoor depths and the published basin heating targets", async () => {
  const date = "2026-12-03", checkedAt = date + "T21:40:00Z";
  const cases = [
    ["simstadion-brottet", "Alla bassänger är uppvärmda till", ["Stora bassängen: 120–180 cm", "Mellanbassängen: 60–100 cm", "Lilla bassängen: 10–40 cm"], [25, 25, 25],
      ["Motionsbassängen är 120–180 centimeter djup.", "Undervisningsbassängen är 60–100 centimeter djup.", "Småbarnsbassängen är 10–40 centimeter djup."]],
    ["getingebadet", "Bassängen är uppvärmd till", ["Stora bassängen: 130–160 cm", "Hopphålan: 350 cm", "Lilla bassängens djup: 75–90 cm"], [25, undefined],
      ["Motionsbassängen är 130–160 centimeter djup.", "Hopphålan är 350 centimeter djup.", "Barnbassängen är 75–90 centimeter djup."]],
    ["furulundsbadet", "Bassängen är uppvärmd till", ["Stora bassängen: 120–180 cm", "Mellanbassängen: 80 cm", "Lilla bassängen: 30–40 cm"], [25, undefined, undefined],
      ["Motionsbassängen är 120–180 centimeter djup.", "Undervisningsbassängen är 80 centimeter djup.", "Barnbassängen är 30–40 centimeter djup."]],
  ];
  const season = '<div class="sv-text-portlet-content"><h2>Öppettider och badsäsong</h2><p>Badet har stängt för säsongen.</p></div>';
  const list = (title, items) => `<h2>${title}</h2><ul>${items.map(row => `<li>${row}</li>`).join("")}</ul>`;
  const sources = new Map(), names = [];
  for (const [id, label, rows] of cases) {
    const venue = venues.find(item => item.id === id);
    sources.set(venue.url, `<main>${season}${list("Här finns", [label + " 25 grader"])}
      ${list("Bassängdjup", rows)}${list("Besöksregler", [label + " 40 grader", "Stora bassängen: 500 cm"])}</main>`);
    names.push(venue.name);
  }
  const imported = await importRegistered(async url => sources.get(url),
    (label, read) => names.includes(label) || sources.has(label) ? read() : undefined, undefined, checkedAt, date);
  for (const [id, , , temperatures, notes] of cases) {
    const section = imported.find(v => v.id === id).sections[0];
    assert.deepEqual(section.pools.map(pool => pool.temperature?.[0]), temperatures);
    assert.deepEqual(section.visit.notes.filter(note => note.endsWith("centimeter djup.")), notes);
    assert.ok(section.pools.filter(pool => pool.temperature).every(pool => pool.temperatureSource?.url === section.website));
    assert.equal(section.closure.text, "Stängt för säsongen");
  }
});

test("Malmö attaches the shallow basins and Segevång teaching dimensions to the right outdoor records", () => {
  const date = "2026-12-03", stamp = date + "T21:40:00Z";
  const parse = (id, html, prior) => {
    const venue = venues.find(v => v.id === id);
    return parseRegistered(venue, html, html, date, stamp, undefined, prior).sections[0];
  };
  const segevang = '<div class="sa-paragraph__body"><p>Segevångsbadet byggdes 1969 och inkluderar en 50m bassäng, en 25m x 5m undervisningsbassäng och en plaskdam.</p>'
    + '<p>Öppettider</p><p>30 maj 2026 – 31 augusti 2026</p><ul><li>Måndag–söndag 10.00–20.00</li></ul></div>';
  const teaching = parse("segevangsbadet", segevang);
  assert.deepEqual(teaching.pools.filter(pool => pool.kind === "teaching"), [{ name: "Undervisningsbassäng", kind: "teaching", length: 25 }]);
  assert.ok(teaching.visit.notes.includes("Undervisningsbassängen är 25 × 5 meter."));
  assert.equal(parse("segevangsbadet", segevang.replace("25m x 5m ", ""), teaching).pools[1].length, undefined);
  const season = "<p>Utomhusbadet håller öppet för allmänheten 1 juni – 31 augusti.</p>";
  const indoor = "<p>Inomhus finns en 25-meters undervisningsbassäng, 1 meter djup.</p>";
  const rosengard = parse("rosengardsbadet", `<main><p>Rosengårdsbadet består av ett utomhusbad med en 50-metersbassäng och en plaskpool.</p>${indoor}${season}</main>`);
  assert.deepEqual(rosengard.pools.map(pool => [pool.name, pool.kind]), [["50 m", "lap"], ["Plaskpool", "leisure"]]);
  const lindangen = parse("lindangsbadet", `<main><p>Lindängsbadet består av en 50-metersbassäng, en undervisningsbassäng och en plaskbassäng.</p>${season}</main>`);
  assert.deepEqual(lindangen.pools.map(pool => [pool.name, pool.kind]), [["50 m", "lap"], ["Undervisningsbassäng", "teaching"], ["Plaskbassäng", "leisure"]]);
});

test("Svedala and Bara scope the normal outdoor temperature and current basin inventory", () => {
  const temperature = "<h2>Vattentemperatur</h2><p>Normaltemperaturen i vattnet är 22 grader.</p>"
    + "<p>Temperaturen kan skilja sig något från dag till dag beroende på vädret.</p>"
    + "<h2>Sommarsimskola</h2><p>Normaltemperaturen i vattnet är 24 grader.</p>";
  const cases = [
    ["svedala-friluftsbad", ["Simbassäng, 50x21 meter. Djup 1,2–1,9 meter.", "Undervisnings-bassäng, 25x12,5 meter. Djup 0,7–0,9 meter.", "Barnbassäng"],
      [22, 22, undefined], ["Simbassängen är 50 × 21 meter och 1,2–1,9 meter djup.", "Undervisningsbassängen är 25 × 12,5 meter och 0,7–0,9 meter djup."]],
    ["bara-badsjo", ["En stor bassäng som är rundformad med sluttande golv", "En barnbassäng"],
      [22, undefined], ["Stora bassängen är rund och har sluttande botten."]],
  ];
  for (const [id, rows, expectedTargets, expectedNotes] of cases) {
    const venue = venues.find(v => v.id === id);
    const html = `<main><h2>Bassänger</h2><ol>${rows.map(row => `<li>${row}</li>`).join("")}</ol>${temperature}</main>`;
    const source = { url: venue.url, checkedAt: "2026-12-03T22:00:00Z" };
    const section = svedalaOutdoorPoolDetails(load(html), venue.url, venue);
    refreshNamedPoolTemperatures(section, undefined, venue.poolTemperatures, html, source);
    assert.deepEqual(section.notes, [...expectedNotes, "Vattentemperaturen varierar med vädret."]);
    assert.deepEqual(section.pools.map(pool => pool.temperatureApproximate), expectedTargets);
    assert.ok(section.pools.every(pool => pool.temperature === undefined));
    assert.ok(section.pools.filter(pool => pool.temperatureApproximate).every(pool => pool.temperatureSource === source));
  }
});

test("Trelleborg uses the accessible warm water basin's temperature for rehab alone", () => {
  const venue = venues.find(v => v.id === "trelleborgs-badhus");
  const config = venue.poolTemperatures;
  const section = { pools: venue.pools };
  const source = { url: config.url, checkedAt: "2026-12-03T22:00:00Z" };
  const html = "<main><h2>Tillgänglighet</h2><p>Varmvattenbassängen håller 33 grader och har inställbart djup ned till 1,5 meter.</p>"
    + "<h2>Simskola</h2><p>Varmvattenbassängen håller 34 grader och har inställbart djup ned till 1,5 meter.</p></main>";
  refreshNamedPoolTemperatures(section, undefined, config, html, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [undefined, undefined, undefined, [33, 33]]);
  assert.equal(section.pools[3].temperatureSource, source);
});

test("Piteå uses the named basin measurements from each facility's pool panel", () => {
  const checkedAt = "2026-12-03T08:30:00Z";
  const panel = (title, rows) => `<div class="panel"><div class="panel-heading">${title}</div><div class="panel-body">${rows}</div></div>`;
  const otherPanel = panel("Priser", "<p>Bassängens mått 15 x 30 m, djup 1 - 4 m, vattentemp 30°</p>");
  const cases = [
    ["ojeby-simhall", "<p><strong>Stora bassängen<br></strong>Bassängens mått 10 x 25 m, djup 0,9 - 3.5 m, vattentemp 28°</p>"
      + "<p><strong>Varmvattenbassängen<br></strong>Bassängens mått 5 x 10 m, djup 0,9 - 1.5 m, vattentemp 34°</p>"
      + "<p><strong>Annan bassäng</strong>Bassängens mått 15 x 30 m, djup 1 - 4 m, vattentemp 30°</p>",
    [[25, 28, "25 × 10 meter och 0,9–3,5 meter djup"], [10, 34, "10 × 5 meter och 0,9–1,5 meter djup"]]],
    ["munksunds-simhall", "<p><span>Bassängens mått 8 x 25 m, djup 0,9 - 3.0 m, vattentemp 28°</span></p>",
      [[25, 28, "25 × 8 meter och 0,9–3 meter djup"]]],
    ["hortlax-simhall", "<p>Bassängens mått 16,67 x 5,5 m, djup 0,9 - 1.20 m, vattentemp 32°</p>",
      [[16.67, 32, "16,67 × 5,5 meter och 0,9–1,2 meter djup"]]],
  ];
  for (const [id, markup, expected] of cases) {
    const venue = venues.find(item => item.id === id);
    const details = piteaPoolDetails(load(`<main>${otherPanel}${panel(venue.poolPanel, markup)}</main>`), venue.url, venue, checkedAt);
    assert.deepEqual(details.pools, venue.pools.map((pool, index) => {
      const reading = expected[index];
      return reading ? { ...pool, length: reading[0], temperature: [reading[1], reading[1]], temperatureSource: { url: venue.url, checkedAt } } : pool;
    }));
    assert.deepEqual(details.notes, expected.map((reading, index) => `${venue.pools[index].name} är ${reading[2]}.`));
    assert.equal(piteaPoolDetails(load(`<main>${otherPanel}</main>`), venue.url, venue, checkedAt), undefined);
  }
});

test("Hagabadet keeps the nominal, Thursday and approximate readings distinct", () => {
  const venue = venues.find(item => item.id === "hagabadet-orebro");
  const checkedAt = "2026-12-03T08:30:00Z";
  const source = { url: venue.url, checkedAt };
  const markup = `<main><h4>Badanläggning</h4><ul>
    <li>25 meters-bassäng med en temperatur på 30 grader. Varje torsdag är det 34 grader.</li>
    <li>Plaskbassäng med temperatur på cirka 32 grader och vattendjup på 20 cm.</li>
    <li>Bubbelpool.</li></ul>
    <h4>Babysim och Minisim</h4><p>Temperaturen är 34 grader.</p></main>`;
  const details = hagabadetPoolDetails(load(markup), source.url, venue, checkedAt);
  assert.deepEqual(details.pools, [
    { ...venue.pools[0], temperature: [30, 30], temperatureSource: source },
    { ...venue.pools[1], temperatureApproximate: 32, temperatureSource: source },
    { name: "Bubbelpool", kind: "leisure" },
  ]);
  assert.deepEqual(details.notes, ["På torsdagar håller 25-metersbassängen 34 grader."]);
  const removed = markup.replace("<h4>Badanläggning</h4>", "<h4>Tidigare badinformation</h4>");
  assert.deepEqual(hagabadetPoolDetails(load(removed), source.url, venue, checkedAt).pools, venue.pools);
});

test("named basin temperatures refresh for Tranås, Skepplanda and Motala", () => {
  const cases = [
    ["fyrishov", `<h1 class="flush--top">Tropisk värme och 30 grader i vattnet</h1>
      <p>Miljön är tropisk med 32 grader i luften och 30 grader i vattnet.</p>`, [undefined, [30, 30]]],
    ["tranas-simhall", `<h2>Varmare temperatur i lilla bassängen</h2>
      <p>Lilla bassängen är nu tempererad till 34,5 grader. För att besöka lilla bassängen under minibad behöver du uppfylla villkoren.</p>`,
    [undefined, [34.5, 34.5], undefined, undefined]],
    ["skepplanda-simhall", `<h2>Om Skepplanda simhall</h2>
      <p>Bassängen är 25 m lång och 10 m bred. Djupet är 90 cm. Normaltemperaturen på vattnet är 29 °C,
      men vissa perioder erbjuds varmvattenbad då temperaturen höjs till 34 °C.</p>`, [[29, 29]]],
    ["motala-simhall", `<h2>Stora bassängen</h2><p>Stora bassängen är 25 gånger 12,5 meter och vattentemperaturen är 27,6 grader.</p>
      <h2>Lilla bassängen</h2><p>Lilla bassängen är 12,5 gånger 6 meter och vattentemperaturen är 32 grader.</p>`, [[27.6, 27.6], [32, 32]]],
  ];
  for (const [id, markup, expected] of cases) {
    const venue = venues.find(item => item.id === id);
    const config = venue.poolTemperatures;
    const source = { url: config.url ?? venue.url, checkedAt: "2026-12-03T08:30:00Z" };
    const section = { pools: venue.pools };
    refreshNamedPoolTemperatures(section, undefined, config, "<main>" + markup + "</main>", source);
    assert.deepEqual(section.pools.map(pool => pool.temperature), expected, id);
    assert.deepEqual(section.pools.map(pool => pool.temperatureSource), expected.map(reading => reading && source), id);
    const outage = { pools: venue.pools };
    refreshNamedPoolTemperatures(outage, section, config, undefined, { ...source, checkedAt: "2026-12-04T08:30:00Z" });
    assert.deepEqual(outage, section, id);
  }

  const skepplanda = venues.find(item => item.id === "skepplanda-simhall");
  const activityOnly = `<main><p>Bassängen är 25 m lång och 10 m bred. Djupet är 90 cm.
    Vissa perioder erbjuds varmvattenbad då temperaturen höjs till 34 °C.</p></main>`;
  const section = { pools: skepplanda.pools };
  refreshNamedPoolTemperatures(section, undefined, skepplanda.poolTemperatures, activityOnly, { url: skepplanda.url });
  assert.equal(section.pools[0].temperature, undefined);
});

test("operator water temperature minimums apply to the stated outdoor basins", () => {
  const examples = [
    ["mellanselsbadet", "Mellansels tempererade utomhusbad består av 3 pooler med en vattentemperatur av minst 26 °C, i följande storlekar:", 26],
    ["fjardhundrabadet", "Ett säsongsöppet, uppvärmt utomhusbad i lugn miljö i Fjärdhundra. Vattentemperaturen är minst 25 grader. I år är poolerna dessutom ommålade.", 25],
    ["valkebobadet", "Bassängerna värms miljövänligt med fjärrvärme från Tekniska verken. Alltid minst 25 grader i vattnet!", 25],
    ["malenbadet", "Bassängerna är fyllda med friskt havsvatten och håller minst 25 grader.", 25],
  ];
  for (const [id, description, minimum] of examples) {
    const venue = venues.find(item => item.id === id);
    const source = { url: venue.url, checkedAt: "2026-12-03T08:30:00Z" };
    const section = { pools: venue.pools };
    refreshNamedPoolTemperatureMinimums(section, undefined, venue.poolTemperatureMinimums, "<main><p>" + description + "</p></main>", source);
    assert.deepEqual(section.pools, venue.pools.map(pool => ({
      ...pool, temperatureMinimum: minimum, temperatureMinimumSource: source,
    })), id);
  }
});

test("Delsbo's published starting temperature is a minimum for the main outdoor basin", () => {
  const venue = venues.find(item => item.id === "delsbo-utebad");
  const section = { pools: venue.pools };
  const source = { url: venue.url, checkedAt: "2026-12-03T08:30:00Z" };
  const page = "<main><p>Utebadet i Delsbo erbjuder tempererat bad från 27 grader. Vi har även en barnpool.</p></main>";
  refreshNamedPoolTemperatureMinimums(section, undefined, venue.poolTemperatureMinimums, page, source);
  assert.deepEqual(section.pools.map(pool => pool.temperatureMinimum), [27, undefined]);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [undefined, undefined]);
  assert.deepEqual(section.pools[0].temperatureMinimumSource, source);

  refreshNamedPoolTemperatureMinimums(section, undefined, venue.poolTemperatureMinimums,
    page.replace("från 27 grader", "från 27 grader under simskolan"), source);
  assert.deepEqual(section.pools, venue.pools);
});

test("Midgårdsbadet reads each indoor basin temperature from its own map heading", () => {
  const venue = venues.find(item => item.id === "midgardsbadet");
  const config = venue.poolTemperatures;
  const section = { pools: venue.pools };
  const source = { url: config.url, checkedAt: "2026-12-03T20:20:00Z" };
  const map = `<main><h2>Förklaring av delarna i kartan</h2>
    <h3>1. Motionsbassäng</h3><ul><li>8 simbanor.</li><li>Temperatur: 28 grader.</li></ul>
    <h3>2. Barnbassäng</h3><ul><li>Temperatur: 30 grader.</li></ul>
    <h3>3. Undervisningsbassäng</h3><ul><li>Temperatur: 32 grader.</li></ul>
    <h3>4. Rehabbassäng</h3><ul><li>Temperatur: 34 grader.</li></ul></main>`;
  refreshNamedPoolTemperatures(section, undefined, config, map, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[28, 28], [32, 32], [34, 34], [30, 30]]);
  assert.ok(section.pools.every(pool => pool.temperatureSource === source && pool.temperatureMinimum === undefined));
  assert.equal(section.pools[2].restricted, true);

  refreshNamedPoolTemperatures(section, undefined, config, map.replace("Temperatur: 34 grader.", "Temperatur: minst 34 grader."), source);
  assert.equal(section.pools[2].temperature, undefined);
  assert.equal(section.pools[2].temperatureSource, undefined);
  assert.deepEqual(section.pools[1].temperature, [32, 32]);
});

test("Gustavsbergsbadet distinguishes approximate water temperature, named ranges, and air temperature", () => {
  const venue = venues.find(item => item.id === "gustavsbergsbadet");
  const [lapConfig, adventureConfig, teachingConfig] = venue.poolTemperatures;
  const section = { pools: venue.pools };
  const checkedAt = "2026-12-03T20:20:00Z";
  const lapSource = { url: lapConfig.url, checkedAt };
  const adventureSource = { url: adventureConfig.url, checkedAt };
  const lap = `<main><ul><li>Bassängens storlek: 25x12,5 meter</li><li>Vattnets temperatur: ~ 27°C</li>
    <li>Temperatur i luften: ~ 28°C</li></ul></main>`;
  const adventure = `<main><p>Temperaturer i anläggningen<br>Äventyrsbad: 28-30°C<br>Babyplask: 30-32°C<br>
    Varm bubbelpool: 35-37°C<br>I luften: ~ 30°C</p>
    <p>Undervisningsbassängen<br>Det finns även en bassäng med höj- och sänkbar botten. Den är 10x6 meter stor med en vattentemperatur på 31-33°C och ~ 31°C i luften.</p></main>`;
  const apply = (target, prior, lapHtml, adventureHtml, stamp) => {
    refreshNamedPoolTemperatures(target, prior, lapConfig, lapHtml, { ...lapSource, checkedAt: stamp });
    refreshNamedPoolTemperatures(target, prior, adventureConfig, adventureHtml, { ...adventureSource, checkedAt: stamp });
    refreshNamedPoolTemperatures(target, prior, teachingConfig, adventureHtml, { ...adventureSource, checkedAt: stamp });
  };
  apply(section, undefined, lap, adventure, checkedAt);
  const mainPool = section.pools.find(pool => pool.kind === "lap");
  const hotTub = section.pools.find(pool => pool.name === "Varm bubbelpool");
  assert.deepEqual(mainPool, { ...venue.pools[0], temperatureApproximate: 27, temperatureSource: lapSource });
  assert.deepEqual(hotTub, { name: "Varm bubbelpool", kind: "leisure", temperature: [35, 37], temperatureSource: adventureSource });
  assert.deepEqual(section.pools.map(pool => pool.temperature), [undefined, [31, 33], [28, 30], [30, 32], [35, 37], undefined, undefined]);
  assert.ok(section.pools.slice(1, 5).every(pool => pool.temperatureSource.url === adventureSource.url));

  const source = { url: venue.poolTemperatures[3].url, checkedAt };
  const relax = { pools: venue.pools };
  refreshNamedPoolTemperatures(relax, undefined, venue.poolTemperatures[3], "<p>Bubbelpool: 35-38°C i vattnet<br>Kallpool utomhus: beroende av väder</p>", source);
  assert.deepEqual(relax.pools.find(x => x.name === "Bubbelpool i Relaxen").temperature, [35, 38]);
  assert.ok(relax.pools.filter(x => x.name !== "Bubbelpool i Relaxen").every(x => x.temperature === undefined));
  const prior = { pools: section.pools };
  const later = "2026-12-04T20:20:00Z";
  const outage = { pools: venue.pools };
  apply(outage, prior, undefined, undefined, later);
  assert.deepEqual(outage, prior);

  apply(section, prior, lap.replace("~ 27°C", "minst 27°C"),
    adventure.replace("Varm bubbelpool:", "Ångbastu:").replace("Äventyrsbad: 28-30°C", "Äventyrsbad:").replace("Babyplask: 30-32°C", "Babyplask:")
      .replace("31-33°C och ~ 31°C i luften", "begäran och ~ 31°C i luften"), later);
  assert.deepEqual(section.pools, venue.pools);
});

test("Hörby imports named basin minimums and keeps their original source date during an outage", async () => {
  const venue = venues.find(item => item.id === "lagedammsbadet");
  const sourceUrl = venue.poolTemperatureMinimums.url;
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const hours = "<main><table><tr><th>Öppettider Allmänt Bad</th></tr>"
    + weekdays.map(day => "<tr><td>" + day + "</td><td>12:00–20:00</td></tr>").join("") + "</table></main>";
  const facts = "<main><h1>Lågedammsbadet</h1></main>";
  const child = "Vår barnbassäng är populär. Bassängen har ett djup på 25cm och håller minst 32grader.";
  const teaching = "Vår övningsbassäng har en sluttande botten. Bassängen håller minst 32grader och är 7m bred och 10m lång.";
  const page = (childDescription, teachingDescription) =>
    "<main><p>" + childDescription + "</p><p>" + teachingDescription + "</p><p>Vattnet i 50-metersbassängen håller minst 29 grader.</p></main>";
  let basinPage = page(child, teaching);
  const refresh = (previous, checkedAt) => importRegistered(async url => {
    if (url === venue.url) return facts;
    if (url === venue.hoursUrl) return hours;
    if (url === sourceUrl && basinPage) return basinPage;
    throw new Error("Unreachable source: " + url);
  }, async (label, run) => {
    if (label === venue.name) return run();
    if (label.startsWith("https:")) return run().catch(() => undefined);
  }, previous, checkedAt, "2026-12-03");

  const checkedAt = "2026-12-03T08:30:00Z";
  const facilities = await refresh(undefined, checkedAt);
  const pools = facilities[0].sections[0].pools;
  const existing = { facilities };
  assert.deepEqual(pools.map(pool => pool.temperatureMinimum), [undefined, undefined, 32, 32, undefined]);
  assert.deepEqual(pools[2].temperatureMinimumSource, { url: sourceUrl, checkedAt });
  assert.deepEqual(pools[3].temperatureMinimumSource, { url: sourceUrl, checkedAt });
  assert.deepEqual(pools[1].temperature, [27, 28]);

  const later = "2026-12-03T09:00:00Z";
  basinPage = undefined;
  const outage = await refresh(existing, later);
  assert.deepEqual(outage[0].sections[0].pools, pools);

  basinPage = page(child.replace("håller minst", "har som mål att hålla minst"),
    teaching.replace("minst 32grader", "minst 32grader under simskolan"));
  const changed = await refresh(existing, later);
  assert.deepEqual(changed[0].sections[0].pools, venue.pools);
});

test("lane refresh reads facility capacity separately from reserved lanes", () => {
  const section = { pools: [
    { name: "Stora bassängen", kind: "lap" },
    { name: "Barnbassängen", kind: "leisure" },
  ] };
  const source = { url: "https://example.com/simhall", checkedAt: "2026-12-03T08:30:00Z" };
  const config = { prefixes: { "Stora bassängen": "Fyra banor är bokade av våra" } };
  const page = "<main><p>Fyra banor är bokade av våra sex banor.</p></main>";
  refreshNamedPoolLaneCounts(section, undefined, config, page, source);
  assert.equal(section.pools[0].lanes, 6);
  assert.deepEqual(section.pools[0].lanesSource, source);
  assert.equal(section.pools[1].lanes, undefined);

  const prior = structuredClone(section);
  const later = { ...source, checkedAt: "2026-12-03T09:00:00Z" };
  refreshNamedPoolLaneCounts(section, prior, config, undefined, later);
  assert.deepEqual(section, prior);
  refreshNamedPoolLaneCounts(section, prior, config, page.replace("sex banor", "åtta stycken banor"), later);
  assert.equal(section.pools[0].lanes, 8);
  assert.deepEqual(section.pools[0].lanesSource, later);
});

test("lane refresh totals only an explicit allocation of the whole basin", () => {
  const pool = { name: "Motionsbassäng med hopptorn", kind: "lap", length: 25 };
  const section = { pools: [pool] };
  const source = { url: "https://example.se/simhall", checkedAt: "2026-12-03T08:30:00Z" };
  const config = { prefixes: { [pool.name]: "Allmänbad innebär" }, countRemainingLanes: true };
  const page = "<main><p>Allmänbad innebär två banor avsedda för motionssim och de tre resterande banorna är för bad och lek.</p>"
    + "<p>Tre banor tillgängliga klockan 06.00-07.00.</p></main>";
  refreshNamedPoolLaneCounts(section, undefined, config, page, source);
  assert.equal(section.pools[0].lanes, 5);
  assert.deepEqual(section.pools[0].lanesSource, source);
  refreshNamedPoolLaneCounts(section, undefined, config, page.replace(" och de tre resterande banorna är för bad och lek", ""), source);
  assert.deepEqual(section.pools[0], pool);
});

test("Uppsala Simarena prefers basin-specific lane and temperature sources", async () => {
  const venue = venues.find(item => item.id === "uppsala-simarena");
  const url50 = venue.url + "bassang-50-meter/";
  const url25 = venue.url + "bassang-25-meter/";
  const urlMulti = venue.url + "multibassang/";
  const table = title => `<table><tr><th>${title}</th><th>Tid</th></tr><tr><td>Måndag</td><td>07.00–20.00</td></tr></table>`;
  const hours = "<main><h2>Bassäng 50 meter</h2>" + table("Bana 25 meter Dag") + table("Bana 50 meter Dag") +
    "<h2>Bassäng 25 meter</h2>" + table("Dag") + "<h2>Multibassäng</h2>" + table("Dag") +
    "<h2>Hoppbassäng</h2>" + table("Dag") +
    "<h2>Avvikande öppettider under helger och röda dagar</h2><h3>Stängda dagar</h3><ul><li>Julafton</li></ul>" +
    "<h3>Öppet till 15.00</h3><ul><li>Juldagen</li></ul></main>";
  const sources = new Map([
    [venue.url, "<main><h2>Multibassäng</h2><p>33 grader.</p></main>"],
    [urlMulti, "<main><h1>Multibassäng</h1><h3>Multibassängen</h3><ul><li>Vattentemperatur: 34 grader</li></ul></main>"],
    [venue.hoursUrl, hours],
    [url50, "<main><h1>Bassäng 50 meter</h1><h3>Bassängen</h3><ul><li>Simbanor: 10</li></ul></main>"],
    [url25, "<main><h1>Bassäng 25 meter</h1><h3>Bassäng 25 meter</h3><ul><li>simbanor: 4</li></ul></main>"],
  ]);
  const refresh = (previous, stamp) => importRegistered(async url => {
    if (!sources.has(url)) throw new Error("Missing source");
    return sources.get(url);
  }, async (label, run) => {
    if (label === venue.name) return run();
    if (label.startsWith("https:")) return run().catch(() => undefined);
  }, previous, stamp, "2026-12-03");

  const checkedAt = "2026-12-03T08:30:00Z";
  const facilities = await refresh(undefined, checkedAt);
  const [long, short, multi] = facilities[0].sections[0].pools;
  assert.equal(long.lanes, 10);
  assert.deepEqual(long.lanesSource, { url: url50, checkedAt });
  assert.equal(short.lanes, 4);
  assert.deepEqual(short.lanesSource, { url: url25, checkedAt });
  assert.deepEqual(multi.temperature, [34, 34]);
  assert.deepEqual(multi.temperatureSource, { url: urlMulti, checkedAt });

  sources.delete(urlMulti);
  sources.delete(url50);
  sources.set(url25, sources.get(url25).replace("simbanor: 4", "Simbanor: 2 banor öppna för motionssim."));
  const nextCheck = "2026-12-03T09:00:00Z";
  const updated = await refresh({ facilities }, nextCheck);
  const [retained, unconfirmed, fallback] = updated[0].sections[0].pools;
  assert.deepEqual(retained, long);
  assert.equal(unconfirmed.lanes, undefined);
  assert.equal(unconfirmed.lanesSource, undefined);
  assert.deepEqual(fallback.temperature, [33, 33]);
  assert.deepEqual(fallback.temperatureSource, { url: venue.url, checkedAt: nextCheck });
});

test("Högevall scopes adventure temperatures and competition lanes to the named basins", () => {
  const venue = venues.find(item => item.id === "hogevall");
  const section = { pools: venue.pools };
  const checkedAt = "2026-12-03T08:30:00Z";
  const [inventory, adventure] = venue.poolTemperatures;
  const indoor = `<main><h1>Våra bassänger på Högevall</h1>
    <h2>Träningsbassäng</h2><p>Vi har en 50-meters träningsbassäng med 6 banor. Vattentemperaturen är 27 grader.</p>
    <h2>Tävlingsbassäng</h2><p>Tävlingsbassängen är 25 meter lång och 12,5 meter bred fördelat på 8 banor. Vattentemperaturen är 27 grader.</p>
    <h2>Kombibassäng</h2><p>Vattentemperaturen är 32–33 grader.</p>
    <h2>Undervisningsbassäng</h2><p>Vattentemperaturen är 33 grader.</p></main>`;
  const leisure = `<main><h2>Vågpool</h2><p>Här är vattnet 28 grader varmt.</p>
    <h2>Varmpool</h2><p>Njut av det 38 gradiga vattnet.</p><h2>Utomhuspool</h2><p>Simma med strömmen.</p>
    <h2>Djungelbad för de minsta barnen</h2><p>Temperaturen i Djungelbadet är 33–34 grader.</p></main>`;
  refreshNamedPoolTemperatures(section, undefined, inventory, indoor, { url: inventory.url, checkedAt });
  refreshNamedPoolTemperatures(section, undefined, adventure, leisure, { url: adventure.url, checkedAt });
  refreshNamedPoolLaneCounts(section, undefined, venue.poolLaneCounts, indoor, { url: inventory.url, checkedAt });
  assert.deepEqual(section.pools.map(pool => [pool.name, pool.temperature, pool.lanes]), [
    ["50 m", [27, 27], 6], ["Tävlingsbassäng", [27, 27], 8], ["Vågpool", [28, 28], undefined],
    ["Varmpool", [38, 38], undefined], ["Djungelbadet", [33, 34], undefined], ["Utomhuspool", undefined, undefined],
    ["Kombibassäng", [32, 33], undefined], ["Undervisningsbassäng", [33, 33], undefined],
  ]);
});

test("Kristinedal reads its basin temperature after the general exercise advice", () => {
  const venue = venues.find(item => item.id === "kristinedals-simhall");
  const section = { pools: venue.pools };
  const source = { url: venue.url, checkedAt: "2026-12-03T08:30:00Z" };
  const html = `<div class="quart-article-text"><p>En bra vattentemperatur för vattenträning är mellan 25-34 grader.
    Vi på Kristinedals Träningscenter har en motionsbassäng som har en temperatur på 27,5 grader vilket är optimalt.
    Djupet på bassängen börjar på 1,2 meter och sträcker sig till 1,8 meter.</p></div>`;
  refreshNamedPoolTemperatures(section, undefined, venue.poolTemperatures, html, source);
  assert.deepEqual(section.pools[0], { ...venue.pools[0], temperature: [27.5, 27.5], temperatureSource: source });
});

test("an explicit shared water temperature applies to all named basins", () => {
  const section = { pools: [
    { name: "Stora bassängen", kind: "lap" },
    { name: "Barnbassängen", kind: "leisure" },
  ] };
  const source = { url: "https://example.com/utebad", checkedAt: "2026-12-03T08:30:00Z" };
  const config = { allPoolsPrefix: "Vattnet i båda bassängerna håller" };
  refreshNamedPoolTemperatures(section, undefined, config,
    "<main><p>Vattnet i båda bassängerna håller mellan 22 och 27 grader.</p><p>Bastun håller 80 grader.</p></main>", source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[22, 27], [22, 27]]);
  assert.deepEqual(section.pools.map(pool => pool.temperatureSource), [source, source]);
  refreshNamedPoolTemperatures(section, undefined, config,
    "<main><p>Vattnet i båda bassängerna håller 27° och är uppvärmt.</p></main>", source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[27, 27], [27, 27]]);
  refreshNamedPoolTemperatures(section, undefined, config,
    "<main><p>Vattnet i båda bassängerna håller 27° F.</p></main>", source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [undefined, undefined]);
});

test("selected text reads a temperature published directly before a basin list", () => {
  const section = { pools: [
    { name: "Tävlingsbassäng", kind: "lap" },
    { name: "Undervisningsbassäng", kind: "teaching" },
    { name: "Hoppbassäng", kind: "leisure" },
    { name: "Plaskbassäng", kind: "leisure" },
  ] };
  const source = { url: "https://forshedabadet.se/badet/", checkedAt: "2026-12-03T08:30:00Z" };
  const config = {
    selector: ".elementor-widget-text-editor > .elementor-widget-container",
    allPoolsPrefix: "Bassängområdet består av fyra tempererade bassänger, uppvärmda till",
  };
  const html = `<main><h3>Bassängerna</h3>
    <div class="elementor-widget-text-editor"><div class="elementor-widget-container">
      Bassängområdet består av fyra tempererade bassänger, uppvärmda till 27 grader.
      <ul><li>En 25-metersbassäng</li><li>En hoppbassäng</li>
        <li>En undervisningsbassäng</li><li>En plaskbassäng</li></ul>
    </div></div>
    <footer><p>Bassängområdet består av fyra tempererade bassänger, uppvärmda till 35 grader.</p></footer></main>`;
  refreshNamedPoolTemperatures(section, undefined, config, html, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[27, 27], [27, 27], [27, 27], [27, 27]]);
  assert.deepEqual(section.pools.map(pool => pool.temperatureSource), [source, source, source, source]);
});

test("municipal readings stay with their basin and the correct part of a shared site", () => {
  const config = { heading: "Inomhusbadet", prefixes: { "Undervisningsbassängen": "Undervisningsbassäng," } };
  const pools = [{ name: "Undervisningsbassängen", kind: "teaching" }, { name: "Knattelandet", kind: "leisure" }];
  const source = { url: "https://example.se/simhall", checkedAt: "2026-12-03T08:00:00Z" };
  const html = "<main><h2>Inomhusbadet</h2><h3>Undervisningsbassäng, 32 grader</h3>"
    + "<h2>Utomhusbadet</h2><h3>Undervisningsbassäng, 27 grader</h3></main>";
  const section = { pools };
  refreshNamedPoolTemperatures(section, undefined, config, html, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[32, 32], undefined]);
  assert.equal(pools[0].temperature, undefined);
  assert.deepEqual(section.pools[0].temperatureSource, source);
  const outage = { pools };
  const next = { ...source, checkedAt: "2026-12-03T08:30:00Z" };
  refreshNamedPoolTemperatures(outage, section, config, undefined, next);
  assert.deepEqual(outage.pools[0].temperatureSource, source);
  refreshNamedPoolTemperatures(outage, section, config, html.replace("32 grader", "läs mer"), next);
  assert.equal(outage.pools[0].temperature, undefined);
  refreshNamedPoolTemperatures(outage, undefined, config, html.replace("32 grader", "mellan 31 och 33 grader"), next);
  assert.deepEqual(outage.pools[0].temperature, [31, 33]);
});

test("nearby pool headings scope readings that omit the name of the basin", () => {
  const pools = [{ name: "Stora poolen", kind: "leisure" }, { name: "Bubbelpoolen", kind: "leisure" }];
  const config = { headings: { "Stora poolen": "Stora poolen", Bubbelpoolen: "Bubbelpool" } };
  const html = "<main><h3>Stora poolen</h3><ul><li>180–130 cm djup, 32 grader.</li></ul>"
    + "<h3>Bubbelpool</h3><ul><li>37 grader.</li></ul><h3>Bastu</h3><p>40 grader.</p></main>";
  const source = { url: "https://example.se/bad", checkedAt: "2026-12-03T08:30:00Z" };
  const section = { pools };
  refreshNamedPoolTemperatures(section, undefined, config, html, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[32, 32], [37, 37]]);
  assert.deepEqual(section.pools.map(pool => pool.temperatureSource), [source, source]);

  const next = { ...source, checkedAt: "2026-12-03T09:00:00Z" };
  const updated = { pools: section.pools };
  refreshNamedPoolTemperatures(updated, section, config, html.replace("37 grader.", "Läs mer."), next);
  assert.equal(updated.pools[1].temperature, undefined);
  assert.equal(updated.pools[1].temperatureSource, undefined);
});

test("Smögens Hafvsbad keeps the seasonal outdoor range separate from other spa temperatures", () => {
  const venue = venues.find(item => item.id === "smogens-hafvsbad");
  const section = { pools: venue.pools };
  const source = { url: venue.url, checkedAt: "2026-12-03T08:30:00Z" };
  const page = `<main>
    <div class="sgpb-main-html-content-wrapper">
      <p>Inomhuspoolen med panoramafönster omfamnas av en temperatur på 31 grader.</p>
      <p>Sjunk ner i 37 grader, slappna av och frigör stressen i vår bubblande bubbelpool.</p>
      <p>Sjunk ner i 40 grader i en annan del av spaet.</p>
      <p>I västerläge, insjunken i vår uteterrass, med utsikt mot havet passar vår utepool både för sommar som vinter.
        Temperaturen varierar efter säsong men ligger på 35/38 grader.</p>
    </div>
  </main>`;
  for (const config of venue.poolTemperatures) refreshNamedPoolTemperatures(section, undefined, config, page, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[31, 31], [37, 37], [35, 38]]);
  assert.deepEqual(section.pools.map(pool => pool.temperatureSource), [source, source, source]);

  const outdoor = venue.poolTemperatures.find(config => config.seasonalRange);
  const next = { ...source, checkedAt: "2026-12-03T09:30:00Z" };
  const updated = { pools: venue.pools };
  refreshNamedPoolTemperatures(updated, section, outdoor, undefined, next);
  assert.deepEqual(updated.pools[2], section.pools[2]);
  refreshNamedPoolTemperatures(updated, section, outdoor, page.replace("35/38", "minst 35"), next);
  assert.equal(updated.pools[2].temperature, undefined);
  assert.equal(updated.pools[2].temperatureSource, undefined);
});

test("Sundstabadet keeps the operating ranges and the approximate warm-pool temperature", () => {
  const venue = venues.find(item => item.id === "sundstabadet");
  const section = { pools: venue.pools };
  const [published, warm] = venue.poolTemperatures;
  const checkedAt = "2026-12-03T22:00:00Z";
  const rules = `<main><h3>Inför och under ditt besök</h3><ul><li>Temperaturen i våra bassänger är följande:
    Aktivitetsbassängen: 32-33 grader, Stora bassängen och Motionsbassängen: 27-28 grader,
    Upplevelsebadet: 30 grader, barnlandet i Upplevelsebadet: 32-33 grader.</li></ul></main>`;
  const experience = `<main><h2>Utomhuspool med strömvirvel</h2><p>Här håller vattnet temperaturen cirka 30 grader.</p>
    <h2>Varmpool med sittplatser</h2><p>Mellan poolerna finns en rund pool. Här håller vattnet temperaturen cirka 34 grader.</p></main>`;
  refreshNamedPoolTemperatures(section, undefined, published, rules, { url: published.url, checkedAt });
  refreshNamedPoolTemperatures(section, undefined, warm, experience, { url: warm.url, checkedAt });
  assert.deepEqual(section.pools.map(pool => pool.temperature ?? pool.temperatureApproximate),
    [[27, 28], [27, 28], [30, 30], [32, 33], 34]);
  assert.equal(section.pools.at(-1).temperatureSource.url, warm.url);
});

test("Karlskrona and Rödeby keep the municipal measurements with the named indoor and outdoor pools", async () => {
  const ids = ["karlskrona-simhall", "rodeby-simhall", "rodeby-utebad"];
  const [central, indoor, outdoor] = ids.map(id => venues.find(venue => venue.id === id));
  const date = "2026-12-03", checkedAt = date + "T22:00:00Z";
  const municipal = `<main><h2>Karlskrona simhall och varmbadhus</h2>
    <p>25-metersbassängen är 1,20 meter djup på den grunda delen och 4,0 meter i den djupaste delen.</p>
    <h2>Rödeby simhall och utebad</h2>
    <p>Rödeby simhall har en 25-metersbassäng. Temperaturen i vattnet är mellan 28-29°C och bassängen är 0,90-1,80 meter djup.</p>
    <p>Under sommaren är utebadet öppet och 25-metersbassängen har 26 grader i vattnet. Bassängen är 0,90-3,40 meter djup.</p></main>`;
  const centralTourism = `<main><div class="cbis-product-page"><div class="col-12 mb-4">
    25-metersbassängen är 1,20 meter djup på den grunda delen och 4,0 meter i den djupaste delen av bassängen.
    Temperaturen i vattnet är 26,5-27,5°C.<br>Förutom 25 metersbassängen finns en avskild och uppvärmd barnbassäng 32 grader, redskapsträning och löpband.
    </div></div></main>`;
  const sources = new Map([
    [indoor.url, municipal],
    [central.factsUrl, centralTourism],
    [outdoor.url, "<main>Här finns simhall och tempererat utebad under sommaren.</main>"],
  ]);
  const names = [central.name, indoor.name, outdoor.name];
  const facilities = await importRegistered(async url => sources.get(url),
    (label, read) => names.includes(label) || sources.has(label) ? read() : undefined, undefined, checkedAt, date);
  const sections = facilities.flatMap(facility => facility.sections);
  const [mainHall, indoorPool, outdoorPool] = ids.map(id => sections.find(section => section.id === id));
  assert.deepEqual(mainHall.pools.map(pool => pool.temperature), [[26.5, 27.5], [32, 32]]);
  assert.ok(mainHall.pools.every(pool => pool.temperatureSource?.url === central.factsUrl));
  assert.ok(mainHall.visit.notes.includes("Motionsbassängen är 1,20 meter djup på den grunda delen och 4,0 meter som djupast."));
  assert.deepEqual(indoorPool.pools.map(pool => pool.temperature), [[28, 29], undefined]);
  assert.equal(indoorPool.pools[0].temperatureSource?.url, indoor.url);
  assert.ok(indoorPool.visit.notes.includes("Motionsbassängen inomhus är 0,90–1,80 meter djup."));
  assert.deepEqual(outdoorPool.pools.map(pool => pool.temperature), [[26, 26]]);
  assert.equal(outdoorPool.pools[0].temperatureSource?.url, indoor.url);
  assert.ok(outdoorPool.visit.notes.includes("Utomhusbassängen är 0,90–3,40 meter djup."));
  assert.equal(outdoorPool.closure.text, "Stängt för säsongen");
});


test("Only a confirmed scoped approximate temperature supersedes the same parsed exact value",()=>{
  const url="https://example.test/timetable", source={url,checkedAt:"2026-12-13T08:25:00Z"};
  const balls={pools:[{name:"Bassäng A",temperature:[27,27]},{name:"Bassäng B",temperature:[28,28]},{name:"Obekräftad",temperature:[29,29]}]};
  const config={approximate:true,replaceEqualParsedExact:true,prefixes:{"Bassäng A":"Bassäng A:","Bassäng B":"Bassäng B:"},valueOnly:true};
  const page="<main><p>Bassäng A: 27 grader</p><p>Bassäng B: 27 grader</p></main>";
  refreshNamedPoolTemperatures(balls,undefined,config,page,source);
  assert.equal(balls.pools[0].temperature,undefined);
  assert.equal(balls.pools[0].temperatureApproximate,27);
  assert.deepEqual(balls.pools[1].temperature,[28,28]);
  assert.deepEqual(balls.pools[2].temperature,[29,29]);
});

test("Järvsöbaden refreshes only the spring-fed cellar pool", () => {
  const venue = venues.find(v => v.id === "jarvsobaden-spa");
  const config = venue.poolTemperatures;
  const source = {url:venue.url,checkedAt:"2026-12-14T05:30:00Z"};
  const next = {...source,checkedAt:"2026-12-14T06:00:00Z"};
  const current = {pools:venue.pools}, section = {pools:venue.pools};
  const line = config.prefixes[venue.pools[1].name] + "4-8 grader.";
  const page = '<html><head><link rel="canonical" href="' + source.url + '"></head><body><div data-id="4d87f0"><p>'
    + line + '</p></div><div><p>' + line.replace("4-8","29") + '</p></div></body></html>';
  refreshNamedPoolTemperatures(current,undefined,config,page,source);
  assert.deepEqual(current.pools.map(p => p.temperature),[undefined,[4,8]]);
  assert.deepEqual(current.pools[1].temperatureSource,source);
  refreshNamedPoolTemperatures(section,current,config,undefined,next);
  assert.deepEqual(section,current);
  refreshNamedPoolTemperatures(section,current,config,page.replace("4d87f0","other-widget"),next);
  assert.equal(section.pools[1].temperature,undefined);
  assert.equal(section.pools[1].temperatureSource,undefined);
});

test("Österåsbadet keeps booked teaching and separately ticketed cold pool temperatures scoped", () => {
  const venue = venues.find(v => v.id === "osterasbadet");
  const section = { pools: structuredClone(venue.pools), sources: {} };
  const old = "2026-12-16T11:46:00Z";
  const [teaching, relax] = venue.poolTemperatures;
  const teachingPage = "<main><div class='sv-text-portlet-content'><h2 id='h-Hojochsankbar'>Höj- och sänkbar</h2>"
    + "<p>Temperatur: 32 grader</p></div></main>";
  const relaxPage = "<main><div class='sv-text-portlet-content'><h2 id='h-Kallpool'>Kallpool</h2>"
    + "<p>Vår kallpool håller en uppfriskande temperatur på 12 grader – perfekt efter bastun.</p></div></main>";
  refreshNamedPoolTemperatures(section, undefined, teaching, teachingPage, { url: teaching.url, checkedAt: old });
  refreshNamedPoolTemperatures(section, undefined, relax, relaxPage, { url: relax.url, checkedAt: old });
  const forPool = term => section.pools.find(pool => pool.name.startsWith(term));
  assert.deepEqual(forPool("Undervisningsbassängen").temperature, [32, 32]);
  assert.deepEqual(forPool("Kallpool").temperature, [12, 12]);
  assert.equal(forPool("Kallpool").restricted, true);
  assert.equal(forPool("Familjebadet").temperature, undefined);
  const retry = { pools: structuredClone(venue.pools), sources: {} };
  refreshNamedPoolTemperatures(retry, section, relax, undefined, { url: relax.url, checkedAt: "2026-12-17T11:46:00Z" });
  assert.equal(retry.pools.find(pool => pool.name.startsWith("Kallpool")).temperatureSource.checkedAt, old);
});
