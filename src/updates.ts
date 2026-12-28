export function watchForAppUpdates(path: string, onReady: (worker: ServiceWorker) => void, canReload = () => true) {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  type UpdateState = "ready" | "applying" | "current" | "checking" | "offline";
  let workers: ServiceWorkerContainer;
  try { workers = navigator.serviceWorker; }
  catch { return; } // Some privacy settings expose the property but deny access.
  if (!workers) return;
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
  const revisions = new WeakMap<ServiceWorker, Promise<string | undefined>>();
  const activationListeners = new WeakMap<ServiceWorker, { failed?: () => void }>();
  const reloadAfterActivation = (worker: ServiceWorker, failed?: () => void) => {
    if (worker.state === "activated") {
      requestReload();
      return;
    }
    const existing = activationListeners.get(worker);
    if (existing) {
      if (failed) existing.failed = failed;
      return;
    }
    const listener = { failed };
    const check = () => {
      if (worker.state !== "activated" && worker.state !== "redundant") return;
      worker.removeEventListener("statechange", check);
      activationListeners.delete(worker);
      if (worker.state === "activated") requestReload();
      else if (!reloadPending) listener.failed?.();
    };
    activationListeners.set(worker, listener);
    worker.addEventListener("statechange", check);
    check();
  };
  workers.addEventListener("controllerchange", () => {
    const next = workers.controller;
    if (!next) return;
    const changed = controller && controller !== next;
    controller = next;
    if (!changed) return;
    const inspection = revisions.get(next);
    if (!inspection) reloadAfterActivation(next);
    else {
      // Another tab can activate this worker before its version reply arrives.
      void inspection.then(value => {
        if (next === workers.controller && value !== revision) reloadAfterActivation(next);
      });
    }
  });

  async function register() {
    const registration = await workers.register(path, { updateViaCache: "none" });
    let offered: { worker: ServiceWorker; available: Promise<boolean> } | undefined;
    let installing: ServiceWorker | null = null;
    let lastCheck = -Infinity;
    let pending: Promise<UpdateState> | undefined;
    const announce = () => {
      const { waiting } = registration;
      if (!registration.active || waiting?.state !== "installed") return false;
      if (offered?.worker !== waiting) {
        const available = (async () => {
          const inspection = revision ? readWorkerRevision(waiting) : undefined;
          if (inspection) revisions.set(waiting, inspection);
          const waitingRevision = inspection ? await inspection : undefined;
          if (registration.waiting !== waiting || waiting.state !== "installed") return false;
          if (revision && revision === waitingRevision) {
            // A hard reload already opened this release. Bring its offline worker along.
            try { requestActivation(waiting, registration.active); }
            catch {
              if (offered?.worker === waiting) offered = undefined;
            }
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
      if (reloading) return "applying";
      if (force && reloadPending && registration.active?.state === "activated") {
        onReady(registration.active);
        return "ready";
      }
      if (registration.active?.state === "activating") return "applying";
      if (!navigator.onLine) return "offline";
      if (pending) return pending;
      if (!force && performance.now() - lastCheck < 10_000) return "checking";
      lastCheck = performance.now();
      pending = (async () => {
        if (!registration.installing) await registration.update();
        const worker = registration.installing;
        if (worker) await waitForInstallation(worker);
        if (await trackInstallation()) return "ready";
        if (registration.active?.state === "activating") return "applying";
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
    const apply = (offered: ServiceWorker, failed?: () => void) => {
      const { waiting, active } = registration;
      const worker = waiting ?? (active === offered || reloadPending ? active : null);
      if (!worker) throw new Error("App update is no longer available");
      requestActivation(worker, active);
      reloadAfterActivation(worker, failed);
    };
    return { check, apply };
  }

  // The app module already has its DOM. A slow external photo should not delay registration.
  let ready: ReturnType<typeof register> | undefined;
  const registration = () => {
    if (!ready) {
      ready = register();
      void ready.catch(() => { ready = undefined; });
    }
    return ready;
  };
  void registration();
  const retryRegistration = () => { if (!ready && navigator.onLine) void registration(); };
  window.addEventListener("online", retryRegistration);
  window.addEventListener("focus", retryRegistration);
  return {
    check: async (): Promise<UpdateState> => !ready && !navigator.onLine ? "offline" : (await registration()).check(true),
    apply: async (worker: ServiceWorker, failed?: () => void) => (await registration()).apply(worker, failed),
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

function requestActivation(worker: ServiceWorker, outgoing?: ServiceWorker | null) {
  if (worker.state === "activated" || worker.state === "activating") return;
  if (worker.state !== "installed") throw new Error("App update is no longer available");
  try { outgoing?.postMessage({ type: "FINISH_APP_REQUESTS" }); }
  catch { /* The outgoing worker may already be gone. */ }
  worker.postMessage({ type: "SKIP_WAITING" });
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
