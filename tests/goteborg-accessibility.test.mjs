import { test } from "node:test";
import assert from "node:assert/strict";
import { collectGoteborgAccessibility } from "../scripts/goteborg-pools.mjs";

test("Göteborg accessibility refresh uses facility-specific adaptations and retains the limits of pool access", async () => {
  const venue = { name: "Askims simhall", contactUrl: "https://goteborg.se/wps/portal/enheter/askims-simhall/kontakt" };
  const page = body => '<title>Så funkar det hos oss - Askims simhall - Göteborgs Stad</title><main>' + body + '</main>';
  const apply = async (html, prior, includePrior = false) => {
    const section = includePrior ? structuredClone(prior) : { amenities: {} };
    const read = async () => { if (!html) throw new Error("Offline"); return html; };
    const maybe = async (_url, read) => read().catch(() => undefined);
    await collectGoteborgAccessibility(section, prior, venue, read, maybe, "2026-12-03T11:00:00Z");
    return section;
  };
  const heading = "<h2>Tillgänglighet</h2>";
  const limit = "<li>Det finns ingen ramp eller lift ner i vattnet.</li>";
  const adapted = "<li>Toaletter anpassade för personer med funktionsnedsättning finns i omklädningsrummen.</li>";
  const shower = "<li>I duschrummen finns duschstolar.</li>";
  const changing = "<li>Det finns inget eget omklädningsrum för personer med funktionsnedsättning.</li>";
  const yes = await apply(page(heading + changing + limit + adapted + shower));
  assert.equal(yes.amenities.accessible.available, true);
  assert.match(yes.amenities.accessible.source.url, /askims-simhall.+sa-funkar-det-hos-oss/);
  assert.match(yes.visit.notes[0], /ingen ramp eller lift.*Toaletter anpassade/u);
  assert.match(yes.visit.notes[0], /duschstolar.*inget eget omklädningsrum/u);
  assert.deepEqual(await apply(null, yes), yes);
  assert.deepEqual(await apply(page(heading + adapted).replace("Askims simhall", "Lundbybadet"), yes), yes);
  const generic = page(heading + limit + "<p>Läs mer i tillgänglighetsdatabasen.</p><h2>På en annan anläggning</h2>" + adapted);
  const withdrawn = await apply(generic, yes, true);
  assert.equal(withdrawn.amenities.accessible, undefined);
  assert.equal(withdrawn.visit.links.length, 0);
  assert.equal(withdrawn.visit.notes.length, 0);
});

test("Göteborg scopes staffed transfers and adapted changing to the named facility", async () => {
  const venue = { name: "Hammarbadet", contactUrl: "https://goteborg.se/wps/portal/enheter/hammarbadet/kontakt" };
  const section = { amenities: {} };
  const html = `<title>Så funkar det hos oss - Hammarbadet - Göteborgs Stad</title>
    <main><h2>Tillgänglighet</h2>
    <p>Det finns ingen ramp ner i vattnet.</p>
    <p>Det finns en lift på anläggningen. Det är personalen som sköter den och hjälper besökaren upp och ner i vattnet.</p>
    <p>Det finns ett separat omklädningsrum som två personer med funktionsnedsättning kan använda tillsammans med sina assistenter. Säg till i receptionen om du vill använda detta omklädningsrum.</p>
    <h2>På en annan anläggning</h2><p>I duschrummen finns duschstolar.</p></main>`;
  await collectGoteborgAccessibility(section, undefined, venue, async () => html, (_url, read) => read(), "2026-12-03T11:00:00Z");
  assert.equal(section.amenities.accessible.available, true);
  assert.match(section.visit.notes[0], /ingen ramp.*personalen som sköter.*separat omklädningsrum.*Säg till i receptionen/u);
  assert.doesNotMatch(section.visit.notes[0], /duschstolar/u);
});
