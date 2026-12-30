import { markets } from "../src/markets.ts";
export function dashboard(results, {live, db, server, research}) {
const html = value => String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const table = rows => {
  if (!rows.length) return "<p>No records</p>";
  const columns = [...new Set(rows.flatMap(row => Object.keys(row)))];
  return "<table><thead><tr>" + columns.map(k => "<th>" + html(k) + "</th>").join("") +
    "</tr></thead><tbody>" + rows.map(row => "<tr>" + columns.map(k => "<td>" + html(row[k]) + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
};
function researchView() {
  if (!research) return "";
  const batches = research.markets.flatMap(m=>m.assignments);
  const questions = batches.reduce((n,a)=>n+a.count,0);
  const metrics = research.markets.map(m=>({
    market:m.market.toUpperCase(),families:m.assignments.length,
    deferred:m.deferred,reopened:m.reopened,changes:m.changed,
    "lead signals":m.leads,"related links":m.siblings?.leads.length??"—",
    "documents reviewed":m.documents?.records.filter(d=>d.digest).length??"—",
    "inventory leads":m.inventory?.candidates.filter(c=>c.classification!=="likely-listed").length??"—"
  }));
  const detail = research.markets.map(m=>{
    const candidates = m.inventory?.candidates.filter(c=>c.classification!=="likely-listed")??[];
    return `<details><summary>${html(markets[m.market].name)} · ${m.assignments.length} assignments</summary>
      ${table(m.assignments.slice(0,12).map(a=>({
        priority:a.priority,operator:a.operators.join(", ")||a.items[0].name,venues:a.facilities.length,
        questions:a.count,fields:a.fields.join(", "),changes:a.changed.join(", "),id:a.id
      })))}
      ${m.siblings ? "<h3>Related pages</h3>"+table(m.siblings.leads.slice(0,12).map(({source,kind,url})=>({source,kind,url}))) : ""}
      ${m.documents ? "<h3>Document review</h3>"+table(m.documents.records.slice(-10).map(d=>({
        source:d.source,checked:d.attemptedAt,result:d.error??d.pages?.flatMap(p=>p.lines).slice(0,3).join(" · ")
      }))) : ""}
      ${m.inventory ? "<h3>Facility discovery</h3>"+table(m.inventory.sources.map(s=>({
        source:s.credit,licence:s.license,checked:s.checkedAt,result:s.error??s.count
      })))+table(candidates.slice(0,12).map(c=>({name:c.name,municipality:c.municipality,classification:c.classification,url:c.url}))) : ""}
    </details>`;
  }).join("");
  return `<section id="research"><h2>Automation and research</h2>
    <p><b>${questions.toLocaleString("en")} questions</b> grouped into <b>${batches.length.toLocaleString("en")} assignments</b>.
    <a href="research.json">Full research queue (JSON)</a></p>
    <p>Changes and link signals are sampled from private collector history. Verify leads before use. A dash means no report yet.</p>
    <div class="scroll">${table(metrics)}</div>
    ${research.outcomes.length ? "<details><summary>Published gains and losses by market</summary><p>Compared with the previous distinct release observed here. Blank values mark the baseline. Owners coordinate each market. These counts include automatic updates and other contributors.</p>"+table(research.outcomes)+"</details>":""}
    ${detail}</section>`;
}
const total = results.reduce((n,r) => n+r.summary.facilities,0);
function timetables(registry = []) {
  return new Set(registry.filter(row => row.evidence.hours.known).map(row => row.facility)).size;
}
const prices = results.flatMap(r => (r.registry ?? []).map(row => row.evidence?.admission)).filter(a => a?.known);
const shown = prices.filter(a => a.visible).length;
const recorded = results.reduce((n,r) => n + timetables(r.registry), 0);
function snapshot(reports) {
  const count = key => reports.reduce((n,r) => n + (r.summary.statuses[key] ?? 0), 0);
  const stale = reports.reduce((n,r) => n + (r.summary.reasons["stale-evidence"] ?? 0), 0);
  return `<div class="snapshot"><strong>Availability at report time</strong>
    <dl>${[["Open now","open"],["Next opening known","opens"],["Closed","closed"],["Booking required","booking"],
      ["Upcoming hours, entry uncertain","entryUnknown"],["Unconfirmed","unconfirmed"]]
    .map(([label,key]) => `<div><dt>${label}</dt><dd>${count(key)}</dd></div>`).join("")}</dl>
    <p>Each venue counts once. When a session starts and entry is still uncertain, the venue moves to Unconfirmed. Hours stay on file.</p>
    <p>Hours overdue for a recheck in <b>${stale} sections</b>. A venue can have several sections.</p></div>`;
}
function filterTotals(rows) {
  let known = 0, unknown = 0;
  for (const {summary} of rows) for (const counts of Object.values(summary.filters ?? {})) {
    known += counts.yes + counts.no;
    unknown += counts.unknown;
  }
  return known + " / " + (known + unknown);
}
const cards = results.map(({summary:s,registry}) => {
  const known = timetables(registry);
  return `<a href="#${s.market}"><strong>${html(markets[s.market].name)}</strong><br>${known} / ${s.facilities} with hours
    <progress max="${s.facilities}" value="${known}"></progress>${s.hoursWithoutRoute.length} unassigned · ${s.manualHours?.length ?? 0} manual<br>${filterTotals([{summary:s}])} filters</a>`;
}).join("");
const blocks = results.map(({summary:s,queue:tasks,repeated,runs,downloads,receipts,discovery,registry=[]}) => {
  const recordedHere = timetables(registry);
  const unassigned = new Set(s.hoursWithoutRoute);
  const latest = receipts?.[0];
  const deferred = tasks.filter(t => t.deferredUntil).length;
  const filters = Object.keys(s.filters ?? {});
  const fields = [...new Set(tasks.map(t => t.field))].filter(k => k && k !== "hours" && !filters.includes(k)).sort();
  const options = keys => keys.map(k => "<option>" + html(k) + "</option>").join("");
  return `<section id="${s.market}"><a class="top" href="#">Overview ↑</a><h2>${markets[s.market].name} · ${recordedHere} of ${s.facilities} with swimming hours on file</h2>
  <p>${s.release ? "Release " + html(s.release) + " · Published " + html(s.publishedAt) : "Catalogue " + html(s.generatedAt)}</p>
  ${latest ? `<p>SQLite run ${latest.run} · ${html(latest.at)} · ${latest.attempted} downloads · ${latest.failed} failed · ${latest.recovered} recovered<br>
    ${s.matchedRun ? "Public timestamp and size match run " + s.matchedRun : "No matching public snapshot in recent runs"}</p>
    <details><summary>Recent collector runs</summary>${table(receipts.map(r=>({run:r.run,at:r.at,unknown:r.unknown,gained:r.gained,lost:r.lost,downloads:r.attempted,failed:r.failed,recovered:r.recovered,diagnostics:r.diagnostics})))}</details>` :
    server ? "<p>No recent database receipt available</p>" : ""}
  ${snapshot([{summary:s}])}
  <details><summary>Unconfirmed sections by reason</summary>${table(Object.entries(s.reasons).map(([reason,sections])=>({reason,sections})))}</details>
  <details class="filters"><summary>Filter values · ${filterTotals([{summary:s}])} known</summary>
    <p>Each section counts once per filter. Unknown means we have no verified answer. Some venues never publish these details.</p>
    ${table(Object.entries(s.filters ?? {}).map(([filter,{yes,no,unknown}])=>({filter,yes,no,unknown})))}</details>
  ${s.manualHours?.length ? `<details><summary>Hours with manual review · ${s.manualHours.length} sections</summary>${table(s.manualHours)}</details>` : ""}
  <details><summary>Hours maintenance by section</summary>${table([s.maintenance])}</details>
  ${unassigned.size ? `<details class="unassigned"><summary>Unassigned hours · ${unassigned.size} sections</summary>
    <p>These sections have swim hours but no identified collector or documented review plan. Check shared operator pages before adding a new collector.</p>
    ${table(registry.filter(row=>unassigned.has(row.section)).map(row=>({
      facility:row.name,section:row.section,status:row.status,checked:row.evidence.hours.checkedAt?.slice(0,10) ?? "Unknown"
    })))}</details>` : ""}
  ${s.upcoming?.length ? `<details><summary>Next 30 days · ${s.upcoming.length} sections to check</summary>
    <p>These are review dates and programme end dates. A rolling schedule may renew automatically.</p>${table(s.upcoming)}</details>` : ""}
  ${discovery ? `<details class="discovery"><summary>Find other sources · ${discovery.length} sections</summary>
    <p>These are leads. Verify the venue and dates. Parent paths are untested. Check sibling pages, PDFs, notices and public posts for images.</p>
    <label>Venue or operator <input type="search" placeholder="Search all sections"></label>
    <select aria-label="Choose section"></select><div></div>
    <script type="application/json">${JSON.stringify(discovery).replaceAll("<", "\\u003c")}</script></details>` : ""}
  <details><summary>Fields with evidence across ${s.sections} sections</summary>${table(Object.entries(s.knownFields).map(([field,count])=>({field,count})))}</details>
  ${runs ? "<details><summary>Recent candidates and diagnostics</summary>"+table(runs.map(r=>({at:r.at,unknown:r.statuses.unconfirmed??0,gained:r.gained.length,lost:r.lost.length})))+table(downloads.filter(d => d.consecutive_failures > 0))+table(repeated)+"</details>" : ""}
  <details><summary>Review queue · ${tasks.length} tasks${server || deferred ? " · " + deferred + " deferred" : ""}</summary>
  ${server || deferred ? '<label><input type="checkbox"> Include deferred</label>' : ""}
  <label>Search <input type="search" placeholder="Venue, field, source"></label>
  <label>Priority <select><option value="">All</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label>
  <label>Field <select class="field"><option value="">All</option><option value="hours">Hours</option>
    ${options(fields)}<optgroup label="Filters">${options(filters)}</optgroup></select></label>
  <button type="button" class="back">Previous</button> <button type="button" class="next">Next</button>
  <p aria-live="polite"></p>
  <script type="application/json">${JSON.stringify(tasks).replaceAll("<", "\\u003c")}</script>
  <table><thead><tr><th>Priority</th><th>Facility</th><th>Field</th><th>Action</th><th>Sources</th></tr></thead><tbody></tbody></table>
  </details></section>`;
}).join("");
return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Swim collection review</title><style>body{font:16px/1.5 system-ui;color:#123249;background:#edf5f7;margin:auto;padding:3vw;max-width:1100px}section{background:white;border-radius:16px;padding:2vw;margin:20px auto}table{border-collapse:collapse;width:100%;font-size:14px}td,th{text-align:left;padding:8px;overflow-wrap:anywhere;border-bottom:1px solid #dae5eb}th{background:#e2f4f1}summary{cursor:pointer;color:#065e64;font-weight:600;margin:16px 0}details{overflow:auto}input,select,button{font:inherit;padding:6px;border:1px solid #9db8c1;background:white;border-radius:6px;margin:4px}button:enabled{color:#05655d;cursor:pointer}a{color:#05655d}</style>
<style>nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}nav a{background:#123249;color:white;border-radius:12px;padding:14px;text-decoration:none}nav a:hover,nav a:focus{background:#065e64}nav strong{font-size:19px}progress{display:block;width:100%;margin:10px auto;accent-color:#21daba}h1,h2{line-height:1.15;letter-spacing:-.03em}.top{float:right}p{overflow-wrap:anywhere}.scroll{overflow:auto}button#refresh{background:#075d60;color:white;padding:8px 18px}[role=alert]{color:#a32216}section{padding:clamp(14px,3vw,32px)}details table{min-width:570px}header{font-weight:bold;letter-spacing:.1em;color:#065e64}</style>
<style>.snapshot{background:#edf6f6;border-radius:12px;padding:16px;margin:16px 0}.snapshot dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px}.snapshot dl div{display:flex;flex-direction:column-reverse;justify-content:end}.snapshot dd{margin:0;font-size:1.55rem;font-weight:bold;color:#065e64}.snapshot p{margin:6px 0;font-size:.94rem}</style>
<header>VOLTURA SWIM · PRIVATE</header>
<h1>Catalogue coverage</h1><p>${db ? "Private candidate history" : live ? "Published releases" : "Repository snapshots"} · Evaluated ${html(results[0].summary.at)}</p>
${server ? '<button id="refresh">Refresh report</button><span role="status"></span>' : ""}
<h2>${recorded} of ${total} venues have swimming hours on file</h2>
<p><b>${total-recorded} without a timetable.</b> We count each venue once, including seasonal and older timetables. This total stays the same as the clock advances.</p>
${snapshot(results)}
<p><b>${shown.toLocaleString("en")} sections show prices.</b> ${(prices.length - shown).toLocaleString("en")} more have prices on file that need a fresh check. Visitors see amounts checked in the last 24 hours.</p>
<p><b>${filterTotals(results)}</b> filter values known across all sections · Includes verified yes and no answers.</p>
<style>.discovery select{max-width:95%}.discovery a{overflow-wrap:anywhere}</style>
<nav>${cards}</nav><p>Agent data · <a href="summary.json">Summary</a> · <a href="queue.json">Queue</a> · <a href="registry.json">Registry</a>${db ? "" : ' · <a href="discovery.json">Discovery</a>'}${server||db ? ' · <a href="history.json">History</a>' : ""}</p>
<p>Unassigned means the section has swim hours but no identified collector or documented review plan. Open Unassigned hours in a market to see the list.</p>
${researchView()}${blocks}<script>(${renderQueues.toString()})();</script></html>`;
}

function renderQueues() {
  const pages = new Map();
  const label = page => [page.kind,...page.roles].join(" · ");
  const refresh = document.querySelector("#refresh");
  if (refresh && location.protocol === "http:") refresh.onclick = async () => {
    refresh.disabled = true;
    const status = refresh.nextElementSibling;
    status.textContent = " Checking published catalogues…";
    try {
      const response = await fetch("/refresh", {method:"POST", headers:{"X-Swim":"refresh"}});
      if (!response.ok) throw Error();
      location.reload();
    } catch {
      status.textContent = " Refresh failed. Previous report retained.";
      refresh.disabled = false;
    }
  };
  else refresh?.remove();
  for (const data of document.querySelectorAll("script[type='application/json']")) {
    const tasks = JSON.parse(data.textContent);
    const scope = data.parentElement;
    if (scope.classList.contains("discovery")) {
      for (const item of tasks) pages.set(item.market + "|" + item.section,item.pages);
      const input = scope.querySelector("input"), list = scope.querySelector("select"), panel = scope.querySelector("div");
      const show = () => {
        panel.replaceChildren();
        const item = tasks[list.value];
        if (!item) { panel.textContent = "No matches"; return; }
        panel.textContent = [item.operator,item.municipality,item.section].filter(Boolean).join(" · ");
        const link = (label,url) => {
          if (!url?.startsWith("https://")) return;
          const line = document.createElement("p"), a = document.createElement("a");
          a.textContent = url;
          a.href = url;
          a.target = "_blank";
          a.rel = "noreferrer";
          line.append(label + " · ",a);
          panel.append(line);
        };
        for (const page of item.pages) link(label(page) + (page.facilities>1 ? " · shared by "+page.facilities+" facilities" : ""),page.url);
        for (const url of item.candidates) link("Possible parent",url);
        for (const peer of item.peers) link("Same operator name · "+peer.name,peer.url);
      };
      input.oninput = () => {
        list.replaceChildren();
        tasks.forEach((item,i) => {
          if ([item.name,item.operator,item.municipality,item.section].join(" ").toLowerCase().includes(input.value.trim().toLowerCase()))
            list.add(new Option(item.name + " · " + item.section,String(i)));
        });
        show();
      };
      list.onchange = show;
      input.oninput();
      continue;
    }
    const search = scope.querySelector("input[type=search]"), priority = scope.querySelector("select");
    const field = scope.querySelector(".field");
    const deferred = scope.querySelector("input[type=checkbox]");
    const back = scope.querySelector(".back"), next = scope.querySelector(".next");
    const body = scope.querySelector("tbody");
    const sources = task => pages.get(task.market + "|" + task.section) ?? [];
    let page = 0;
    function render() {
      const term = search.value.trim().toLowerCase();
      const rows = tasks.filter(t => (!t.deferredUntil || deferred?.checked) &&
        (!field.value || field.value === t.field) && (!priority.value || String(t.priority) === priority.value) &&
        ([t.name,t.section,t.field,t.action,t.url,t.diagnostic,t.id].join(" ").toLowerCase().includes(term) ||
          sources(t).some(page => page.url.toLowerCase().includes(term))));
      const offset = page * 25;
      back.disabled = page === 0;
      next.disabled = offset + 25 >= rows.length;
      scope.querySelector("p").textContent = rows.length ?
        (offset+1) + "–" + Math.min(rows.length,offset+25) + " of " + rows.length : "No results";
      body.replaceChildren();
      for (const t of rows.slice(offset,offset+25)) {
        const row = body.insertRow();
        const detail = t.download ? " · " + (t.download.status || "network error") + " × " + t.download.streak : t.diagnostic ? " · " + t.diagnostic : "";
        const due = t.deferredUntil ? " · deferred until " + t.deferredUntil.slice(0,10) : "";
        for (const value of [t.priority,t.name,t.field,t.action + detail + due + (t.reviewReason ? " · " + t.reviewReason : "")]) row.insertCell().textContent = value;
        const cell = row.insertCell();
        function appendLink(parent,url) {
          if (!url?.startsWith("https://")) { parent.append(url ?? ""); return; }
          const a = document.createElement("a");
          a.href = url;
          a.textContent = url;
          a.target = "_blank";
          a.rel = "noreferrer";
          parent.append(a);
        }
        appendLink(cell,t.url);
        const other = sources(t).filter(page => page.url !== t.url);
        if (other.length) {
          const details = document.createElement("details"), summary = document.createElement("summary");
          summary.textContent = "+" + other.length + " more " + (other.length === 1 ? "link" : "links");
          details.append(summary);
          for (const page of other) {
            const line = document.createElement("p");
            line.append(label(page),document.createElement("br"));
            appendLink(line,page.url);
            details.append(line);
          }
          cell.append(details);
        }
      }
    }
    search.oninput = priority.onchange = field.onchange = () => { page = 0; render(); };
    if (deferred) deferred.onchange = search.oninput;
    back.onclick = () => { page--; render(); };
    next.onclick = () => { page++; render(); };
    render();
  }
}
