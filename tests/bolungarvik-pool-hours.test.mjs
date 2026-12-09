import assert from "node:assert/strict";
import test from "node:test";
import { parseBolungarvikPool, bolungarvikVenuesForRefresh } from "../scripts/bolungarvik-pool-hours.mjs";

const source = { url: "https://www.bolungarvik.is/opnunartimar", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page HTML shape, 2026-12-09 (live raw HTML: the pool hours
// are one <p> inside the "Musteri vatns og vellíðunar" table cell,
// weekday and weekend pairs on either side of a <br>).
const page = `<main>
<h1>Opnunartímar</h1>
<table><tbody>
<tr><td class="title">Musteri vatns og vellíðunar</td>
<td class="openingText"><p>Virkir dagar 06:00-21:00<br>Helgar 10:00-18:00</p></td></tr>
</tbody></table>
</main>`;

const I = (start, end) => [{ start, end }];

test("Bolungarvík: weekday close is 21:00 (official), not 22:00", () => {
  assert.deepEqual(parseBolungarvikPool(page, source, "bolungarvik").hours[0].week,
    [I(360, 1260), I(360, 1260), I(360, 1260), I(360, 1260), I(360, 1260), I(600, 1080), I(600, 1080)]);
  assert.ok(parseBolungarvikPool(page, source, "bolungarvik").exceptions.every(exception => exception.unconfirmed === true));
});

test("Bolungarvík: throws on the tourism-mirror 22:00 close", () => {
  const mirror = page.replace("06:00-21:00", "06:00-22:00");
  assert.throws(() => parseBolungarvikPool(mirror, source, "bolungarvik"), /Missing captured/);
});

test("Bolungarvík: refresh descriptors cover 1 pool", () => {
  assert.equal(bolungarvikVenuesForRefresh().length, 1);
});
