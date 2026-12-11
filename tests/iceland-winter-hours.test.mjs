import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { icelandWinterPools } from "../scripts/iceland-winter-hours.mjs";
import { skyLagoon, parseSkyLagoon } from "../scripts/sky-lagoon-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const now = new Date("2026-12-11T21:24:00.000Z");
const source = entry => ({url:entry.url,checkedAt:now.toISOString()});
const fixtures = {
  "hilton-reykjavik-spa": ["Heilsulind | Hilton Reykjavík Spa | Reykjavík",
    "Opið Mán - fös 06:00 - 20:00 Lau 09:00 - 18:00 og sun 09:00 - 17:00",
    "Aðgangur að staðnum lokar 30 mínútum fyrir auglýstan lokunartíma.",
    "Spaið lokar klukkan 20:00 á virkum dögum, 18:00 á laugardögum og 17:00 á sunnudögum."],
  "pottarnir-a-drangsnesi": ["Pottarnir á Drangsnesi — Kaldrananeshreppur",
    "Opið er allan sólarhringinn og sturtuklefar hinum megin við götuna."],
  "sundlaugin-a-drangsnesi": ["Sundlaugin á Drangsnesi — Kaldrananeshreppur",
    "Vetraropnun: Opið er á þriðjudögum, miðvikudögum og föstudögum frá 15.00 - 18.00",
    "Opið laugardaga og sunnudaga frá 13.00 - 17.00 Sumaropnun : Opið er alla daga frá 11.00 - 18.00"],
  "sundlaugin-grenivik": ["Sundlaug opnunartími | Grenivík",
    "Vetraropnun frá 1. nóvember 2026: Mán: 16:00 - 19:00 Þri: 08:00 - 10:00 og 16:00 - 19:00",
    "Mið: 16:00 - 19:00 Fim: kvöldopnun 17:00 - 21:00 Fös: 16:00 - 19:00 Lau: 11:00 - 15:00 Sun: 11:00 - 15:00 Gjaldskrá."],
  "sundlaugin-holmavik": ["Íþróttamiðstöð og sundlaug Strandabyggðar | Strandabyggð",
    "Vetraropnun 1. sept - 31. maí Mánudaga til fimmtudaga 9:00 til 21:00 Föstudaga 9:00 til 16:00",
    "Laugardaga 11:00 til 15:00 Sunnudaga 14:00 til 18:00 Sumaropnun 1. júní - 31. ágúst Alla daga frá 9:00 til 21:00 Breytingar á opnunartíma"],
  "sundlaugin-hrafnagili": ["Sundlaug | Eyjafjarðarsveit",
    "Vetraropnun frá 22. ágúst 2026 Mánudaga - fimmtudaga kl. 6:30-8:00 og 14:00-22:00",
    "Föstudaga kl. 6:30-8:00 og 14:00-19:00 Laugardaga og sunnudaga kl. 10:00-19:00",
    "Jól og áramót Þorláksmessa 10:00-14:00 Aðfangadagur 9:00-11:00 Jóladagur Lokað Annar í jólum Lokað Gamlársdagur Lokað Nýársdagur Lokað Aðrir rauðir dagar"],
  "sundlaugin-skagastrond": ["Vetraropnun í íþróttahúsi og sundlaug | Skagaströnd",
    "tekur gildi þriðjudaginn 1. september 2026. Sundlaugin verður opin mánudaga til föstudaga frá kl. 16:00 til 20:00 og á laugardögum frá kl. 13:00 til 17:00.",
    "Hætt er að hleypa ofan í laugina 30 mínútum fyrir lokun. Íþróttahúsið verður opið eins og hér segir: Mánudaga kl. 06:45 til 20:00."],
  "sundlaugin-thorshofn": ["Íþróttamannvirki | Langanesbyggð",
    "Sumaropnun gildir frá 15. júní til 20. ágúst Sund: Opið alla virka daga: 08:00-19:30 / Laugardaga og sunnudaga: 11:00-17:00",
    "Þreksalur: Opið virka daga: 08-20:00 / Laugardaga og sunnudaga: 11:00-17:00",
    "Vetraropnun gildir frá 21. ágúst til 15. júní Sund: Opið virka daga: 15:00-19:30 / Laugardaga: 11:00-16:00 Þrekalur: Opið virka daga: 08:00-20:00"],
};
const pages = new Map(icelandWinterPools.map(entry => {
  const [title,...lines] = fixtures[entry.slug];
  return [entry.url, "<title>"+title+"</title><main><p>"+lines.join("<br>")+"</p></main>"];
}));

test("Iceland winter collection updates public hours independently of gym, school and summer hours", async () => {
  const c = JSON.parse(await readFile("public/pilots/is/catalog.v1.json","utf8"));
  c.facilities = c.facilities.filter(f=>Object.hasOwn(fixtures,f.id.slice(3)));
  assert.equal(c.facilities.length,8);
  const replay = (snapshot,change) => refreshNordicCatalogue(snapshot,{now,report:()=>{},
    fetchImpl:async url=>new Response(change(pages.get(url)),{headers:{"Content-Type":"text/html"}})});
  const result = await replay(c,html=>html);
  const get = slug => result.facilities.find(f=>f.id==="is-"+slug).sections[0];
  for (const entry of icelandWinterPools) {
    const s = get(entry.slug);
    assert.deepEqual(s.sources.hours,source(entry));
    assert.equal(s.exceptions.length,6,entry.slug+" "+JSON.stringify(s.exceptions));
    if (entry.slug !== "sundlaugin-hrafnagili") assert.ok(s.exceptions.every(e=>e.unconfirmed));
  }
  assert.equal(get("hilton-reykjavik-spa").hours[1].week[6][0].end,990);
  assert.equal(get("pottarnir-a-drangsnesi").hours[0].week[6][0].end,1440);
  assert.deepEqual(get("sundlaugin-a-drangsnesi").hours[0].week[0],[]);
  assert.deepEqual(get("sundlaugin-grenivik").hours[0].week[1],[{start:480,end:600},{start:960,end:1140}]);
  assert.equal(get("sundlaugin-grenivik").hours[0].week[6][0].end,900);
  assert.equal(get("sundlaugin-holmavik").hours[1].week[6][0].end,1260);
  assert.equal(get("sundlaugin-hrafnagili").exceptions[1].intervals[0].end,660);
  assert.equal(get("sundlaugin-skagastrond").hours[1].week[0][0].end,1170);
  assert.equal(get("sundlaugin-thorshofn").hours[0].week[0][0].start,900);
  for (const change of [h=>h.replace("<main>","<main hidden>"),h=>h.replace("</main>","Lokað vegna viðhalds</main>"),
    h=>h.replace("<title>","<title>Other "),()=>{throw Error("offline");}]) {
    assert.deepEqual((await replay(c,change)).facilities,c.facilities);
  }
});

test("Sky Lagoon verifies a rendered winter timetable only on the exact loading shell and keeps booking unknown", async () => {
  const shell = '<title>Opening Hours  | Sky Lagoon</title><body>Skip to Content<img alt="Loading Image"><script src="/bundles/js/main.js?v=1"></script></body>';
  const waterOut = "Vinsamlegast athugið að gestir eru beðnir að yfirgefa lónið hálftíma fyrir almennan lokunartíma.";
  const page = "<main><h1>Opnunartímar í Sky Lagoon</h1><h2>Sky Lagoon Opnunartími</h2>" +
    "<p>Vetur 21. október til 30. apríl 10–21 Vor 1. maí til 20. júní 10–22</p>" + waterOut +
    "<h3>Hátíðar opnunartímar</h3><p>24. desember: 9 - 18 25. desember: 9 - 20 26. desember: 11 - 22 31. desember: 9 - 20 1. janúar: 9 - 22</p>" +
    waterOut + "</main>";
  let launches = 0;
  const collect = (html,status=200) => skyLagoon.collect(source(skyLagoon),skyLagoon.slug,
    {fetchImpl:async()=>new Response(html,{status,headers:{"Content-Type":"text/html"}})},
    async()=>{launches++;return page;});
  const result = await collect(shell);
  assert.equal(result.hours[0].facilityOnly,true);
  assert.equal(result.hours[0].week[0][0].end,1230);
  assert.deepEqual(result.hours[1].week,Array(7).fill(null));
  assert.deepEqual(result.exceptions.map(e=>e.intervals[0].end),[1050,1170,1290,1170,1290]);
  assert.deepEqual(await collect(page),result);
  await assert.rejects(collect(shell,403));
  await assert.rejects(collect(shell.replace("Skip to Content","New message")));
  assert.equal(launches,1);
  for (const change of [page.replace(waterOut,""),page.replace("24. desember","23. desember"),
    page.replace("<h1>","<h1 hidden>"),page.replace("</main>","Lokað vegna viðhalds</main>")]) {
    assert.throws(()=>parseSkyLagoon(change,source(skyLagoon)));
  }
});
