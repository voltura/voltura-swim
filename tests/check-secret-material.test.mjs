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
