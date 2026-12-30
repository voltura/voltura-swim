import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../public/pilots/dk/catalog.v1.json" with { type: "json" };
import { danishDecemberPages } from "../scripts/danish-december-amenities.mjs";
import { amenityPages, applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";
import { refreshNordicFilters } from "../scripts/nordic-filters.mjs";

test("Danish amenity evidence is bound to the registered section, website and market", () => {
  for (const [id, rule] of danishDecemberPages) {
    const facility = structuredClone(catalogue.facilities.find(f => f.id === id));
    const matches = () => amenityPages("dk", facility).filter(p => p.url === rule.url);
    assert.equal(matches().length, 1, id);
    assert.deepEqual(matches()[0].keys, Object.keys(rule.proof));
    assert.deepEqual(amenityPages("no", facility), []);
    const section = facility.sections[0];
    section.id = "dk-other";
    assert.deepEqual(matches(), []);
    section.id = id;
    section.website = "https://example.org/";
    assert.deepEqual(matches(), []);
  }
});

test("Aabybro refresh records visible pool activities without changing earlier answers or hours", async () => {
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-dgi-huset-aabybro"));
  const section = facility.sections[0];
  const url = "https://dgihusetaabybro.dk/dgi-badet/";
  const checkedAt = "2026-12-12T09:00:00.000Z";
  const html = `<title>DGI Badet - DGI Huset Aabybro</title><main>
    <h1>Svøm en tur i DGI Badet</h1>
    <p>I omklædningsrummene er der skabe og saunaer.</p>
    <p>holdaktiviteter; blandt andet vandgymnastik og vandaerobic</p>
    <p hidden>babysvømning (ekstern samarbejdspartner)</p>
  </main>`;
  section.amenities.sauna = { available: false, source: { url, checkedAt: "2026-12-01T10:00:00.000Z" } };
  for (const key of ["classes", "babysim"]) section.amenities[key] = { available: null };
  const expected = structuredClone(facility);
  expected.sections[0].amenities.classes = { available: true, source: { url, checkedAt } };
  const failures = [];
  await refreshNordicFilters({
    candidate: { ...catalogue, facilities: [facility] }, facility, index: 0, checkedAt,
    canStartSource: () => true, danishFailures: failures, onDanishFilterSource: () => {},
    sharedDownload: async source => {
      assert.equal(source, url);
      return html;
    },
  });
  assert.deepEqual(failures, []);
  assert.deepEqual(facility, expected);
  const page = amenityPages("dk", facility).find(p => p.url === url);
  applyAmenityPage(page, section, html, "2026-12-13T09:00:00.000Z");
  assert.deepEqual(facility, expected);
  assert.throws(() => applyAmenityPage(page, section, html.replace("Svøm en tur", "Træn"), checkedAt), /identity/);
});

test("Svømmestadion Danmark confirms each amenity independently and keeps the original evidence on replay", () => {
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-svoemmestadion-danmark"));
  const section = facility.sections[0];
  const page = amenityPages("dk", facility).find(p => p.url === "https://svdk.dk/");
  const checkedAt = "2026-12-12T10:00:00.000Z";
  const html = `<title>Danmarks største svømmehal og vandland | Svømmestadion Danmark</title>
    <main><h1>Svømmehal og vandland samlet ét sted</h1>
    <p>Spa, wellness og sauna – tag en pause fra hverdagen med boblebad, saunagus og romersk bad</p>
    <p>Her finder du både familieomklædning, handicapvenlige faciliteter og livreddere.</p>
    <p hidden>babysvømning, hos os hedder det Baby Vandvaks.</p>
    <p>Seniorer får rolige svømmetider.</p></main>`;
  for (const key of page.keys) section.amenities[key] = { available: null };
  const expected = structuredClone(section);
  for (const key of ["sauna", "hotTub", "accessible"]) {
    expected.amenities[key] = { available: true, source: { url: page.url, checkedAt } };
  }
  applyAmenityPage(page, section, html, checkedAt);
  assert.deepEqual(section, expected);
  applyAmenityPage(page, section, html, "2026-12-13T10:00:00.000Z");
  assert.deepEqual(section, expected);
  assert.throws(() => applyAmenityPage(page, section, html.replace("samlet ét sted", "i en anden by"), checkedAt), /identity/);
});

test("Bov lessons require named evidence even when another Aabenraa pool offers classes", () => {
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-bov-svoemmehal"));
  const section = facility.sections[0];
  const page = amenityPages("dk", facility).find(p => p.url === "https://aktivaabenraa.dk/svoemmehaller/bov-svoemmehal");
  const checkedAt = "2026-12-12T10:00:00.000Z";
  for (const key of ["classes", "babysim"]) section.amenities[key] = { available: null };
  const pageHtml = hall => `<title>Bov Svømmehal</title><h1>Bov Svømmehal</h1>
    <p>Gå til babysvømning i ${hall}.</p>
    <p>Gå til vandgymnastik i ${hall}.</p>`;
  applyAmenityPage(page, section, pageHtml("Arena Aabenraa"), checkedAt);
  assert.equal(section.amenities.classes.available, null);
  assert.equal(section.amenities.babysim.available, null);
  applyAmenityPage(page, section, pageHtml("Bov Svømmehal"), checkedAt);
  for (const key of ["classes", "babysim"]) {
    assert.deepEqual(section.amenities[key], { available: true, source: { url: page.url, checkedAt } });
  }
});

test("Rundforbi accessibility is specific to the entrance and pool lift, independent of swim lessons", () => {
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-rundforbi-svoemmehal"));
  const section = facility.sections[0];
  const page = amenityPages("dk", facility).find(p => p.url === "https://rudersdal.dk/kultur-og-fritid/svoemmehaller/rundforbi-svoemmehal");
  const checkedAt = "2026-12-12T11:00:00.000Z";
  const html = `<title>Rundforbi Svømmehal | Rudersdal Kommune</title>
    <main><h1>Rundforbi Svømmehal</h1>
    <p>Borgere med handicap</p>
    <p>Der er handicapindgang til svømmehallen, samt lift ned til bassinerne.</p>
    <p>Kravet gælder også, når du er tilmeldt babysvømningshold via f.eks. Sigma Swim.</p>
    <p>Der er ingen Aquafitness d. 23/12 - 03/01</p></main>`;
  for (const key of page.keys) section.amenities[key] = { available: null };
  const expected = structuredClone(section);
  for (const key of ["accessible", "babysim"]) {
    expected.amenities[key] = { available: true, source: { url: page.url, checkedAt } };
  }
  applyAmenityPage(page, section, html, checkedAt);
  assert.deepEqual(section, expected);
  applyAmenityPage(page, section, html.replace("lift ned til bassinerne", "ingen lift"), "2026-12-13T10:00:00.000Z");
  assert.deepEqual(section, expected);
});

test("Kongeåbadet links wheelchair access to the accessibility page independently of ticket prices", () => {
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-kongeaabadet"));
  const section = facility.sections[0];
  const page = amenityPages("dk", facility).find(p => p.url === "https://akturum.dk/kongeabadet/handicapforhold/");
  const checkedAt = "2026-12-12T11:00:00.000Z";
  const html = `<title>Handicapforhold - Akturum</title>
    <h1>Handicapforhold i Kongeåbadet</h1>
    <p>Kongeåbadet tilbyder gode handicapforhold med kørestolsvenlige indgange, separat omklædning og badeforhold med hjælpemidler.</p>`;
  section.amenities.accessible = { available: null };
  assert.equal(section.website, "https://akturum.dk/kongeabadet/priser/");
  const expected = structuredClone(section);
  expected.amenities.accessible = { available: true, source: { url: page.url, checkedAt } };
  assert.throws(() => applyAmenityPage(page, section, html.replace("i Kongeåbadet", "i Slotssøbadet"), checkedAt), /identity/);
  applyAmenityPage(page, section, html, checkedAt);
  assert.deepEqual(section, expected);
});

test("Slangerup uses shared step-free access evidence, never the Frederikssund pool lift", () => {
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-slangerup-svoemmehal"));
  const section = facility.sections[0];
  const page = amenityPages("dk", facility).find(p => p.url.endsWith("/Borgere-med-Handicap-Svoemmehal"));
  const checkedAt = "2026-12-12T11:00:00.000Z";
  const html = `<title>Borgere med Handicap - Svømmehal - Frederikssund Idrætsanlæg</title>
    <h1>Borgere med handicap</h1>
    <p>Frederikssund Svømmehal: Inde i svømmehallen er der en bassinlift.</p>
    <p>Slangerup Svømmehal: Har i øjeblikket ingen bassinlift.</p>`;
  section.amenities.accessible = { available: null };
  applyAmenityPage(page, section, html, checkedAt);
  assert.equal(section.amenities.accessible.available, null);
  const shared = "<p>I begge svømmehaller er der adgangsfrit niveau for borger med handicap, således at alle kan komme niveau-frit fra indgang til bassiner.</p>";
  applyAmenityPage(page, section, html + shared, checkedAt);
  assert.deepEqual(section.amenities.accessible, { available: true, source: { url: page.url, checkedAt } });
});

test("Køge collects gym and café evidence from separate pages without borrowing the site's navigation", () => {
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-koege-svoemmeland"));
  const section = facility.sections[0];
  const pages = amenityPages("dk", facility);
  const gym = pages.find(p => p.url === "https://svoemmeland.dk/fitness");
  const cafe = pages.find(p => p.url === "https://svoemmeland.dk/cafe-bassinkanten.7209.aspx");
  const checkedAt = "2026-12-12T11:00:00.000Z";
  const gymHtml = `<title>Fitness</title>
    <nav>Boblebad SaunaGus Café Bassinkanten</nav>
    <p>Vores hyggelige motionscenter på 1. sal over damernes omklædningsrum</p>`;
  const cafeHtml = `<title>Café Bassinkanten</title>
    <p>I Køge Svømmeland byder Café Bassinkanten på lidt lækkert at spise og drikke.</p>`;
  section.amenities.gym = { available: null };
  section.amenities.cafe = { available: null };
  const expected = structuredClone(section);
  applyAmenityPage(gym, section, gymHtml, checkedAt);
  expected.amenities.gym = { available: true, source: { url: gym.url, checkedAt } };
  assert.deepEqual(section, expected);
  assert.throws(() => applyAmenityPage(cafe, section, gymHtml, checkedAt), /identity/);
  applyAmenityPage(cafe, section, cafeHtml, checkedAt);
  expected.amenities.cafe = { available: true, source: { url: cafe.url, checkedAt } };
  assert.deepEqual(section, expected);
});

test("Frederiksberg's shared baby-swim page only confirms the hall named in its lesson evidence", () => {
  const url = "https://frederiksbergbadene.frederiksberg.dk/baby-og-holdsvoemning";
  const checkedAt = "2026-12-12T11:00:00.000Z";
  const html = `<title>Baby- og holdsvømning</title><h1>Baby- og holdsvømning</h1>
    <p>I Frederiksberg Svømmehal benyttes babybassinet til holdundervisning.</p>`;
  for (const [id, confirmed] of [["dk-frederiksberg-svoemmehal", true], ["dk-flintholm-svoemmehal", false]]) {
    const facility = structuredClone(catalogue.facilities.find(f => f.id === id));
    const section = facility.sections[0];
    const page = amenityPages("dk", facility).find(p => p.url === url);
    section.amenities.babysim = { available: null };
    applyAmenityPage(page, section, html, checkedAt);
    assert.deepEqual(section.amenities.babysim, confirmed ? { available: true, source: { url, checkedAt } } : { available: null });
  }
});

test("Brønderslev confirms pool amenities separately from the other building's café", () => {
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-broenderslev-svoemmehal"));
  const section = facility.sections[0];
  const pages = amenityPages("dk", facility);
  const url = "https://broenderslevhallen.dk/svoemmehal/";
  const checkedAt = "2026-12-12T09:52:00.000Z";
  const page = pages.find(p => p.url === url);
  assert.equal(pages.some(p => p.url === "https://broenderslevhallen.dk/faciliteter/cafeen/"), false);
  for (const key of ["gym", "hotTub", "cafe"]) section.amenities[key] = { available: null };
  applyAmenityPage(page, section, "<title>Svømmehal - Brønderslev Hallerne</title><p>boblebad, dampbad, sauna og motionsrum</p>", checkedAt);
  for (const key of ["gym", "hotTub"]) assert.deepEqual(section.amenities[key], { available: true, source: { url, checkedAt } });
  assert.deepEqual(section.amenities.cafe, { available: null });
});

test("Frederikssund and Slangerup only accept classes listed inside their own schedules", () => {
  const checkedAt = "2026-12-12T10:20:00.000Z";
  const url = "https://idraet.frederikssund.dk/Svoemmehaller/Aabningstider";
  const schedule = (first, second) => `<title>Åbningstider - Frederikssund Idrætsanlæg</title>
    <h1>Åbningstider sæson 2026/27</h1>
    <h2>Frederikssund svømmehal (fra 10. august 2026)</h2><p>${first}</p>
    <h2>Slangerup Svømmehal (fra 10. august 2026)</h2><p>${second}</p>
    <h2>Ferier og helligdage</h2>`;
  const family = "Vandgymnastik kl. 12:15-12:50 i Familiebassinet";
  const lanes = "Vandgymnastik kl. 16:30-17:00 i 25-meter bassinet";
  for (const id of ["dk-frederikssund-svoemmehal", "dk-slangerup-svoemmehal"]) {
    const facility = structuredClone(catalogue.facilities.find(f => f.id === id));
    const section = facility.sections[0];
    const page = amenityPages("dk", facility).find(p => p.url === url);
    section.amenities.classes = { available: null };
    applyAmenityPage(page, section, schedule(lanes, family), checkedAt);
    assert.deepEqual(section.amenities.classes, { available: null });
    applyAmenityPage(page, section, schedule(family, lanes), checkedAt);
    assert.deepEqual(section.amenities.classes, { available: true, source: { url, checkedAt } });
  }
});

test("Copenhagen harbour platforms stay scoped to the named harbour and exact heights", () => {
  const checkedAt = "2026-12-12T10:58:00.000Z";
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-fisketorvet"));
  const section = facility.sections[0];
  const page = amenityPages("dk", facility).find(p => p.keys.includes("divingTower"));
  const html = (name, heights) => `<title>Havnebadet ${name} | SvømKBH</title>
    <h1>Havnebadet ${name}</h1><p>Udspringsplatforme: ${heights}</p>`;
  section.amenities.divingTower = { available: null };
  assert.throws(() => applyAmenityPage(page, section, html("Islands Brygge", "1, 3 og 5m"), checkedAt), /identity/);
  applyAmenityPage(page, section, html("Fisketorvet", "1, 3 og 5m"), checkedAt);
  assert.deepEqual(section.amenities.divingTower, { available: null });
  applyAmenityPage(page, section, html("Fisketorvet", "1, 2, og 3m"), checkedAt);
  assert.deepEqual(section.amenities.divingTower, { available: true, source: { url: section.website, checkedAt } });
});

test("Falster accepts shared club lessons only while both centres are explicitly covered", () => {
  const checkedAt = "2026-12-12T10:59:00.000Z";
  const url = "https://www.svoemvelvaere.dk/info/sv%C3%B8mmeundervisning/1238";
  const html = scope => `<title>Svømmeundervisning</title><h1>Svømmeundervisning</h1>
    <p>Svømmeklubben Syd - som har hold for begyndere, øvede og elite i ${scope}</p>`;
  for (const id of ["dk-svoemmecenter-nordfalster", "dk-svommecenter-falster"]) {
    const facility = structuredClone(catalogue.facilities.find(f => f.id === id));
    const section = facility.sections[0];
    const page = amenityPages("dk", facility).find(p => p.url === url);
    section.amenities.classes = { available: null };
    applyAmenityPage(page, section, html("Nordfalster"), checkedAt);
    assert.deepEqual(section.amenities.classes, { available: null });
    applyAmenityPage(page, section, html("begge vores svømmecentre"), checkedAt);
    assert.deepEqual(section.amenities.classes, { available: true, source: { url, checkedAt } });
  }
});

test("Skanderborg confirms each facility independently and keeps the original proof on repeat", () => {
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-skanderborg-svoemmehal"));
  const section = facility.sections[0];
  const url = "https://vandvirke.dk/faciliteter/";
  const page = amenityPages("dk", facility).find(p => p.url === url);
  const checkedAt = "2026-12-12T12:06:00.000Z";
  const html = `<title>Faciliteter</title><h1>Faciliteter</h1>
    <p>25 meter bassinet med baner og to vipper på 1 og 3 meter</p>
    <p>Der er handicapvenlig adgang, så alle kan få glæde af svømmehallen.</p>
    <nav>Der er boblebad og modstrømsanlæg i den ene ende af bassinet</nav>`;
  for (const key of ["divingTower", "accessible", "hotTub"]) section.amenities[key] = { available: null };
  applyAmenityPage(page, section, html, checkedAt);
  applyAmenityPage(page, section, html, "2026-12-12T13:06:00.000Z");
  assert.deepEqual(section.amenities.accessible, { available: true, source: { url, checkedAt } });
  // Two springboards do not establish that the venue also has a tower.
  assert.deepEqual(section.amenities.divingTower, { available: null });
  assert.deepEqual(section.amenities.hotTub, { available: null });
});

test("Fladså requires explicit negative evidence for diving and never overwrites an existing answer", () => {
  const facility = structuredClone(catalogue.facilities.find(f => f.id === "dk-fladsaa-svoemmehal"));
  const section = facility.sections[0];
  const page = amenityPages("dk", facility).find(p => p.keys.includes("divingTower"));
  const checkedAt = "2026-12-12T12:06:00.000Z";
  const proof = "Vi har desværre <strong>ingen vipper eller rutschebaner.</strong>";
  const html = `<title>Fladsaahallen</title><h1>Svømmehallen</h1>
    <p>Saunaerne er åbne i de nævnte tider.</p>`;
  section.amenities.sauna = { available: null };
  section.amenities.divingTower = { available: null };
  applyAmenityPage(page, section, html + "<p hidden>" + proof + "</p>", checkedAt);
  assert.deepEqual(section.amenities.divingTower, { available: null });
  const source = { url: page.url, checkedAt };
  assert.deepEqual(section.amenities.sauna, { available: true, source });
  applyAmenityPage(page, section, html + proof, checkedAt);
  assert.deepEqual(section.amenities.divingTower, { available: false, source });
  applyAmenityPage(page, section, html, "2026-12-12T13:00:00.000Z");
  assert.deepEqual(section.amenities.divingTower, { available: false, source });
  section.amenities.divingTower = { available: true, source };
  applyAmenityPage(page, section, html + proof, "2026-12-12T14:00:00.000Z");
  assert.deepEqual(section.amenities.divingTower, { available: true, source });
});
