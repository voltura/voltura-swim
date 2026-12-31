import test from "node:test";
import assert from "node:assert/strict";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";

const stamp = "2026-12-31T15:15:00Z";
const later = "2027-01-01T10:00:00Z";
const soft = async (_, read) => read();
const page = (url, heading, content, title = heading) =>
  '<title>' + title + '</title><link rel="canonical" href="' + url + '"><main><h1>' + heading + '</h1>' + content + '</main>';
const p = text => "<p>" + text + "</p>";
const facility = (id, pools) => ({ id, sections: [{ id, pools, amenities: {} }] });
async function collect(f, pages, previous, at = stamp) {
  return (await collectVerifiedSwedishFilters(f, previous, at,
    async url => {
      if (!pages.has(url)) throw new Error("Offline");
      return pages.get(url);
    }, soft, at.slice(0, 10))).sections[0];
}

test("Gåshaga and Rosenlunds named basins get independent live water readings", async () => {
  const mona = "https://monasimskola.com/platser/simskola-lidingo/mona-simskola-gashaga-lidingo/";
  const rosen = "https://trampoolin.com/sodermalm-rosenlunds-sjukhus/";
  const cases = [
    ["monas-gashaga-lidingo", "Varmbassäng", 12, mona, page(mona, "Gåshaga – Lidingö",
      '<div class="entry-content">' + p("Varm bassäng på Lidingö. 12 gånger 6 meter och 32 grader i vattnet. I anläggningen finns det också bastu.")
      + p("Värdshusvägen 7 (byggnaden Rahmqvist AB) 181 63 Lidingö") + "</div>")],
    ["trampoolin-rosenlundsbadet", "Varmvattenbassäng", undefined, rosen,
      page(rosen, "Babysim, Simskola & Vuxensim på Södermalm, Rosenlunds sjukhus",
        p("Vattentemperaturen i bassängen är härliga 32 grader. Det varma vattnet har tyngdavlastande, exempel.")
        + "<h1>Hyr bassängen för vattenträning, vattengympa eller skolsim!</h1>")],
  ];
  for (const [id, name, length, url, html] of cases) {
    const input = facility(id, [{ name, kind: "teaching", length }, { name: "Annat bad", kind: "leisure" }]);
    const good = await collect(input, new Map([[url, html]]));
    assert.deepEqual(good.pools[0].temperature, [32, 32]);
    assert.deepEqual(good.pools[0].temperatureSource, { url, checkedAt: stamp });
    assert.equal(good.pools[1].temperatureSource, undefined);
    for (const bad of [html.replace(url, url + "wrong"), html.replace("32 grader", "okänd temperatur")]) {
      const withheld = await collect(input, new Map([[url, bad]]));
      assert.equal(withheld.pools[0].temperatureSource, undefined);
      const retained = await collect(input, new Map([[url, bad]]), good, later);
      assert.deepEqual(retained.pools[0], good.pools[0]);
    }
  }
});

test("Edsbyn's normal and warm-session temperatures remain an approximate range for the small pool only", async () => {
  const id = "edsbyns-simhall";
  const url = "https://www.ovanaker.se/kulturochfritid/simhallar/edsbynssimhall.335.html";
  const html = page(url, "Edsbyns simhall", '<p class="ingress">Simhallen i Edsbyn är centralt placerad med två bassänger samt bastu. Den stora simbassängen är 25 meter lång och dessutom finns en mindre barnbassäng. Barnbassängen är uppvärmd till ca 33 grader onsdagar kl 14-17 och lördagar kl 10-15. Övrig tid är temperaturen ca 29-30 grader. Välkommen till oss!</p>');
  const input = facility(id, [{ name: "Stora bassängen", length: 25, kind: "lap" }, { name: "Lilla bassängen", kind: "teaching" }]);
  const checked = await collect(input, new Map([[url, html]]));
  assert.deepEqual(checked.pools[1].temperatureRangeApproximate, [29, 33]);
  assert.deepEqual(checked.pools[1].temperatureSource, { url, checkedAt: stamp });
  assert.equal(checked.pools[1].temperature, undefined);
  assert.equal(checked.pools[0].temperatureSource, undefined);
  for (const altered of [html.replace("33 grader", "34 grader"), html.replace("onsdagar", "tisdagar")]) {
    const after = await collect(input, new Map([[url, altered]]), checked, later);
    assert.deepEqual(after.pools[1], checked.pools[1], "changed warm programme must not restamp the old range");
  }
});

test("Nolhaga reads the two separately sized 25-metre basins and Badgallerian, never neighboring pools", async () => {
  const id = "nolhaga-parkbad";
  const motion = "https://www.alingsas.se/uppleva-och-gora/nolhaga-parkbad/motionssim/";
  const experience = "https://www.alingsas.se/uppleva-och-gora/nolhaga-parkbad/upplevelsebad/";
  const motions = page(motion, "Motionssim", p("Bassängen, som är en tävlings-, tränings- och motionsbassäng, har sex banor. Den är 25 m lång och 12,5 m bred. Djupet varierar. Temperaturen i vattnet ligger på ca 28 grader.")
    + p("Bassängen har fyra banor och är 25 m lång och 8 m bred. Djupet varierar. Temperaturen ligger på ca 32 grader."));
  const warm = page(experience, "Upplevelsebad", p("När du går ut från omklädningsrummet kommer du först ut i Badgallerian. Här hittar du en grund varmbassäng som håller 30 grader, en familjebastu."));
  const input = facility(id, [{ name: "Mjörn", length: 25, kind: "lap" }, { name: "Färgen", length: 25, kind: "teaching" },
    { name: "Badgallerians varmbassäng", kind: "leisure" }, { name: "Köllerna upplevelsebad", kind: "leisure" }]);
  const out = await collect(input, new Map([[motion, motions], [experience, warm]]));
  assert.equal(out.pools[0].temperatureApproximate, 28);
  assert.equal(out.pools[1].temperatureApproximate, 32);
  assert.deepEqual(out.pools[2].temperature, [30, 30]);
  assert.equal(out.pools[2].temperatureSource.url, experience);
  assert.equal(out.pools[3].temperatureSource, undefined);
  const laterOut = await collect(input, new Map([[motion, motions.replace("25 m lång och 8 m bred", "26 m lång och 8 m bred")]]), out, later);
  assert.equal(laterOut.pools[0].temperatureSource.checkedAt, later);
  assert.equal(laterOut.pools[1].temperatureSource.checkedAt, stamp);
  assert.equal(laterOut.pools[2].temperatureSource.checkedAt, stamp);
});

test("Badkompaniet's Årsta course availability is scoped to its exact non-infant swimming school", async () => {
  const id = "badkompaniet-arsta";
  const url = "https://www.badkompaniet.com/simskola";
  const sentence = "Simskola från 2,5 år: Minisim med en vuxen i vattnet, och Simskola steg 1-5 från 4 år utan förälder. Max fem barn per grupp.";
  const html = page(url, "Simskola och minisim för barn", p(sentence), "Simskola för barn i Årsta, Stockholm | Badkompaniet");
  const input = facility(id, []);
  const out = await collect(input, new Map([[url, html]]));
  assert.deepEqual(out.amenities.classes, { available: true, source: { url, checkedAt: stamp } });
  assert.match(out.visit.notes[0], /Förbokad kurs/);
  assert.equal(out.amenities.babysim, undefined);
  for (const bad of [html.replace("Årsta", "Annanstans"), html.replace("<p>", "<p hidden>"), html.replace(sentence, "Kurser i babysim")]) {
    assert.equal((await collect(input, new Map([[url, bad]]))).amenities.classes, undefined);
    assert.deepEqual((await collect(input, new Map([[url, bad]]), out, later)).amenities.classes, out.amenities.classes);
  }
  assert.equal((await collect(facility("another-place", []), new Map([[url, html]]))).amenities.classes, undefined);
});
