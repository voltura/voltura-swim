import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES, EDITION_END,
  interval, pageLines, regularHours, unconfirmedExceptions, weekFromLines,
} from "./iceland-pool-hours-shared.mjs";

const url = "https://www.reykholar.is/is/stjornsysla/reykholahreppur/stofnanir/grettislaug";
const extraUrl = "https://www.reykholar.is/is/frettir/breyttur-opnunartimi-i-grettislaug-til-reynslu-1-dag-i-viku";
const winterLines = ["mánudaga - föstudaga 17 - 21", "laugardaga 13 - 17", "sunnudaga lokað"];
const trialLine = "Reynslutímabilið stendur frá næstkomandi mánudegi, 9. nóvember, til 18. desember 2026 . Á þessu tímabili verður sundlaugin og líkamsræktarstöðin opin á mánudögum frá kl. 15 til 19 (í stað kl. 17 til 21). Opnunartímar aðra daga haldast óbreyttir.";

export function grettislaugForRefresh() {
  return {
    slug: "grettislaug",
    url,
    extraUrl,
    parse(html, source, _slug, notice) {
      checkEdition(source);
      assertCapturedLines(pageLines(load(html)), ["Vetraropnun í Grettislaug", ...winterLines]);
      assertCapturedLines(pageLines(load(notice)), [trialLine]);
      const specialHours = { url: extraUrl, checkedAt: source.checkedAt };
      // The exact November notice confirms the standard timetable and the
      // temporary Monday change. The holiday timetable has not been published.
      const trialMondays = ["2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14"];
      const trial = trialMondays.map(day => ({
        from: day, to: day, kind: "swim", intervals: [interval("15–19")], source: specialHours,
      }));
      return {
        hours: [regularHours("Vetraropnun", "swim", weekFromLines(winterLines), "2026-11-09", EDITION_END, source)],
        exceptions: [...trial, ...unconfirmedExceptions(CHRISTMAS_DATES)],
        specialHours,
      };
    },
  };
}
