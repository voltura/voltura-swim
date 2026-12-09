import assert from "node:assert/strict";
import test from "node:test";
import { parseLaugarvatnPool, laugarvatnVenuesForRefresh } from "../scripts/laugarvatn-pool-hours.mjs";

const source = { url: "https://blaskogabyggd.is/static/files/pdf/2026/09/vetraropnun-lv-haust-2026-enskaisl.pdf", checkedAt: "2026-12-08T10:00:00Z" };

// Real extracted PDF text (pdftotext -layout, 2026-12-09): abbreviated
// hour-only lines, Icelandic + English, two columns (pool | gym).
const pdfText = `Íþróttahús og Sundlaug Bláskógabyggðar
      Sports center and swimming pool of Bláskógabyggð
                          Laugarvatn
                         Tel: 480 3041
            Vetraropnunartími
                 Winter opening hours
Sundlaug - Swimming pool                 Rækt - Gym
     Mán-Fim: 13 - 21                    Mán-Fim: 10 - 22
        Mon-Thu: 13-21                     Mon-Thu: 10-22

        Fös: 13-18                         Fös: 10-18
          Fri: 13-18                         Fri: 10-18

        Lau: 10-18                         Lau: 10-18
          Sat: 10-18                         Sat: 10-18

       Sun: 13-18                          Sun: 13-18


                 Velkomin á Laugarvatn`;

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
  const changed = pdfText.replace("Mán-Fim: 13 - 21", "Mán-Fim: 14 - 21");
  assert.throws(() => parseLaugarvatnPool(changed, source, "laugarvatn"), /Unexpected Laugarvatn PDF day cells/);
  const changedGym = pdfText.replace("Mán-Fim: 10 - 22", "Mán-Fim: 10 - 21");
  assert.throws(() => parseLaugarvatnPool(changedGym, source, "laugarvatn-gym"), /Unexpected Laugarvatn PDF day cells/);
  assert.throws(() => parseLaugarvatnPool("Some other document", source, "laugarvatn"), /Unexpected Laugarvatn PDF/);
  assert.throws(() => parseLaugarvatnPool(pdfText, source, "fontana"), /Unknown/);
});

test("Laugarvatn: refresh descriptors cover 2 venues on one PDF", () => {
  assert.equal(laugarvatnVenuesForRefresh().length, 2);
});
