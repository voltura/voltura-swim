import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { strandparkPool, withStrandparkFallback } from "../scripts/danish-strandpark.mjs";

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
  const expected = structuredClone(section(result));
  // The later dated minimum-age review is independent of holiday-hours
  // evidence. It may add that fact but must not re-stamp the old timetable.
  expected.amenities.babysim = { available:false,source:{url,checkedAt:"2026-12-31T09:44:00.000Z"} };
  // This later, independently reviewed hotel café does not renew or alter
  // the failed wellness holiday timetable.
  const cafeUrl = "https://www.scandichotels.com/da/hoteller/scandic-cph-strandpark";
  expected.amenities.cafe = {
    available:true, source:{url:cafeUrl,checkedAt:"2027-01-01T01:18:23.247Z"},
    guidance:"Scandic CPH Strandpark har GOODY Coffee & Snacks med kager og desserter samt restaurant og bar i hotellet. Tjek serveringstider; forplejning købes separat, medmindre den er angivet som inkluderet i en wellnesspakke.",
  };
  expected.visit.links.push({title:"Scandic CPH Strandpark – café og restaurant i hotellet",url:cafeUrl});
  assert.deepEqual(section(next.result), expected);
});

const operatorResponse = (status = 403, finalUrl = url) =>
  Object.defineProperty(new Response(status === 200 ? html : "Denied", { status }), "url", { value: finalUrl });
const direct = html + "\n200\t0\t" + url + "\ttext/html; charset=utf-8";

test("Strandpark uses one bounded direct curl recovery for filters and timetable after a direct 403", async () => {
  const calls = [];
  const fetchImpl = withStrandparkFallback(async target => {
    calls.push(target);
    return operatorResponse();
  }, async (program, args, options) => {
    calls.push(program);
    assert.equal(args[0], "--disable");
    assert.equal(args.at(-1), url);
    assert.ok(args.includes("Accept-Language: sv-SE,sv;q=0.9,en;q=0.8"));
    assert.equal(args[args.indexOf("--max-redirs") + 1], "0");
    assert.equal(args[args.indexOf("--max-filesize") + 1], "2000000");
    assert.ok(!args.some(a => ["--location", "-L", "-k", "--insecure"].includes(a)));
    assert.equal(options.maxBuffer, 2_000_000);
    assert.equal(options.timeout, 10_000);
    return { stdout: direct };
  });
  const result = await refreshNordicCatalogue(seed, { fetchImpl, now: new Date(time), report: assert.fail });
  assert.deepEqual(calls, [url, process.platform === "win32" ? "curl.exe" : "curl"]);
  const s = section(result);
  assert.equal(s.amenities.gym.available, true);
  assert.equal(s.sources.hours.checkedAt, time);
  assert.deepEqual(s.admission[0].prices, ["Fra 395 kr."]);
  assert.equal(s.exceptions.length, 4);
});

test("Strandpark leaves other requests and direct responses alone", async () => {
  for (const [target, status, finalUrl] of [[url, 200, url], [url, 429, url], [url, 404, url],
    [url, 403, old], [old, 403, old], [url + "?a=1", 403, url]]) {
    const response = operatorResponse(status, finalUrl);
    const fetchImpl = withStrandparkFallback(async () => response, assert.fail);
    assert.equal(await fetchImpl(target), response);
  }
  const offline = withStrandparkFallback(async () => { throw Error("offline"); }, assert.fail);
  await assert.rejects(offline(url), /offline/u);
  const errors = [];
  const injected = await refreshNordicCatalogue(seed, {
    now: new Date(time), fetchImpl: async () => operatorResponse(), report: error => errors.push(error),
  });
  assert.deepEqual(section(injected), section(seed));
  assert.equal(errors.length, 2);
  assert.ok(errors.every(e => e.includes("HTTP 403") && !e.includes("fallback")));
});

test("Strandpark rejects bad transfers and retains last-good values after both paths fail", async () => {
  for (const stdout of [direct.replace("\n200", "\n302"), direct.replace("\t0\t", "\t1\t"),
    direct.replace("\t" + url, "\t" + old), direct.replace("text/html", "application/json"),
    direct.replace(url, old), html]) {
    const request = withStrandparkFallback(async () => operatorResponse(), async () => ({ stdout }));
    await assert.rejects(request(url), /fallback failed/u);
  }
  const { result } = await run(seed);
  let attempts = 0;
  const fetchImpl = withStrandparkFallback(async () => operatorResponse(), async () => {
    attempts++;
    throw Object.assign(Error("partial transfer"), { code: 18, stdout: direct });
  });
  const failed = await refreshNordicCatalogue(result, { fetchImpl, now: new Date("2026-12-12T12:15:00Z"), report() {} });
  assert.equal(attempts, 1);
  assert.deepEqual(section(failed), section(result));
});
