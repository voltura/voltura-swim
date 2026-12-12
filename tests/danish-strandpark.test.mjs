import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { strandparkPool } from "../scripts/danish-strandpark.mjs";

const { id, url } = strandparkPool;
const old = "https://www.scandichotels.com/da/hoteller/danmark/kobenhavn/scandic-cph-strandpark/wellness";
const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
seed.facilities = seed.facilities.filter(f => f.id === id);
delete seed.cardThumbnails;
const prior = () => JSON.parse(JSON.stringify(seed).replaceAll(url, old));
const section = c => c.facilities[0].sections[0];
const time = "2026-12-12T11:50:00.000Z";
const html = `<link rel="canonical" href="${url}"><main>
  <h2>Kom op til overfladen igen</h2><p>med et besøg i <strong>Strandpark&nbsp;Wellness</strong>.</p>
  <h5>Praktiske oplysninger og priser</h5>
  <p><strong>Åbningstider:</strong><br>Mandag kl. 15.30 - 20.00</p>
  <p>Tirsdag - søndag kl. 09.00 - 20.00</p>
  <p><strong>Særlige åbningstider i julen</strong><br>26. december: 09.00-15.30<br>
  31. december: 10.00-15.00<br>Wellnessområdet holder lukket den 24.-25. december samt den 1. januar.<br>
  <strong>For hotelgæster</strong><br>Fra 245 kr. for 2 timers adgang<br>
  <strong>For eksterne gæster</strong><br>Fra 395 kr. for 2 timers adgang</p>
  <ul><li>adgang til pool og termisk område</li>
  <li>Alle fra 16 år er velkomne i wellnessområdet - Børn fra 5 år er velkomne i særlige familie-wellness-tidsrum</li></ul>
  <h2>Wellnessbehandlinger</h2><h5>Faciliteter</h5>
  <ul><li>Pool- og loungeområde</li><li>Finsk sauna</li><li>Fitnesslokale</li></ul></main>`;

async function run(snapshot, body = html, at = time) {
  const requests = [], errors = [];
  const result = await refreshNordicCatalogue(snapshot, { reviewedSeed: seed, now: new Date(at),
    fetchImpl: async requested => {
      requests.push(requested);
      return new Response(body, { status: body ? 200 : 404, headers: { "content-type": "text/html" } });
    }, report: message => errors.push(message) });
  return { result, requests, errors };
}

test("Strandpark migrates only confirmed operator links without refreshing historical evidence", async () => {
  const oldSnapshot = prior();
  const before = section(oldSnapshot);
  const result = await refreshNordicCatalogue(oldSnapshot, { reviewedSeed: seed, now: new Date(time), plan() {} });
  assert.equal(JSON.stringify(result).includes(old), false);
  assert.deepEqual(section(result), section(seed));
  assert.equal(section(result).sources.hours.checkedAt, before.sources.hours.checkedAt);
  assert.deepEqual(section(result).sources.poolMeasurements, before.sources.poolMeasurements);
  assert.deepEqual(section(result).photos[1], before.photos[1]);
  assert.equal(before.website, old);
  const revised = prior();
  section(revised).photos[0].url = "https://example.org/replacement.jpg";
  section(revised).amenities.sauna.available = false;
  section(revised).hours[0].notes.push("An independently reviewed programme");
  const kept = section((await run(revised)).result);
  assert.equal(kept.photos[0].source, old);
  assert.equal(kept.amenities.sauna.available, false);
  assert.equal(kept.amenities.sauna.source.url, old);
  assert.deepEqual(kept.hours, section(revised).hours);
  const unrelated = prior();
  section(unrelated).address = "Amager Strandvej 402";
  const untouched = await refreshNordicCatalogue(unrelated, { reviewedSeed: seed, now: new Date(time), plan() {} });
  assert.equal(section(untouched).website, old);
});

test("Strandpark shares one request, distinguishes external prices and retains booking-only, family and holiday limits", async () => {
  const { result, requests, errors } = await run(prior());
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, [url]);
  const s = section(result);
  assert.equal(s.reservationOnly, true);
  assert.deepEqual(s.hours[0].week, section(seed).hours[0].week);
  assert.deepEqual(s.exceptions, section(seed).exceptions);
  assert.deepEqual(s.sources.hours, { url, checkedAt: time });
  assert.deepEqual(s.admission[0].prices, ["Fra 395 kr."]);
  assert.match(s.admission[0].scope, /Eksterne gæster, 2 timer/u);
  assert.deepEqual(s.amenities.gym, { available: true, source: { url, checkedAt: time } });
  assert.deepEqual(s.amenities.sauna, section(seed).amenities.sauna);
  const changed = await run(result, html.replace("15.30 - 20.00", "16.00 - 20.00"), "2026-12-12T12:15:00Z");
  assert.deepEqual(section(changed.result).hours[0].week[0], [{ start: 960, end: 1200 }]);
  assert.deepEqual(section(changed.result).amenities, s.amenities);
  assert.deepEqual(section(changed.result).admission, s.admission);
});

test("Strandpark keeps last-good data on failure, changed identity, lost external access and ambiguous holiday editions", async () => {
  const { result } = await run(prior());
  for (const body of ["", html.replace(url, url + "-other"), html.replace("For eksterne gæster", "Kun hotelgæster"),
    html.replace("<main>", "<main><p>Poolen er lukket for renovering</p>"),
    html.replace("26. december", "27. december"), html.replace("15.30 - 20.00", "15.30 - 09.00")]) {
    const next = await run(result, body, "2026-12-12T12:15:00Z");
    assert.ok(next.errors.length);
    assert.deepEqual(section(next.result), section(result));
  }
  const next = await run(result, html, "2027-12-12T12:15:00Z");
  assert.deepEqual(section(next.result), section(result));
});
