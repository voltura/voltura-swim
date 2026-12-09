import assert from "node:assert/strict";
import test from "node:test";
import { parseLaugaskardPool, laugaskardVenuesForRefresh } from "../scripts/laugaskard-pool-hours.mjs";

const source = { url: "https://hveragerdi.oneportal.is/meetingsearch/displaydocument.aspx?itemid=uNMfDFyW1kGfPs4pzIRvFg&meetingid=phFA48okDEunaLqZbFEUhg1&filename=Laugaskarð opnunartímar.pdf&cc=Document", checkedAt: "2026-12-08T10:00:00Z" };

// Real extracted PDF text (pdftotext, 2026-12-09). Note the weekend
// line is truncated by the document itself: "10:00-17".
const pdfText = `Sundlaugin Laugaskarði opnunartímar


Vetraropnun, 15. september – 14. maí

Mánudaga – föstudaga kl. 06:45 – 20:30
Laugardaga – sunnudaga kl. 10:00-17



Tillaga að breytingu:

Mánudaga – föstudaga kl. 06:30 – 21:00
Laugardaga – sunnudaga kl. 09:00 – 17:30



Miðað við þessa breytingu þá rúmast þessir tímar innan núverandi fjölda stöðugilda sem eru 6,3.

Vaktaplanið rúllar nokkuð vel á 4 vikna fresti - þó þarf stundum að hliðra til því fjöldi daga pr.
mánuð er ekki alltaf sá sami.



Vaktir miðað við breyttan opnunartíma

Virkir dagar frá kl 06:30 - 21:00    starfsmaður á mv er frá kl 06:00 - 14:15

                                     Starfsm á sv er        frá kl 14:00 - 22:00

Helgar      frá kl 09:00 - 18:00     2 starfsmenn frá kl 08:00 - 19:00 (í dag er vaktin 09:00-19:00)

 (3 starfsmenn um helgar)            1 starfsmaður frá kl 10:00 - 19:00`;

// Real extracted xlsx text (2026-12-09): corroborates the full
// weekend close 17:30 that the PDF truncates.
const xlsxText = `Sundlaugin Laugaskarði.
Opnunartíminn hjá okkur er eftirfarandi        vetur 15/9 - 14/5
mánud - föstud                                 6:45 - 20:30
laugard - sunnud og flesta rauða daga          10:00 - 17:30

Ef grannt er skoðað eru flestar sundlaugar á suðurlandi með lengri opnunartíma yf
                            mánud - föstudag    - kl 21:00
                            laugard - sunnud    - kl 18:00

Mín tillaga er sú að lengja opnun í Laugaskarði yfir veturinn
                            mánud - föstud     frá kl 06:30 - 21:00
                             laugard - sunnud frá kl 10:00 - 18:00
           sumar 15/5 - 14/9
           6:45 - 21:30
           9:00 - 19:00

unartíma




lenging opnunar um 45 mín
lenging opnunar um 30 mín`;

const I = (start, end) => [{ start, end }];

test("Laugaskarð: winter week from PDF + xlsx (weekend close 17:30 from xlsx)", () => {
  const parsed = parseLaugaskardPool(pdfText, source, "laugaskard", xlsxText);
  assert.deepEqual(parsed.hours[0].week,
    [I(405, 1230), I(405, 1230), I(405, 1230), I(405, 1230), I(405, 1230), I(600, 1050), I(600, 1050)]);
  assert.ok(parsed.exceptions.every(exception => exception.unconfirmed === true));
});

test("Laugaskarð: throws without the xlsx, on a changed PDF line, and on a changed xlsx line", () => {
  assert.throws(() => parseLaugaskardPool(pdfText, source, "laugaskard"), /Missing Laugaskarð xlsx/);
  const changedPdf = pdfText.replace("Mánudaga – föstudaga kl. 06:45 – 20:30", "Mánudaga – föstudaga kl. 06:45 – 20:00");
  assert.throws(() => parseLaugaskardPool(changedPdf, source, "laugaskard", xlsxText), /Missing captured Laugaskarð PDF line/);
  const changedXlsx = xlsxText.replace("10:00 - 17:30", "10:00 - 18:00");
  assert.throws(() => parseLaugaskardPool(pdfText, source, "laugaskard", changedXlsx), /Missing captured Laugaskarð xlsx line/);
  assert.throws(() => parseLaugaskardPool(pdfText, source, "fontana", xlsxText), /Unknown/);
});

test("Laugaskarð: refresh descriptor needs the xlsx as extraUrl", () => {
  const venues = laugaskardVenuesForRefresh();
  assert.equal(venues.length, 1);
  assert.ok(venues[0].extraUrl.includes("Opnunartími Sundlaugar.xlsx"));
});
