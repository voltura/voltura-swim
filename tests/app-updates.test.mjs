import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { transformWithOxc } from "vite";

const source = (await readFile(new URL("../src/updates.ts", import.meta.url), "utf8"))
  .replace("import.meta.env.PROD", "true");
const { code } = await transformWithOxc(source.replace("export function", "function"), "updates.ts");
const script = code + "\nwatchForAppUpdates;";

function updatesInTab(controller = null, { readyState = "complete", revision, active = controller, waiting = null, failFirst = false, online = false } = {}) {
  const registration = Object.assign(new EventTarget(), { active, waiting, async update() {} });
  let registrations = 0;
  const workers = Object.assign(new EventTarget(), { controller, async register() { registrations++; if (failFirst && registrations === 1) throw Error("offline"); return registration; } });
  let blocked = false;
  let reloads = 0;
  const prompts = [];
  const watch = runInNewContext(script, {
    navigator: { serviceWorker: workers, onLine: online }, performance,
    document: Object.assign(new EventTarget(), { readyState, visibilityState: "visible",
      querySelector: () => revision ? { content: revision } : null }),
    window: Object.assign(new EventTarget(), { setInterval() {}, setTimeout, clearTimeout }),
    MessageChannel,
    location: { reload() { reloads++; } },
  });
  const updates = watch("/sw.js", worker => prompts.push(worker), () => !blocked);
  return {
    check: updates.check,
    registration,
    apply: updates.apply,
    prompts,
    activate(next) {
      next.state ??= "activated";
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
    setState(state) {
      this.state = state;
      this.dispatchEvent(new Event("statechange"));
    },
  });
}

test("a page already running the waiting revision applies it without a prompt or reload", async () => {
  const worker = waitingWorker("new");
  const tab = updatesInTab(null, { revision: "new", active: {}, waiting: worker });
  await worker.skipRequested;
  worker.setState("activated");
  tab.activate(worker);
  assert.deepEqual(tab.prompts, []);
  assert.equal(tab.reloads(), 0);
});

test("Update now returns after requesting activation and reloads once the worker is active", async () => {
  const messages = [];
  const outgoing = { postMessage: ({ type }) => messages.push(type) };
  const worker = waitingWorker("new");
  const tab = updatesInTab(outgoing, { revision: "old", waiting: worker });
  await tab.apply(worker);
  await worker.skipRequested;
  assert.deepEqual(messages, ["FINISH_APP_REQUESTS"]);
  assert.equal(tab.reloads(), 0);
  worker.setState("activated");
  tab.activate(worker);
  assert.equal(tab.reloads(), 1);
});

test("a controller change during activation waits for the worker to become ready", () => {
  const tab = updatesInTab({});
  const worker = waitingWorker("new");
  worker.setState("activating");
  tab.activate(worker);
  assert.equal(tab.reloads(), 0);
  worker.setState("activated");
  assert.equal(tab.reloads(), 1);
});

test("a discarded update reports the failure and leaves the current page open", async () => {
  const worker = waitingWorker("new");
  const tab = updatesInTab({}, { waiting: worker });
  let failures = 0;
  await tab.apply(worker, () => failures++);
  worker.setState("redundant");
  assert.equal(failures, 1);
  assert.equal(tab.reloads(), 0);
});

test("an older controller handing off the page’s existing revision leaves form state intact", async () => {
  const worker = waitingWorker("new");
  const tab = updatesInTab({}, { revision: "new", waiting: worker });
  await worker.skipRequested;
  worker.setState("activated");
  tab.activate(worker);
  assert.equal(tab.reloads(), 0);
});

test("Settings can apply an already downloaded update while offline", async () => {
  const worker = waitingWorker("new");
  const tab = updatesInTab({}, { revision: "old", waiting: worker });
  assert.equal(await tab.check(), "ready");
  assert.deepEqual(tab.prompts, [worker]);
});

test("a failed initial registration can recover on the next update check", async () => {
  const tab = updatesInTab({}, { failFirst: true, online: true });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(await tab.check(), "current");
  assert.equal(tab.registrations(), 2);
});

test("a redundant waiting worker is no longer offered on the next check", async () => {
  const worker = waitingWorker("next");
  const tab = updatesInTab({}, { waiting: worker, online: true });
  assert.equal(await tab.check(), "ready");
  worker.setState("redundant");
  assert.equal(await tab.check(), "current");
});

test("a replaced installer cannot let a late revision response prompt for the wrong update", async () => {
  const worker = waitingWorker("one");
  const tab = updatesInTab({}, { waiting: worker, online: true, revision: "old" });
  await Promise.resolve();
  const next = waitingWorker("two");
  tab.registration.waiting = next;
  assert.equal(await tab.check(), "ready");
  assert.deepEqual(tab.prompts, [next]);
});
