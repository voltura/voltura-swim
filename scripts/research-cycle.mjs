// Private workstation only. Run after a successful dashboard refresh.
// A delayed or failed discovery must never block the publisher or the dashboard.
import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { researchLinks } from "./research-worker.mjs";
import { scan } from "./registry-discovery.mjs";
import { setTimeout as wait } from "node:timers/promises";
import { download } from "./source-link-check.mjs";

const dir = "reports/research";
const languages = {no:"nor",dk:"dan",is:"isl",ax:"swe",fi:"fin",se:"swe"};
const json = async file => JSON.parse(await readFile(file,"utf8"));
async function save(file, value) {
  const temp = file+"."+process.pid+".tmp";
  await writeFile(temp,JSON.stringify(value),{mode:0o600});
  await rename(temp,file);
}
export function nextMarket(state, now) {
  return Object.keys(languages).sort((a,b)=>(state[a]??0)-(state[b]??0))
    .find(code=>!state[code] || now-state[code]>=6*3600000);
}

async function documents(code, leads) {
  const {ssh,key,destination} = await json("reports/collection-ssh.json");
  if (!/^[\w.-]+@[\w.-]+$/u.test(destination) || !Object.hasOwn(languages,code)) throw Error("Invalid destination");
  // The SSH command contains only fixed literals and allowlisted codes. All
  // public URLs travel on stdin and are checked again by the document worker.
  const command = 'set -eu; umask 077; d="$HOME/.local/state/voltura-swim-docs/'+code+'"; mkdir -p "$d"; '+
    'cat > "$d/inbox.json"; cd /opt/voltura-swim/current/app; '+
    '../node/bin/node scripts/document-review.mjs --queue="$d/inbox.json" --out="$d" --lang=eng+'+languages[code]+
    ' >/dev/null; cat "$d/document-queue.json"';
  const run = promisify(execFile)(ssh,["-i",key,"-o","IdentitiesOnly=yes","-o","BatchMode=yes","-o",
    "StrictHostKeyChecking=yes","-o","ConnectTimeout=6",destination,command],
    {windowsHide:true,timeout:180000,maxBuffer:8000000});
  run.child.stdin.on("error",()=>{});
  run.child.stdin.end(JSON.stringify({leads}));
  return JSON.parse((await run).stdout);
}

export async function cycle() {
  await mkdir(dir,{recursive:true});
  const statePath = join(dir,"rotation.json");
  const optional = async path=>json(path).catch(e=>{if(e.code!=="ENOENT") throw e; return {};});
  const state = await optional(statePath);
  const code = nextMarket(state,Date.now());
  if (!code) return;
  const report = await json("reports/collection-dashboard/research.json");
  const market = report.markets.find(m=>m.market===code);
  if (!market || Date.now()-Date.parse(report.at)>3600000) throw Error("Refresh dashboard before running discovery");
  state[code]=Date.now();
  await save(statePath,state);
  const path = join(dir,"siblings-"+code+".json");
  const siblings = await researchLinks(market.assignments,(await optional(path)).pages??[],new Date(),async (...args)=>{
    await wait(600);
    return download(...args);
  });
  await save(path,siblings);
  const leads = siblings.leads.filter(l=>["documents","photos"].includes(l.kind));
  if (leads.length) {
    try { await save(join(dir,"documents-"+code+".json"),await documents(code,leads)); }
    catch (error) { console.warn(code,"Document processor unavailable",error.code??error.name); }
  }
  await scan({market:code,out:dir,catalogue:join(dir,"current-"+code+".json")});
  console.log(code,siblings.leads.length,"discovery leads");
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await cycle();
