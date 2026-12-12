import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const execute = promisify(execFile);
const host = "127.0.0.1:5187";
const files = ["index.html", "summary.json", "registry.json", "queue.json", "history.json", "discovery.json", "research.json"];

async function load() {
  let journal = "";
  try {
    const {ssh,key,destination} = JSON.parse(await readFile("reports/collection-ssh.json", "utf8"));
    if (!/^[\w.-]+@[\w.-]+$/u.test(destination)) throw Error("Invalid destination");
    const command = 'journalctl -u voltura-swim-refresh.service -u "voltura-swim-nordic-refresh@*.service" --since "24 hours ago" --no-pager --all -o json --output-fields=MESSAGE,_SYSTEMD_INVOCATION_ID --grep="^Swim monitor |^Swim collection receipt |^Source refresh: .*https://| · https://" -n 8000';
    journal = (await execute(ssh, ["-i",key,"-o","IdentitiesOnly=yes","-o","BatchMode=yes","-o",
      "StrictHostKeyChecking=yes","-o","ConnectTimeout=6",destination,command],
    { timeout: 20000, windowsHide: true, maxBuffer: 16000000 })).stdout;
  } catch { console.warn("No private receipts available. Checking public releases."); }
  await new Promise((done, reject) => {
    const child = execFile(process.execPath, [resolve(import.meta.dirname,"audit-collection.mjs"),"--live"], {
      timeout: 180000, windowsHide: true, env: {...process.env, SWIM_LOCAL_DASHBOARD: "1"}
    }, (error, stdout, stderr) => {
      if (error) { console.error(stderr.slice(-1200)); reject(error); }
      else { console.log(stdout); done(); }
    });
    child.stdin.on("error", reject);
    child.stdin.end(journal);
  });
  return new Map(await Promise.all(files.map(async name => ["/" + name, await readFile("reports/collection-dashboard/" + name)])));
}

export function localDashboard(refresh = load) {
  let snapshot, pending, last = 0, failed = false;
  function update() {
    if (pending) return pending;
    if (Date.now() - last < 30000) return Promise.resolve(!failed);
    last = Date.now();
    pending = Promise.resolve().then(refresh).then(next => {
      snapshot = next;
      failed = false;
      return true;
    }).catch(() => { failed = true; return false; }).finally(() => { pending = undefined; });
    return pending;
  }
  const server = createServer(async (req, res) => {
    const send = (code, body, type = "text/plain") => {
      res.writeHead(code, { "Content-Type": type + "; charset=utf-8", "Cache-Control":"no-store",
        "Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
        "X-Content-Type-Options":"nosniff", "Referrer-Policy":"no-referrer", "Cross-Origin-Resource-Policy":"same-origin" });
      res.end(body);
    };
    if (req.headers.host !== host || (req.headers.origin && req.headers.origin !== "http://" + host)) return send(403,"Forbidden");
    if (req.method === "POST" && req.url === "/refresh") {
      if (req.headers.origin !== "http://" + host || req.headers["x-swim"] !== "refresh") return send(403,"Forbidden");
      return await update() ? send(200,"OK") : send(503,"Refresh failed");
    }
    const path = req.url === "/" ? "/index.html" : req.url;
    if (req.method !== "GET" || !files.some(name => "/" + name === path)) return send(404,"Unknown report");
    if (!snapshot || Date.now() - last > 300000) await update();
    if (!snapshot) return send(503,"No complete report yet. Retry in 30 seconds.");
    if (failed) res.setHeader("X-Swim-Stale","1");
    if (path === "/index.html") {
      const body = snapshot.get(path).toString();
      return send(200, failed ? body.replace("<h1>", "<p role=alert>Refresh failed. Showing the previous report.</p><h1>") : body,"text/html");
    }
    send(200, snapshot.get(path), "application/json");
  });
  server.once("listening", () => {
    if (refresh!==load || process.env.SWIM_RESEARCH !== "1") { void update(); return; }
    let busy = false;
    async function discover() {
      if (busy) return;
      busy=true;
      try {
        if (await update()) await execute(process.execPath,[resolve(import.meta.dirname,"research-cycle.mjs")],
          {windowsHide:true,timeout:480000});
      } catch (error) { console.warn("Research cycle failed",error.code??error.name); }
      finally { busy=false; }
    }
    void discover();
    const timer = setInterval(discover,3600000);
    server.once("close",()=>clearInterval(timer));
  });
  return server;
}

if (pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  localDashboard().listen(5187,"127.0.0.1", () => console.log("http://" + host + "/"));
}
