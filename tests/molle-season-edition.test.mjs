import assert from "node:assert/strict";
import test from "node:test";
import {importRegistered, parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="solvikens-barnbassang");
const html='<main><h2>Solviken i Mölle</h2><ul><li>Bassängen som enbart är för barn, är öppen alla dagar mellan klockan 10-20 från den 13 juni och 15 augusti.</li></ul></main>'+
  '<time datetime="2026-07-14">14 juli 2026</time>';
const run=(input,date)=>parseRegistered(venue,input,input,date,date+"T10:00:00Z").sections[0];
test("Mölle preserves the children's season and does not roll old hours forward",()=>{
  const past=run(html,"2026-07-14");
  const inSeason=past.exceptions.find(x=>x.from==="2026-07-14")?.intervals;
  assert.deepEqual(inSeason,[{start:600,end:1200,restricted:true,note:"Bassängen är avsedd för barn."}]);
  assert.equal(run(html,"2027-07-14").exceptions.length,0);
  assert.throws(()=>run(html.replaceAll("2026-07-14","2027-07-14"),"2027-07-14"),/Unverified Solviken/);
  const updated=html.replace("15 augusti.","15 augusti 2027.");
  assert(run(updated,"2027-07-14").exceptions.some(x=>x.from==="2027-07-14"));
});

test("Solviken names only the summer kiosk and adapted toilets at its own playground", async () => {
  const page = venue.visitPages[0];
  const service = "Service: Toaletter, tillgänglighetsanpassade toaletter, glasskiosk sommartid och barnbassäng sommartid.";
  const other = '<ul><li>' + service + '</li><li>Adress: Annan lekplats.</li></ul>';
  const solviken = '<ul><li>' + service + '</li><li>Adress: Norra Strandvägen i Mölle.</li></ul>';
  const visit = async (evidence, prior) => {
    const result = await importRegistered(async url => {
      if (url === venue.hoursUrl) return html;
      if (url === page.url && evidence !== undefined) return '<main>' + evidence + '</main>';
      throw Error('Unavailable source ' + url);
    }, async (_, load) => { try { return await load(); } catch { return undefined; } },
    prior ? {facilities:[prior]} : undefined, '2026-07-14T10:00:00Z', '2026-07-14');
    return result.find(facility => facility.id === venue.id);
  };
  const note = page.rules[0].text;
  const first = await visit(other + solviken);
  const [section] = first.sections;
  assert.ok(section.visit.notes.includes(note));
  assert.ok(section.visit.links.some(link => link.url === page.url));
  assert.deepEqual((await visit(other + solviken)).sections[0].visit, section.visit);
  const wrongPlayground = (await visit(other, first)).sections[0];
  assert.ok(!wrongPlayground.visit.notes.includes(note));
  assert.notEqual(wrongPlayground.amenities.cafe?.available, true);
  assert.deepEqual(wrongPlayground.amenities.accessible, section.amenities.accessible);
  const outage = (await visit(undefined, first)).sections[0];
  assert.deepEqual(outage.visit, section.visit);
  assert.deepEqual(outage.exceptions, section.exceptions);
});
