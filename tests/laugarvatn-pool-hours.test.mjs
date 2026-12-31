import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  assertLaugarvatnPdfLink, collectLaugarvatnPool, laugarvatnPdfUrl, laugarvatnPoolUrl,
  laugarvatnVenuesForRefresh, parseLaugarvatnPool,
} from "../scripts/laugarvatn-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

const source = { url: laugarvatnPdfUrl, checkedAt: "2026-12-10T10:00:00Z" };
const link = `<p><a href="${new URL(laugarvatnPdfUrl).pathname}">Opnunartími - vetraropnun.</a></p>`;
const page = `<main id="main"><h1>Íþróttamiðstöðvar og sundlaugar</h1><div class="entryContent">
<p>Í <strong>íþróttamiðstöðinni á Laugarvatni</strong> má finna útisundlaug.</p>
${link}
<p>Í <strong>íþróttamiðstöðinni í Reykholti</strong> má finna útisundlaug.</p>
<p><a href="/old-reykholt.pdf">Opnunartími - vetraropnun.</a></p>
</div></main>`;
const pdfText = `Íþróttahús og Sundlaug Bláskógabyggðar
Sports center and swimming pool of Bláskógabyggð
Laugarvatn
Tel: 480 3041
Vetraropnunartími
Winter opening hours
Velkomin á Laugarvatn
Sundlaug - Swimming pool
Mán-Fim: 13 - 21
Mon-Thu: 13-21
Fös: 13-18
Fri: 13-18
Lau: 10-18
Sat: 10-18
Sun: 13-18
Rækt - Gym
Mán-Fim: 10 - 22
Mon-Thu: 10-22
Fös: 10-18
Fri: 10-18
Lau: 10-18
Sat: 10-18
Sun: 13-18`;
const I = (start, end) => [{ start, end }];

test("Laugarvatn: only the municipal public swim week is published; no admission or holiday guesses", () => {
  const parsed = parseLaugarvatnPool(pdfText, source, "laugarvatn");
  assert.deepEqual(parsed.hours.map(h => h.kind), ["swim"]);
  const swim = parsed.hours[0];
  assert.deepEqual(swim.week,
    [I(780,1260), I(780,1260), I(780,1260), I(780,1260), I(780,1080), I(600,1080), I(780,1080)]);
  assert.deepEqual(swim.source, source);
  assert.equal(swim.validTo, "2027-01-31");
  assert.equal(parsed.exceptions.length, 6);
  assert.ok(parsed.exceptions.every(x => x.unconfirmed && !("intervals" in x)));
  assert.equal(hoursFor({ ...parsed, holidays: [] }, swim, "2026-12-24"), null);
  assert.throws(() => parseLaugarvatnPool(pdfText, source, "laugarvatn-gym"), /Unknown/);
  assert.throws(() => parseLaugarvatnPool(pdfText, source, "fontana"), /Unknown/);
  assert.throws(() => parseLaugarvatnPool(pdfText, { ...source, checkedAt: "2027-02-01T10:00:00Z" }, "laugarvatn"), /next edition/);
  assert.equal(laugarvatnVenuesForRefresh().length, 1);
});

test("Laugarvatn: rejects switched pool/gym columns, changed rows or incorrect heading", () => {
  const changed = pdfText.replace("Mán-Fim: 13 - 21", "Mán-Fim: 14 - 21");
  const swapped = pdfText.replace(
    /Mán-Fim: 13 - 21([\s\S]+)Mán-Fim: 10 - 22/u, "Mán-Fim: 10 - 22$1Mán-Fim: 13 - 21");
  assert.throws(() => parseLaugarvatnPool(changed, source, "laugarvatn"), /column/);
  assert.throws(() => parseLaugarvatnPool(swapped, source, "laugarvatn"), /column/);
  assert.throws(() => parseLaugarvatnPool("Other pool", source, "laugarvatn"), /PDF title/);
});

test("Laugarvatn: follows reviewed PDF only inside the municipal pool's section", async () => {
  assert.doesNotThrow(() => assertLaugarvatnPdfLink(page));
  assert.throws(() => assertLaugarvatnPdfLink(page.replace(link, "").replace("</div>", link + "</div>")), /link changed/);
  const hits = [];
  await assert.rejects(collectLaugarvatnPool({ ...source, url: laugarvatnPoolUrl }, "laugarvatn", {
    fetchImpl: async url => {
      hits.push(url);
      return new Response(url === laugarvatnPoolUrl ? page : "%PDF-1.6 altered", { headers: {
        "content-type": url === laugarvatnPoolUrl ? "text/html" : "application/pdf",
      } });
    },
  }), /reviewed PDF changed/);
  assert.deepEqual(hits, [laugarvatnPoolUrl, laugarvatnPdfUrl]);
});

test("Laugarvatn and Fontana keep their own last-good hours when their sources fail", async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
  catalogue.facilities = catalogue.facilities.filter(f => ["is-sundlaugin-laugarvatni", "is-laugarvatn-fontana"].includes(f.id));
  assert.equal(catalogue.facilities.length, 2);
  const section = catalogue.facilities.find(f => f.id === "is-sundlaugin-laugarvatni").sections[0];
  Object.assign(section, parseLaugarvatnPool(pdfText, source, "laugarvatn"));
  section.sources.hours = { ...source, url: laugarvatnPoolUrl };
  const reports = [];
  const hits = [];
  const result = await refreshNordicCatalogue(catalogue, {
    now: new Date("2026-12-11T10:00:00Z"), report: line => reports.push(line),
    fetchImpl: async url => {
      hits.push(url);
      if (url === "https://fontana.is/hours-and-prices") return new Response(null, { status: 404 });
      return new Response(url === laugarvatnPoolUrl ? page : "replacement PDF", { headers: {
        "content-type": url === laugarvatnPoolUrl ? "text/html" : "application/pdf",
      } });
    },
  });
  assert.deepEqual(result.facilities, catalogue.facilities);
  // Fontana keeps independent café/sauna checks. The municipal steam-only
  // rule no longer attempts a dry-sauna filter check.
  const fontana = "https://fontana.is/hours-and-prices";
  assert.deepEqual(hits, [fontana, fontana, laugarvatnPoolUrl, laugarvatnPdfUrl]);
  assert.ok(reports.some(line => line.includes("filters") && line.includes(fontana)));
  assert.ok(reports.some(line => !line.includes("filters") && line.includes(fontana)));
  assert.ok(reports.some(line => /PDF changed/u.test(line)));
});
