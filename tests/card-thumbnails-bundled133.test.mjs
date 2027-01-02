import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { publishCardThumbnails, readBundledPhoto } from "../deploy/lenovo-refresh/card-thumbnails.mjs";

const origin = "https://swim.voltura.se/photos/";
test("bundled photos use exact clean own-host paths only and refuse unsafe or oversized local files", async t => {
  const root = await mkdtemp(join(tmpdir(), "swim-bundled-photo-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const signal = new AbortController().signal;
  await writeFile(join(root,"pool.jpg"),"exact staged photo");
  await writeFile(join(root,"large.jpg"),Buffer.alloc(12*1024*1024+1));
  await mkdir(join(root,"directory.jpg"));
  await symlink(join(root,"pool.jpg"),join(root,"link.jpg"));
  assert.deepEqual(await readBundledPhoto(origin+"pool.jpg",signal,root),Buffer.from("exact staged photo"));
  for (const url of [origin+"missing.jpg",origin+"../pool.jpg",origin+"%70ool.jpg",origin+"pool.jpg?x=1",origin+"pool.jpg#x","https://other.example/photos/pool.jpg","https://swim.voltura.se.evil.example/photos/pool.jpg","https://swim.voltura.se:443/photos/pool.jpg"]) {
    assert.equal(await readBundledPhoto(url,signal,root),undefined,url);
  }
  for(const name of ["large.jpg","directory.jpg","link.jpg"]) await assert.rejects(readBundledPhoto(origin+name,signal,root),/Invalid staged photo/);
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(readBundledPhoto(origin+"pool.jpg",controller.signal,root));
});

test("eight actual bundled Norwegian sources populate content-addressed card thumbnails before Pages or external downloading", async t => {
  const state = await mkdtemp(join(tmpdir(),"swim-bundled-publish-"));
  t.after(()=>rm(state,{recursive:true,force:true}));
  const names=["no-kinsarvik-folkebading-school","no-jondal-symjehall-school","no-hauso-folkebading-school","no-odda-folkebad-rules","no-lavik-symjehall-health-center","no-elvetun-svommebasseng-school","no-breivikbotn-folkebad-school","no-skjervoy-svommehall-school"];
  const catalogue={facilities:names.map(name=>({id:name,name,sections:[{id:name,photos:[{url:origin+name+".jpg",preview:origin+name+"-thumb.jpg",caption:name,cover:true}]}]}))};
  const assets = new Map(), directories = new Set();
  const remote={url:"https://voltura.se/swim/data/",exists:path=>assets.has(path)||directories.has(path),mkdir:path=>directories.add(path),dir:path=>assert.ok(directories.has(path)),get:path=>assets.get(path),putAtomic:(path,bytes)=>{assert.ok(!assets.has(path));assets.set(path,bytes);}};
  // No downloader can run. The real bounded image encoder must use our eight original staged files.
  const refs = await publishCardThumbnails(remote,state,catalogue,{python:"/no-network-downloader",now:1,budgetMs:30000});
  assert.equal(Object.keys(refs).length,8);
  const webps=[...assets.entries()].filter(([name])=>name.endsWith("-400.webp"));
  assert.equal(webps.length,8);
  for(const [name,bytes] of webps){
    assert.match(name,/^thumbs\/[a-f0-9]{64}-400\.webp$/);
    assert.equal(bytes.subarray(0,4).toString(),"RIFF");
    assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  }
  const index=JSON.parse(await readFile(join(state,"thumbnails.json"),"utf8"));
  for(const name of names)assert.ok(index[origin+name+".jpg"].hash);
  const again=await publishCardThumbnails(remote,state,catalogue,{python:"/no-network-downloader",now:2,budgetMs:30000});
  assert.deepEqual(again,refs);
  assert.equal([...assets.keys()].filter(name=>name.endsWith("-400.webp")).length,8);
});
