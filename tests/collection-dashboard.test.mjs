import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { request } from "node:http";
import { localDashboard } from "../scripts/collection-dashboard.mjs";
import { dashboard } from "../scripts/collection-dashboard-view.mjs";

test("timetable coverage survives admission uncertainty and ageing evidence", () => {
  const registry = ["pool","spa","reception"].map((section,i) => ({
    facility:i === 2 ? "other" : "shared", section, evidence:{hours:{known:i < 2}}
  }));
  for (const status of ["entryUnknown","unconfirmed"]) {
    const summary = {market:"se",sections:3,facilities:2,hoursWithoutRoute:[],statuses:{closed:1,[status]:1},
      maintenance:{},knownFields:{},reasons:{"stale-evidence":status === "unconfirmed" ? 2 : 0}};
    const page = dashboard([{summary,registry,queue:[]}],{live:true});
    assert.match(page,/1 of 2 venues have swimming hours on file/);
    assert.match(page,/1 without a timetable/);
    assert.match(page,status === "unconfirmed" ? /Unconfirmed<\/dt><dd>1/ : /Upcoming hours, entry uncertain<\/dt><dd>1/);
    assert.match(page,status === "unconfirmed" ? /2 sections<\/b>/ : /0 sections<\/b>/);
  }
});

test("private dashboard restricts host, origin, methods and paths and coalesces refreshes", async t => {
  let calls = 0;
  let finish;
  const server = localDashboard(() => {
    calls++;
    return new Promise(resolve => { finish = resolve; });
  });
  server.listen(0,"127.0.0.1");
  t.after(() => server.close());
  await once(server,"listening");
  const host = "127.0.0.1:5187";
  function send(path, method = "GET", headers = {}) {
    return new Promise((resolve,reject) => {
      request({ hostname:"127.0.0.1", port:server.address().port, method, path, headers:{host,...headers} }, res => {
        res.resume();
        resolve(res.statusCode);
      }).on("error",reject).end();
    });
  }
  assert.equal(await send("/", "GET", {host:"other.invalid"}),403);
  assert.equal(await send("/../collection-ssh.json"),404);
  assert.equal(await send("/refresh","POST"),403);
  assert.equal(await send("/refresh","POST",{origin:"http://other.invalid","x-swim":"refresh"}),403);
  const post = () => send("/refresh","POST",{origin:"http://"+host,"x-swim":"refresh"});
  const pending = [post(),post(),send("/")];
  finish(new Map([["/index.html","<h1>OK</h1>"]]));
  assert.deepEqual(await Promise.all(pending),[200,200,200]);
  assert.equal(calls,1);
});

test("operator strings cannot escape the dashboard JSON or HTML", () => {
  const name = "</script><img src=x>";
  const html = dashboard([{summary:{market:"se",at:name,sections:1,facilities:1,hoursWithoutRoute:[],statuses:{},maintenance:{},knownFields:{},reasons:{}},queue:[{name}]}],{live:true});
  assert.equal(html.includes("<img"),false);
  assert.equal(html.includes("Refresh report"),false);
});

test("unassigned hours lists only sections missing a tracked route, including current timetables", () => {
  const registry = ["pool","spa"].map(section => ({
    section, name:"Pool & spa", status:"opens", evidence:{hours:{checkedAt:"2026-12-10T00:00:00Z"}}
  }));
  const summary = {market:"se",sections:2,facilities:1,hoursWithoutRoute:["pool"],statuses:{},maintenance:{},knownFields:{},reasons:{}};
  const output = dashboard([{summary,registry,queue:[]}],{live:true});
  const panel = output.split('class="unassigned">')[1].split("</details>")[0];
  assert.match(panel,/<td>Pool &amp; spa<\/td><td>pool<\/td><td>opens<\/td><td>2026-12-10<\/td>/u);
  assert.doesNotMatch(panel,/<td>spa<\/td>/u);
});

test("follow-ups expire and changes to proof or failure type reopen the task", async () => {
  const { annotateTasks } = await import("../scripts/collection-followup.mjs");
  const task = {market:"se",section:"pool",field:"hours",action:"check-download",download:{status:503,streak:1}};
  const now = new Date("2026-12-11");
  annotateTasks([task],"",now);
  const log = JSON.stringify({id:task.id,until:"2026-12-15"});
  task.download.streak++;
  annotateTasks([task],log,now);
  assert.ok(task.deferredUntil);
  annotateTasks([task],log,new Date("2026-12-15"));
  assert.equal(task.deferredUntil,undefined);
  for (const change of [{checkedAt:"2026-12-12"},{download:{status:404}},{field:"price"},{diagnostic:"notice"}]) {
    const changed = {...task,...change};
    annotateTasks([changed],log,now);
    assert.equal(changed.deferredUntil,undefined);
  }
  annotateTasks([task],log+"\n"+JSON.stringify({id:task.id,until:null}),now);
  assert.equal(task.deferredUntil,undefined);
});

test("discovery links related venues without transferring proof or retaining temporary image links", async () => {
  const { discovery } = await import("../scripts/collection-discovery.mjs");
  const facilities = ["A","B","",""].map((id,i)=>({
    id:String(i),name:id,operator:id ? "Pools" : "",directory:"https://example.org/all",
    sections:[{id:String(i),website:"https://example.org/venues/"+i+"/hours",
      contact:{facebook:"https://www.facebook.com/venue"},
      visit:{links:[{url:"https://scontent.cdninstagram.com/test.jpg?signature=test"},{url:"javascript:bad()"}]}}]
  }));
  const rows = discovery({market:"fi",facilities},facilities.map(f=>({section:f.id,sources:[
    {url:f.directory,field:"hours",adapter:"sharedCalendar"},
    {url:"https://example.org/prices",field:"admission",adapter:"rates"}
  ],evidence:{status:{url:f.directory}}})));
  assert.deepEqual(rows[0].pages.find(p=>p.kind==="Directory").roles,["hours (sharedCalendar)","status"]);
  assert.ok(rows[0].pages.some(p=>p.roles.includes("admission (rates)")));
  assert.equal(rows[0].peers.length,1);
  assert.equal(rows[2].peers.length,0);
  assert.equal(rows[0].pages.find(p=>p.kind==="Directory").facilities,4);
  assert.ok(rows[0].pages.some(p=>p.kind==="Social profile"));
  assert.equal(rows[0].candidates[0],"https://example.org/venues/0/");
  assert.doesNotMatch(JSON.stringify(rows),/signature|javascript/u);
});

test("the queue field picker includes research topics and collector diagnostics once", () => {
  const summary = { market:"fi", facilities:1, sections:1, hoursWithoutRoute:[], statuses:{}, maintenance:{},reasons:{}, knownFields:{},
    filters:{sauna:{yes:0,no:0,unknown:1}} };
  const fields = ["admission","visitor","temperature","dimensions","contact","sauna","sauna","hours","a<b"];
  const output = dashboard([{summary, queue:fields.map(field => ({field}))}], {server:true});
  const picker = output.split('<select class="field">')[1].split("</select>")[0];
  const options = [...picker.matchAll(/<option(?: value="([^"]*)")?>([^<]*)<\/option>/gu)].map(match => match[1] ?? match[2]);
  assert.deepEqual(options, ["", "hours", "a&lt;b", "admission", "contact", "dimensions", "temperature", "visitor", "sauna"]);
  assert.ok(!picker.includes("a<b"));
});

test("a static audit can reveal deferred reviews even without the refresh server", () => {
  const summary = { market:"se", facilities:1, sections:1, hoursWithoutRoute:[], statuses:{}, maintenance:{},reasons:{}, knownFields:{} };
  const queue = [{name:"Pool",field:"admission",deferredUntil:"2030-01-01T00:00:00.000Z"}];
  const output = dashboard([{summary,queue}], {});
  assert.match(output,/1 deferred/u);
  assert.match(output,/Include deferred/u);
  assert.ok(!output.includes('id="refresh"'));
});

test("manual review tables keep each value under its own heading when a date is absent", () => {
  const summary = {market:"se",facilities:1,sections:1,hoursWithoutRoute:[],statuses:{},maintenance:{},reasons:{},knownFields:{},
    manualHours:[{section:"a",reason:"First"}, {section:"b",reviewBy:"2027-01-01",reason:"Second"}]};
  const output = dashboard([{summary,queue:[]}],{});
  assert.match(output,/<th>section<\/th><th>reason<\/th><th>reviewBy<\/th>/u);
  assert.ok(output.includes("<td>b</td><td>Second</td><td>2027-01-01</td>"));
});
