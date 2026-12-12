import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { setTimeout as wait } from "node:timers/promises";
import { parseArgs } from "node:util";
import { inspectSource } from "./source-monitor.mjs";
import { download, publicUrl } from "./source-link-check.mjs";
import { isMarket } from "../src/markets.ts";

// One coordinator owns each market. Workers receive a complete family from
// that coordinator, even when their individual checkouts are isolated.
export function claim(path, batches, worker, now, field) {
  const db = new DatabaseSync(path);
  try {
    db.exec("PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS leases (market TEXT, id TEXT, worker TEXT, until INTEGER, family TEXT, PRIMARY KEY(market,id)); CREATE TABLE IF NOT EXISTS recent(market TEXT,id TEXT,signature TEXT,at INTEGER,PRIMARY KEY(market,id)); BEGIN IMMEDIATE");
    db.prepare("DELETE FROM recent WHERE at<=?").run(+now-86400000);
    const seen = db.prepare("SELECT signature FROM recent WHERE market=? AND id=?");
    db.prepare("DELETE FROM leases WHERE until<=?").run(+now);
    const busy = new Set(db.prepare("SELECT family FROM leases").all().flatMap(r=>JSON.parse(r.family)));
    for (const batch of batches) {
      if (field && !batch.fields.includes(field)) continue;
      const keys = [batch.id,...batch.facilities,...batch.urls,...batch.operators].map(x=>batch.market+":"+x);
      if (keys.some(key=>busy.has(key))) continue;
      const signature = createHash("sha256").update(JSON.stringify(batch.items.map(i=>[
        i.section,i.due,i.questions.map(q=>[q.field,q.action,q.url,q.download?.status]),
        i.changes?.filter(e=>e.change).map(e=>[e.field,e.time])
      ]))).digest("hex");
      if (seen.get(batch.market,batch.id)?.signature===signature) continue;
      db.prepare("INSERT OR REPLACE INTO recent VALUES(?,?,?,?)").run(batch.market,batch.id,signature,+now);
      const until = +now+3600000;
      db.prepare("INSERT INTO leases VALUES(?,?,?,?,?)").run(batch.market,batch.id,worker,until,JSON.stringify(keys));
      db.exec("COMMIT");
      return {...batch,worker,until:new Date(until).toISOString()};
    }
    db.exec("COMMIT");
    return null;
  } finally { db.close(); }
}

export async function researchLinks(assignments, previous, now, get=download) {
  const recent = previous.filter(r=>Date.parse(r.at)>+now-30*86400000);
  const known = new Map(recent.map(r=>[r.url,r]));
  const pending = new Map();
  for (const a of assignments) {
    for (const value of [...a.urls,...a.items.flatMap(i=>i.urls)]) {
      let url;
      try { url = publicUrl(value); } catch { continue; }
      if (/\.(?:png|webp|jpe?g|pdf|zip|mp4)$/iu.test(url.pathname)) continue;
      const last = known.get(url.href);
      if (last && Date.parse(last.at)>+now-(last.error?86400000:604800000)) continue;
      if (!pending.has(url.hostname)) pending.set(url.hostname,url.href);
    }
    if (pending.size>=4) break;
  }
  for (const url of [...pending.values()].slice(0,4)) {
    const row = {url,at:now.toISOString(),leads:known.get(url)?.leads??[]};
    try {
      const {status,bytes} = await get(url,750000);
      if (status!==200) throw Error("HTTP "+status);
      const result = inspectSource(url,bytes.toString("utf8"));
      if (!result) throw Error("No usable HTML");
      row.leads = result.leads;
      row.checkedAt = row.at;
    } catch (error) {
      row.error = String(error.message).slice(0,160);
      row.checkedAt = known.get(url)?.checkedAt;
    }
    known.set(url,row);
  }
  const pages = [...known.values()];
  return {at:now.toISOString(),pages,leads:[...new Map(pages.flatMap(p=>p.leads.map(l=>[l.url,{...l,source:p.url}]))).values()]};
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const {values:v} = parseArgs({options:Object.fromEntries(["market","input","out","claim","field","discover"].map(key=>[key,{type:key==="discover"?"boolean":"string"}]))});
  if (!isMarket(v.market) || (v.claim && !/^[\w.-]{1,60}$/u.test(v.claim)) || v.claim && v.discover) throw Error("Specify --market and optionally --claim=worker or --discover");
  const dir = v.out??"reports/research";
  const file = v.input??"reports/collection-live-"+v.market+"/research.json";
  const data = JSON.parse(await readFile(file,"utf8"));
  const {assignments} = data.markets.find(m=>m.market===v.market);
  await mkdir(dir,{recursive:true});
  if (v.discover) {
    const path = join(dir,"siblings-"+v.market+".json");
    const previous = await readFile(path,"utf8").then(JSON.parse).catch(e=>{if(e.code!=="ENOENT") throw e;});
    const result = await researchLinks(assignments,previous?.pages??[],new Date(),async (...args)=>{
      await wait(600);
      return download(...args);
    });
    const tmp = path+"."+process.pid+".tmp";
    await writeFile(tmp,JSON.stringify(result),{mode:0o600});
    await rename(tmp,path);
    console.log(path,result.leads.length,"leads");
  } else if (v.claim) {
    console.log(JSON.stringify(claim(join(dir,"claims.sqlite"),assignments,v.claim,new Date(),v.field)));
  } else console.table(assignments.slice(0,20).map(a=>({priority:a.priority,id:a.id,source:a.operators[0]??a.items[0].name,questions:a.count,venues:a.facilities.length})));
}
