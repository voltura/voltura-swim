import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with { type: "json" };

const stamp = "2026-12-31T16:24:00Z";
const attempt = async (_, read) => read().catch(() => undefined);

test("Sundsvall shared cards keep local rates, validity, and water-exercise prices separate", async () => {
  for (const [id,name,months,monthly,age,clip] of [
    ["alnobadet","Alnöbadet",14,320,4,650], ["stodehuset","Stödehuset",12,320,4,750],
    ["njurundahallen","Njurundahallen",12,330,3,750],
  ]) {
    const selected = rules[id].slice(-4), url = selected[0].url;
    const classHeading = id==="njurundahallen"?"Ledarledd träning":"Ledarledd träning i vatten";
    const classClip = id==="alnobadet"?"Klippkort, 12 gånger":id==="njurundahallen"?"Klippkort: 12 gånger":"Klippkort 12 gånger";
    const html = '<link rel="canonical" href="' + url + '"><main><h1>' + name +
      '</h1><p>Våra årskort, månadskort och klippkort gäller på alla anläggningar, dock ej Himlabadet.</p>' +
      '<h4>Månadskort bad</h4><ul><li>4–19 år: 150 kronor</li><li>Vuxen: ' + monthly + ' kronor.</li></ul>' +
      '<p>Månads­kortet är personligt och gäller en månad från inköpsdatum.</p>' +
      '<h4>Klippkort bad</h4><ul><li>Klippkort 12 gånger, 4–19 år: 300 kronor</li><li>Klippkort 12 gånger, vuxen: 600 kronor</li><li>Klippkort 12 gånger, student och pensionär: 350 kronor.</li></ul>' +
      '<p>Klippkortet är personligt och gäller ett år från inköpsdatum.</p>' +
      '<h4>Årskort bad</h4><ul><li>' + age + '–19 år: 850 kronor</li><li>Vuxen: 2 450 kronor.</li></ul>' +
      '<p>Årskortet är personligt och gäller ' + months + ' öppna verksamhetsmånader.</p>' +
      '<h3>' + classHeading + '</h3><ul><li>Enkelbiljett: 75 kronor.</li><li>' + classClip + ': ' + clip +
      ' kronor</li><li>Årskort inklusive bad: 2 830 kronor.</li>' + (id==="alnobadet"?'<li>Minisim, 8 tillfällen: 1 150 kronor.</li>':'') +
      '</ul><h3>Gym</h3><h4>Månadskort gym</h4><ul><li>Vuxen: 999 kronor</li></ul></main>';
    const read = async page => {
      const section={id};
      await refreshAdmission([{ name:id,sections:[section] }],{[id]:selected},new Map(),async()=>page,attempt,stamp,"2026-12-31");
      return section.admission ?? [];
    };
    const result = await read(html);
    assert.deepEqual(result.map(r=>r.prices.length),[2,3,2,id==="alnobadet"?4:3]);
    assert.ok(result[0].prices.includes("Vuxen: " + monthly + " kronor."));
    assert.match(result[2].terms[0],new RegExp(months+" öppna verksamhetsmånader","u"));
    assert.ok(result[2].prices.includes(age+"–19 år: 850 kronor"));
    assert.ok(result[3].prices.includes(classClip+": "+clip+" kronor"));
    assert.ok(result.every(r=>!r.prices.some(p=>p.includes("999"))));
    assert.deepEqual(await read(html.replace(url,"https://wrong.example/")),[]);
    assert.deepEqual(await read(html.replace("dock ej Himlabadet","inklusive Himlabadet")),[]);
  }
});
