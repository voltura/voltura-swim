import test from "node:test";
import assert from "node:assert/strict";
import { readFile,mkdtemp,rm } from "node:fs/promises";
import { join } from "node:path";
import { inspectSource,inspectBody } from "../scripts/source-monitor.mjs";
import { sourceBodies,fetchSourceResponse,readSourceResponse } from "../scripts/source-response.mjs";
import { storeRun,history,monitorLines } from "../scripts/collection-history.mjs";
import { pathId } from "../scripts/collection-receipts.mjs";

const url = "https://pool.example/bad/";
const html = '<nav><a href="/aukiolo">Aukiolo</a></nav><main><p>Tiistai 10:00–16:30</p><p>Entré 65 kr</p>'+
  '<p>Sauna för damer</p><a href="winter.pdf#page=1">Tider</a><img src="bad.jpg"></main>';
const sample = text => inspectSource(url,text);

test("Nordic source topics exclude navigation noise and identify a specific change", () => {
  const {fingerprints} = sample(html);
  assert.deepEqual(Object.keys(fingerprints).sort(), ["admission","amenities","documents","hours","photos"]);
  assert.deepEqual(sample(html.replace("/aukiolo","/priser")+
    "<script>Sauna</script><div hidden>Åpent</div><footer>Pris 20</footer>").fingerprints,fingerprints);
  for (const [before,after,field] of [
    ["Tiistai 10:00–16:30","Stengt","hours"],["Entré 65 kr","Verð 1200","admission"],
    ["Sauna för damer","Kuntosali","amenities"],["winter.pdf","spring.pdf","documents"],
    ["bad.jpg","bad2.jpg","photos"],
  ]) {
    const next = sample(html.replace(before,after)).fingerprints;
    assert.deepEqual(Object.keys(fingerprints).filter(k=>fingerprints[k]!==next[k]),[field]);
  }
});

test("tariffs and short hours retain heading context without unrelated menu PDFs", () => {
  const page = '<nav><a href="/benefits-10.02.2022.pdf">Employment</a></nav><h2>Priser</h2>'+
    '<table><tr><td>Voksen</td><td>80</td></tr></table><h2>Aukiolo</h2><p>ma 7–20</p>';
  assert.deepEqual(sample(page).leads,[]);
  const {fingerprints} = sample(page);
  assert.notEqual(sample(page.replace("80","90")).fingerprints.admission,fingerprints.admission);
  assert.notEqual(sample(page.replace("7–20","8–20")).fingerprints.hours,fingerprints.hours);
  assert.equal(sample(page.replace("7–20","8–20")).fingerprints.admission,fingerprints.admission);
});

test("discovery is bounded, same-origin HTTPS, resolved at the final page, queryless and label-free", () => {
  const {leads} = inspectSource(url,html+
    '<a href="https://elsewhere.example/photos">Photos</a><a href="booking?key=private">Booking</a>'+
    '<a href="http://pool.example/priser">Pris</a><a href="//alice:password@pool.example/priser">Pris</a>'+
    '<a href="/gift"><span>Bóka</span> Opnunartími</a><a href="//[">Sauna</a>',url+"location/");
  assert.deepEqual(leads,[
    {url:url+"location/winter.pdf",kind:"documents"},
    {url:url+"location/bad.jpg",kind:"photos"},
    {url:"https://pool.example/gift",kind:"hours"},
    {url:"https://pool.example/aukiolo",kind:"hours"},
  ]);
  assert.equal(sample(Array.from({length:300},(_,i)=>'<img src="'+i+'.jpg">').join("")).leads.length,24);
  assert.equal(sample("x".repeat(750001)),undefined);
  assert.equal(inspectSource(url,html,"https://other.example/"),undefined);
});

test("the observer only inspects successfully read public bodies and never modifies returned bytes", async t => {
  const samples = [];
  const observe = input => samples.push(inspectBody(input));
  sourceBodies.subscribe(observe);
  t.after(()=>sourceBodies.unsubscribe(observe));
  async function read(target, content, status, type, format, options={}) {
    const response = await fetchSourceResponse(target,options,
      async()=> new Response(content,{status,headers:{"content-type":type}}));
    return readSourceResponse(response,format);
  }
  assert.equal(await read(url,html,200,"text/html","text"),html);
  assert.deepEqual(samples[0],sample(html));
  const bytes = Buffer.from("%PDF-1.6");
  assert.deepEqual(Buffer.from(await read(url+"schedule.pdf",bytes,200,"application/pdf","bytes")),bytes);
  assert.equal(samples[1].fingerprints.documents.length,64);
  await read(url+"?secret=1234",html,200,"text/html","text");
  await read(url,html,403,"text/html","text");
  await read(url,html,200,"text/html","text",{method:"POST"});
  assert.equal(samples.length,2);
});

test("first observation is silent, missed runs retain evidence and changes contain only field names", async t => {
  const dir = await mkdtemp(join(process.cwd(),".source-monitor-test-"));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const db = join(dir,"history.sqlite");
  const journal = [];
  function record(day,body) {
    const summary = {at:new Date(Date.UTC(2026,1,day)).toISOString(),market:"no",statuses:{},gained:[],lost:[]};
    storeRun(db,{summary,registry:[],queue:[]},[],new Map(),new Map(body ? [[url,sample(body)]] : []),line=>journal.push(line));
    return summary.at;
  }
  record(1,html);
  record(2,html);
  record(3);
  assert.deepEqual(history(db).sourceChanges,[]);
  const at = record(4,html.replace("65","78").replace("bad.jpg","panorama.jpg"));
  assert.deepEqual(history(db).sourceChanges,[{url,at,fields:["admission","photos"]}]);
  assert.ok(history(db).sourceLeads.some(l=>l.source===url&&l.url===url+"panorama.jpg"&&l.at===at));
  assert.ok(!journal.join("").includes("pool.example"));
  assert.ok(journal.at(-1).includes(pathId(url)));
  assert.ok(!(await readFile(db)).includes("Sauna för damer"));
  record(40);
  assert.deepEqual(history(db).sourceLeads,[]);
  assert.deepEqual(history(db).sourceChanges,[]);
});

test("journal samples rotate within a strict budget and never expose targets", () => {
  const observations = new Map(Array.from({length:500},(_,i)=>[url+i,sample(html)]));
  const batch = run=>monitorLines({market:"dk",at:new Date(0).toISOString()},run,[],observations);
  const a = batch(1), b = batch(2);
  assert.equal(a.length,2);
  assert.notDeepEqual(a,b);
  assert.ok(a.every(line=>Buffer.byteLength(line)<7000&&!line.includes("pool.example")));
});
