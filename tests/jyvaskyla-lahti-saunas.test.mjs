import test from "node:test";
import assert from "node:assert/strict";
import { parseViilu, parseTeivaan } from "../scripts/jyvaskyla-lahti-saunas.mjs";

const page = (url, h1, body) => `<head><link rel="canonical" href="${url}"></head><main><h1>${h1}</h1><p>${body}</p></main>`;
const at = "2026-12-12T10:00:00Z";
const viiluBody = "Saunojen aukioloajat:Ma-To 10–21.30Pe-la 10–22.30Su 10–19.30 " +
  "Joulukuusta helmikuuhun AAMUSAUNA TO & PE klo 7 alkaen. Huomioithan, että porealtaat ja Loiste-sauna aukeavat klo 10. " +
  "Anniskeluaikoina (ke-la) saunatilamme ovat K18. " +
  "Viilun saunamaailma muodostuu kolmesta erilaisesta saunasta sekä järvivesialtaasta ja kahdesta porealtaasta.";
const teivaanBody = "Aukioloaikamme Ma-To 14:00-21:00 Pe 6:30-22:00 La 8:30-22:00 Su 11:00-21:00 " +
  "Auringonottovuoroja säävarauksella Ma-pe kello 10:00-14:00La 10:00-16:00Su 11:00-16:00 Hinta 10€/hlö " +
  "Yleisellä vuorolla vilvoittelet virkistävässä Vesijärvessä, hemmottelet itseäsi lämminvesialtaassa " +
  "Puusaunan yhteydessä on myös poreallas ja saunakabinetti yksityiskäyttöön";

test("Viilu week to 28.2 with holiday unconfirmed, Teivaan capped 22.12", () => {
  const v = parseViilu(page("https://satamanviilu.fi/saunaan/", "Viilun saunat", viiluBody),
    { url: "https://satamanviilu.fi/saunaan/", checkedAt: at }, "fi-sataman-viilu-sauna-jyvaskyla");
  assert.deepEqual(v.hours[0].week[3], [{ start: 420, end: 1290 }]);
  assert.deepEqual(v.hours[0].week[6], [{ start: 600, end: 1170 }]);
  assert.throws(() => parseViilu(page("https://satamanviilu.fi/saunaan/", "Viilun saunat", viiluBody + " Suljettu jouluna."),
    { url: "https://satamanviilu.fi/saunaan/", checkedAt: at }, "fi-sataman-viilu-sauna-jyvaskyla"));
  assert.equal(v.hours[0].validTo, "2027-02-28");
  assert.deepEqual(v.exceptions.map(e => e.from),
    ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06"]);
  assert.throws(() => parseViilu(page("https://satamanviilu.fi/saunaan/", "Viilun saunat", viiluBody),
    { url: "https://satamanviilu.fi/saunaan/", checkedAt: "2027-03-01T10:00:00Z" }, "fi-sataman-viilu-sauna-jyvaskyla"));
  const t = parseTeivaan(page("https://teivaanhehku.fi/", "Saunatilat Lahdessa", teivaanBody),
    { url: "https://teivaanhehku.fi/", checkedAt: at }, "fi-teivaan-hehku-lahti");
  assert.deepEqual(t.hours[0].week[0], [{ start: 840, end: 1260 }]);
  assert.deepEqual(t.hours[0].week[4], [{ start: 390, end: 1320 }]);
  assert.throws(() => parseTeivaan(page("https://teivaanhehku.fi/", "Saunatilat Lahdessa", teivaanBody.replace("14:00-21:00", "12:00-21:00")),
    { url: "https://teivaanhehku.fi/", checkedAt: at }, "fi-teivaan-hehku-lahti"));
});
