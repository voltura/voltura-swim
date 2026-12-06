export function watchForAppUpdates(path: string, onReady: (worker: ServiceWorker) => void, canReload = () => true) {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  type UpdateState = "ready" | "current" | "checking" | "offline";
  const workers = navigator.serviceWorker;
  const revision = document.querySelector<HTMLMetaElement>('meta[name="voltura-swim-revision"]')?.content;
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
    let offered: { worker: ServiceWorker; available: Promise<boolean> } | undefined;
    let installing: ServiceWorker | null = null;
    let lastCheck = -Infinity;
    let pending: Promise<UpdateState> | undefined;
    const announce = () => {
      const { waiting } = registration;
      if (!registration.active || !waiting) return false;
      if (offered?.worker !== waiting) {
        const available = (async () => {
          const waitingRevision = revision ? await readWorkerRevision(waiting) : undefined;
          if (registration.waiting !== waiting) return false;
          if (revision && revision === waitingRevision) {
            // A hard reload already opened this release. Bring its offline worker along.
            void activateUpdate(waiting).catch(() => {});
            return false;
          }
          onReady(waiting);
          return true;
        })();
        offered = { worker: waiting, available };
      }
      return offered.available;
    };
    const trackInstallation = () => {
      if (installing !== registration.installing) {
        installing?.removeEventListener("statechange", announce);
        installing = registration.installing;
        installing?.addEventListener("statechange", announce);
      }
      return announce();
    };
    const check = async (force = false): Promise<UpdateState> => {
      if (await trackInstallation()) return "ready";
      if (!navigator.onLine) return "offline";
      if (pending) return pending;
      if (!force && performance.now() - lastCheck < 10_000) return "checking";
      lastCheck = performance.now();
      pending = (async () => {
        if (!registration.installing) await registration.update();
        const worker = registration.installing;
        if (worker) await waitForInstallation(worker);
        if (await trackInstallation()) return "ready";
        return registration.installing ? "checking" : "current";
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
      await activateUpdate(worker, registration.active);
      requestReload();
    };
    return { check, apply };
  }

  // The app module already has its DOM. A slow external photo should not delay registration.
  const ready = register();
  void ready.catch(() => {});
  return {
    check: async (): Promise<UpdateState> => navigator.onLine ? (await ready).check(true) : "offline",
    apply: async (worker: ServiceWorker) => (await ready).apply(worker),
    resumeReload,
  };
}

function readWorkerRevision(worker: ServiceWorker) {
  return new Promise<string | undefined>(resolve => {
    const channel = new MessageChannel();
    const finish = (revision?: string) => {
      window.clearTimeout(timeout);
      channel.port1.close();
      resolve(revision);
    };
    // Older workers lack this message. Continue to offer their updates as usual.
    const timeout = window.setTimeout(finish, 1_500);
    channel.port1.onmessage = event => finish(typeof event.data === "string" ? event.data : undefined);
    try { worker.postMessage({ type: "GET_APP_REVISION" }, [channel.port2]); }
    catch { channel.port2.close(); finish(); }
  });
}

function activateUpdate(worker: ServiceWorker, outgoing?: ServiceWorker | null) {
  return new Promise<void>((resolve, reject) => {
    const finish = (error?: Error) => {
      worker.removeEventListener("statechange", check);
      if (error) reject(error);
      else resolve();
    };
    const check = () => {
      if (worker.state === "activated") finish();
      if (worker.state === "redundant") finish(new Error("App update was replaced or failed to activate"));
    };
    worker.addEventListener("statechange", check);
    try {
      if (worker.state === "installed") {
        try { outgoing?.postMessage({ type: "FINISH_APP_REQUESTS" }); }
        catch { /* The outgoing worker may already be gone. */ }
        worker.postMessage({ type: "SKIP_WAITING" });
      }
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
