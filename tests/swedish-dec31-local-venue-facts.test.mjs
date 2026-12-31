import assert from "node:assert/strict";
import test from "node:test";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
const stamp = "2026-12-31T16:09:00Z";
const attempt = async (_, read) => read().catch(() => undefined);
const cases = [
  ["monas-gashaga-lidingo", "classes", "https://monasimskola.com/platser/simskola-lidingo/",
    '<title>Simskola Lidingö - Monas simskola</title><div class="et_pb_blurb_container"><h3>Gåshaga</h3><p>Varm bassäng på Lidingö. 12 gånger 6 meter och 32 grader i vattnet. I anläggningen finns det också bastu. Kurserna som finns nu är babysim, minisim, simlekis, nybörjarsim och skolsim. Utbudet varierar över säsongerna.</p><a href="/platser/simskola-lidingo/mona-simskola-gashaga-lidingo/">Läs mer och boka</a></div>',
    "Gåshaga", "annat bad"],
  ["asele-simhall", "gym", "https://www.asele.se/fritid-turism-och-kultur/idrott-och-motion/",
    '<main><h1>Idrott och motion</h1><p>I sim- och sporthallen kan du simma, bada, bästa och träna. Det finns också ett gym i anslutning till sporthallen. Under vinterhalvåret är världens sport- och träningsutbud igång.</p></main>',
    "gym i anslutning till sporthallen", "gym på annan ort"],
  ["furuboda-simhall", "cafe", "https://furuboda.se/mat-och-moten/",
    '<main><h1>Mat och möten</h1><p>På vår anläggning i Yngsjö finns restaurang, simhall och sporthall. Vi erbjuder även uthyrning av lokaler för olika ändamål, logi och en mängd möjligheter till aktiviteter och arrangemang.</p><p>Välkommen till vår restaurang på Furubodas anläggning i Yngsjö! Här serverar vi dagens lunch vardagar och erbjuder även lättare måltider och fika.</p><a href="https://furuboda.se/mat-och-moten/uthyrning-och-aktiviteter/simhall/">Furuboda simhall</a></main>',
    "anläggning i Yngsjö", "anläggning på annan ort"],
];
test("three exact local visitor features remain distinct from surrounding offers and wrong canonical pages", async () => {
  for (const [id, key, url, body, original, replacement] of cases) {
    const html = '<link rel="canonical" href="' + url + '">' + body;
    const fetch = page => async requested => {
      if (requested !== url) throw Error("Source unavailable");
      return page;
    };
    const read = async page => (await collectVerifiedSwedishFilters({ id, sections: [{ id, amenities: {}, pools: [] }] },
      undefined, stamp, fetch(page), attempt)).sections[0];
    const current = await read(html);
    assert.deepEqual(current.amenities[key], { available: true, source: { url, checkedAt: stamp } });
    assert.ok(current.visit.notes.length);
    assert.equal((await read(html.replace(url, "https://example.com/"))).amenities[key], undefined);
    assert.equal((await read(html.replace(original, replacement))).amenities[key], undefined);
    assert.equal((await read(html.replaceAll("<p>", "<p hidden>"))).amenities[key], undefined);
  }
});
