import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { candidateLines, fetchDocument, format, review, reviewQueue } from "../scripts/document-review.mjs";
import { publicIPv4, publicUrl, sample } from "../scripts/source-link-check.mjs";

async function scratch(t) {
  await mkdir("reports", { recursive:true });
  const dir = await mkdtemp("reports/document-review-");
  t.after(() => rm(dir, { recursive:true, force:true }));
  return dir;
}

test("document leads retain source context without interpreting ambiguous dates, times or fees", () => {
  assert.deepEqual(candidateLines("Baner\n  Mandag\t 08:00–12:30 \n2026-12-24\n25/12\n31. desember\n24. joulukuuta\nStängt\nAvoinna\nOpið\nBadstue 50 kr\nCopyright"), [
    "Mandag 08:00–12:30","2026-12-24","25/12","31. desember","24. joulukuuta","Stängt","Avoinna","Opið","Badstue 50 kr"
  ]);
  assert.equal(candidateLines("10:30\n".repeat(90)).length,60);
  assert.equal(candidateLines("10:30 " + "x".repeat(500))[0].length,320);
});

test("source checks reject local, signed or insecure URLs and non-public DNS results", () => {
  for (const url of ["https://localhost/", "https://vault.local/", "https://user:pass@example.org/",
    "https://127.0.0.1/", "https://[::1]/", "https://example.org:5555/", "https://example.org/?secret=1", "http://example.org/"])
    assert.throws(() => publicUrl(url));
  for (const ip of ["10.0.0.1","127.0.1.1","::1","169.254.169.254","172.31.0.5","192.168.10.1","100.64.5.4","255.255.255.255"])
    assert.equal(publicIPv4(ip),false);
  assert.equal(publicIPv4("8.8.8.8"),true);
  assert.equal(publicUrl("https://operator.no/pool#hours").href,"https://operator.no/pool");
});

test("document redirects validate every hop and stop after three", async () => {
  const request = async () => ({ status:302, location:"https://127.0.0.1/doc.pdf" });
  await assert.rejects(fetchDocument("https://operator.no/",request),/public HTTPS/);
  let count = 0;
  await assert.rejects(fetchDocument("https://operator.no/", async () => {
    count++;
    return { status:301, location:"/loop" };
  }), /Too many/);
  assert.equal(count,4);
  const bytes = Buffer.from("%PDF-1.6");
  const result = await fetchDocument("https://operator.no/",async url =>
    url.endsWith(".pdf") ? { status:200, bytes } : { status:307, location:"/calendar.pdf" });
  assert.deepEqual(result,{ bytes, resolved:"https://operator.no/calendar.pdf" });
});

test("nightly sample rotates, deduplicates hosts across markets and excludes unsuitable sources", () => {
  const facilities = ["a","a","b","c","d","e","f","g"].map((id,i)=>({
    id:String(i), sections:[{website:"http://unsafe.org"},{ website:"https://" + id + ".no/" }]
  }));
  const hosts = new Set();
  assert.deepEqual(sample(facilities,0,hosts).map(row=>row.facility),["0","2","3"]);
  assert.deepEqual(sample(facilities,1,hosts).map(row=>row.facility),["4","5","6"]);
  assert.deepEqual(sample([],1),[]);
});

test("reject non-documents, excessive input, invalid language and missing source", async () => {
  assert.throws(()=>format(Buffer.from("<html>challenge</html>")));
  assert.throws(()=>format(Buffer.alloc(12*1024*1024+1)));
  assert.equal(format(Buffer.from("ffd8ff","hex")),"jpeg");
  assert.equal(format(Buffer.from("89504e470d0a1a0a","hex")),"png");
  await assert.rejects(review({ file:"invalid" }),/source/);
  await assert.rejects(review({ file:"invalid", source:"https://a.no/", lang:"../../escaped" }),/language/);
});

test("text PDF runs locally, reuses only digest results and keeps the current source", async t => {
  const out = await scratch(t);
  const file = "media/Voltura-Swim-Poster-A4.pdf";
  const first = await review({ file, source:"https://example.com/one", out });
  assert.equal(first.reviewOnly,true);
  assert.equal(first.cached,false);
  assert.equal(first.pages[0].method,"pdf-text");
  assert.match(first.pages[0].lines.join(" "),/öppettider/iu);
  const next = await review({ file, source:"https://example.com/two", out },assert.fail);
  assert.equal(next.cached,true);
  assert.equal(next.source,"https://example.com/two");
  assert.equal(next.digest,first.digest);
  await assert.rejects(review({ file, source:next.source, out, ocr:true },
    () => { throw Error("missing OCR"); }),/missing OCR/);
  assert.deepEqual(JSON.parse(await readFile(join(out,"document-review.json"))).pages, first.pages);
  assert.equal((await readdir(join(out,"documents"))).length,1);
});

test("changed images and language trigger fresh OCR without updating source evidence", async t => {
  const out = await scratch(t);
  const file = join(out,"photo.jpg");
  const input = { file, source:"https://operator.no/photo.jpg", out };
  let calls = 0;
  function engine(bytes,type,lang) {
    calls++;
    assert.equal(type,"jpeg");
    return { pages:[{ page:1, method:"ocr", lines:[lang] }] };
  }
  await writeFile(file,Buffer.from("ffd8ff11","hex"));
  const first = await review(input,engine);
  await review(input,engine);
  await review({ ...input,lang:"nor" },engine);
  await writeFile(file,Buffer.from("ffd8ff12","hex"));
  const second = await review(input,engine);
  assert.equal(calls,3);
  assert.notEqual(first.digest,second.digest);
  assert.equal(second.checkedAt,undefined);
});

test("queue checks two eligible distinct documents, schedules retries and preserves the last good digest", async t => {
  const out = await scratch(t);
  const queue = join(out,"input.json");
  const options = { out, queue };
  const path = join(out,"document-queue.json");
  const records = async () => JSON.parse(await readFile(path,"utf8")).records;
  await writeFile(queue, JSON.stringify({ leads:[
    { kind:"photos", url:"https://a.no/pool.png" },
    { kind:"documents", url:"https://a.no/hours.pdf" },
    { kind:"documents", url:"https://a.no/hours.pdf#page=2" },
    { kind:"photos", url:"https://b.no/tider.jpg" },
    { kind:"documents", url:"https://b.no/private.pdf?token=x" },
    { kind:"documents", url:"https://localhost/a.pdf" },
    { kind:"photos", url:"https://example.fbcdn.net/a.jpg" },
    { kind:"hours", url:"https://example.com/hours" }
  ] }));
  const start = Date.parse("2026-12-01T10:00:00Z");
  const day = 86400000;
  const lead = ({ url }) => ({ source:url, pages:[{ lines:["08:00"] }], digest:"first", processedAt:"initial" });
  assert.deepEqual(await reviewQueue(options,lead,start),{ candidates:3,attempted:2,errors:0,changed:0 });
  assert.deepEqual((await records()).map(item=>item.source),["https://a.no/hours.pdf","https://b.no/tider.jpg"]);
  assert.equal((await reviewQueue(options,lead,start+1000)).attempted,1);
  assert.equal((await reviewQueue(options,lead,start+day)).attempted,0);
  const fail = () => { throw Error("Unavailable"); };
  assert.equal((await reviewQueue(options,fail,start+7*day)).errors,2);
  const first = (await records())[0];
  assert.equal(first.error,"Unavailable");
  assert.equal(first.processedAt,"initial");
  assert.equal(first.digest,"first");
  const refresh = input => ({ ...lead(input), digest:"second" });
  assert.equal((await reviewQueue(options,refresh,start+8*day)).changed,2);
  assert.equal((await records())[0].digest,"second");
  assert.equal((await records())[0].error,undefined);
  await writeFile(path + ".lock","busy");
  await assert.rejects(reviewQueue(options,lead,start+day*20),/EEXIST/);
});
