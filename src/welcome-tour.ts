import "./welcome-tour.css";
import { bindFavoriteReorder } from "./favorite-order";
import { escape as e } from "./html";
import { icon } from "./icons";
import type { Language } from "./i18n";
import { tourCopy } from "./tour-copy";
import { welcomeSeenKey } from "./tour-menu";

const steps = [
  { id: "settings", target: '[data-action="settings"]' },
  { id: "filters", target: '[data-action="filters"]' },
  { id: "map", target: '[data-view="map"]' },
  { id: "details", target: ".detail-tabs" },
  { id: "rating", target: ".rating-trigger" },
  { id: "favorite", target: '#results [data-facility] [data-action="favorite"]' },
  { id: "reorder", target: "" },
] as const;

export function showWelcomeTour({ app, locale, replay, renderPage, onClose }: {
  app: HTMLElement; locale: Language; replay: boolean; renderPage: (sample: boolean) => string; onClose: () => void;
}) {
  const copy = tourCopy(locale);
  const originalFocus = document.activeElement;
  const originalScroll = { top: scrollY, left: scrollX };
  const surface = document.createElement("div");
  surface.id = app.id;
  surface.inert = true;
  const dialog = document.createElement("dialog");
  dialog.className = "welcome-tour";
  dialog.lang = locale;
  dialog.setAttribute("aria-labelledby", "welcome-tour-title");
  dialog.setAttribute("aria-describedby", "welcome-tour-body");
  document.body.append(dialog);
  const listeners = new AbortController();
  const { signal } = listeners;
  let step = -1;
  let showingSample: boolean | undefined;
  let cancelReorder: (() => void) | undefined;
  let frame = 0;

  const target = () => {
    const selector = steps[step]?.target;
    return selector ? surface.querySelector<HTMLElement>(selector) : null;
  };
  const position = () => {
    const rect = target()?.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    const height = document.documentElement.clientHeight;
    const above = rect ? rect.top - 28 : 0;
    const below = rect ? height - rect.bottom - 28 : 0;
    const visible = rect && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < height
      && rect.right > 0 && rect.left < width && Math.max(above, below) >= 80;
    dialog.classList.toggle("tour-anchored", Boolean(visible));
    if (!rect || !visible) {
      dialog.style.removeProperty("--tour-room");
      return;
    }

    // Leave the highlighted control exposed even on a short landscape screen.
    dialog.style.setProperty("--tour-room", `${Math.floor(Math.max(above, below)) - 2}px`);
    const bubble = dialog.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const left = Math.max(12, Math.min(center - bubble.width / 2, width - bubble.width - 12));
    const useBelow = below >= bubble.height || below >= above;
    const top = useBelow ? rect.bottom + 16 : rect.top - bubble.height - 16;
    dialog.classList.toggle("tour-below", useBelow);
    dialog.style.setProperty("--tour-left", `${left}px`);
    dialog.style.setProperty("--tour-top", `${top}px`);
    dialog.style.setProperty("--tour-arrow", `${Math.max(14, Math.min(center - left, bubble.width - 14))}px`);
    const spotlight = dialog.querySelector<HTMLElement>(".tour-spotlight")!;
    const spotLeft = Math.max(2, rect.left - 5);
    const spotTop = Math.max(2, rect.top - 5);
    Object.assign(spotlight.style, {
      left: `${spotLeft}px`, top: `${spotTop}px`,
      width: `${Math.min(width - 2, rect.right + 5) - spotLeft}px`,
      height: `${Math.min(height - 2, rect.bottom + 5) - spotTop}px`,
    });
  };
  const schedulePosition = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(position);
  };
  const observer = new ResizeObserver(schedulePosition);
  observer.observe(surface);
  window.addEventListener("scroll", schedulePosition, { signal, passive: true });
  function revealTarget() {
    const control = target();
    if (control) {
      control.scrollIntoView({ block: "center", behavior: "instant" });
      const rect = control.getBoundingClientRect();
      if (Math.max(rect.top, document.documentElement.clientHeight - rect.bottom) < dialog.querySelector(".tour-card")!.scrollHeight + 30) {
        control.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
    position();
    schedulePosition();
  }
  window.addEventListener("resize", revealTarget, { signal });

  const markSeen = () => {
    try { localStorage.setItem(welcomeSeenKey, "1"); } catch {}
  };
  const finish = () => {
    markSeen();
    cancelReorder?.();
    observer.disconnect();
    listeners.abort();
    cancelAnimationFrame(frame);
    if (surface.isConnected) surface.replaceWith(app);
    dialog.close();
    dialog.remove();
    scrollTo({ ...originalScroll, behavior: "instant" });
    const restore = originalFocus instanceof HTMLElement && app.contains(originalFocus) ? originalFocus
      : app.querySelector<HTMLElement>(replay ? '[data-action="settings"]' : "#directory-heading") ?? app.querySelector<HTMLElement>("#main");
    restore?.focus({ preventScroll: true });
    onClose();
  };

  function showStep(index: number) {
    const current = steps[index];
    if (!current) return;
    cancelReorder?.();
    cancelReorder = undefined;
    const sample = current.id === "details" || current.id === "rating";
    if (showingSample !== sample) {
      surface.innerHTML = renderPage(sample);
      if (!surface.isConnected) app.replaceWith(surface);
      showingSample = sample;
    }
    step = index;
    const { title, body } = copy.steps[current.id];
    const names = ["Arena Skövde", "Eriksdalsbadet"];
    const demo = current.id === "reorder" ? `<div class="tour-demo"><p>${e(copy.demo)}</p>
      <div class="tour-demo-list">${names.map((name, i) => `<div class="tour-demo-row" data-facility="${i}">
        <button type="button" class="icon-button favorite-grip" aria-label="${e(copy.move(name))}" aria-keyshortcuts="ArrowUp ArrowDown">${icon("grip", 19)}</button>
        <span>${e(name)}</span>${icon("heart", 16)}</div>`).join("")}</div></div>` : "";
    dialog.innerHTML = `<div class="tour-spotlight" aria-hidden="true"></div><div class="tour-card">
      <div class="tour-step-header"><span>${e(copy.progress(index + 1, steps.length))}</span>
        <button type="button" class="text-button" data-tour="exit">${e(copy.exit)}</button></div>
      <h2 id="welcome-tour-title" tabindex="-1">${e(title)}</h2>
      <p id="welcome-tour-body">${e(body)}</p>
      ${index === 0 ? `<p class="tour-hint">${e(copy.hint)}</p>` : ""}${demo}
      <div class="tour-actions">
        ${index ? `<button type="button" class="button subtle" data-tour="back">${e(copy.back)}</button>` : ""}
        <button type="button" class="button update-primary" data-tour="next">${e(index === steps.length - 1 ? copy.finish : copy.next)}</button>
      </div></div>`;
    const list = dialog.querySelector<HTMLElement>(".tour-demo-list");
    if (list) {
      const rows = new Map([...list.querySelectorAll<HTMLElement>("[data-facility]")].map(row => [row.dataset.facility!, row]));
      cancelReorder = bindFavoriteReorder(list, ids => {
        const focused = document.activeElement;
        list.append(...ids.map(id => rows.get(id)!));
        if (focused instanceof HTMLElement && list.contains(focused)) focused.focus({ preventScroll: true });
      }, dialog);
    }
    dialog.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    revealTarget();
  }

  dialog.addEventListener("cancel", event => { event.preventDefault(); finish(); });
  dialog.addEventListener("click", event => {
    const action = (event.target as Element).closest<HTMLElement>("[data-tour]")?.dataset.tour;
    if (action === "start") { markSeen(); showStep(0); }
    if (action === "back") showStep(step - 1);
    if (action === "next") {
      if (step === steps.length - 1) finish();
      else showStep(step + 1);
    }
    if (action === "exit") finish();
  });
  dialog.innerHTML = `<div class="tour-card tour-welcome">
    <span class="tour-logo" aria-hidden="true">${icon("swim", 26)}</span>
    <h2 id="welcome-tour-title">${e(copy.welcome)}</h2>
    <div id="welcome-tour-body"><p>${e(copy.invitation)}</p><p class="tour-hint">${e(copy.hint)}</p></div>
    <div class="tour-actions">
      <button type="button" class="button subtle" data-tour="exit">${e(copy.skip)}</button>
      <button type="button" class="button update-primary" data-tour="start" autofocus>${e(copy.start)}</button>
    </div></div>`;
  dialog.showModal();
  if (replay) { markSeen(); showStep(0); }
  return finish;
}
