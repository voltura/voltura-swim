import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseHjortvikenSessionAdmission, hjortvikenSessionUrl } from "../scripts/hjortviken-session-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(await readFile(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const id = "hjortviken-pool-club", outer = id + "-utomhus", rule = rules[id][0];
const canonical = "https://booking.hjortviken.se/sv/extras/70347fd4-ba53-464a-896e-9c0b1a8a4a8f";
const sessions = [["EARLY MORNING SESSION","09:00–11:30",195],["LATE MORNING SESSION","10:00–12:30",215],["DAY SESSION","13:00–16:00",335],["EARLY EVENING SESSION","18:00–21:30",295],["LATE EVENING SESSION","19:00–22:30",275]];
const page = '<html><head><title>DAYSESSION POOL CLUB 2027 – Hjortviken Country Club</title><link rel="canonical" href="'+canonical+'"></head><body><div><h1>DAYSESSION POOL CLUB 2027</h1>Pick your time. Press play.' +
  '<p>Du behöver inte stanna över natten för att få en bit av Hjortviken. Tillgång till inomhus- och utomhuspooler, bastu, daybeds och sprakande eldstäder, året runt.</p>' +
  sessions.map(([label,slot,amount])=>'<p>'+label+'</p><p>Beskrivning</p><p>Besök poolerna.</p><p>'+slot+'</p><p>Från '+amount+' kr per person</p>').join("") +
  '<p>Ta med vänner, din partner eller bara dig själv. Boka din session i förväg, platserna är begränsade.</p><p>Välkommen</p><p>Bay Bay Pool Club</p>' +
  '<p>• Inomhuspool &amp; poolside lounge • Eldrelax med day beds och öppen spis • Uppvärmd utomhuspool • Bastu</p><p>Restaurang</p>' +
  '<p>OBS 16-årsgräns gäller i Pool Club. Läs mer i villkor.</p><p>Vänligen notera, vid köp av DaySpa så ingår en entré till Pool Club samt lån av badrock, tofflor och handduk. Vi garanterar inte plats på en Sunbed</p></div></body></html>';

test("exact public 2027 session description pairs each named session with its own advertised from-price", () => {
  const parse = html => parseHjortvikenSessionAdmission(html,rule);
  const a = parse(page);
  assert.deepEqual(a.prices,sessions.map(([label,slot,amount])=>label+" "+slot+" – från "+amount+" kr/person"));
  assert.match(a.terms.join(" "),/inomhus- och utomhuspooler.*Åldersgräns 16 år.*inte bekräftade lediga pass eller fasta priser/);
  assert.throws(()=>parse(page.replace("Från 195","195")),/named advertised/);
  assert.throws(()=>parse(page.replace("09:00–11:30","10:00–12:30")),/named advertised/);
  assert.throws(()=>parse(page.replace("16-årsgräns","18-årsgräns")),/scope/);
  assert.throws(()=>parse(page.replace("inomhus- och utomhuspooler","inomhuspooler")),/scope/);
  assert.throws(()=>parse(page.replace('DAYSESSION POOL CLUB 2027</h1>','DAYSESSION POOL CLUB 2026</h1>')),/scope/);
  assert.throws(()=>parse(page.replace('<p>Från 195','<p hidden>Från 195')),/scope/);
  assert.throws(()=>parse(page.replace('<p>Från 195 kr per person','<p><del>Från 195 kr per person</del>')),/scope/);
  assert.throws(()=>parse(page.replace(canonical,canonical.replace('/sv/','/en/'))),/scope/);
});

test("shared indoor/outdoor ticket attaches to the exact facility only; outside 2027 no advertised numeric rates are fetched", async () => {
  const f={id,sections:[{id},{id:outer}]},wrong={id:"wrong",sections:[{id}]};
  const calls=[],failures=[];
  const fetchOfficial=async u=>{calls.push(u);return u===hjortvikenSessionUrl?page:"<html><title>Boka</title><body>Pool Club</body></html>";};
  const attempt=async(label,run)=>{try{return await run();}catch(e){failures.push(e.message);}};
  const stamp="2027-01-01T08:30:00Z";
  await refreshAdmission([f,wrong],rules,new Map(),fetchOfficial,attempt,stamp,"2027-01-01");
  assert.equal(f.sections[0].admission[0].prices.length,5);
  assert.deepEqual(f.sections[0].admission[0],f.sections[1].admission[0]);
  assert.match(f.sections[0].admission[0].scope,/inomhus- och utomhuspoolklubben/);
  assert.match(failures[0],/Incorrect Hjortviken/);
  assert.ok(!wrong.sections[0].admission?.some(a=>a.prices.length));
  calls.length=0;
  await refreshAdmission([f],rules,new Map(),fetchOfficial,attempt,"2028-01-01T08:30:00Z","2028-01-01");
  assert.ok(!calls.includes(hjortvikenSessionUrl));
  assert.ok(f.sections.every(s=>s.admission.every(a=>a.prices.length===0)));
});
