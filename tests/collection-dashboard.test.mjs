import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { request } from "node:http";
import { localDashboard } from "../scripts/collection-dashboard.mjs";
import { dashboard } from "../scripts/collection-dashboard-view.mjs";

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
