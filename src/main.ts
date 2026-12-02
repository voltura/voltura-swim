import "./style.css";
import { addDays, localClock, time } from "./availability";
import { applyPalette, isTheme, themeIds, type Theme } from "./appearance";
import { directions, findFacilities, initialFilters, type Point, type Sort } from "./directory";
import { areaPath, base, escape as e, facilityId, href, plannedVisit } from "./html";
import { icon } from "./icons";
import { languages, resolveLanguage, translate, type LanguagePreference, type Message } from "./i18n";
import { amenityKeys, type AmenityKey, type Catalog, type Facility } from "./model";
import type { SwimMap } from "./map";
import { watchForAppUpdates } from "./updates";
import { facilityCard, facilityDetail, facilityThumbnails, formattedDate, gallery, laneRows, statusText, type DetailTab, type Photo } from "./views";

type Settings = { language: LanguagePreference; mode: "system" | "light" | "dark"; theme: Theme; compact: boolean };
type InstallEvent = Event & { prompt(): Promise<void> };
const fallbackSettings: Settings = { language: "auto", mode: "system", theme: "baltic", compact: false };
const localKey = "voltura-swim-settings";
const root = document.querySelector<HTMLElement>("#app")!;
const dialog = document.querySelector<HTMLDialogElement>("#dialog")!;
const dark = matchMedia("(prefers-color-scheme: dark)");
const catalogUrl = base + "data/catalog.v1.json";
let filters = initialFilters();
const defaultSort: Sort = "availability";
let sort: Sort = defaultSort, view: "list" | "map" = "list", detailTab: DetailTab = "hours";
let settings = restoreSettings();
let locale = resolveLanguage(settings.language, navigator.languages);
let catalogue: Catalog | undefined;
let thumbnails = new Map<string, Photo>();
let loading = true, locationPending = false, locationError = false, fetchFailed = false;
let point: Point | undefined;
let map: SwimMap | undefined, mapSequence = 0;
let installEvent: InstallEvent | undefined;
let activePhoto = 0;
let restoreFocus: HTMLElement | null = null;
let returnScroll = 0, returnId = "";
let modal: "settings" | "photo" | "directions" | "update" | "" = "";
let waitingUpdate: ServiceWorker | undefined;
let deferredUpdate: ServiceWorker | undefined;
let activePhotoFacility: Facility | undefined;
let selectedFacility = facilityId();
let extraOpen = false;
let lastDetailMarkup = "";
let feedbackTimer = 0;

const t = (message: Message, values?: Record<string, string | number>) => translate(locale, message, values);
const tHtml = (message: Message) => e(t(message));
const ctx = () => ({ t, locale, now: new Date(), online: navigator.onLine });

function restoreSettings(): Settings {
  try {
    const stored = JSON.parse(localStorage.getItem(localKey) || "{}") as Partial<Settings>;
    return {
      language: stored.language && (stored.language === "auto" || Object.hasOwn(languages, stored.language)) ? stored.language : "auto",
      mode: stored.mode === "dark" || stored.mode === "light" ? stored.mode : "system",
      theme: isTheme(stored.theme) ? stored.theme : fallbackSettings.theme,
      compact: stored.compact === true,
    };
  } catch { return { ...fallbackSettings }; }
}

function applySettings() {
  locale = resolveLanguage(settings.language, navigator.languages);
  const documentRoot = document.documentElement;
  documentRoot.lang = locale;
  applyPalette(documentRoot, settings.theme, settings.mode === "system" ? dark.matches ? "dark" : "light" : settings.mode);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(documentRoot).getPropertyValue("--background").trim());
  const { dir, manifest } = appearanceAssets();
  const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  const touchIcon = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
  const appManifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  if (favicon) favicon.href = dir + "icon.svg";
  if (touchIcon) touchIcon.href = dir + "apple-touch-icon.png";
  if (appManifest && appManifest.getAttribute("href") !== manifest) {
    appManifest.href = manifest;
    installEvent = undefined;
  }
  const mark = root.querySelector<HTMLImageElement>(".brand img");
  if (mark) mark.src = dir + "icon.svg";
}

function appearanceAssets() {
  const mode = document.documentElement.dataset.mode ?? "light";
  const variant = `${settings.theme}-${mode}`;
  return variant === "baltic-light" ? { dir: base, manifest: base + "manifest.webmanifest" }
    : { dir: `${base}icons/${variant}/`, manifest: `${base}manifest-${variant}.webmanifest` };
}

function saveSettings() {
  try { localStorage.setItem(localKey, JSON.stringify(settings)); } catch {}
  applySettings();
}

function shell(content: string) {
  return `<header class="topbar"><div class="topbar-inner">
    <a class="brand" href="${base}" data-nav="home"><img src="${appearanceAssets().dir}icon.svg" width="38" height="38" alt="">Voltura Swim</a>
    <button class="settings" data-action="settings" aria-label="${tHtml("settings")}">${icon("settings", 22)}<span>${tHtml("settings")}</span></button>
  </div></header>
  <main id="main" class="page" tabindex="-1">${content}</main>
  <footer class="footer"><div><a href="https://voltura.se/" target="_blank" rel="noopener">Voltura.se</a><a href="https://ko-fi.com/voltura" target="_blank" rel="noopener">Ko-fi</a></div>
    <p id="catalogue-age">${catalogue ? e(t("updated", { date: formattedDate(catalogue.generatedAt, locale, { dateStyle: "medium", timeStyle: "short" }) })) : ""}</p>
    <button class="text-button" data-action="install">${tHtml("install")}</button></footer>
  <div id="toast" role="status" class="toast" hidden></div>`;
}

function ordinalOptions(items: [string | number, string][], active: string | number) {
  return items.map(([value, name]) => `<option value="${e(value)}"${value === active ? " selected" : ""}>${e(name)}</option>`).join("");
}

function filtersForm() {
  return `<div class="extra-filters" id="extra-filters"${extraOpen ? "" : " hidden"}>
    <div class="field-selects">
      <label>${tHtml("environment")}<select name="environment">
      ${ordinalOptions([["", t("any")], ["indoor", t("indoor")], ["outdoor", t("outdoor")]], filters.environment)}
      </select></label>
      <label>${tHtml("length")}<select name="length">${ordinalOptions([[0, t("any")], [25, "25 m"], [50, "50 m"]], filters.length)}</select></label>
      <label>${tHtml("temperature")}<select name="temperature">${ordinalOptions([[0, t("any")], ...[27, 28, 29, 30, 32].map(value => [value, `≥ ${value} °C`] as [number, string])], filters.temperature)}</select></label>
      <label>${tHtml("operator")}<select name="operator">${ordinalOptions([["", t("allOperators")], ["Stockholms stad", t("citySource")], ["Medley", "Medley"]], filters.operator)}</select></label>
    </div>
    <fieldset><legend>${tHtml("amenity")}</legend><div class="amenity-choices">
    ${amenityKeys.map(key => `<label class="choice"><input name="amenities" type="checkbox" value="${key}" ${filters.amenities.has(key) ? "checked" : ""}>${icon(key, 17)}${tHtml(key)}</label>`).join("")}</div></fieldset>
  </div>`;
}

function planner() {
  const { date, minute } = filters.plan ?? localClock(new Date());
  const today = localClock(new Date()).date;
  return `<div class="extra-filters planner" id="planner"${filters.plan ? "" : " hidden"}>
    <p class="plan-intro">${tHtml("planIntro")}</p>
    <div class="field-selects"><label>${tHtml("date")}<input type="date" name="plan-date" min="${today}" max="${addDays(today, 31)}" value="${date}" required></label>
    <label>${tHtml("arrival")}<input name="plan-time" type="time" value="${time(minute)}" required></label></div>
    <p class="muted">${tHtml("planNote")}</p></div>`;
}

function catalogueView() {
  return `<div class="directory">
    <div class="title"><h1>${tHtml("heading")}</h1><p>${tHtml("intro")}</p></div>
    <div class="offline" role="status"${navigator.onLine ? " hidden" : ""}>${icon("info", 18)} ${tHtml("offline")}</div>
    <label class="search">${icon("search", 25)}<input type="search" autocapitalize="off" autocomplete="off" id="query" placeholder="${tHtml("search")}" aria-label="${tHtml("search")}" value="${e(filters.query)}"></label>
    <div class="controls"><div class="quick-filters">
       <button class="button open-filter" data-action="open-filter" aria-pressed="${filters.open}">${icon("clock", 20)}${tHtml("openNow")}</button>
       <button class="button" data-action="filters" aria-expanded="${extraOpen}" aria-controls="extra-filters">${icon("sliders", 19)}${tHtml("filters")}<span class="filter-count" hidden></span>${icon("down", 14)}</button>
       <button class="button plan-button" data-action="plan" aria-expanded="${Boolean(filters.plan)}" aria-controls="planner">${icon("calendar", 19)}${tHtml("plan")}${icon("down", 14)}</button>
    </div><div class="view-options"><div class="tabs view-switch">
      <button data-view="list" aria-pressed="${view === "list"}">${icon("list", 20)}${tHtml("list")}</button>
      <button data-view="map" aria-pressed="${view === "map"}">${icon("map", 20)}${tHtml("map")}</button>
    </div><button class="button density-toggle" data-action="density" aria-controls="results" aria-pressed="${settings.compact}"${view === "map" ? " hidden" : ""}>${icon("compact", 17)}${tHtml("compactList")}</button></div></div>
    ${filtersForm()}
    ${planner()}
    <div id="chips" class="chips"></div>
    <div class="result-bar"><div class="result-summary"><p id="result-count" role="status"></p>
      <button class="button nearest-sort" data-action="nearest-sort" aria-pressed="${sort === "nearest"}">${icon("nearby", 17)}${tHtml("nearest")}</button>
    </div><label>${tHtml("sort")} <select id="sort">
    ${ordinalOptions([["availability", t("availability")], ["name", t("name")], ["nearest", t("nearest")], ["closing", t("closing")]], sort)}</select></label></div>
    <p id="location-state" class="muted" role="status" hidden></p>
    <div id="results"></div>
  </div>`;
}

function render() {
  const { hash } = location;
  ++mapSequence;
  map?.destroy();
  map = undefined;
  let content = catalogueView();
  const venue = catalogue?.facilities.find(facility => facility.id === selectedFacility);
  document.title = venue ? `${venue.name} · Voltura Swim` : "Voltura Swim";
  if (selectedFacility) {
    content = venue ? detailMarkup(venue)
      : `<a class="back" data-nav="home" href="${base}">${icon("back", 18)}${tHtml("back")}</a>
        <p class="empty" role="status">${tHtml(loading ? "loading" : fetchFailed ? "failed" : "unknownFacility")}</p>
        ${fetchFailed ? `<button class="button" data-action="retry">${tHtml("retry")}</button>` : ""}`;
  }
  lastDetailMarkup = selectedFacility ? content : "";
  root.innerHTML = shell(content);
  root.querySelectorAll<HTMLAnchorElement>('[data-nav="home"]').forEach(link => { link.href = base; });
  if (!selectedFacility) renderResults();
  if (selectedFacility && hash === "#notices") requestAnimationFrame(() => root.querySelector("#notices")?.scrollIntoView());
}

function selectedArea() {
  return new URLSearchParams(location.search).get("area") ?? undefined;
}

function detailMarkup(venue: Facility) {
  return facilityDetail(venue, catalogue!.facilities, detailTab, ctx(), selectedArea(), location.hash === "#notices", plannedVisit());
}

function updateDetail() {
  const venue = catalogue?.facilities.find(facility => facility.id === selectedFacility);
  const main = root.querySelector<HTMLElement>("#main");
  if (!venue || !main) return;
  const markup = detailMarkup(venue);
  if (markup === lastDetailMarkup) return;
  lastDetailMarkup = markup;
  const oldDetails = [...main.querySelectorAll("details")].map(item => item.open);
  const selection = new Map([...main.querySelectorAll<HTMLSelectElement>("[data-schedule]")].map(item => [item.dataset.schedule!, item.value]));
  const controls = [...main.querySelectorAll<HTMLElement>("a, button, summary, select")];
  const focus = controls.indexOf(document.activeElement as HTMLElement);
  const before = scrollY;
  main.innerHTML = markup;
  main.querySelectorAll("details").forEach((item, index) => {
    if (index < oldDetails.length) item.open = oldDetails[index];
  });
  main.querySelectorAll<HTMLSelectElement>("[data-schedule]").forEach(item => {
    const saved = selection.get(item.dataset.schedule!);
    if (saved && [...item.options].some(option => option.value === saved)) {
      item.value = saved;
      item.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
  if (focus >= 0) [...main.querySelectorAll<HTMLElement>("a, button, summary, select")][focus]?.focus({ preventScroll: true });
  scrollTo(0, before);
}

function syncFilters() {
  const input = root.querySelector<HTMLInputElement>("#query");
  if (!input) return;
  input.value = filters.query;
  root.querySelector('[data-action="open-filter"]')?.setAttribute("aria-pressed", String(filters.open));
  root.querySelector('[data-action="plan"]')?.setAttribute("aria-expanded", String(Boolean(filters.plan)));
  const planPanel = root.querySelector<HTMLElement>("#planner");
  if (planPanel) planPanel.hidden = !filters.plan;
  for (const select of root.querySelectorAll<HTMLSelectElement>("#extra-filters select")) {
    select.value = String(filters[select.name as "environment" | "length" | "temperature" | "operator"]);
  }
  for (const checkbox of root.querySelectorAll<HTMLInputElement>("#extra-filters input")) {
    checkbox.checked = filters.amenities.has(checkbox.value as AmenityKey);
  }
}

function renderChips() {
  const chips = root.querySelector<HTMLElement>("#chips")!;
  const badge = root.querySelector<HTMLElement>(".filter-count")!;
  const filterCount = [filters.environment, filters.length, filters.temperature, filters.operator].filter(Boolean).length + filters.amenities.size;
  badge.hidden = !filterCount;
  badge.textContent = filterCount ? new Intl.NumberFormat(locale).format(filterCount) : "";
  const items = Object.entries({
    query: filters.query.trim(), open: filters.open ? t("openNow") : "",
    environment: filters.environment ? t(filters.environment) : "",
    length: filters.length ? `${filters.length} m` : "",
    temperature: filters.temperature ? `≥ ${filters.temperature} °C` : "",
    operator: filters.operator ? filters.operator === "Medley" ? "Medley" : t("citySource") : "",
    plan: filters.plan ? `${formattedDate(filters.plan.date, locale, { day: "numeric", month: "short" })} · ${time(filters.plan.minute)}` : "",
    exclude: filters.exclude ? t("alternative") : "",
    ...Object.fromEntries([...filters.amenities].map(key => [key, t(key)])),
  }).filter(([, label]) => label);
  chips.innerHTML = items.map(([key, label]) => `<button class="chip" data-remove="${key}" aria-label="${e(t("remove", { filter: label }))}">${e(label)}${icon("close", 15)}</button>`).join("")
    + (items.length ? `<button class="text-button clear" data-action="clear">${tHtml("clear")}</button>` : "");
  chips.hidden = items.length === 0;
}

function renderResults() {
  const target = root.querySelector<HTMLElement>("#results");
  if (!target) return;
  const context = ctx();
  const { now, online } = context;
  const results = findFacilities(catalogue?.facilities ?? [], filters, sort, point, now, online);
  const count = root.querySelector<HTMLElement>("#result-count")!;
  const locationState = root.querySelector<HTMLElement>("#location-state")!;
  root.querySelector('[data-action="nearest-sort"]')?.setAttribute("aria-pressed", String(sort === "nearest"));
  const density = root.querySelector<HTMLButtonElement>('[data-action="density"]');
  if (density) {
    density.hidden = view === "map";
    density.setAttribute("aria-pressed", String(settings.compact));
  }
  if (locationError || sort === "nearest" && locationPending) {
    locationState.textContent = t(locationPending ? "locating" : "locationFailed");
    locationState.hidden = false;
  } else if (view === "list" && point && results.some(result => Number.isFinite(result.km))) {
    locationState.textContent = t("straightDistance");
    locationState.hidden = false;
  } else locationState.hidden = true;
  count.textContent = !catalogue ? "" : t(results.length === 1 ? "oneResult" : "results", { count: results.length });
  renderChips();
  if (!catalogue) {
    target.innerHTML = `<div class="empty"><p class="empty-message" role="status">${icon(loading ? "swim" : "info", 22)}${e(t(loading ? "loading" : "failed"))}</p>${loading ? "" : `<button class="button" data-action="retry">${tHtml("retry")}</button>`}</div>`;
    return;
  }
  if (view === "list" || !results.length) {
    ++mapSequence;
    map?.destroy();
    map = undefined;
    const focused = document.activeElement as HTMLElement | null;
    const focusFacility = focused?.closest<HTMLElement>("[data-facility]")?.dataset.facility;
    const focusUrl = focused instanceof HTMLAnchorElement ? focused.getAttribute("href") : null;
    const focusDirections = Boolean(focused?.dataset.directions);
    const focusFeatures = focused?.matches(".more-features summary");
    const expanded = new Set([...target.querySelectorAll(".more-features[open]")].map(item => item.closest<HTMLElement>("[data-facility]")?.dataset.facility));
    target.innerHTML = results.length
      ? `<div class="cards${settings.compact ? " compact-list" : ""}">${results.map(result => facilityCard(result, context, thumbnails, filters.amenities, settings.compact)).join("")}</div>`
      : `<div class="empty"><h2 class="empty-message">${icon("search", 22)}${tHtml("noResults")}</h2>
        <button class="button" data-action="clear">${tHtml("clear")}</button></div>`;
    for (const item of target.querySelectorAll<HTMLDetailsElement>(".more-features")) {
      if (expanded.has(item.closest<HTMLElement>("[data-facility]")?.dataset.facility)) item.open = true;
    }
    if (focusFacility) {
      const card = target.querySelector<HTMLElement>(`[data-facility="${focusFacility}"]`);
      const next = focusDirections ? card?.querySelector<HTMLElement>("[data-directions]")
        : focusFeatures ? card?.querySelector<HTMLElement>(".more-features summary")
        : [...(card?.querySelectorAll<HTMLAnchorElement>("a") ?? [])].find(link => link.getAttribute("href") === focusUrl);
      (next ?? card?.querySelector<HTMLElement>("h2 a") ?? root.querySelector<HTMLElement>("#query"))?.focus({ preventScroll: true });
    }
    return;
  }
  if (!online) {
    target.innerHTML = `<div class="empty">${tHtml("mapUnavailable")}</div>`;
    return;
  }
  if (map) {
    updateMap(map, results);
    return;
  }
  target.innerHTML = `<p class="map-error muted" hidden>${tHtml("mapUnavailable")}</p><div id="map" class="leaflet-shell" aria-label="${tHtml("mapLabel")}"></div>`;
  const container = target.querySelector<HTMLElement>("#map")!;
  const sequence = ++mapSequence;
  const onError = (failed: boolean) => { target.querySelector<HTMLElement>(".map-error")!.hidden = !failed; };
  void import("./map").then(({ createMap }) => {
    if (sequence !== mapSequence || !container.isConnected) return;
    map = createMap(container, onError);
    updateMap(map, results);
    map.resize();
  }).catch(() => { if (sequence === mapSequence && container.isConnected) onError(true); });
}

function updateMap(active: SwimMap, results: ReturnType<typeof findFacilities>) {
  const current = ctx();
  active.update(results, (id, area) => areaPath(id, area, filters.plan), t("directions"), (result, section) => {
    const status = result.sectionStatuses.get(section.id) ?? result.status;
    return { kind: status.kind, label: statusText(status, current, Boolean(filters.plan), result.facility.upcoming),
      hours: status.today.map(window => time(window.start) + "–" + time(window.end)).join(" · ") };
  });
}

function toast(key: Message) {
  const box = root.querySelector<HTMLElement>("#toast")!;
  clearTimeout(feedbackTimer);
  box.textContent = t(key);
  box.hidden = false;
  feedbackTimer = window.setTimeout(() => { box.hidden = true; }, 2500);
}

function modalContent(kind: typeof modal, title: string, content: string, closeLabel = t("close")) {
  if (!dialog.open) restoreFocus = document.activeElement as HTMLElement;
  modal = kind;
  dialog.setAttribute("aria-labelledby", "dialog-title");
  dialog.innerHTML = `<div class="dialog-frame"><div class="dialog-head"><h2 id="dialog-title">${e(title)}</h2>
    <button class="icon-button" autofocus data-action="close" aria-label="${e(closeLabel)}">${icon("close", 24)}</button></div>${content}</div>`;
  if (!dialog.open) dialog.showModal();
}

function showWaitingUpdate(fromSettings = false) {
  if ((dialog.open && !(fromSettings && modal === "settings")) || !waitingUpdate || waitingUpdate === deferredUpdate || waitingUpdate.state !== "installed") return;
  modalContent("update", t("updateReady"), `<p class="update-hint">${tHtml("updateHint")}</p>
    <div class="update-actions"><button class="button update-primary" data-action="update-now">${tHtml("updateNow")}</button>
    <button class="button" data-action="close">${tHtml("updateLater")}</button></div>`, t("updateLater"));
}

async function checkUpdates() {
  const message = dialog.querySelector<HTMLElement>("#update-check-state");
  if (!message) return;
  message.textContent = t("updateChecking");
  try {
    const result = await checkForAppUpdate?.();
    if (modal === "settings" && result === "ready") {
      deferredUpdate = undefined;
      showWaitingUpdate(true);
    } else message.textContent = t(result === "current" ? "updateCurrent" : result === "offline" ? "updateOffline" : "updateChecking");
  } catch { message.textContent = t("updateFailed"); }
}

function showSettings(showInstall = false) {
  const modes = (["system", "light", "dark"] as const).map(key => [key, t(key)] as [string, string]);
  const themes = themeIds.map(key => [key, t(key)] as [string, string]);
  const installation = `<details${showInstall ? " open" : ""}><summary>${tHtml("install")}</summary><p>${tHtml("ios")}</p><p>${tHtml("android")}</p>
    ${installEvent ? `<button class="button" data-action="native-install">${tHtml("install")}</button>` : ""}</details>`;
  modalContent("settings", t("settings"), `<div class="settings-fields">
    <label>${tHtml("language")}<select name="preference-language">${ordinalOptions([["auto", t("automatic")], ...Object.entries(languages)], settings.language)}</select></label>
    <label>${tHtml("appearance")}<select name="preference-mode">${ordinalOptions(modes, settings.mode)}</select></label>
    <label>${tHtml("theme")}<select name="preference-theme">${ordinalOptions(themes, settings.theme)}</select></label>
    ${installation}${checkForAppUpdate ? `<button class="button" data-action="check-update">${tHtml("checkUpdates")}</button><p class="muted" id="update-check-state" role="status"></p>` : ""}</div>`);
}

function showDirections(venue: Facility, area?: string) {
  const areas = area ? venue.sections.filter(section => section.id === area) : venue.sections;
  const modes: [string, string][] = [["", t("routeDefault")], ["walking", t("walking")], ["transit", t("transit")]];
  modalContent("directions", t("directions"), `<label class="direction-mode">${tHtml("travelMode")}<select name="travel-mode">${ordinalOptions(modes, "")}</select></label>
    <div class="directions-options">${areas
    .filter(section => section.location || section.address).map(section => {
      const { location, address } = section;
      return `<section><h3>${e(venue.sections.length > 1 ? t(section.environment) : venue.name)}</h3>
        ${address ? `<p>${e(address)}</p>` : ""}
        <a class="button" data-provider="apple" href="${href(directions("apple", location, address))}" target="_blank" rel="noopener">${icon("directions", 17)} Apple Maps</a>
        <a class="button" data-provider="google" href="${href(directions("google", location, address))}" target="_blank" rel="noopener">${icon("directions", 17)} Google Maps</a></section>`;
    }).join("")}</div>`);
}

function showPhoto(venue: Facility, index: number, focus?: string) {
  const items = gallery(venue);
  activePhotoFacility = venue;
  activePhoto = (index + items.length) % items.length;
  const item = items[activePhoto];
  if (!item) return;
  modalContent("photo", t("photos"), `<div class="lightbox">
    <img src="${href(item.url)}" alt="${e(item.caption || venue.name)}" referrerpolicy="no-referrer">
    <span class="photo-error" hidden>${icon("photo")}${tHtml("photoError")}</span>
    ${item.caption ? `<p lang="sv">${e(item.caption)}</p>` : ""}
    <div class="photo-links"><a href="${href(item.source)}" target="_blank" rel="noopener">${tHtml("photoBy")} · ${e(item.publisher ?? t("citySource"))}</a>
    <a href="${href(item.url)}" target="_blank" rel="noopener">${tHtml("original")}</a></div>
    ${items.length > 1 ? `<div class="photo-nav"><button class="button" data-action="photo-prev">${tHtml("previous")}</button>
       <span role="status">${activePhoto + 1} / ${items.length}</span><button class="button" data-action="photo-next">${tHtml("next")}</button></div>` : ""}
  </div>`);
  if (focus) dialog.querySelector<HTMLElement>(`[data-action="${focus}"]`)?.focus();
}

function openPage(url: string) {
  const wasHome = !selectedFacility;
  if (wasHome) returnScroll = scrollY;
  const next = new URL(url, location.href);
  if (next.href !== location.href) history.pushState({}, "", next);
  selectedFacility = facilityId();
  if (wasHome && selectedFacility) returnId = selectedFacility;
  detailTab = "hours";
  render();
  if (next.hash !== "#notices") scrollTo(0, !selectedFacility ? returnScroll : 0);
  if (selectedFacility) root.querySelector<HTMLElement>("#main")?.focus({ preventScroll: true });
  else {
    const original = returnId && root.querySelector<HTMLElement>(`[data-facility="${returnId}"] h2 a`);
    if (original) original.focus({ preventScroll: true });
    else root.querySelector<HTMLElement>("#query")?.focus({ preventScroll: true });
  }
}

function clearFilters() {
  filters = initialFilters();
  syncFilters();
  renderResults();
  root.querySelector<HTMLElement>('[data-action="filters"]')?.focus();
}

function setPlan(enabled: boolean) {
  if (!enabled) filters.plan = undefined;
  else {
    filters.open = false;
    const clock = localClock(new Date());
    const minute = Math.ceil((clock.minute + 1) / 30) * 30;
    filters.plan = { date: minute >= 1440 ? addDays(clock.date, 1) : clock.date, minute: minute % 1440 };
    const panel = root.querySelector<HTMLElement>("#planner");
    const dateField = panel?.querySelector<HTMLInputElement>('[name="plan-date"]');
    const timeField = panel?.querySelector<HTMLInputElement>('[name="plan-time"]');
    if (dateField) dateField.value = filters.plan.date;
    if (timeField) timeField.value = time(filters.plan.minute);
  }
  syncFilters();
  renderResults();
}

function useLocation() {
  locationError = false;
  const rememberFailure = () => {
    locationPending = false;
    if (sort !== "nearest") return;
    locationError = true;
    sort = defaultSort;
    const select = root.querySelector<HTMLSelectElement>("#sort");
    if (select) select.value = sort;
    renderResults();
  };
  if (!navigator.geolocation) { rememberFailure(); return; }
  locationPending = true;
  navigator.geolocation.getCurrentPosition(position => {
    point = [position.coords.latitude, position.coords.longitude];
    locationPending = false;
    renderResults();
  }, rememberFailure, { timeout: 8000, maximumAge: 60_000 });
}

function selectSort(next: Sort) {
  sort = next;
  locationError = false;
  const select = root.querySelector<HTMLSelectElement>("#sort");
  if (select) select.value = sort;
  if (sort === "nearest" && !point && !locationPending) useLocation();
  renderResults();
}

function toggleListDensity() {
  const visible = [...root.querySelectorAll<HTMLElement>("#results [data-facility]")].find(card => {
    const bounds = card.getBoundingClientRect();
    return bounds.bottom > 0 && bounds.top < innerHeight;
  });
  const offset = visible?.getBoundingClientRect().top;
  settings.compact = !settings.compact;
  saveSettings();
  renderResults();
  if (visible && offset !== undefined) {
    const next = root.querySelector<HTMLElement>(`#results [data-facility="${visible.dataset.facility}"]`);
    if (next) {
      const bounds = next.getBoundingClientRect();
      scrollBy(0, bounds.top - Math.max(offset, 1 - bounds.height));
    }
  }
}

async function share() {
  try {
    if (navigator.share) await navigator.share({ title: document.title, url: location.href });
    else {
      await navigator.clipboard.writeText(location.href);
      toast("copied");
    }
  } catch (error) {
    if (!(error instanceof DOMException) || error.name !== "AbortError") toast("shareFailed");
  }
}

document.addEventListener("click", event => {
  const clicked = (event.target as Element).closest<HTMLElement>("button, a[data-nav]");
  if (!clicked) return;
  const { nav, action, view: nextView, remove, directions: destination, tab, photo } = clicked.dataset;
  if (nav && clicked instanceof HTMLAnchorElement && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    openPage(clicked.href);
  }
  if (nextView === "list" || nextView === "map") {
    view = nextView;
    root.querySelectorAll("[data-view]").forEach(button => button.setAttribute("aria-pressed", String((button as HTMLElement).dataset.view === view)));
    renderResults();
  }
  if (remove) {
    if (remove === "open") filters.open = false;
    else if (remove === "plan") filters.plan = undefined;
    else if (remove === "exclude") filters.exclude = undefined;
    else if (remove === "query" || remove === "environment" || remove === "operator") filters[remove] = "";
    else if (remove === "length" || remove === "temperature") filters[remove] = 0;
    else filters.amenities.delete(remove as AmenityKey);
    syncFilters();
    renderResults();
    root.querySelector<HTMLElement>("#chips button, [data-action='filters']")?.focus();
  }
  const venue = catalogue?.facilities.find(item => item.id === (destination || selectedFacility));
  if (destination && venue) showDirections(venue, clicked.dataset.area);
  if (tab === "hours" || tab === "pools" || tab === "photos") {
    detailTab = tab;
    render();
    root.querySelector<HTMLElement>(`[data-tab="${tab}"]`)?.focus({ preventScroll: true });
  }
  if (photo !== undefined && venue) showPhoto(venue, Number(photo));
  if (action === "filters") {
    const panel = root.querySelector<HTMLElement>("#extra-filters")!;
    panel.hidden = !panel.hidden;
    extraOpen = !panel.hidden;
    clicked.setAttribute("aria-expanded", String(!panel.hidden));
  }
  if (action === "open-filter") {
    filters.open = !filters.open;
    if (filters.open) filters.plan = undefined;
    syncFilters();
    renderResults();
  }
  if (action === "plan") setPlan(!filters.plan);
  if (action === "density" && view === "list") toggleListDensity();
  if (action === "nearest-sort") selectSort(sort === "nearest" ? defaultSort : "nearest");
  if (action === "clear") clearFilters();
  if (action === "settings" || action === "install") showSettings(action === "install");
  if (action === "close") dialog.close();
  if (action === "check-update") void checkUpdates();
  if (action === "update-now") waitingUpdate?.postMessage({ type: "SKIP_WAITING" });
  if (action === "native-install" && installEvent) {
    void installEvent.prompt();
    installEvent = undefined;
    dialog.close();
  }
  if (action === "retry") void loadCatalogue();
  if (action === "share") void share();
  if (action === "alternative" && selectedFacility) {
    filters.query = "";
    filters.exclude = selectedFacility;
    if (!filters.plan) filters.open = true;
    openPage(base);
  }
  if (activePhotoFacility && (action === "photo-prev" || action === "photo-next")) {
    showPhoto(activePhotoFacility, activePhoto + (action === "photo-prev" ? -1 : 1), action);
  }
});

function updatePlanInputs(restoreInvalid: boolean) {
  const date = root.querySelector<HTMLInputElement>('[name="plan-date"]');
  const clock = root.querySelector<HTMLInputElement>('[name="plan-time"]');
  if (date?.checkValidity() && clock?.checkValidity() && /^\d{2}:\d{2}$/u.test(clock.value)) {
    const [hour, minute] = clock.value.split(":").map(Number);
    const value = hour * 60 + minute;
    if (filters.plan?.date !== date.value || filters.plan.minute !== value) {
      filters.plan = { date: date.value, minute: value };
      renderResults();
    }
  } else if (restoreInvalid && date && clock && filters.plan) {
    date.value = filters.plan.date;
    clock.value = time(filters.plan.minute);
  }
}

document.addEventListener("input", event => {
  const input = event.target as HTMLInputElement;
  if (input.id === "query") { filters.query = input.value; renderResults(); }
  if (input.name === "plan-date" || input.name === "plan-time") updatePlanInputs(false);
});

document.addEventListener("change", event => {
  const control = event.target as HTMLInputElement | HTMLSelectElement;
  if (control.id === "sort") {
    selectSort(control.value as Sort);
  } else if (control.name === "travel-mode" && modal === "directions") {
    for (const link of dialog.querySelectorAll<HTMLAnchorElement>("[data-provider]")) {
      const url = new URL(link.href);
      const parameter = link.dataset.provider === "apple" ? "mode" : "travelmode";
      if (control.value) url.searchParams.set(parameter, control.value);
      else url.searchParams.delete(parameter);
      link.href = url.href;
    }
  } else if (control.name === "plan-date" || control.name === "plan-time") {
    updatePlanInputs(true);
  } else if (control.name === "operator") { filters.operator = control.value; renderResults(); }
  else if (control.name === "environment") { filters.environment = control.value as typeof filters.environment; renderResults(); }
  else if (control.name === "length" || control.name === "temperature") { filters[control.name] = Number(control.value); renderResults(); }
  else if (control.name === "amenities" && control instanceof HTMLInputElement) {
    if (control.checked) filters.amenities.add(control.value as AmenityKey);
    else filters.amenities.delete(control.value as AmenityKey);
    renderResults();
  } else if (control.name.startsWith("preference-")) {
    if (control.name === "preference-language") settings.language = control.value as LanguagePreference;
    if (control.name === "preference-mode") settings.mode = control.value as Settings["mode"];
    if (control.name === "preference-theme" && isTheme(control.value)) settings.theme = control.value;
    saveSettings();
    if (control.name === "preference-language") {
      render();
      restoreFocus = root.querySelector<HTMLElement>('[data-action="settings"]');
      showSettings();
      dialog.querySelector<HTMLElement>(`[name="${control.name}"]`)?.focus();
    }
  } else if (control.dataset.schedule) {
    const [sectionId, index] = control.dataset.schedule.split(":");
    const venue = catalogue?.facilities.find(item => item.id === selectedFacility);
    const data = venue?.sections.find(section => section.id === sectionId)?.schedules[Number(index)];
    const output = root.querySelector<HTMLElement>(`[data-windows="${control.dataset.schedule}"]`);
    if (data?.windows && output) output.innerHTML = laneRows(control.value, data.windows, t);
  }
});

document.addEventListener("error", event => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;
  const fallback = img.nextElementSibling;
  if (fallback instanceof HTMLElement && (fallback.classList.contains("photo-error") || fallback.classList.contains("thumb-fallback"))) {
    img.hidden = true;
    fallback.hidden = false;
  }
}, true);

dialog.addEventListener("close", () => {
  if (modal === "update") deferredUpdate = waitingUpdate;
  modal = "";
  activePhotoFacility = undefined;
  restoreFocus?.focus();
  showWaitingUpdate();
});
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("keydown", event => {
  if (modal === "photo" && activePhotoFacility && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
    event.preventDefault();
    showPhoto(activePhotoFacility, activePhoto + (event.key === "ArrowLeft" ? -1 : 1), event.key === "ArrowLeft" ? "photo-prev" : "photo-next");
  }
});

window.addEventListener("popstate", () => {
  selectedFacility = facilityId();
  detailTab = "hours";
  render();
  if (!selectedFacility) scrollTo(0, returnScroll);
});
window.addEventListener("online", () => { render(); void loadCatalogue(false); });
window.addEventListener("offline", () => render());
window.addEventListener("beforeinstallprompt", event => { event.preventDefault(); installEvent = event as InstallEvent; });
dark.addEventListener("change", applySettings);

async function loadCatalogue(showBusy = true) {
  if (showBusy) { loading = true; if (!catalogue) render(); }
  try {
    const response = await fetch(catalogUrl, { cache: "no-cache" });
    if (!response.ok) throw new Error("Catalogue request failed");
    const data = await response.json() as Catalog;
    if (data.version !== 1 || !Array.isArray(data.facilities) || !Number.isFinite(Date.parse(data.generatedAt))) {
      throw new Error("Catalogue format changed");
    }
    const first = !catalogue;
    const changed = catalogue?.generatedAt !== data.generatedAt;
    catalogue = data;
    if (changed) thumbnails = facilityThumbnails(data.facilities);
    fetchFailed = false;
    if (first) render();
    else if (changed) {
      const age = root.querySelector<HTMLElement>("#catalogue-age");
      if (age) age.textContent = t("updated", { date: formattedDate(data.generatedAt, locale, { dateStyle: "medium", timeStyle: "short" }) });
      if (selectedFacility) updateDetail();
      else renderResults();
    }
  } catch {
    fetchFailed = true;
    if (!catalogue) { loading = false; render(); }
  } finally { loading = false; }
}

applySettings();
render();
void loadCatalogue(false);
window.setInterval(() => {
  if (document.visibilityState !== "visible") return;
  if (selectedFacility) updateDetail();
  else renderResults();
}, 60_000);
window.setInterval(() => { if (document.visibilityState === "visible") void loadCatalogue(false); }, 5 * 60_000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") void loadCatalogue(false); });
const checkForAppUpdate = watchForAppUpdates(base + "sw.js", worker => {
  waitingUpdate = worker;
  showWaitingUpdate(dialog.querySelector("#update-check-state")?.textContent === t("updateChecking"));
});
