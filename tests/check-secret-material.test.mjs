import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script=fileURLToPath(new URL("../scripts/check-secret-material.mjs",import.meta.url));
test("credential guard blocks staged material and an outgoing commit even after a later removal",()=>{
  // Synthetic only, assembled at runtime so the test contains no provider-shaped credential.
  const key=["AI","za","x".repeat(35)].join("");
  const cwd=mkdtempSync(join(tmpdir(),"swim-secret-guard-"));
  const git=(...args)=>execFileSync("git",args,{cwd,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
  const scan=(...args)=>spawnSync(process.execPath,[script,...args],{cwd,encoding:"utf8"});
  try {
    git("init","-b","main");git("config","user.name","Fixture");git("config","user.email","fixture@example.invalid");
    writeFileSync(join(cwd,"page.html"),"A source fixture.");git("add","page.html");git("commit","-m","safe");
    const original=git("rev-parse","HEAD");assert.equal(scan("--staged").status,0);
    writeFileSync(join(cwd,"page.html"),"Public-page map key: "+key);git("add","page.html");
    const staged=scan("--staged");assert.equal(staged.status,1);assert.match(staged.stderr,/page\.html/u);assert.ok(!staged.stderr.includes(key));
    git("commit","-m","test-only credential simulation");
    writeFileSync(join(cwd,"page.html"),"Map key omitted.");git("add","page.html");git("commit","-m","redacted");
    const tip=git("rev-parse","HEAD");assert.equal(scan("--tree").status,0);
    const outgoing=spawnSync(process.execPath,[script,"--push"],{cwd,encoding:"utf8",input:"refs/heads/main "+tip+" refs/heads/main "+original+"\n"});
    assert.equal(outgoing.status,1);assert.match(outgoing.stderr,/page\.html/u);assert.ok(!outgoing.stderr.includes(key));
    assert.equal(spawnSync(process.execPath,[script,"--push"],{cwd,encoding:"utf8",input:"refs/heads/main "+tip+" refs/heads/main "+tip+"\n"}).status,0);
  }finally{rmSync(cwd,{recursive:true,force:true});}
});

test("outgoing unique-blob scan checks all paths, binary content, and multiple refs",()=>{
  const key=["AI","za","y".repeat(35)].join("");
  const cwd=mkdtempSync(join(tmpdir(),"swim-secret-guard-multi-"));
  const git=(...args)=>execFileSync("git",args,{cwd,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
  const scan=input=>spawnSync(process.execPath,[script,"--push"],{cwd,encoding:"utf8",input});
  try {
    git("init","-b","main");git("config","user.name","Fixture");git("config","user.email","fixture@example.invalid");
    writeFileSync(join(cwd,"safe.txt"),"clean");git("add","safe.txt");git("commit","-m","safe");
    const base=git("rev-parse","HEAD");
    const binary=Buffer.concat([Buffer.from([0,2,0]),Buffer.from(key),Buffer.from([0,255])]);
    writeFileSync(join(cwd,"first.bin"),binary);writeFileSync(join(cwd,"second.bin"),binary);
    git("add","first.bin","second.bin");git("commit","-m","synthetic binary credential");
    const unsafe=git("rev-parse","HEAD");git("branch","unsafe",unsafe);
    git("rm","first.bin","second.bin");git("commit","-m","redacted binary");
    const tip=git("rev-parse","HEAD");
    const unsafePush=scan("refs/heads/main "+tip+" refs/heads/main "+base+"\n");
    assert.equal(unsafePush.status,1);assert.match(unsafePush.stderr,/first\.bin/u);assert.match(unsafePush.stderr,/second\.bin/u);
    assert.ok(!unsafePush.stderr.includes(key));
    // Even an unchanged ref must be inspected when another ref also has
    // outgoing history; the older unsafe tree cannot be skipped.
    const mixed=scan("refs/heads/main "+tip+" refs/heads/main "+unsafe+"\nrefs/heads/unsafe "+unsafe+" refs/heads/unsafe "+unsafe+"\n");
    assert.equal(mixed.status,1);assert.ok(!mixed.stderr.includes(key));
    const create=scan("refs/heads/main "+tip+" refs/heads/main "+"0".repeat(40)+"\n");
    assert.equal(create.status,1);assert.ok(!create.stderr.includes(key));
    assert.equal(scan("refs/heads/main "+tip+" refs/heads/main "+unsafe+"\n").status,0);
  }finally{rmSync(cwd,{recursive:true,force:true});}
});
