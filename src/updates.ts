export function watchForAppUpdates(path: string, onReady: (worker: ServiceWorker) => void) {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  type UpdateState = "ready" | "current" | "checking" | "offline";
  const workers = navigator.serviceWorker;
  let controller = workers.controller;
  let reloading = false;
  workers.addEventListener("controllerchange", () => {
    const previous = controller;
    controller = workers.controller;
    if (previous && controller && previous !== controller && !reloading) {
      reloading = true;
      location.reload();
    }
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
    return check;
  }

  const ready = new Promise<(force?: boolean) => Promise<UpdateState>>((resolve, reject) => {
    const start = () => { void register().then(resolve, reject); };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
  });
  void ready.catch(() => {});
  return async () => navigator.onLine ? (await ready)(true) : "offline";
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
