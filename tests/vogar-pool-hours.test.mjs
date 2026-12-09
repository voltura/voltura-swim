import assert from "node:assert/strict";
import test from "node:test";
import { parseVogarPool, vogarVenuesForRefresh } from "../scripts/vogar-pool-hours.mjs";

const source = { url: "https://vogar.is/is/thjonusta/irottir-og-tomstundir/ithrottamidstod-og-sundlaug", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page HTML shape, 2026-12-09 (live raw HTML: two <p>
// blocks; the weekday block lists building, gym, pool and halls).
const page = `<main>
<h2>Íþróttamiðstöð og sundlaug</h2>
<p><strong>Mánudaga – Föstudaga<br></strong><strong>Húsið opið frá kl. 06:00 – 21:30</strong><br>GYM Heilsa kl. 06:00 - 21:00<br>Sundlaug kl. 06:15 - 21:00*<br>Salir íþróttamiðstöðvar kl. 06:00 - 21:30</p>
<p><strong>Laugardaga – Sunnudaga <br></strong>Sundlaug og GYM Heilsa kl. 10:00 – 16:00*</p>
<p><em>*Athugið - Sundgestir eru beðnir um að fara upp úr laug 15 mínútum fyrir auglýstan lokunartíma</em></p>
</main>`;

const I = (start, end) => [{ start, end }];

test("Vogar: pool week parses (gym line is not pool hours)", () => {
  assert.deepEqual(parseVogarPool(page, source, "vogar").hours[0].week,
    [I(375, 1260), I(375, 1260), I(375, 1260), I(375, 1260), I(375, 1260), I(600, 960), I(600, 960)]);
  assert.ok(parseVogarPool(page, source, "vogar").exceptions.every(exception => exception.unconfirmed === true));
});

test("Vogar: throws on a changed opening time", () => {
  const changed = page.replace("Sundlaug kl. 06:15 - 21:00", "Sundlaug kl. 06:30 - 21:00");
  assert.throws(() => parseVogarPool(changed, source, "vogar"), /Missing captured/);
});

test("Vogar: refresh descriptors cover 1 pool", () => {
  assert.equal(vogarVenuesForRefresh().length, 1);
});
