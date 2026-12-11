import assert from "node:assert/strict";
import test from "node:test";
import { parseReykjanesbaerPool, reykjanesbaerVenuesForRefresh } from "../scripts/reykjanesbaer-pool-hours.mjs";

const source = { url: "https://www.reykjanesbaer.is/mannlif/sundlaugar/vatnaverold", checkedAt: "2026-12-08T10:00:00Z" };

// Raw-HTML page shape, Vatnaveröld, fetched 2026-12-09 (curl): the
// week is one combined line, not per-day lines.
const vatnaverold = `<main>
<h2>Vatnaveröld</h2>
<p>Opnunartími</p>
<p>Virkir dagar: 06:30–21:30 Helgar: 09:00–18:00</p>
<p>Sundlaugargestir hafa 10 mínútur eftir lokun til að yfirgefa sundmiðstöðina.</p>
</main>`;

// Raw-HTML hub page shape (eldri.reykjanesbaer.is), fetched 2026-12-09
// (curl): Stapalaug hours are <ul> items under its h2; Njarðvíkur
// hours live in accordion sections (evening hours both as one <p> and
// as <li> items, as on the live page); red-day rules in their own block.
const hub = `<main>
<h1>Sundlaugar</h1>
<h2>Sundmiðstöðin/Vatnaveröld</h2>
<p>Opnunartími:</p>
<p>Virkir dagar: 06:30 - 21:30</p>
<p>Helgar: 09:00 - 18:00</p>
<h2>Sundlaug Njarðvíkur</h2>
<p>Sundlaug Njarðvíkur býður upp á aðstöðu sem breytist eftir árstíðum.</p>
<p>Aðstaða:</p>
<ul>
<li>12,5 metra innilaug</li>
<li>Heitir pottar</li>
<li>Gufubað (sauna)</li>
</ul>
<div>
<p>Opnunartími:</p>
<ul>
<li>Sumartími (7. júní - 19. ágúst): Opið mánudaga til föstudaga frá 10:00 - 20:00 í heita potta, Massa og gufu. Sundlaug lokuð yfir sumartímann.</li>
</ul>
<section>
<h4>Vetrartími (20. ágúst - 6. júní)</h4>
<p>Morgunopnun: Virkir dagar frá 06:30 - 08:00 .</p>
<p>Kvöldopnun:</p>
<p>Mánudaga: Lokað Þriðjudaga: 17:15 - 20:30 Miðvikudaga: 16:00 - 20:30 Fimmtudaga: Lokað Föstudaga: 16:00 - 20:00</p>
<ul>
<li>Mánudaga: Lokað</li>
<li>Þriðjudaga: 17:15 - 20:30</li>
<li>Miðvikudaga: 16:00 - 20:30</li>
<li>Fimmtudaga: Lokað</li>
<li>Föstudaga: 16:00 - 20:00</li>
</ul>
<p>Lokað um helgar</p>
</section>
</div>
<h2>Stapalaug</h2>
<p>Ný og glæsileg sundlaug í íþróttamiðstöð Stapaskóla.</p>
<p>Opnunartími (Sumaropnun 1. júní til 25. ágúst ):</p>
<ul>
<li>Virkir dagar: 13:00 – 21:30</li>
<li>Helgar: 09:00 – 18:00</li>
</ul>
<p>Opnunartími (Vetraropnun 26. ágúst til 31. maí ):</p>
<ul>
<li>Virkir dagar: 15:00 – 21:30</li>
<li>Helgar: 09:00 – 18:00</li>
</ul>
<h3>Opnunartímar sundlauga á rauðum dögum (almennir frídagar)</h3>
<p>Lokað er á eftirfarandi stórhátíðisdögum: Nýársdagur, Föstudagurinn Langi,Páskadagur,1. Maí, Hvítasunnudagur, 17. Júní, Jóladagur</p>
<p>Aðfangadagur og Gamlársdagur: Lokað klukkan 11:30</p>
<p>Opið 09:00 - 17:00 á eftirfarandi rauðum dögum: Skírdagur, Laugardagur fyrir páska, Annar í páskum, Sumardagurinn fyrsti, Uppstigningardagur, Annar í hvítasunnu, Frídagur verslunarmanna, Annar í jólum</p>
<h2>Gjaldskrá sundlaugar</h2>
</main>`;

const I = (start, end) => [{ start, end }];

test("Reykjanesbær: Vatnaveröld week and published Christmas rules", () => {
  const parsed = parseReykjanesbaerPool(vatnaverold, source, "vatnaverold");
  assert.deepEqual(parsed.hours[0].week,
    [I(390, 1290), I(390, 1290), I(390, 1290), I(390, 1290), I(390, 1290), I(540, 1080), I(540, 1080)]);
  assert.deepEqual(parsed.exceptions, [
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: I(390, 690) },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: I(540, 1020) },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: I(390, 690) },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Reykjanesbær: Stapalaug week from the eldri hub, Christmas unconfirmed", () => {
  const parsed = parseReykjanesbaerPool(hub, source, "stapalaug");
  assert.deepEqual(parsed.hours[0].week,
    [I(900, 1290), I(900, 1290), I(900, 1290), I(900, 1290), I(900, 1290), I(540, 1080), I(540, 1080)]);
  assert.ok(parsed.exceptions.every(exception => exception.unconfirmed === true));
});

test("Reykjanesbær: Njarðvíkur winter mornings + evenings, weekends closed", () => {
  const parsed = parseReykjanesbaerPool(hub, source, "njardevikur");
  const morning = I(390, 480);
  assert.deepEqual(parsed.hours[0].week, [
    morning,
    [...morning, { start: 1035, end: 1230 }],
    [...morning, { start: 960, end: 1230 }],
    morning,
    [...morning, { start: 960, end: 1200 }],
    [],
    [],
  ]);
  assert.ok(parsed.exceptions.every(exception => exception.unconfirmed === true));
});

test("Reykjanesbær: throws on a changed line and an unknown pool", () => {
  const changed = vatnaverold.replace("06:30–21:30", "06:30–21:00");
  assert.throws(() => parseReykjanesbaerPool(changed, source, "vatnaverold"), /Missing captured/);
  const changedHub = hub.replace("Virkir dagar: 15:00 – 21:30", "Virkir dagar: 15:00 – 21:00");
  assert.throws(() => parseReykjanesbaerPool(changedHub, source, "stapalaug"), /Missing captured/);
  assert.throws(() => parseReykjanesbaerPool(vatnaverold, source, "keflavik"), /Unknown/);
});

test("Reykjanesbær: refresh descriptors cover 3 pools", () => {
  assert.equal(reykjanesbaerVenuesForRefresh().length, 3);
  assert.equal(reykjanesbaerVenuesForRefresh().find(pool => pool.slug === "vatnaverold").url, source.url);
});
