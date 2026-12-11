import { mkdir, readFile, writeFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
import { join } from "node:path";
import { collectionHealth } from "./collection-health.mjs";
import { markets } from "../src/markets.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const args = process.argv.slice(2);
const option = key => args.find(v => v.startsWith("--" + key + "="))?.split("=")[1];
const market = option("market");
const live = args.includes("--live");
const db = option("history");
if ((market && !Object.hasOwn(markets, market)) || (db && live) || args.some(v =>
  !/^--(market|history|at|previous)=.+$/u.test(v) && v !== "--live")) throw Error("Invalid collection audit arguments");
const now = new Date(option("at") ?? Date.now());
const directory = "reports/collection-" + (db ? "history" : live ? "live" : "seed") + (market ? "-" + market : "");
const json = async path => JSON.parse(await readFile(path, "utf8"));
const readLive = async url => {
  for (let n = 0; n < 3; n++) {
    await wait(n ? 4000 * n : 1200);
    const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: "error", cache: "no-store" });
    if (response.ok) return response.json();
    await response.body?.cancel();
    if (![429, 503].includes(response.status)) throw Error(url + " HTTP " + response.status);
    if (n === 2) throw Error(url + " HTTP " + response.status);
  }
};
async function published(code) {
  const root = "https://voltura.se/swim/data/" + (code === "se" ? "" : code + "/");
  const p = await readLive(root + "current.v1.json");
  if (p.version !== 1 || !/^\d{8}T\d{9}Z$/u.test(p.release)) throw Error("Invalid pointer " + code);
  const c = await readLive(root + "releases/" + p.release + "/catalog.v1.json");
  if (c.generatedAt !== p.generatedAt) throw Error("Release mismatch " + code);
  return c;
}
const results = [];
if (db) {
  const { history } = await import("./collection-history.mjs");
  const h = history(db);
  results.push({ ...h, summary: h.runs[0] });
} else for (const code of market ? [market] : Object.keys(markets)) {
  const path = code === "se" ? "public/data/catalog.v1.json" : "public/pilots/" + code + "/catalog.v1.json";
  const c = live ? await published(code) : await json(path);
  const previous = option("previous") ? await json(join(option("previous"), code + ".json")) : undefined;
  for (const item of [c, previous].filter(Boolean)) {
    if (!isCatalogue(item) || (item.market ?? "se") !== code) throw Error("Invalid catalogue for " + code);
  }
  results.push(await collectionHealth(c, now, previous));
}
await mkdir(directory, { recursive: true });
const out = (name, data) => writeFile(join(directory, name), data, { mode: 0o600 });
const summaries = results.map(r => r.summary);
console.table(summaries.map(s => ({ market: s.market, facilities: s.facilities, unknown: s.statuses.unconfirmed ?? 0,
  gained: s.gained.length, lost: s.lost.length, unassigned: s.hoursWithoutRoute.length, newUnassigned: s.newHoursWithoutRoute.length, checked: s.at })));
for (const s of summaries) {
  if (s.newHoursWithoutRoute.length) console.warn(s.market, "New timetables to classify", s.newHoursWithoutRoute.join(", "));
}
const queue = results.flatMap(r => r.queue).sort((a,b) => a.priority - b.priority);
await out("summary.json", JSON.stringify(summaries, null, 2));
await out("registry.json", JSON.stringify(results.flatMap(r => r.registry)));
await out("queue.json", JSON.stringify(queue));
if (db) await out("history.json", JSON.stringify({ runs: results[0].runs, downloads: results[0].downloads, repeated: results[0].repeated }));
const html = value => String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const table = rows => !rows.length ? "<p>No records</p>" :
  "<table><thead><tr>" + Object.keys(rows[0]).map(k => "<th>" + html(k) + "</th>").join("") +
  "</tr></thead><tbody>" + rows.map(row => "<tr>" + Object.values(row).map(v => "<td>" + html(v) + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
const blocks = results.map(({summary:s,queue:tasks,repeated,runs,downloads}) => {
  const unknown = s.statuses.unconfirmed ?? 0;
  return `<section><h2>${markets[s.market].name} · ${s.facilities - unknown} of ${s.facilities} with a status</h2>
  <p>Evaluated ${html(s.at)} · Catalogue ${html(s.generatedAt)}</p>
  ${table([s.statuses])}
  <details><summary>Hours maintenance by section</summary>${table([s.maintenance])}</details>
  <details><summary>Fields with evidence across ${s.sections} sections</summary>${table(Object.entries(s.knownFields).map(([field,count])=>({field,count})))}</details>
  ${runs ? "<details><summary>Recent candidates and diagnostics</summary>"+table(runs.map(r=>({at:r.at,unknown:r.statuses.unconfirmed??0,gained:r.gained.length,lost:r.lost.length})))+table(downloads.filter(d => d.consecutive_failures > 0))+table(repeated)+"</details>" : ""}
  <details open><summary>Review queue · ${tasks.length} tasks</summary>
  <label>Search <input type="search" placeholder="Venue, field, source"></label>
  <label>Priority <select><option value="">All</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label>
  <button type="button" class="back">Previous</button> <button type="button" class="next">Next</button>
  <p aria-live="polite"></p>
  <script type="application/json">${JSON.stringify(tasks).replaceAll("<", "\\u003c")}</script>
  <table><thead><tr><th>Priority</th><th>Facility</th><th>Field</th><th>Action</th><th>Source</th></tr></thead><tbody></tbody></table>
  </details></section>`;
}).join("");
await out("index.html", `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Swim collection review</title><style>body{font:16px/1.5 system-ui;color:#123249;background:#edf5f7;margin:auto;padding:3vw;max-width:1100px}section{background:white;border-radius:16px;padding:2vw;margin:20px auto}table{border-collapse:collapse;width:100%;font-size:14px}td,th{text-align:left;padding:8px;overflow-wrap:anywhere;border-bottom:1px solid #dae5eb}th{background:#e2f4f1}summary{cursor:pointer;color:#065e64;font-weight:600;margin:16px 0}details{overflow:auto}input,select,button{font:inherit;padding:6px;border:1px solid #9db8c1;background:white;border-radius:6px;margin:4px}button:enabled{color:#05655d;cursor:pointer}a{color:#05655d}</style>
<h1>Swim collection review</h1><p>${db ? "Private candidate history" : live ? "Published releases" : "Repository snapshots"} · Status includes closures and booking. Review tasks are leads. Verify official evidence before editing.</p>${blocks}<script>(${renderQueues.toString()})();</script></html>`);
console.log(directory + "/index.html");

function renderQueues() {
  for (const data of document.querySelectorAll("script[type='application/json']")) {
    const tasks = JSON.parse(data.textContent);
    const scope = data.parentElement;
    const search = scope.querySelector("input"), priority = scope.querySelector("select");
    const back = scope.querySelector(".back"), next = scope.querySelector(".next");
    const body = scope.querySelector("tbody");
    let page = 0;
    function render() {
      const term = search.value.toLowerCase();
      const rows = tasks.filter(t => (!priority.value || String(t.priority) === priority.value) &&
        [t.name,t.section,t.field,t.action,t.url].join(" ").toLowerCase().includes(term));
      const offset = page * 25;
      back.disabled = page === 0;
      next.disabled = offset + 25 >= rows.length;
      scope.querySelector("p").textContent = rows.length ?
        (offset+1) + "–" + Math.min(rows.length,offset+25) + " of " + rows.length : "No results";
      body.replaceChildren();
      for (const t of rows.slice(offset,offset+25)) {
        const row = body.insertRow();
        for (const value of [t.priority,t.name,t.field,t.action]) row.insertCell().textContent = value;
        const cell = row.insertCell();
        if (t.url.startsWith("https://")) {
          const a = document.createElement("a");
          a.href = t.url;
          a.textContent = t.url;
          a.target = "_blank";
          a.rel = "noreferrer";
          cell.append(a);
        } else cell.textContent = t.url;
      }
    }
    search.oninput = priority.onchange = () => { page = 0; render(); };
    back.onclick = () => { page--; render(); };
    next.onclick = () => { page++; render(); };
    render();
  }
}
