import { test } from "node:test";
import assert from "node:assert/strict";
import { visitorAmenities } from "../scripts/visitor-amenities.mjs";

test("pool access evidence covers accessible basins, lifts and changing facilities", () => {
  for (const line of ["Friluftsbadet är tillgänglighetsanpassat med ramp ner i bassängen.",
    "Alla bassänger är tillgänglighetsanpassade.", "Vi erbjuder även en bassänglyft till både stora och lilla bassängen.",
    "Tillgänglighetsanpassade toaletter", "Det finns en hiss och en tillgänglighetsanpassad trappa ner i vattnet.",
    "Lyftplanet möjliggör att den rullstolsburne självständigt kan ta sig ner i bassängen.",
    "Toalett med plats för eldriven rullstol", "Här finns det bassänglyft, sängar och duschstolar."]) {
    assert.equal(visitorAmenities([line]).accessible?.available, true, line);
  }
  for (const line of ["Tillgänglighetsanpassad lekpark", "På badområdet finns en tillgänglighetsanpassad lekpark.",
    "Vi erbjuder inte en bassänglyft.", "Tillgänglighetsanpassad", "Förslag om tillgänglighetsanpassade toaletter."]) {
    assert.equal(visitorAmenities([line]).accessible, undefined, line);
  }
});
