import assert from "node:assert/strict";
import test from "node:test";
import { parseLaugaskardPool, laugaskardVenuesForRefresh } from "../scripts/laugaskard-pool-hours.mjs";

const source = { url: "https://hveragerdi.oneportal.is/meetingsearch/displaydocument.aspx?itemid=uNMfDFyW1kGfPs4pzIRvFg&meetingid=phFA48okDEunaLqZbFEUhg1&filename=Laugaskarð opnunartímar.pdf&cc=Document", checkedAt: "2026-12-08T10:00:00Z" };

// Captured PDF text, 2026-12-08 (search extraction of the official
// municipal document). The proposal line is included on purpose: it is
// in the same document but is NOT the current hours, and the parser
// must ignore it.
const pdfText = `Sundlaugin Laugaskarði opnunartímar
Vetraropnun, 15. september – 14. maí
Mánudaga – föstudaga kl. 06:45 – 20:30
Laugardaga – sunnudaga kl. 10:00-17:30
Tillaga að breytingu: Mánudaga – föstudaga kl. 06:30 – 21:00 Laugardaga – sunnudaga kl. 09:00 – 17:30`;

const I = (start, end) => [{ start, end }];

test("Laugaskarð: winter week parses (proposal line ignored)", () => {
  const result = parseLaugaskardPool(pdfText, source, "laugaskard");
  assert.deepEqual(result.hours[0].week,
    [I(405, 1230), I(405, 1230), I(405, 1230), I(405, 1230), I(405, 1230), I(600, 1050), I(600, 1050)]);
  assert.equal(result.hours[0].label, "Vetraropnun");
  assert.ok(result.exceptions.every(exception => exception.unconfirmed === true));
  assert.equal(result.exceptions.length, 6);
});

test("Laugaskarð: throws on a changed winter opening time", () => {
  const changed = pdfText.replace("06:45 – 20:30", "06:30 – 20:30");
  assert.throws(() => parseLaugaskardPool(changed, source, "laugaskard"), /Missing captured Laugaskarð PDF line/);
});

test("Laugaskarð: throws when given the proposal values instead of the current hours", () => {
  const proposalOnly = `Sundlaugin Laugaskarði opnunartímar
Vetraropnun, 15. september – 14. maí
Mánudaga – föstudaga kl. 06:30 – 21:00
Laugardaga – sunnudaga kl. 09:00 – 17:30`;
  assert.throws(() => parseLaugaskardPool(proposalOnly, source, "laugaskard"), /Missing captured Laugaskarð PDF line/);
});

test("Laugaskarð: throws when the document header is missing", () => {
  const noHeader = pdfText.replace("Sundlaugin Laugaskarði opnunartímar", "Sundlaug");
  assert.throws(() => parseLaugaskardPool(noHeader, source, "laugaskard"), /missing Laugaskarð header/);
});

test("Laugaskarð: throws on an unknown pool slug", () => {
  assert.throws(() => parseLaugaskardPool(pdfText, source, "hveragerdi"), /Unknown Laugaskarð pool/);
});

test("Laugaskarð: refresh descriptors cover 1 pool", () => {
  assert.equal(laugaskardVenuesForRefresh().length, 1);
});
