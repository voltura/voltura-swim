import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import { collectGavleBabysimAdmission } from "../scripts/gavle-babysim-admission.mjs";
import rules from "../data/admission-sources.json" with { type: "json" };

const stamp = "2026-12-31T16:19:00Z";
const attempt = async (_, read) => read().catch(() => undefined);
const read = async (id, selected, pages, date = "2026-12-31", previous) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], { [id]: selected }, new Map([[id, previous]]),
    async url => {
      if (!pages[url]) throw Error("Source unavailable");
      return pages[url];
    }, attempt, stamp, date);
  return section;
};

test("Luleå's shared season-card tariff omits conflicting large-family rate and Råneå stays separate", async () => {
  for (const [id, name, local, large, adult] of [
    ["gammelstads-badhus","Gammelstads badhus",false,2930,2110],
    ["hertso-badhus","Hertsö badhus",false,2939,2110],
    ["pontusbadet","Pontusbadet",false,2939,2110],
    ["ranea-badhus","Råneå badhus",true,2344,1700],
  ]) {
    const rule = rules[id].at(-1);
    const canonical = new URL(rule.url).pathname;
    const html = '<link rel="canonical" href="' + canonical + '"><main><h1>' + name +
      '</h1><table><caption>' + rule.caption + '</caption><tr><th></th><th>Säsongskort<br>(gäller badets öppna månader i 1 år)</th><th>4-månaderskort</th></tr>' +
      '<tr><td>Familj (2 vuxna, x barn)</td><td>' + large + ' kronor</td><td>-</td></tr>' +
      '<tr><td>Liten familj(1 vuxen, x barn)</td><td>2520</td><td></td></tr>' +
      '<tr><td>Vuxen</td><td>' + adult + ' kronor</td><td>820 kronor</td></tr><tr><td>Pensionär</td><td>1407 kronor</td><td>586 kronor</td></tr>' +
      '<tr><td>Barn 4–17 år</td><td>819 kronor</td><td>468 kronor</td></tr></table></main>';
    const current = (await read(id,[rule],{[rule.url]:html})).admission[0];
    assert.equal(current.prices.length, local ? 8 : 7);
    assert.equal(current.prices.some(p=>p.startsWith("Familj (2 vuxna, x barn)")),local);
    assert.ok(current.prices.includes("Vuxen (Säsongskort (gäller badets öppna månader i 1 år)) – " + adult + " kronor"));
    assert.equal((await read(id,[rule],{[rule.url]:html.replace(rule.caption,"Annan prislista")})).admission,undefined);
    assert.equal((await read(id,[rule],{[rule.url]:html.replace(canonical,"/wrong")})).admission,undefined);
  }
});

const base = "https://www.gavle.se/kultur-och-fritid/natur-och-friluftsliv/bad-i-gavle/fjarran-hojderbadet/";
const tariff = base + "vara-priser/";
const booking = base + "bada-och-simma/babysim/";
const bookingHtml = '<link rel="canonical" href="' + booking + '"><main><h1>Babysim</h1>' +
  '<p>Vi har babysim på Fjärran Höjderbadet och Valbobadet.</p><p>Kursen har åtta tillfällen, ett per vecka under åtta veckor (ingen kurs under skollov).</p>' +
  '<p>Våren 2027, omgång 1: vecka 2–10. Anmälan är öppen till och med 17 januari.</p>' +
  '<p>Våren 2027, omgång 2: vecka 11–19. Anmälan är öppen till och med 21 mars.</p><a href="' + tariff + '">Våra priser</a></main>';
const tariffHtml = '<link rel="canonical" href="' + tariff + '"><main><h1>Våra priser</h1><h2>Kort och medlemskap</h2><table>' +
  '<tr><th>Månadskort</th><th>Vuxen</th><th>12–20 år</th><th>7–11 år</th><th>Student</th><th>Pensionär</th></tr>' +
  ["1 månad bad","4 månader bad","12 månader bad"].map((label,i)=>'<tr><td>'+label+'</td>'+
  Array.from({length:5},(_,j)=>'<td>'+ (100+i*100+j) +' kronor</td>').join("")+'</tr>').join("") + '</table><ul>' +
  '<li>Badkorten är giltiga på Fjärran Höjderbadet och Valbobadet.</li><li>En engångsavgift på 80 kronor för ett passerkort tillkommer.</li></ul>' +
  '<h2>Kurser och specialaktiviteter</h2><h3>Babysim</h3>' +
  [1,2].map((round)=>'<table><tr><th>För omgång '+round+', startar vecka '+(round===1?2:11)+' 2027</th><th>Pris</th></tr>'+
  '<tr><td>Nybörjarkurs</td><td>1 780 kronor</td></tr><tr><td>Fortsättningskurs 1 och 2</td><td>1 558 kronor</td></tr></table>').join("")+'</main>';

test("Gävle monthly memberships and 2027 baby courses retain shared location and booking scope", async () => {
  for (const id of ["fjarran-hojderbadet","valbobadet"]) {
    const titles=[
      "Badkort 1 och 4 månader – gäller Fjärran Höjderbadet och Valbobadet",
      "Badkort 12 månader – gäller Fjärran Höjderbadet och Valbobadet",
      "Babysim våren 2027, omgång 1 – kursavgift för 8 tillfällen",
      "Babysim våren 2027, omgång 2 – kursavgift för 8 tillfällen",
    ];
    const selected=titles.map(title=>{
      const matches=rules[id].filter(rule=>rule.title===title&&rule.url===tariff);
      assert.equal(matches.length,1,id+" "+title);
      return matches[0];
    }), pages = {[tariff]:tariffHtml,[booking]:bookingHtml};
    assert.deepEqual(selected.map(rule=>rule.title),titles);
    const result = await read(id,selected,pages);
    assert.deepEqual(result.admission.map(a=>a.prices.length),[10,5,2,2]);
    assert.match(result.admission[0].terms.join(" "),/80 kronor/u);
    assert.match(result.admission[2].terms[0],/inte badentré/u);
    const after = await read(id,selected,pages,"2027-01-18",result);
    assert.equal(after.admission[2].prices.length,0);
    assert.equal(after.admission[3].prices.length,2);
    const unavailable = await read(id,[selected[0]],{[tariff]:tariffHtml.replace("Badkorten är giltiga på Fjärran Höjderbadet och Valbobadet.","Badkorten gäller inte i Valbo.")});
    assert.equal(unavailable.admission,undefined);
    for (const changed of [bookingHtml.replace("och Valbobadet","och en annan simhall"),bookingHtml.replace("17 januari","1 januari"),bookingHtml.replace("<p>Vi har babysim","<p hidden>Vi har babysim")]) {
      await assert.rejects(collectGavleBabysimAdmission(selected[2],async url=>url===booking?changed:tariffHtml));
    }
  }
});
