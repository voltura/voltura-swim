import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { bolungarvikHolidayUrl, vogarHolidayUrl } from "../scripts/is-year-end-pool-notices.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";
const now = new Date("2026-12-31T10:00:00Z");
const catalogue = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const entries = ["bolungarvik","vogar"].map(slug=>icelandPools.find(e=>e.slug===slug));
const scope = catalogue.facilities.filter(f=>entries.some(e=>e.id===f.id));
const seed = {...catalogue,facilities:scope};
const ordinary = {
  bolungarvik:'<main id="mainContent"><div class="subpageAbove"><h1>Musteri vatns og vellíðunar</h1><div class="addressInfo"><div class="address">Höfðastígur 1, 415 Bolungarvík</div><div class="email"><a href="mailto:sundlaug@bolungarvik.is"></a></div><div class="openingHours"><p>Virkir dagar 06:00-21:00<br>Helgar 10:00-18:00</p></div></div></div></main>',
  vogar:'<main><h2>Íþróttamiðstöð og sundlaug</h2><p>Mánudaga – Föstudaga<br>Húsið opið frá kl. 06:00 – 21:30<br>GYM Heilsa kl. 06:00 - 21:00<br>Sundlaug kl. 06:15 - 21:00*<br>Salir íþróttamiðstöðvar kl. 06:00 - 21:30</p><p>Laugardaga – Sunnudaga<br>Sundlaug og GYM Heilsa kl. 10:00 – 16:00*</p></main>',
};
// Minimal normalized visible-text projection; no scripts or live page assets.
const heading="Opnunartími í sundlaug Bolungarvíkur yfir hátíðirnar";
const bolungarvikNotice='<title>'+heading+' | bolungarvik.is</title><link rel="canonical" href="'+bolungarvikHolidayUrl+'"><header><h1>'+heading+'</h1></header><main>17.12.2026 Tilkynningar '+heading+' Deildu Opnunartími sundlaugar Bolungarvíkur yfir hátíðirnar 2026: Þorláksmessa 06:00-21:00 Aðfangadagur 10:00-12:00 Jóladagur Lokað Annar í jólum 10:00-18:00 Gamlársdagur 10:00-12:00 Nýársdagur Lokað Aðra daga milli hátíða eru venjuleg opnun Virkir dagar 06:00-21:00 Helgar 10:00-18:00 Við óskum ykkur gleðilegra jóla og farsældar á nýju ári Starfsfólk Musterisins Til baka í yfirlit</main>';
const vogarNotice='<link rel="canonical" href="'+vogarHolidayUrl+'"><div class="box"><div class="boxTitle"><h1>Opnunartími Íþróttamiðstöðvar um jól og áramót</h1></div><div class="boxText">23. desember 2026 Opnunartími Íþróttamiðstöðvarinnar um jól og áramót 2026 verður með þessum hætti: Þorláksmessa 23. desember opið frá kl. 06-21 Aðfangadagur jóla 24. desember opið frá kl. 10-12 Jóladagur 25. desember lokað Annar jóladagur 26. desember lokað Gamlársdagur 31. desember opið frá kl. 10-12 Nýársdagur 1. janúar lokað Til baka</div></div>';
const documents = new Map([[entries[0].url,ordinary.bolungarvik],[entries[1].url,ordinary.vogar],[bolungarvikHolidayUrl,bolungarvikNotice],[vogarHolidayUrl,vogarNotice]]);
const fetchImpl = async url=>documents.has(url)?new Response(documents.get(url),{headers:{"content-type":"text/html"}}):new Response(null,{status:404});
const find=(catalogue,entry)=>catalogue.facilities.find(f=>f.id===entry.id).sections[0];
function check(result) {
  const b=find(result,entries[0]),v=find(result,entries[1]);
  assert.deepEqual(hoursFor(b,b.hours[0],"2026-12-31"),[{start:600,end:720}]);
  assert.deepEqual(hoursFor(b,b.hours[0],"2027-01-01"),[]);
  assert.equal(hoursFor(v,v.hours[0],"2026-12-31"),null);
  assert.deepEqual(hoursFor(v,v.hours[0],"2027-01-01"),[]);
  assert.equal(b.sources.specialHours.url,bolungarvikHolidayUrl);
  assert.equal(v.sources.specialHours.url,vogarHolidayUrl);
}
test("Dated municipal notices resolve only currently applicable, independently verified swimming rows",async()=>{
  const result=await refreshNordicCatalogue(seed,{now,fetchImpl,report:()=>{}});
  check(result);
  assert.deepEqual(find(result,entries[0]).exceptions.filter(e=>e.source?.url===bolungarvikHolidayUrl).map(e=>e.from),["2026-12-31","2027-01-01"]);
  const next=await refreshNordicCatalogue(result,{now:new Date("2027-01-02T10:00:00Z"),report:()=>{},fetchImpl:async url=>{
    assert.notEqual(url,bolungarvikHolidayUrl);
    assert.notEqual(url,vogarHolidayUrl);
    return fetchImpl(url);
  }});
  assert.deepEqual(find(next,entries[1]).exceptions,find(result,entries[1]).exceptions);
  assert.ok(find(next,entries[0]).exceptions.some(e=>e.from==="2027-01-01"&&e.intervals?.length===0));
});
test("Changed or wrong notice and changed programme retain the prior destination",async()=>{
  for(const [url,changed] of [[bolungarvikHolidayUrl,vogarNotice],[vogarHolidayUrl,vogarNotice.replace("1. janúar lokað","1. janúar opið")]]) {
    const entry=entries.find(e=>e.extraUrl===url);
    const result=await refreshNordicCatalogue(seed,{now,report:()=>{},fetchImpl:async target=>target===url?new Response(changed,{headers:{"content-type":"text/html"}}):fetchImpl(target)});
    assert.deepEqual(find(result,entry).hours,find(seed,entry).hours);
    assert.deepEqual(find(result,entry).exceptions,find(seed,entry).exceptions);
  }
  const other=structuredClone(seed);
  find(other,entries[0]).hours.push({...find(other,entries[0]).hours[0],label:"Extra programme"});
  const result=await refreshNordicCatalogue(other,{now,fetchImpl,report:()=>{}});
  assert.deepEqual(find(result,entries[0]).hours,find(other,entries[0]).hours);
  assert.deepEqual(find(result,entries[0]).exceptions,find(other,entries[0]).exceptions);
});
test("Current live municipal year-end notices", {skip:process.env.IS_YEAR_END_LIVE!=="1"},async()=>{
  const result=await refreshNordicCatalogue(seed,{now,report:()=>{}});
  check(result);
});
