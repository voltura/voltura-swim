export function watchForAppUpdates(path: string, onReady: (worker: ServiceWorker) => void, canReload = () => true) {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  type UpdateState = "ready" | "current" | "checking" | "offline";
  const workers = navigator.serviceWorker;
  let controller = workers.controller;
  let reloadPending = false;
  let reloading = false;
  const resumeReload = () => {
    if (!reloadPending || reloading || !canReload()) return false;
    reloading = true;
    location.reload();
    return true;
  };
  const requestReload = () => {
    reloadPending = true;
    resumeReload();
  };
  workers.addEventListener("controllerchange", () => {
    const next = workers.controller;
    if (!next) return;
    const changed = controller && controller !== next;
    controller = next;
    if (changed) requestReload();
  });

  async function register() {
    const registration = await workers.register(path, { updateViaCache: "none" });
    let announced: ServiceWorker | null = null;
    let installing: ServiceWorker | null = null;
    let lastCheck = -Infinity;
    let pending: Promise<UpdateState> | undefined;
    const announce = () => {
      const { waiting } = registration;
      if (registration.active && waiting && waiting !== announced) {
        announced = waiting;
        onReady(waiting);
      }
    };
    const trackInstallation = () => {
      if (installing !== registration.installing) {
        installing?.removeEventListener("statechange", announce);
        installing = registration.installing;
        installing?.addEventListener("statechange", announce);
      }
      announce();
    };
    const check = async (force = false): Promise<UpdateState> => {
      trackInstallation();
      if (registration.active && registration.waiting) return "ready";
      if (!navigator.onLine) return "offline";
      if (pending) return pending;
      if (!force && performance.now() - lastCheck < 10_000) return "checking";
      lastCheck = performance.now();
      pending = (async () => {
        if (!registration.installing) await registration.update();
        const worker = registration.installing;
        if (worker) await waitForInstallation(worker);
        trackInstallation();
        return registration.active && registration.waiting ? "ready" : registration.installing || registration.waiting ? "checking" : "current";
      })().finally(() => { pending = undefined; });
      return pending;
    };
    const foreground = () => {
      if (document.visibilityState === "visible") void check().catch(() => {});
    };
    registration.addEventListener("updatefound", trackInstallation);
    window.addEventListener("focus", foreground);
    window.addEventListener("online", foreground);
    document.addEventListener("visibilitychange", foreground);
    window.setInterval(foreground, 60_000);
    foreground();
    const apply = async (offered: ServiceWorker) => {
      const worker = registration.waiting ?? (registration.active === offered ? offered : null);
      if (!worker) throw new Error("App update is no longer available");
      await activateUpdate(worker);
      requestReload();
    };
    return { check, apply };
  }

  const ready = new Promise<Awaited<ReturnType<typeof register>>>((resolve, reject) => {
    const start = () => { void register().then(resolve, reject); };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
  });
  void ready.catch(() => {});
  return {
    check: async (): Promise<UpdateState> => navigator.onLine ? (await ready).check(true) : "offline",
    apply: async (worker: ServiceWorker) => (await ready).apply(worker),
    resumeReload,
  };
}

function activateUpdate(worker: ServiceWorker) {
  return new Promise<void>((resolve, reject) => {
    const finish = (error?: Error) => {
      window.clearTimeout(timeout);
      worker.removeEventListener("statechange", check);
      if (error) reject(error);
      else resolve();
    };
    const check = () => {
      if (worker.state === "activated") finish();
      if (worker.state === "redundant") finish(new Error("App update was replaced or failed to activate"));
    };
    const timeout = window.setTimeout(() => finish(new Error("App update timed out")), 12_000);
    worker.addEventListener("statechange", check);
    try {
      if (worker.state === "installed") worker.postMessage({ type: "SKIP_WAITING" });
      check();
    } catch (error) {
      finish(error instanceof Error ? error : new Error("App update did not start"));
    }
  });
}

function waitForInstallation(worker: ServiceWorker) {
  return new Promise<void>((resolve, reject) => {
    const settle = () => {
      if (worker.state === "installing" || worker.state === "parsed") return;
      worker.removeEventListener("statechange", settle);
      if (worker.state === "redundant") reject(new Error("App update could not be installed"));
      else resolve();
    };
    worker.addEventListener("statechange", settle);
    settle();
  });
}
