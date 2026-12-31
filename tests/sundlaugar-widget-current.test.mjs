import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseJadarsbakkiPool, jadarsbakkiHoursUrl } from "../scripts/jadarsbakki-pool-hours.mjs";
import { parseOlfusPool, olfusHoursUrl } from "../scripts/olfus-pool-hours.mjs";
import { parseDalvikHours } from "../scripts/iceland-outdoor-bathing-hours.mjs";
import { parseThingeyjarsveitLaugum, laugumPoolUrl } from "../scripts/thingeyjarsveit-pool-hours.mjs";

const stamp = "2026-12-31T04:56:00Z";
const source = url => ({url, checkedAt:stamp});
const fixture = async name => readFile(new URL("./fixtures/sundlaugar-widget-" + name + ".html",import.meta.url),"utf8");
const I = (start,end) => [{start,end}];
const date = (p,d) => p.exceptions.find(x=>x.from===d);
const notice = `<main><span class="date">10.12.2026</span><h1>ÍÞRÓTTAMIÐSTÖÐ ÞORLÁKSHAFNAR</h1><table>
<tr><th>Dagsetning</th><th>Dagur</th><th>Opnunartími</th></tr>
<tr><td>23. desember</td><td>Þorláksmessa</td><td>07:00 - 16:00</td></tr>
<tr><td>24. desember</td><td>Aðfangadagur</td><td>09:00-12:00</td></tr>
<tr><td>25. desember</td><td>Jóladagur</td><td>LOKAÐ</td></tr>
<tr><td>26. desember</td><td>Annar í jólum</td><td>LOKAÐ</td></tr>
<tr><td>31. desember</td><td>Gamlársdagur</td><td>09:00-12:00</td></tr>
<tr><td>1. janúar</td><td>Nýársdagur</td><td>LOKAÐ</td></tr></table></main>`;
const municipality = `<main><div><h3>Sundlaugin á Laugum</h3><a href="${laugumPoolUrl}">Opnunartímar</a></div></main>`;

test("redesigned Icelandic directory verifies visible named pages and exact widget schedule projection", async () => {
  const jd = await fixture("jadarsbakki");
  const jadars = parseJadarsbakkiPool(jd,source(jadarsbakkiHoursUrl),"jadarsbakki");
  assert.deepEqual(date(jadars,"2026-12-31").intervals,I(390,720));
  assert.deepEqual(date(jadars,"2027-01-01").intervals,[]);
  assert.equal(jadars.hours[0].facilityOnly,true);
  assert.throws(()=>parseJadarsbakkiPool(jd.replace("06:30 - 12:00","07:00 - 12:00"),source(jadarsbakkiHoursUrl),"jadarsbakki"),/reviewed venue/);
  assert.throws(()=>parseJadarsbakkiPool(jd.replace("data-pool-hours=", "hidden data-pool-hours="),source(jadarsbakkiHoursUrl),"jadarsbakki"),/reviewed venue/);
  assert.throws(()=>parseJadarsbakkiPool(jd.replace("</main>","<aside role='alert'>Lokað í dag</aside></main>"),source(jadarsbakkiHoursUrl),"jadarsbakki"),/reviewed venue/);
  const ol = await fixture("thorlakshofn");
  const thorlak = parseOlfusPool(ol,source(olfusHoursUrl),"thorlakshofn",notice);
  assert.deepEqual(date(thorlak,"2026-12-31").intervals,I(540,720));
  assert.deepEqual(date(thorlak,"2027-01-01").intervals,[]);
  assert.throws(()=>parseOlfusPool(ol,source(olfusHoursUrl),"thorlakshofn",notice.replace("09:00-12:00","08:00-12:00")),/Missing captured/);
  const dal = parseDalvikHours(await fixture("dalvik"),source("https://sundlaugar.is/sundlaugasafn/dalvik/"));
  assert.deepEqual(date(dal,"2026-12-31").intervals,I(480,660));
  assert.deepEqual(date(dal,"2027-01-01").intervals,[]);
  assert.deepEqual(date(dal,"2027-01-02").intervals,I(540,960));
  assert.equal(dal.hours[0].validFrom,"2026-12-31");
  const lg = await fixture("laugum");
  const laugum = parseThingeyjarsveitLaugum(lg,source(laugumPoolUrl),"thingeyjarsveit-laugum",municipality);
  assert.deepEqual(laugum.hours[0].week[0],[...I(450,570),...I(900,1290)]);
  assert.equal(date(laugum,"2027-01-01").unconfirmed,true);
  assert.throws(()=>parseThingeyjarsveitLaugum(lg,source(laugumPoolUrl),"thingeyjarsveit-laugum",municipality.replace(laugumPoolUrl,"https://other.invalid")),/municipal link/);
});
