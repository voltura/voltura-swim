import assert from "node:assert/strict";
import test from "node:test";
import { collectForshallenSunday, reviewedForshallenDecision } from "../scripts/forshallen-sunday.mjs";
import { hoursFor } from "../src/availability.ts";
const website = "https://www.tidaholm.se/upplevaochgora/badhusetforshallen/oppettiderochpriser.1165.html";
const from = "2026-12-13", old = from + "T14:00:00Z", fresh = from + "T15:00:00Z";
const precedent = "§ 103 Beslut om justering av öppettider för badhuset Forshallen " +
  "Nämnden beslutar att justera öppettider för badhuset Forshallen enligt upprättat förslag från och med 2026-01-01. " +
  "Förslag till nya öppettider för badhuset Forshallen: Måndag stängt Tisdag kl. 7.30-8.30, 11-19.30 " +
  "Onsdag kl. 11-17 Torsdag kl. 11-20 Fredag kl. 7-19.30 Lördag kl. 10-14 Söndag stängt";
const group = (kind, label) => ({ kind, label, week:
  [[], [[450, 510], [660, 1170]], [[660, 1020]], [[660, 1200]], [[420, 1170]], [[600, 840]], null]
    .map(x => x?.map(([start, end]) => ({ start, end })) ?? null) });
const section = checkedAt => ({ hours: [group("swim", "Simhallen"), group("entry", "Insläpp")],
  sources: { hours: { url: website, checkedAt } }, visit: { notes: [], links: [] }, exceptions: [], holidays: [] });
const yes = async () => true;
test("Forshallen requires the enacted Sunday closure and matching current ordinary edition", async () => {
  assert.equal(reviewedForshallenDecision(precedent), true);
  assert.equal(reviewedForshallenDecision(precedent.replace("Lördag kl. 10-14", "Lördag kl. 12-16")), false);
  assert.equal(reviewedForshallenDecision(precedent.replace("Nämnden beslutar", "Nämnden föreslår")), false);
  const a = section(old);
  a.exceptions.push({ from: "2026-12-20", to: "2026-12-20", kind: "swim", label: "Simhallen", intervals: [{ start: 660, end: 900 }] });
  await collectForshallenSunday(a, undefined, from, undefined, yes);
  assert.deepEqual(hoursFor(a, a.hours[0], from), []);
  assert.deepEqual(hoursFor(a, a.hours[0], "2026-12-20"), [{ start: 660, end: 900 }]);
  assert.match(a.visit.links[0].url, /#page=13$/u);

  const b = section(fresh);
  await collectForshallenSunday(b, a, from, undefined, async () => undefined);
  assert.equal(b.sources.hours.checkedAt, old);
  assert.deepEqual(b.hours[1].week[6], []);
  const c = section(fresh);
  c.hours[0].week[6] = [{ start: 660, end: 840 }];
  await collectForshallenSunday(c, a, from, undefined, async () => { throw Error("not needed"); });
  assert.deepEqual(c.hours[0].week[6], [{ start: 660, end: 840 }]);
  const d = section(fresh);
  d.hours[0].week[5][0].end = 900;
  await collectForshallenSunday(d, a, from, undefined, async () => { throw Error("different edition"); });
  assert.equal(d.hours[0].week[6], null);
});
