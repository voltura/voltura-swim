import assert from "node:assert/strict";
import test from "node:test";
import {
  parseReykjanesbaerPool, reykjanesbaerVenuesForRefresh, reykjanesbaerHoursUrls,
} from "../scripts/reykjanesbaer-pool-hours.mjs";

const source = slug => ({ url: reykjanesbaerHoursUrls[slug], checkedAt: "2026-12-31T00:00:00Z" });
const I = (start, end) => [{ start, end }];
const labels = ["23. desember – Þorláksmessa","24. desember – Aðfangadagur","25. desember – Jóladagur",
  "26. desember – Annar í jólum","31. desember – Gamlársdagur","1. janúar – Nýársdagur"];
const stapaLabels = ["Mánudagur 21. desember","Þriðjudagur 22. desember",...labels.slice(0,4),
  "Sunnudagur 27. desember","Mánudagur 28. desember","Þriðjudagur 29. desember","Miðvikudagur 30. desember",...labels.slice(4)];
const table = (names, data) => "<div><table><tbody><tr><th>Opnunartími yfir jól og áramót 2026–2027</th><th></th></tr>" +
  names.map((name,i)=>"<tr><td>"+name+"</td><td>"+data[i]+"</td></tr>").join("")+"</tbody></table></div>";
const page = (slug, heading, ordinary, festive) => '<html><head><link rel="canonical" href="'+source(slug).url+
  '"></head><body><main><h1>'+heading+'</h1><article><h2>Opnunartími</h2>'+ordinary+festive+
  '<h2>Staðsetning og upplýsingar</h2><p>Unrelated information</p></article></main></body></html>';
const vatna = page("vatnaverold","Vatnaveröld","<p>Virkir dagar: 06:30–21:30 Helgar: 09:00–18:00</p>",
  table(labels,["06:30–18:00","06:30–11:30","Lokað","09:00–17:00","06:30–11:30","Lokað"]));
const stapa = page("stapalaug","Stapalaug",
  "<p>Sumaropnun (1. júní – 25. ágúst) Virkir dagar: 13:00–21:30 Helgar: 09:00–18:00</p>"+
  "<p>Vetraropnun (26. ágúst – 31. maí) Virkir dagar: 15:00–21:30 Helgar: 09:00–18:00</p>",
  table(stapaLabels,["08:00–21:30","08:00–21:30","08:00–18:00","08:00–11:30","Lokað","09:00–17:00",
    "09:00–18:00","08:00–21:30","08:00–21:30","08:00–21:30","08:00–11:30","Lokað"]));
const njard = page("njardevikur","Sundlaug Njarðvíkur",
  "<h3>Sumartími (7. júní – 19. ágúst)</h3><ul><li>Sundlaug lokuð yfir sumartímann</li></ul>"+
  "<h3>Vetrartími (20. ágúst – 6. júní)</h3><p>Morgunopnun (virkir dagar): 06:30 - 08:00</p><p>Kvöldopnun:</p>"+
  "<ul><li>Mánudagar: Lokað</li><li>Þriðjudagar: 17:15 - 20:30</li><li>Miðvikudagar: 16:00 - 20:30</li>"+
  "<li>Fimmtudagar: Lokað</li><li>Föstudagar: 16:00- 20:00</li><li>Helgar: Lokað</li></ul>",
  table(labels,["Opið til kl. 18:00","Lokað","Lokað","Lokað","Lokað","Lokað"]));
const day = (result,date) => result.exceptions.find(e=>e.from===date);

test("Reykjanesbær: Vatnaveröld retains ordinary hours and includes 23 December correction", () => {
  const r=parseReykjanesbaerPool(vatna,source("vatnaverold"),"vatnaverold");
  assert.deepEqual(r.hours[0].week,[I(390,1290),I(390,1290),I(390,1290),I(390,1290),I(390,1290),I(540,1080),I(540,1080)]);
  assert.deepEqual(day(r,"2026-12-23").intervals,I(390,1080));
  assert.deepEqual(day(r,"2026-12-31").intervals,I(390,690));
  assert.deepEqual(day(r,"2027-01-01").intervals,[]);
  assert.equal(r.exceptions.length,6);
});
test("Reykjanesbær: Stapalaug offers twelve distinct holiday dates including expanded morning access", () => {
  const r=parseReykjanesbaerPool(stapa,source("stapalaug"),"stapalaug");
  assert.deepEqual(r.hours[0].week,[I(900,1290),I(900,1290),I(900,1290),I(900,1290),I(900,1290),I(540,1080),I(540,1080)]);
  assert.deepEqual(day(r,"2026-12-21").intervals,I(480,1290));
  assert.deepEqual(day(r,"2026-12-27").intervals,I(540,1080));
  assert.deepEqual(day(r,"2026-12-31").intervals,I(480,690));
  assert.deepEqual(day(r,"2027-01-01").intervals,[]);
  assert.equal(r.exceptions.length,12);
});
test("Reykjanesbær: Njarðvíkur split sessions stay exact; close-only holiday remains unknown", () => {
  const r=parseReykjanesbaerPool(njard,source("njardevikur"),"njardevikur");
  const am=I(390,480);
  assert.deepEqual(r.hours[0].week,[am,[...am,{start:1035,end:1230}],[...am,{start:960,end:1230}],am,[...am,{start:960,end:1200}],[],[]]);
  assert.equal(day(r,"2026-12-23").unconfirmed,true);
  assert.deepEqual(day(r,"2026-12-31").intervals,[]);
  assert.deepEqual(day(r,"2027-01-01").intervals,[]);
  assert.equal(r.exceptions.length,6);
});
test("Reykjanesbær: reject wrong venue, hidden rows, incomplete table and missing split session", () => {
  assert.throws(()=>parseReykjanesbaerPool(stapa,source("vatnaverold"),"vatnaverold"),/Wrong/);
  assert.throws(()=>parseReykjanesbaerPool(vatna.replace("<tr><td>31.","<tr hidden><td>31."),source("vatnaverold"),"vatnaverold"),/holiday table/);
  assert.throws(()=>parseReykjanesbaerPool(stapa.replace("2026–2027","2025–2026"),source("stapalaug"),"stapalaug"),/holiday table/);
  assert.throws(()=>parseReykjanesbaerPool(njard.replace("<li>Föstudagar: 16:00- 20:00</li>",""),source("njardevikur"),"njardevikur"),/Incomplete/);
  assert.throws(()=>parseReykjanesbaerPool(vatna,source("vatnaverold"),"not-a-pool"),/Unknown/);
  assert.equal(parseReykjanesbaerPool(vatna.replace("2026–2027","2025–2026"),{...source("vatnaverold"),checkedAt:"2027-01-02T00:00:00Z"},"vatnaverold").preserveExistingExceptions,true);
});
test("Reykjanesbær: all descriptors now use each current venue page", () => {
  assert.deepEqual(reykjanesbaerVenuesForRefresh().map(x=>x.url),Object.values(reykjanesbaerHoursUrls));
});
