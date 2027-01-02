import { test } from "node:test";
import assert from "node:assert/strict";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { fontanaHoursUrl, hrunalaugHoursUrl, laugarasHoursUrl, secretHoursUrl,
  parseFontanaLagoonHours, parseHrunalaugHours, parseLaugarasLagoonHours, parseSecretLagoonHours } from "../scripts/south-iceland-lagoon-hours.mjs";

const now = new Date("2026-12-11T09:35:00Z");
const checkedAt = now.toISOString();
const source = url => ({ url, checkedAt });
const lines = values => "<html><body>" + values.map(value => "<p>" + value + "</p>").join("") + "</body></html>";

test("Laugarás uses lagoon hours and never turns a published booking cutoff into walk-in availability", () => {
  const holiday = "Jólaopnun Alla daga 10:00 – 20:30 (Síðasti aðgangur 19:00) 24. desember 10:00 – 14:00 (Síðasti aðgangur 12:00) 31. desember 10:00 – 16:00 (Síðasti aðgangur 14:00)";
  const html = lines(["Vetraropnun 3. nóvember – 30. apríl Alla daga 10:00 – 20:30 (Síðasti aðgangur 19:00)", holiday,
    "Jólaopnun 25. desember – 3. janúar Alla daga 11:30 – 22:00 (Eldhús lokar 21:00)"]);
  const faq = lines(["Eftir að lóninu lokar hafa gestir 30 mínútur til viðbótar til að fara í sturtu og klæða sig."]);
  const section = { ...parseLaugarasLagoonHours(html, faq, source(laugarasHoursUrl)), holidays: [] };
  const date = "2026-12-24";
  assert.deepEqual(hoursFor(section, section.hours[0], date), [{ start: 600, end: 840 }]);
  assert.deepEqual(plannedSwimWindows(section, section.hours[0], now, { date, minute: 660, duration: 30 }), []);
  assert.throws(() => parseLaugarasLagoonHours(html.replace(holiday, "Jólaopnun"), faq, source(laugarasHoursUrl)), /Missing captured/u);
});

test("Secret Lagoon requires a scoped pool end and Fontana applies its water-out rule on holidays", () => {
  const main = lines(["Winter season", "1st of October to 31st of May", "Open daily: 10:00 to 19:00",
    "*on 24rd and 31st of December open from 10:00 to 18:00"]);
  const faq = lines(["How long can guests swim in the pool after purchasing a ticket?",
    "Individual guests have no fixed stay. Our regular closing time is a natural limit."]);
  const secret = parseSecretLagoonHours(main, faq, source(secretHoursUrl));
  assert.deepEqual(secret.exceptions[0].intervals, [{ start: 600, end: 1080 }]);
  assert.throws(() => parseSecretLagoonHours(main, lines(["Our regular closing time is a natural limit."]), source(secretHoursUrl)), /Missing Secret Lagoon/u);

  const fontana = lines(["Fontana winter opening hours",
    "Mon to Sun: 11:00-21:00 Fontana is open all year round but the opening hours can change during holidays and special events. Special opening hours: Christmas Eve, 11:00–16:00 New Year's Eve, 11:00–18:00 We kindly request that guests exit the water 30 minutes before closure."]);
  const parsed = parseFontanaLagoonHours(fontana, source(fontanaHoursUrl));
  assert.deepEqual(parsed.hours[0].week[0], [{ start: 660, end: 1230 }]);
  assert.deepEqual(parsed.exceptions.map(entry => entry.intervals[0].end), [930, 1050]);
  assert.throws(() => parseFontanaLagoonHours(fontana.replace("30 minutes", "15 minutes"), source(fontanaHoursUrl)), /Missing captured/u);
});

test("Secret Lagoon accepts only the dated spelling correction and does not restore New Year's Eve", () => {
  const html=lines(["Winter season","1st of October to 31st of May","Open daily: 10:00 to 19:00",
    "*on 24th of December open from 10:00 to 18:00"]);
  const faq=lines(["How long can guests swim in the pool after purchasing a ticket?",
    "Individual guests have no fixed stay. Our regular closing time is a natural limit."]);
  const at={url:secretHoursUrl,checkedAt:"2027-01-02T04:21:00Z"};
  const result=parseSecretLagoonHours(html,faq,at);
  assert.deepEqual(result.hours[0].week[0],[{start:600,end:1140}]);
  assert.deepEqual(result.exceptions[1],{from:"2026-12-31",to:"2026-12-31",kind:"swim",unconfirmed:true});
  assert.throws(()=>parseSecretLagoonHours(html,faq,{...at,checkedAt:"2027-01-01T04:21:00Z"}),/Conflicting/u);
  assert.throws(()=>parseSecretLagoonHours(html.replace("</body>","<p>31st of December closed</p></body>"),faq,at),/Conflicting/u);
});

test("Hrunalaug has a later start on 27 December and publishes no guaranteed timed entry", () => {
  const html = lines(["Opening hours during Christmas", "December 24th & 31st: Open from 10:00 to 16:00",
    "December 27th: Open from 11:30 to 20:00", "All other days: Open from 10:00 to 20:00",
    "Winter season November 1st - March 14th", "10:00 - 20:00", "Access outside opening hours is not permitted"]);
  const section = { ...parseHrunalaugHours(html, source(hrunalaugHoursUrl)), holidays: [] };
  const date = "2026-12-27";
  assert.deepEqual(hoursFor(section, section.hours[0], date), [{ start: 690, end: 1200 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), [{ start: 600, end: 960 }]);
  assert.deepEqual(plannedSwimWindows(section, section.hours[0], now, { date, minute: 720, duration: 30 }), []);
  assert.throws(() => parseHrunalaugHours(html.replace("11:30", "10:30"), source(hrunalaugHoursUrl)), /Missing captured/u);
});
