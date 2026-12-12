import test from "node:test";
import assert from "node:assert/strict";
import { parseHvammsvikHours } from "../scripts/iceland-spa-hours.mjs";
import { parseLaugarasLagoonHours, laugarasHoursUrl } from "../scripts/south-iceland-lagoon-hours.mjs";

// Reduced operator markup from 12 December 2026. Runtime-generated ids vary.
const checkedAt = "2026-12-12T08:42:00Z";
const winter = "Á veturnar (frá 21. ágúst til og með 31. maí) eru sjóböðin opin daglega frá 10:30 til 20:30 (síðasti aðgangur er klukkan 19:00). Veitingastaðurinn Stormur er opinn frá 11:30 til 19:30.";
const shower = "Eftir að lóninu lokar hafa gestir 30 mínútur til viðbótar til að fara í sturtu og klæða sig.";

test("Hvammsvík reads only the opening-hours button's own inert answer", () => {
  const faq = `<title>Algengar spurningar | Hvammsvík</title><main>
    <button aria-expanded="false" aria-controls="_R_4l35_-1">Hvenær er opið?</button>
    <div inert id="_R_4l35_-1"><div><p>${winter}</p></div></div></main>`;
  const read = body => parseHvammsvikHours("<p>Open daily from 10:30am - 8:30pm</p><p>Last entry is at 7:00 PM.</p>",
    { checkedAt, url: "https://hvammsvik.com/opening-hours/" }, "hvammsvik", body);
  assert.deepEqual(read(faq).hours[0].week[0], [{ start: 630, end: 1230 }]);
  for (const changed of [
    faq.replace("10:30", "11:30") + `<p>${winter}</p>`,
    faq.replace("Hvenær er opið?", "Veitingastaður"),
    faq.replace('aria-controls="_R_4l35_-1"', 'aria-controls="different"'),
    faq.replace("<div inert", "<div hidden inert"),
    faq.replace("<button", "<button disabled"),
    faq + '<div id="_R_4l35_-1"></div>',
  ]) assert.throws(() => read(changed), /Missing captured/u);
});

test("Laugarás accepts only the matching labelled region and respects nested visibility", () => {
  const faq = `<title>Algengar spurningar | Laugarás Lagoon</title><main>
    <h3><button aria-expanded="false" id="trigger">Hverjir eru opnunartímarnir?</button></h3>
    <div role="region" aria-labelledby="trigger" hidden><div><p>${shower}</p></div></div></main>`;
  const read = body => parseLaugarasLagoonHours(
    "<p>Vetraropnun 3. nóvember – 30. apríl Alla daga 10:00 – 20:30 (Síðasti aðgangur 19:00)</p>" +
    "<p>Jólaopnun Alla daga 10:00 – 20:30 (Síðasti aðgangur 19:00) 24. desember 10:00 – 14:00 (Síðasti aðgangur 12:00) 31. desember 10:00 – 16:00 (Síðasti aðgangur 14:00)</p>",
    body, { checkedAt, url: laugarasHoursUrl });
  assert.deepEqual(read(faq).hours[0].week[0], [{ start: 600, end: 1230 }]);
  for (const changed of [
    faq.replace("30 mínútur", "15 mínútur"),
    faq.replace("Laugarás Lagoon", "Another venue"),
    faq.replace('aria-labelledby="trigger"', 'aria-labelledby="other"'),
    faq.replace("<p>", "<p hidden>"),
    faq.replace("<main>", "<main inert>"),
    faq.replace("<div><p>", '<div style="display:none"><p>'),
  ]) assert.throws(() => read(changed), /Missing captured/u);
});
