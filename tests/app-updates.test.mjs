import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { transformWithOxc } from "vite";

const source = (await readFile(new URL("../src/updates.ts", import.meta.url), "utf8"))
  .replace("import.meta.env.PROD", "true");
const { code } = await transformWithOxc(source.replace("export function", "function"), "updates.ts");
const script = code + "\nwatchForAppUpdates;";

function updatesInTab(controller = null, readyState = "complete") {
  const registration = new EventTarget();
  let registrations = 0;
  const workers = Object.assign(new EventTarget(), { controller, async register() { registrations++; return registration; } });
  let blocked = false;
  let reloads = 0;
  const watch = runInNewContext(script, {
    navigator: { serviceWorker: workers, onLine: false },
    document: Object.assign(new EventTarget(), { readyState, visibilityState: "visible" }),
    window: Object.assign(new EventTarget(), { setInterval() {} }),
    location: { reload() { reloads++; } },
  });
  const updates = watch("/sw.js", () => assert.fail("This tab did not receive an update prompt"), () => !blocked);
  return {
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
  const tab = updatesInTab(null, "interactive");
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
