import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { transformWithOxc } from "vite";

const source = (await readFile(new URL("../src/updates.ts", import.meta.url), "utf8"))
  .replace("import.meta.env.PROD", "true");
const { code } = await transformWithOxc(source.replace("export function", "function"), "updates.ts");
const script = code + "\nwatchForAppUpdates;";

function updatesInTab(controller = null, { readyState = "complete", revision, active = controller, waiting = null } = {}) {
  const registration = Object.assign(new EventTarget(), { active, waiting, async update() {} });
  let registrations = 0;
  const workers = Object.assign(new EventTarget(), { controller, async register() { registrations++; return registration; } });
  let blocked = false;
  let reloads = 0;
  const prompts = [];
  const watch = runInNewContext(script, {
    navigator: { serviceWorker: workers, onLine: false },
    document: Object.assign(new EventTarget(), { readyState, visibilityState: "visible",
      querySelector: () => revision ? { content: revision } : null }),
    window: Object.assign(new EventTarget(), { setInterval() {}, setTimeout, clearTimeout }),
    MessageChannel,
    location: { reload() { reloads++; } },
  });
  const updates = watch("/sw.js", worker => prompts.push(worker), () => !blocked);
  return {
    apply: updates.apply,
    prompts,
    activate(next) {
      workers.controller = next;
      workers.dispatchEvent(new Event("controllerchange"));
    },
    setReportOpen(open) { blocked = open; },
    resumeReload: updates.resumeReload,
    reloads: () => reloads,
    registrations: () => registrations,
  };
}

test("a worker activation preserves an open report in another tab until the report closes", () => {
  const tab = updatesInTab({});
  tab.setReportOpen(true);
  tab.activate({});
  tab.activate({});
  assert.equal(tab.reloads(), 0);
  assert.equal(tab.resumeReload(), false);

  tab.setReportOpen(false);
  assert.equal(tab.resumeReload(), true);
  assert.equal(tab.resumeReload(), false);
  assert.equal(tab.reloads(), 1);
});

test("registers the service worker before unrelated page assets finish", () => {
  const tab = updatesInTab(null, { readyState: "interactive" });
  assert.equal(tab.registrations(), 1);
});

test("a normal worker upgrade reloads immediately, and first installation does not reload", () => {
  const tab = updatesInTab();
  const first = {};
  tab.activate(first);
  tab.activate(first);
  assert.equal(tab.reloads(), 0);

  tab.activate({});
  assert.equal(tab.reloads(), 1);
});

function waitingWorker(revision) {
  let signalSkip;
  const skipRequested = new Promise(resolve => { signalSkip = resolve; });
  return Object.assign(new EventTarget(), {
    state: "installed", skipRequested,
    postMessage({ type }, ports) {
      if (type === "GET_APP_REVISION") {
        ports[0].postMessage(revision);
        ports[0].close();
      }
      if (type === "SKIP_WAITING") signalSkip();
    },
    finishActivation() {
      this.state = "activated";
      this.dispatchEvent(new Event("statechange"));
    },
  });
}

test("a page already running the waiting revision applies it without a prompt or reload", async () => {
  const worker = waitingWorker("new");
  const tab = updatesInTab(null, { revision: "new", active: {}, waiting: worker });
  await worker.skipRequested;
  worker.finishActivation();
  tab.activate(worker);
  assert.deepEqual(tab.prompts, []);
  assert.equal(tab.reloads(), 0);
});

test("Update now asks the outgoing worker to finish its requests and reloads after activation", async () => {
  const messages = [];
  const outgoing = { postMessage: ({ type }) => messages.push(type) };
  const worker = waitingWorker("new");
  const tab = updatesInTab(outgoing, { revision: "old", waiting: worker });
  const applied = tab.apply(worker);
  await worker.skipRequested;
  assert.deepEqual(messages, ["FINISH_APP_REQUESTS"]);
  assert.equal(tab.reloads(), 0);
  worker.finishActivation();
  await applied;
  assert.equal(tab.reloads(), 1);
});
