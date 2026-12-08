import assert from "node:assert/strict";
import test from "node:test";
import { parseLaugarvatnPool, laugarvatnVenuesForRefresh } from "../scripts/laugarvatn-pool-hours.mjs";

const source = { url: "https://blaskogabyggd.is/static/files/pdf/2026/09/vetraropnun-lv-haust-2026-enskaisl.pdf", checkedAt: "2026-12-08T10:00:00Z" };

// Captured PDF text, autumn 2026 ("Vetraropnunartími").
const pdfText = `Vetraropnunartími
Sundlaug
Mánudaga - fimmtudaga 13:00 - 21:00
Föstudaga 13:00 - 18:00
Laugardaga 10:00 - 18:00
Sunnudaga 13:00 - 18:00
Líkamsrækt
Mánudaga - fimmtudaga 10:00 - 22:00
Föstudaga 10:00 - 18:00
Laugardaga 10:00 - 18:00
Sunnudaga 13:00 - 18:00
Sumaropnun
Mánudaga - fimmtudaga 09:00 - 21:00
Föstudaga - sunnudaga 10:00 - 18:00`;

const I = (start, end) => [{ start, end }];

test("Laugarvatn: pool winter week from the PDF", () => {
  assert.deepEqual(parseLaugarvatnPool(pdfText, source, "laugarvatn").hours[0].week,
    [I(780, 1260), I(780, 1260), I(780, 1260), I(780, 1260), I(780, 1080), I(600, 1080), I(780, 1080)]);
  assert.ok(parseLaugarvatnPool(pdfText, source, "laugarvatn").exceptions.every(exception => exception.unconfirmed === true));
});

test("Laugarvatn: gym winter week from the same PDF", () => {
  assert.deepEqual(parseLaugarvatnPool(pdfText, source, "laugarvatn-gym").hours[0].week,
    [I(600, 1320), I(600, 1320), I(600, 1320), I(600, 1320), I(600, 1080), I(600, 1080), I(780, 1080)]);
});

test("Laugarvatn: throws on a changed PDF row or a missing header", () => {
  const changed = pdfText.replace("Mánudaga - fimmtudaga 13:00 - 21:00", "Mánudaga - fimmtudaga 14:00 - 21:00");
  assert.throws(() => parseLaugarvatnPool(changed, source, "laugarvatn"), /Missing captured Laugarvatn PDF line/);
  assert.throws(() => parseLaugarvatnPool("Some other document", source, "laugarvatn"), /Unexpected Laugarvatn PDF/);
  assert.throws(() => parseLaugarvatnPool(pdfText, source, "fontana"), /Unknown/);
});

test("Laugarvatn: refresh descriptors cover 2 venues on one PDF", () => {
  assert.equal(laugarvatnVenuesForRefresh().length, 2);
});
