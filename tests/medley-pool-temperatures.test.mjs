import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { collectSoraPoolTemperatures, refreshMedleyPoolTemperatures } from "../scripts/medley-pool-temperatures.mjs";

function refresh(id, html, pools = []) {
  const url = "https://www.medley.se/" + id + "/";
  const $ = load('<link rel="canonical" href="' + url + 'bad/"><main><article>' + html + '</article></main>');
  const details = { pools };
  refreshMedleyPoolTemperatures({ id, url }, $, details);
  return details.pools;
}

test("Medley reads separate basin ranges and lane counts in the shared panel without borrowing outdoor or sitewide figures", () => {
  const panel = '<h3>Bassänger</h3><div><p>Vi har 7 bassänger. En 50 m bassäng med 10 banor. Djup 2:30. Temperatur: 27,5º C.'
    + '<br>En 25 m bassäng med 6 banor. Temperatur: 28-28,5º C.</p><p>Varmbassäng. Temperatur: 36º C.</p></div>'
    + '<h3>Utomhusbad</h3><div><p>En 50 m bassäng. Temperatur: 25º C.</p></div>';
  assert.deepEqual(refresh("tinnerbacksbadet", panel), [
    { name: "50-metersbassäng", kind: "lap", length: 50, lanes: 10, temperature: [27.5, 27.5] },
    { name: "25-metersbassäng", kind: "lap", length: 25, lanes: 6, temperature: [28, 28.5] },
    { name: "Varmbassäng", kind: "leisure", temperature: [36, 36] },
  ]);
  const intro = "<p>På familjevänliga Lidingö finns två bassänger och vattnet håller 28–34 °C.</p>";
  const multi = "<h3>Bassänger</h3><div><p>Multibassäng (8*16,67 meter, ställbart djup 0-1,8 m) Temperatur 32-34 grader</p></div>";
  const before = refresh("lidingo-simhall", multi + intro);
  assert.deepEqual(before[0].temperature, [32,34]);
  const after = refresh("lidingo-simhall", multi.replace("Temperatur 32-34 grader", "") + intro, before);
  assert.equal(after[0].temperature, undefined);
});

test("Tinnerbäcksbadet measures only the named indoor adventure and diving areas", () => {
  const facts = "<h3>Hopptorn &amp; svikter</h3><div><p>Vi har två trampoliner för synkro hopp på 1 meter och 3 meter. "
    + "Hopptorn finns på 1, 3 och 5 meter. Djup 4:00. Temperatur: 28-28,5</p></div>"
    + "<h3>Bubbelpool</h3><div><p>En bubbelpool i upplevelsebadet + fler i relaxen. Temperatur 36</p></div>"
    + "<h3>Upplevelsebad</h3><div><p>Vågbassäng, strömkanal, splash, bubbelpool samt en avdelning för mindre barn. "
    + "Temperatur 30 grader på delen för större barn/vuxna och 32 grader på delen för mindre barn.</p></div>"
    + "<h3>Utomhusbad</h3><div><p>Temperatur 25 grader.</p></div>";
  assert.deepEqual(refresh("tinnerbacksbadet", facts), [
    { name: "Hoppbassängen", kind: "diving", depth: [4, 4], temperature: [28, 28.5] },
    { name: "Bubbelpool i upplevelsebadet", kind: "leisure", temperature: [36, 36] },
    { name: "Upplevelsebad", kind: "leisure", temperature: [30, 32] },
  ]);
  assert.deepEqual(refresh("lidingo-simhall", facts), []);
});

test("Medley applies prose to the named basin, including a direct following description", () => {
  const solna = "<p>Nya Solna simhall. Den stora 25 metersbassängen med 12 banor som håller 27 grader. Undervisningsbassängen håller 29 grader. Vi har en multibassäng. Den är 10x5 meter och håller 33 graders värme. I barnbassängen är det 30 grader varmt.</p>";
  const pools = refresh("solna-simhall", solna);
  assert.deepEqual(pools.map(p => p.temperature), [[27,27],[29,29],[33,33],[30,30]]);
  assert.equal(pools[0].lanes, 12);
  const safiren = "<p>Familjevänliga Safiren har en 25-metersbassäng med fyra banor. Temperaturen i motionsbassängen ligger på 27-28 grader. I morgon är tävlingen inställd. I undervisningsbassängen är det just nu 34 grader.</p>"
    + "<p>Just nu är det 30 grader i vattnet.</p>";
  assert.deepEqual(refresh("safiren", safiren), [{ name: "25-metersbassäng", kind: "lap", length: 25, temperature: [27,28], lanes: 4 }]);
});

test("Medley reads the children's pool component independently from other pool temperatures", () => {
  const id = "lidingo-simhall";
  const child = text => "<h3>Barnplask</h3><div><p>" + text + "</p></div>";
  const existing = [{ name: "Barnbassängen", kind: "leisure" }];
  assert.deepEqual(refresh(id, child("Vattendjup 0,15–0,6 m. Badbelastning max 20 badande/ timme. Vattentemperatur +30 till +32 gr C"), existing),
    [{ name: "Barnbassängen", kind: "leisure", temperature: [30, 32] }]);
  assert.deepEqual(refresh("fjaras-simhall", child("Plaska och lek med de mindre barnen i vårt leklandskap med 33 graders värme.")),
    [{ name: "Barnplask", kind: "leisure", temperature: [33, 33] }]);
  assert.deepEqual(refresh(id, child("Plaska och lek") + "<h3>Bastu</h3><div><p>Temperatur 38 grader</p></div>", existing), [{ name: "Barnbassängen", kind: "leisure" }]);
  assert.deepEqual(refresh("fjaras-simhall", child("Temperaturen just nu är 31 grader.")), []);
  assert.deepEqual(refresh("sora-simhall", child("Plaska och lek med de mindre barnen i vår barnpool.") +
    "<h3>Bastu</h3><div><p>Temperatur 38 grader</p></div>"), [{ name: "Barnplask", kind: "leisure" }]);
  assert.deepEqual(refresh("myrsjo-badhus",
    "<h3>Barnbassäng</h3><div><p>På Myrsjö finns familjebad med barnbassäng för de minsta.</p></div>"),
    [{ name: "Barnbassäng", kind: "leisure" }]);
  assert.deepEqual(refresh("taby-simhall", child("Plaska och lek i vår plaskpool."),
    [{ name: "Plaskpoolen", kind: "leisure" }]), [{ name: "Plaskpoolen", kind: "leisure" }]);
});

test("Medley Söra takes only nominal basin readings from the verified organizer profile", async () => {
  const venue = { id: "sora-simhall", url: "https://www.medley.se/sora-simhall/" };
  const section = () => ({ pools: [
    { name: "25 m", kind: "lap", length: 25 },
    { name: "undervisningsbassäng", kind: "teaching" },
    { name: "Barnplask", kind: "leisure" },
  ] });
  const trySource = async (_url, read) => read().catch(() => undefined);
  const stamp = "2026-12-03T19:00:00.000Z";
  const next = "2026-12-04T19:00:00.000Z";
  const profile = text => '<h2 class="profile_name">Medley Söra simhall</h2><div class="profile_data">'
    + '<div class="row_arrangrsinformation"><span class="profile_row_value">' + text + '</span></div>'
    + '<span class="profile_row_value"><a href="' + venue.url + '">Medley</a></span></div>';
  const first = section();
  await collectSoraPoolTemperatures(venue, first, undefined, async () => profile(
    "Vår stora bassäng är 25 meter och vi har 6 banor med 28 grader i vattnet. "
    + "Vår undervisningsbassäng är ca 90 cm och där är det 32 grader i vattnet. "
    + "På lördagar vid babysim är vattnet 34 grader."), trySource, stamp);
  assert.deepEqual(first.pools.map(pool => pool.temperature), [[28, 28], [32, 32], undefined]);
  assert.equal(first.pools[0].temperatureSource.checkedAt, stamp);

  const outage = section();
  await collectSoraPoolTemperatures(venue, outage, first, async () => { throw new Error("offline"); }, trySource, next);
  assert.deepEqual(outage, first);

  const changed = structuredClone(first);
  await collectSoraPoolTemperatures(venue, changed, first, async () => profile(
    "Vår stora bassäng är 25 meter. Vid babysim är undervisningsbassängen 34 grader."), trySource, next);
  assert.deepEqual(changed, section());
});
