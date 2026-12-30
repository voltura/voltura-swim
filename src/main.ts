import { statisticsView, showStatistics, isStatistics } from "./nordic-statistics";
import { activeMarket, availableMarkets, isMarket, isMarketChooser, localizedMarketName, publishedMarkets, marketChooser, marketFlag, marketHome, marketInfo, marketLanguage, marketRoute, markets, preferredMarket, saveMarketPreference } from "./markets";
import { locateMarket, marketChooserView, snapshotMarketCount, updateMarketCounts, updateMarketLocationStatus, type MarketLocationStatus } from "./market-chooser";
import { homeFallback, syncPageMetadata } from "./page-metadata";
import { catalogueIntro } from "./market-translations";
import { alternativeRegionRoutes } from "./market-geography";
import { addDays, lengthFilters, localClock, planDateCount, skippedHour, swimDurations, temperatureFilters, time } from "./availability";
import { detailedTimetable } from "./status-timetable";
import { applyPalette, defaultTheme, isTheme, themeIds, themeSwatchStyle, type Theme } from "./appearance";
import appleMapsIcon from "./assets/apple-maps.svg";
import googleMapsIcon from "./assets/google-maps.svg";
import { firstVisibleCard, observeCardWindow } from "./card-window";
import { updateCountyMapTooltips } from "./county-map";
import { coveragePage, coveragePath, coverageSortOptions, coverageView, featuredCityNavigation, guideDirectoryScope, listedAreasParam, readCoverageSort, readDirectoryArea, saveCoverageSort } from "./coverage-view";
import { directionDestinations, directions, findFacilities, foldSearchText, initialFilters, radiusOptions, type Filters, type Sort } from "./directory";
import { directoryRecovery } from "./directory-recovery";
import { bindFavoriteReorder } from "./favorite-order";
import { countyForMunicipality, counties, countyName, refreshRegions, facilityPageTitle, municipalities, municipalityAlias, municipalityCode, municipalityForPath, municipalityName, municipalityPagePath } from "./geography";
import { imageCredits, loadingSpas, municipalityGuideTitle, spaCountLabel, spaGuideText } from "./guide-copy";
import { base, browseAreaParam, escape as e, facilityId, filteredResultsHash, href, httpsUrl, isArmsCreditsPage, ordinalOptions, pagePath, plannedVisit, poolMapPath, routedPath } from "./html";
import { icon } from "./icons";
import { languages, resolveLanguage, translate, type Language, type LanguagePreference, type Message } from "./i18n";
import { acquireLocation, browserLocation, locationRefreshAge, refineLocation, type LocationFix, type Point } from "./location";
import { updateLocationStatus } from "./location-status";
import { amenityKeys, normalizeCatalogueTemperatures, type AmenityKey, type Catalog, type Facility } from "./model";
import { liveCatalogue, offlineCatalogue, type InitialCatalogue } from "./live-catalogue";
import { arrivingFromMapLink, rememberMapNavigation, revealMapSurface } from "./map-scroll";
import type { SwimMap } from "./map";
import { installMunicipalityHighlight } from "./municipality-map";
import { operatorLogo } from "./operator-branding";
import { formatLengths, installGuidance, isAppleMobile, languageFlags, settingsPreferenceKey, type DistanceUnits } from "./preferences";
import { installPointerLight } from "./pointer-light";
import { stockholmGuideText } from "./stockholm-50m-translations";
import { longCourseOfficialLinks, stockholmLongCourseNote, stockholmLongCoursePath } from "./stockholm-long-course";
import { spaCountyForPath, spaFacilities, spaPagePath, spaRegionIndexPath } from "./spa-guides";
import { privacyNotice } from "./privacy-copy";
import { fetchPoolRatings, ratingStorageChange, myPoolRating, savePoolRating, type PoolRatings } from "./ratings";
import { loadCataloguePhrases, localizedPoolLabel, localizedSource } from "./catalogue-localization";
import { refreshSourceText, toggleSourceOriginal } from "./source-text";
import { replayTourLabel } from "./tour-menu";
import { installTooltips } from "./tooltips";
import { watchForAppUpdates } from "./updates";
import { backToTopButton, cardThumbnail, coverageLocationButton, facilityCard, facilityCardRoute, facilityDetail, formattedDate, laneRows, mapAvailabilitySummary, type DetailTab, type ViewContext } from "./views";
import { facilityThumbnails, gallery, galleryIdentity, photoAttribution, type Photo } from "./photos";
import { createVenueWarmup, type VenueWarmupPlan } from "./venue-warmup";

const travelModes = [["", "routeDefault", "directions"], ["driving", "driving", "car"], ["transit", "transit", "train"],
  ["walking", "walking", "walking"], ["cycling", "cycling", "bicycle"]] as const;
type TravelMode = (typeof travelModes)[number][0];
type Settings = { language: LanguagePreference; mode: "system" | "light" | "dark"; theme: Theme; uiWeight: "default" | "light"; compact: boolean;
  units: DistanceUnits; pointerLight: boolean; travelMode: TravelMode; tabsOnDemand: boolean };
type InstallEvent = Event & { prompt(): Promise<void> };
type DetailHistory = { returnGuide?: string; detailLanguage?: Language; detailTab?: DetailTab };
type DirectoryPicker = "operator" | "county" | "municipality";
const directoryPickerWords = {
  operator: { all: "allOperators", search: "searchOperators" },
  county: { all: "allCounties", search: "searchCounties" },
  municipality: { all: "allMunicipalities", search: "searchMunicipalities" },
} satisfies Record<DirectoryPicker, { all: Message; search: Message }>;
function detailHistory(): DetailHistory {
  const saved = history.state as DetailHistory | null;
  let returnGuide: string | undefined;
  if (typeof saved?.returnGuide === "string") {
    try {
      const url = new URL(saved.returnGuide);
      if (url.origin === location.origin && url.pathname.startsWith(base) && marketRoute(url.pathname).market === activeMarket) {
        returnGuide = url.href;
      }
    } catch { /* Older history can contain incomplete guide URLs. */ }
  }
  const detailLanguage = typeof saved?.detailLanguage === "string" && Object.hasOwn(languages, saved.detailLanguage)
    ? saved.detailLanguage : undefined;
  return { returnGuide, detailLanguage, detailTab: saved?.detailTab };
}
const isDetailTab = (tab: unknown): tab is DetailTab =>
  tab === "hours" || tab === "pools" || tab === "photos" || tab === "classes" || tab === "map";
function savedDetailTab(): DetailTab {
  const tab = detailHistory()?.detailTab;
  return isDetailTab(tab) ? tab : "hours";
}
const fallbackSettings: Settings = {
  language: "auto", mode: "system", theme: defaultTheme, uiWeight: "default", compact: false, units: "metric", pointerLight: true, travelMode: "", tabsOnDemand: false,
};
const languageChoices: LanguagePreference[] = ["auto", ...Object.keys(languages) as Language[]];
const favoritesKey = "voltura-swim-favorites";
const favoritesCollapsedKey = "voltura-swim-favorites-collapsed";
const directoryFiltersKey = "voltura-swim-directory-filters" + (activeMarket === "se" ? "" : ":" + activeMarket);
const locationUseKey = "voltura-swim-location-use";
const expandedListKey = "voltura-swim-expanded-list";
const root = document.querySelector<HTMLElement>("#app")!;
const publishedPage = readPublishedPage();
function readPublishedPage() {
  const page = !homeFallback && root.querySelector<HTMLElement>("[data-published-page]");
  if (page) return { path: routedPath(), language: document.documentElement.lang,
    heading: page.querySelector("h1")?.textContent, content: page.innerHTML,
    hasDaySpas: Boolean(page.querySelector('a[href$="/spas/"]')),
    listingCount: page.querySelector(":scope > ul, #municipality-results > ul")?.childElementCount };
}

function currentPublishedPage() {
  if (publishedPage && publishedPage.path === routedPath() && marketRoute(location.pathname).market === activeMarket) {
    return publishedPage;
  }
}

let regionRoutes = alternativeRegionRoutes(activeMarket);
function currentRegion(code?: string) {
  const destinations = code && regionRoutes.get(code);
  return destinations && destinations.length === 1 ? destinations[0] : code;
}

function restoreRegionalLink() {
  if (!regionRoutes.size) return;
  const url = new URL(location.href);
  const route = /^(regions|spas)\/(\d+)\/$/u.exec(routedPath());
  if (route && currentRegion(route[2]) !== route[2]) {
    url.pathname = pagePath(`${route[1]}/${currentRegion(route[2])}/`);
  }
  const county = url.searchParams.get("county");
  const region = currentRegion(county ?? undefined);
  if (region && region !== county) url.searchParams.set("county", region);
  if (url.href !== location.href) history.replaceState(history.state, "", url);
}
restoreRegionalLink();

function refreshRegionalGuide() {
  if (!refreshRegions()) return;
  regionRoutes = alternativeRegionRoutes(activeMarket);
  restoreRegionalLink();
  filters.county = currentRegion(filters.county) ?? "";
  refreshDirectoryPicker();
  syncPageLinks();
  render();
}

let jumpToFilteredResults = location.hash === filteredResultsHash;
const dialog = document.querySelector<HTMLDialogElement>("#dialog")!;
const dark = matchMedia("(prefers-color-scheme: dark)");
let release = "", retryTimer = 0, retryCount = 0;
const trialCatalogue = activeMarket !== "se" && (import.meta.env.DEV || !publishedMarkets.includes(activeMarket));
const reportUrl = "https://voltura.se/swim/swim-report.php";
const correctionMaxLength = 1000;
const defaultSort: Sort = "availability";
const openingFilterOptions = [true, 60, 90, 120, false] as const satisfies readonly Filters["open"][];
const usesDistanceSort = (value?: Sort): value is "nearest" | "nearest-open" =>
  value === "nearest" || value === "nearest-open";
const savedDirectory = restoreDirectoryState();
let filters = savedDirectory.filters;
const mapPreview = import.meta.env.DEV ? new URLSearchParams(location.search).get("mapPreview") : null;
const forceWelcome = import.meta.env.DEV && new URLSearchParams(location.search).get("tourPreview") === "replay";
const isPoolMap = (path: string) => routedPath(path) === poolMapPath;
const isGuideMap = () => guideDirectoryScope() && new URLSearchParams(location.search).get("view") === "map";
let sortPreference = savedDirectory.sortPreference;
let sort: Sort = usesDistanceSort(sortPreference) ? defaultSort : sortPreference ?? defaultSort;
let view: "list" | "map" = isPoolMap(location.pathname) || isGuideMap() || mapPreview === "clusters" || mapPreview === "pins" ? "map" : "list";
let guideOperator = "";
let detailTab = savedDetailTab();
let settings = restoreSettings();
const venueWarmup = createVenueWarmup();
let warmupVenue: Facility | undefined, warmupPlan: VenueWarmupPlan | undefined;
let marketLocationStatus: MarketLocationStatus = "idle";
let marketLookup: AbortController | undefined;
const setPointerLightEnabled = installPointerLight();
let favorites = restoreFavorites();
let favoritesCollapsed = restoreFavoritesCollapsed();
let cancelFavoriteReorder: (() => void) | undefined;
const preferredLanguage = () => resolveLanguage(settings.language, navigator.languages);
function pageLanguage(): Language {
  if (isMarketChooser()) return preferredLanguage();
  const routeLanguage = marketLanguage(marketRoute(location.pathname).path, activeMarket);
  if (routeLanguage) return routeLanguage;
  const detailLanguage = facilityId() && detailHistory()?.detailLanguage;
  if (detailLanguage) return detailLanguage;
  const preferred = preferredLanguage();
  if (activeMarket === "se" && preferred === "sv" && (guideDirectoryScope() || routedPath() === spaRegionIndexPath())) return "en";
  return preferred;
}
let locale = pageLanguage();
let catalogue: Catalog | undefined;
let fetchingCatalogue = false;
let ratings: PoolRatings = new Map();
let unreadableRatings = new Set<string>();
let ratingsChecked = 0, ratingsLoading = false, ratingsFailed = trialCatalogue;
const savingRatings = new Set<string>();
let ratingRevision = 0;
let ratingsNeedRevalidation = false;
let thumbnails = new Map<string, Photo>();
let loading = true, locationPending = false, locationError = false, fetchFailed = false;
let locationFix: LocationFix | undefined;
let locationRequest = 0;
let stopLocationAcquisition: (() => void) | undefined;
let stopLocationRefinement: (() => void) | undefined;
let locationPermission: PermissionStatus | undefined;
let locationPermissionChecked = false;
let locationRestoreAttempted = false;
let map: SwimMap | undefined, mapSequence = 0;
let revealMapOnMount = arrivingFromMapLink();
let installEvent: InstallEvent | undefined;
let installedHere = false;
let activePhoto = 0;
let photoSwipeStart: Touch | undefined;
let restoreFocus: HTMLElement | null = null;
let returnScroll = 0, returnId = "";
let returnListPosition: ExpandedListState | undefined;
let returnMap: { viewport: ReturnType<SwimMap["viewport"]>; filterKey: string; section?: string } | undefined;
let modal: "settings" | "language" | "directory-picker" | "privacy" | "settings-privacy" | "settings-credits" | "photo" | "directions" | "update" | "report" | "filter-help" | "spa-visit-info" | "directory-info" | "" = "";
let waitingUpdate: ServiceWorker | undefined;
let deferredUpdate: ServiceWorker | undefined;
let checkingForAppUpdate = false;
let tourOffered = false;
let tourOpen: { button?: Element | null; close?: () => void } | undefined;
let activePhotoFacility: Facility | undefined;
let selectedFacility = facilityId();
let extraOpen = false;
let plannerOpen = Boolean(filters.plan);
let lastDetailMarkup = "";
let feedbackTimer = 0;
const expandedFeatures = new Set<string>();
const failedThumbnails = new Map<string, number>();
const thumbnailRetryDelay = 5 * 60_000;
let featuresFilterKey = "";
const listPageSize = 100;
let visibleCards = listPageSize;
const savedExpandedList = restoreExpandedList();
let showAll = Boolean(savedExpandedList);
let listPositionToRestore = !location.hash && savedExpandedList && sameListUrl(savedExpandedList.url, listUrl()) ? savedExpandedList : undefined;
if (listPositionToRestore) history.scrollRestoration = "manual";
let listPositionTimer = 0;
let lastScrollAt = -Infinity;
let backgroundResultsTimer = 0;
let listAppendFrame = 0;
let listRestoreFrame = 0;
const touchList = matchMedia("(pointer:coarse)");
let directoryWindow: ReturnType<typeof observeCardWindow> | undefined;
const listCardHeights = new Map<string, number>();
let listCardLayout = "";
let listCardEstimate: number | undefined;
const appendBatchSize = 24;
let listResultKey = "";
let listResults: ReturnType<typeof findFacilities> = [];
let scrollUpdateFrame = 0;
new ResizeObserver(scheduleScrollUpdate).observe(root);
for (const event of ["pointerdown", "wheel", "keydown"]) {
  window.addEventListener(event, cancelListRealignment, { passive: true });
}
window.addEventListener("scroll", () => {
  scheduleScrollUpdate();
  lastScrollAt = performance.now();
  if (showAll && !listPositionTimer && !listPositionToRestore) {
    listPositionTimer = window.setTimeout(() => {
      listPositionTimer = 0;
      saveExpandedListPosition();
    }, 200);
  }
}, { passive: true });
window.addEventListener("resize", scheduleScrollUpdate);
let featureWidths = new WeakMap<HTMLElement, number>();
const nearbyFeatureRows = new Set<HTMLElement>();
const featureResize = new ResizeObserver(entries => {
  requestAnimationFrame(() => fitFeatures(entries.map(({ target }) => target as HTMLElement)
    .filter(row => row.isConnected && nearbyFeatureRows.has(row))));
});
document.fonts.addEventListener("loadingdone", () => {
  featureWidths = new WeakMap();
  fitFeatures([...nearbyFeatureRows]);
  scheduleScrollUpdate();
});
const nearbyCards = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
  const rows: HTMLElement[] = [];
  for (const { target, isIntersecting } of entries) {
    if (!target.isConnected || target.hasAttribute("data-window-placeholder")) continue;
    const row = target.querySelector<HTMLElement>(".card-features:not([data-expanded])");
    if (isIntersecting) {
      loadCardThumbnail(target);
      if (row && !nearbyFeatureRows.has(row)) {
        rows.push(row);
        watchFeatureRow(row);
      }
    } else if (row) {
      nearbyFeatureRows.delete(row);
      featureResize.unobserve(row);
    }
  }
  fitFeatures(rows);
}, { rootMargin: "200px 0px 550px" }) : undefined;

// A tap can turn into a scroll. Show contact immediately, but leave activation
// to the normal click and clear the feedback when the browser takes over.
let pressed: { id: number; control: Element } | undefined;
function releasePress(event?: PointerEvent) {
  if (!pressed || event && event.pointerId !== pressed.id) return;
  pressed.control.removeAttribute("data-swim-pressed");
  pressed = undefined;
}
window.addEventListener("pointerdown", event => {
  document.documentElement.dataset.input = "pointer";
  if (!event.isPrimary || event.pointerType === "mouse" || event.button !== 0) return;
  releasePress();
  const control = event.target instanceof Element && event.target.closest('button, a[href], summary, select, [role="button"]');
  if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;
  pressed = { id: event.pointerId, control };
  control.setAttribute("data-swim-pressed", "");
}, { capture: true, passive: true });
window.addEventListener("pointerup", releasePress, true);
window.addEventListener("pointercancel", releasePress, true);
window.addEventListener("blur", () => releasePress());
window.addEventListener("pagehide", () => releasePress());
window.addEventListener("keydown", event => {
  if (event.key === "Tab" || event.key.startsWith("Arrow")) delete document.documentElement.dataset.input;
}, { capture: true });

const t = (message: Message, values?: Record<string, string | number>) => {
  if (activeMarket !== "se") {
    if (message === "county") return locale === marketInfo.language ? marketInfo.region : translate(locale, "region");
    if (message === "browseCounties") return translate(locale, "browseRegions");
    if (message === "allCounties") return translate(locale, "allRegions");
    if (message === "searchCounties") return translate(locale, "searchRegions");
    if (message === "noPoolsListed") return translate(locale, "noPoolsInRegion");
  }
  return translate(locale, message, values);
};
const tHtml = (message: Message, values?: Record<string, string | number>) => e(t(message, values));
const ctx = () => ({ t, locale, now: new Date(), online: navigator.onLine, units: settings.units });
const isInstalled = () => installedHere || matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

function restoreFavorites(): Set<string> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
    return new Set(Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : []);
  } catch { return new Set(); }
}

function saveFavorites() {
  try { localStorage.setItem(favoritesKey, JSON.stringify([...favorites])); } catch {}
}

function restoreFavoritesCollapsed() {
  try { return localStorage.getItem(favoritesCollapsedKey) === "true"; }
  catch { return false; }
}

function listUrl() {
  return location.pathname + location.search;
}

type ExpandedListState = { url: string; top: number; facility?: string; offset?: number };

function sameListUrl(left: string, right: string) {
  if (left === right) return true;
  const normalize = (value: string) => {
    const url = new URL(value, location.origin);
    const { county, municipality } = readDirectoryArea(url.searchParams);
    if (municipality) url.searchParams.set("county", county);
    url.searchParams.sort();
    return url.pathname + url.search;
  };
  return normalize(left) === normalize(right);
}

function restoreExpandedList(): ExpandedListState | undefined {
  try {
    const saved = JSON.parse(sessionStorage.getItem(expandedListKey) || "null");
    if (typeof saved?.url !== "string" || !saved.url.startsWith("/") || !Number.isFinite(saved.top) || saved.top < 0) return;
    const url = new URL(saved.url, location.origin);
    if (url.origin !== location.origin || !url.pathname.startsWith(base) || marketRoute(url.pathname).market !== activeMarket) return;
    return { url: url.pathname + url.search, top: saved.top,
      facility: typeof saved.facility === "string" ? saved.facility : undefined,
      offset: Number.isFinite(saved.offset) ? saved.offset : undefined };
  } catch {}
}

function expandedListPosition() {
  const list = root.querySelector<HTMLElement>("#filtered-cards");
  if (!showAll || !list) return;
  const card = list.getBoundingClientRect().top <= 0 ? firstVisibleCard(list) : undefined;
  return { url: list.dataset.listUrl ?? listUrl(), top: Math.max(0, scrollY), facility: card?.dataset.facility, offset: card?.getBoundingClientRect().top };
}

function saveExpandedListPosition() {
  const state = !listPositionToRestore && expandedListPosition();
  if (!state) return;
  try { sessionStorage.setItem(expandedListKey, JSON.stringify(state)); }
  catch {}
}

function restoreDirectoryState(): { filters: Filters; sortPreference?: Sort } {
  const defaults = { ...initialFilters(), ...(coveragePage() ? {} : readDirectoryArea()) };
  const fallback = { filters: defaults };
  try {
    const saved = JSON.parse(sessionStorage.getItem(directoryFiltersKey) || "null") as
      Partial<Omit<Filters, "amenities">> & { amenities?: AmenityKey[]; sort?: Sort; sortExplicit?: boolean } | null;
    if (!saved) return fallback;
    const today = localClock(new Date()).date;
    const plan = saved.plan;
    const duration = swimDurations.find(value => value === plan?.duration);
    const open = openingFilterOptions.find(value => value === saved.open) ?? false;
    const restoredFilters = {
      ...defaults,
      query: typeof saved.query === "string" ? saved.query : defaults.query,
      open,
      spa: saved.spa === true,
      environment: saved.environment === "indoor" || saved.environment === "outdoor" ? saved.environment : defaults.environment,
      access: saved.access === "memberSwimming" || saved.access === "withoutMembership" ? saved.access : defaults.access,
      booking: saved.booking === "bookingRequired" || saved.booking === "hideBookingOnly" ? saved.booking : defaults.booking,
      length: lengthFilters.find(value => value === saved.length) ?? defaults.length,
      temperature: temperatureFilters.find(value => value === saved.temperature) ?? defaults.temperature,
      amenities: new Set(Array.isArray(saved.amenities) ? saved.amenities.filter(key => amenityKeys.includes(key)) : []),
      operator: typeof saved.operator === "string" ? saved.operator : defaults.operator,
      radius: !defaults.county ? radiusOptions.find(radius => radius === saved.radius) ?? defaults.radius : defaults.radius,
      exclude: typeof saved.exclude === "string" ? saved.exclude : undefined,
      plan: !open && typeof plan?.date === "string" && /^\d{4}-\d{2}-\d{2}$/u.test(plan.date) && plan.date >= today && plan.date <= addDays(today, planDateCount - 1)
        && Number.isFinite(Date.parse(plan.date)) && addDays(plan.date, 0) === plan.date && Number.isInteger(plan.minute) && plan.minute >= 0 && plan.minute < 1440
        && Math.floor(plan.minute / 60) !== skippedHour(plan.date)
        ? { date: plan.date, minute: plan.minute, ...(duration && { duration }) } : undefined,
    } satisfies Filters;
    // Older versions saved Open first even when the user had made no choice.
    const restoredSort = usesDistanceSort(saved.sort) || saved.sort === "name" || saved.sort === "popular"
      || saved.sort === defaultSort && saved.sortExplicit === true ? saved.sort : undefined;
    const savedCounty = saved.municipality ? countyForMunicipality(saved.municipality) : currentRegion(saved.county);
    const newArea = defaults.county && (defaults.county !== savedCounty || defaults.municipality !== (saved.municipality ?? ""));
    const browseArea = defaults.county && new URLSearchParams(location.search).get(browseAreaParam) === "1";
    return { filters: newArea || browseArea ? defaults : restoredFilters, sortPreference: restoredSort };
  } catch { return fallback; }
}

function saveDirectoryState() {
  try {
    sessionStorage.setItem(directoryFiltersKey, JSON.stringify({
      ...filters, amenities: [...filters.amenities], sort: sortPreference, sortExplicit: sortPreference !== undefined,
    }));
  } catch {}
}

function reorderFavorites(ids: string[]) {
  const available = new Set(ids);
  let index = 0;
  favorites = new Set([...favorites].map(id => available.has(id) ? ids[index++] : id));
  saveFavorites();
  renderResults();
  if (document.activeElement?.matches(".favorite-grip:focus-visible")) {
    document.activeElement.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
  toast("favoriteMoved");
}

function restoreSettings(): Settings {
  try {
    const stored = JSON.parse(localStorage.getItem(settingsPreferenceKey) || "{}") as Partial<Settings>;
    return {
      language: typeof stored.language === "string" && (stored.language === "auto" || Object.hasOwn(languages, stored.language)) ? stored.language : "auto",
      mode: stored.mode === "dark" || stored.mode === "light" ? stored.mode : fallbackSettings.mode,
      theme: isTheme(stored.theme) ? stored.theme : fallbackSettings.theme,
      uiWeight: stored.uiWeight === "light" ? "light" : fallbackSettings.uiWeight,
      compact: stored.compact === true,
      units: stored.units === "imperial" ? "imperial" : "metric",
      pointerLight: typeof stored.pointerLight === "boolean" ? stored.pointerLight : fallbackSettings.pointerLight,
      travelMode: parseTravelMode(stored.travelMode),
      tabsOnDemand: stored.tabsOnDemand === true,
    };
  } catch { return { ...fallbackSettings }; }
}

function hasLanguageVersion(path: string) {
  return !path || path === poolMapPath || Boolean(selectedFacility) || (path.startsWith("counties/") || path.startsWith("regions/")) ||
    Boolean(municipalityForPath(path)) || spaCountyForPath(path) !== undefined || path === spaRegionIndexPath();
}

function alternatePath(path: string, language: string) {
  if (activeMarket === "se" && !path && publishedMarkets.length) return base + (language === "sv" ? "sv/" : "se/");
  return pagePath(path, language);
}

function syncFooterLanguage() {
  const alternate = root.querySelector<HTMLAnchorElement>("footer a[hreflang]");
  if (alternate) alternate.href = alternatePath(routedPath(), alternate.hreflang) + location.search + location.hash;
}

function syncPageLinks() {
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) return;
  const swedishCatalogueHome = activeMarket === "se" && !routedPath() && publishedMarkets.length;
  const swedishHome = base + "sv/";
  canonical.href = new URL(swedishCatalogueHome && location.pathname === pagePath("", "sv") ? swedishHome : location.pathname, canonical.href).href;
  document.querySelector('meta[property="og:url"]')?.setAttribute("content", canonical.href);
  for (const alternate of document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')) {
    if (alternate.hreflang === "sv" || alternate.hreflang === "en" || alternate.hreflang === marketInfo.language) {
      const path = alternatePath(routedPath(), alternate.hreflang);
      alternate.href = new URL(path, canonical.href).href;
    }
    if (alternate.hreflang === "x-default") alternate.href = new URL(pagePath(routedPath(), "en"), canonical.href).href;
  }
}

function updatePageMetadata(venue?: Facility) {
  const photo = venue?.sections.map(section => thumbnails.get(section.id)).find(Boolean);
  syncPageMetadata({ photo, locale, trialCatalogue, description: venue ? document.title
    : !selectedFacility && !coveragePage() ? catalogueIntro(locale, activeMarket) : document.title });
}

function applySettings(language = locale) {
  locale = language;
  const path = routedPath();
  if (!isMarketChooser() && hasLanguageVersion(path)) {
    const pathname = pagePath(path, language === marketInfo.language || activeMarket === "fi" && language === "sv" ? language : "en");
    const state = detailHistory();
    if (location.pathname !== pathname || selectedFacility && state?.detailLanguage !== language) {
      history.replaceState(selectedFacility ? { ...state, detailLanguage: language } : state, "", pathname + location.search + location.hash);
    }
    syncPageLinks();
  }
  const documentRoot = document.documentElement;
  documentRoot.lang = locale;
  setPointerLightEnabled(settings.pointerLight);
  const colorScheme = settings.mode === "system" ? (dark.matches ? "dark" : "light") : settings.mode;
  applyPalette(documentRoot, settings.theme, colorScheme);
  documentRoot.dataset.uiWeight = settings.uiWeight;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", colorScheme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(documentRoot).getPropertyValue("--background").trim());
  const { dir, manifest } = appearanceAssets();
  const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  const touchIcon = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
  const appManifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  if (favicon) favicon.href = dir + "icon.svg";
  if (touchIcon) touchIcon.href = dir + "apple-touch-icon.png";
  if (appManifest && appManifest.getAttribute("href") !== manifest) {
    appManifest.href = manifest;
    setInstallEvent(undefined);
  }
  const mark = root.querySelector<HTMLImageElement>(".brand img");
  if (mark) mark.src = dir + "icon.svg";
  root.querySelector('[data-action="toggle-color-mode"]')?.setAttribute("aria-pressed", String(colorScheme === "dark"));
}

function appearanceAssets() {
  const mode = document.documentElement.dataset.mode ?? "light";
  const variant = `${settings.theme}-${mode}`;
  return variant === "baltic-light" ? { dir: base, manifest: base + "manifest.webmanifest" }
    : { dir: `${base}icons/${variant}/`, manifest: `${base}manifest-${variant}.webmanifest` };
}

function saveSettings(language?: Language) {
  try { localStorage.setItem(settingsPreferenceKey, JSON.stringify(settings)); } catch {}
  applySettings(language);
}

function shell(content: string) {
  const chooser = isMarketChooser();
  const local = routedPath();
  const alternate = marketLanguage(marketRoute(location.pathname).path, activeMarket) ? "en" : marketInfo.language;
  const translatedUrl = alternatePath(local, alternate) + location.search + location.hash;
  const translatedLink = !chooser && hasLanguageVersion(local) ? `<a href="${e(translatedUrl)}" hreflang="${alternate}" lang="${alternate}"${alternate === "en" ? ' data-english-page' : ""}>${e(languages[alternate])}</a>` : "";
  const languageLabel = t("language");
  const languageTooltip = locale === "en" ? languageLabel : `${translate("en", "language")} · ${languageLabel}`;
  const country = chooser ? preferredMarket() : activeMarket;
  const marketLabel = country ? tHtml("changeMarket", { market: localizedMarketName(country, locale) }) : tHtml("chooseMarket");
  return `<header class="topbar"><div class="topbar-inner">
    <a class="brand" href="${chooser ? marketChooser() : pagePath()}"${chooser ? "" : ' data-nav="home"'}><img src="${appearanceAssets().dir}icon.svg" width="38" height="38" alt="">Voltura Swim</a>
    <div class="topbar-actions">
      ${availableMarkets.length > 1 ? `<a class="market-switch" href="${marketChooser()}"${chooser ? ' aria-current="page"' : ` data-market="${activeMarket}"`} aria-label="${marketLabel}" data-tooltip="${tHtml("chooseMarket")}">${country ? `${marketFlag(country)}<span lang="${markets[country].language}">${e(markets[country].native)}</span>` : icon("map", 20)}</a>` : ""}
      <button type="button" class="icon-button" data-action="language" aria-haspopup="dialog" aria-label="${e(languageLabel)}" data-tooltip="${e(languageTooltip)}">${icon("globe", 22)}</button>
      <button type="button" class="icon-button" data-action="toggle-color-mode" aria-pressed="${document.documentElement.dataset.mode === "dark"}" aria-label="${tHtml("darkMode")}" data-tooltip="${tHtml("darkMode")}">${icon("colorMode", 22)}</button>
      <button class="settings" data-action="settings" aria-label="${tHtml("settings")}">${icon("settings", 22)}<span>${tHtml("settings")}</span></button>
    </div>
  </div></header>
  <main id="main" class="page" tabindex="-1">${content}</main>
  <footer class="footer"><div>${chooser ? (isStatistics() ? "" : `<a data-chooser-view href="${marketChooser()}&amp;view=statistics">${tHtml("poolStatistics")}</a>`) : `<a href="${coveragePath("counties")}">${tHtml("browseCounties")}</a><a href="${coveragePath("statistics")}">${tHtml("poolStatistics")}</a>`}${translatedLink}<a href="https://voltura.se/" target="_blank" rel="noopener">Voltura.se</a><a href="https://ko-fi.com/voltura" target="_blank" rel="noopener">Ko-fi</a>${privacyLink()}</div>
    <div class="footer-actions">
      ${chooser ? "" : `<button type="button" class="text-button" data-action="report">${icon("addPlace", 17)}${tHtml("reportMissing")}</button>`}
      ${isInstalled() ? "" : `<button type="button" class="text-button" data-action="install">${icon("download", 17)}${tHtml("install")}</button>`}
    </div>
    ${chooser || isArmsCreditsPage() ? "" : `<p id="catalogue-age">${e(catalogueAge())}</p>`}
  </footer>
  <div role="status" class="toast"></div>`;
}

function catalogueAge() {
  return catalogue ? t("updated", { date: formattedDate(catalogue.generatedAt, locale, { dateStyle: "medium", timeStyle: "short" }) }) : "";
}

function lengthOptions() {
  return ordinalOptions([[0, t("any")], ...lengthFilters.map(length =>
    [length, formatLengths([length], locale, settings.units)] as [number, string])], filters.length);
}

function radiusChoices() {
  return ordinalOptions(radiusOptions.map(km => [km, radiusLabel(km)]), filters.radius || 50);
}

function radiusLabel(km: number) {
  const value = settings.units === "imperial" ? Math.round(km / 1.609344) : km;
  return new Intl.NumberFormat(locale).format(value) + (settings.units === "imperial" ? " mi" : " km");
}

function filterDisclosure() {
  return `<button type="button" class="text-button filter-disclosure" data-action="filter-help" aria-haspopup="dialog">
    ${icon("info", 18)}<span>${tHtml("filterNote")}</span></button>`;
}

function directoryPickerLabel(key: DirectoryPicker) {
  const label = key === "operator" ? filters.operator : key === "county" ? countyName(filters.county) : municipalityName(filters.municipality);
  return label || t(directoryPickerWords[key].all);
}

function directoryPickerField(key: DirectoryPicker) {
  return `<div class="directory-picker-field" data-field="${key}"><span id="${key}-label">${tHtml(key)}</span>
    <button type="button" class="button directory-picker-trigger" data-action="directory-picker" data-picker="${key}"
      aria-haspopup="dialog" aria-labelledby="${key}-label ${key}-value"${key === "operator" && !catalogue ? " disabled" : ""}>
      <span id="${key}-value">${e(directoryPickerLabel(key))}</span>${icon("down", 20)}
    </button>
  </div>`;
}

function openingFilterLabel(value: Filters["open"]) {
  if (value === true) return t("openNow");
  if (value === false) return t("bothOpenAndClosed");
  const duration = new Intl.NumberFormat(locale, {
    style: "unit", unit: value === 120 ? "hour" : "minute", unitDisplay: "long",
  }).format(value === 120 ? 2 : value);
  return t("openingWithin", { duration });
}

function filtersForm() {
  return `<div class="extra-filters" id="extra-filters"${extraOpen ? "" : " hidden"}>
    <div class="field-selects">
      <label>${tHtml("environment")}<select name="environment">
      ${ordinalOptions([["", t("any")], ["indoor", t("indoor")], ["outdoor", t("outdoor")]], filters.environment)}
      </select></label>
      <label>${tHtml("length")}<select name="length">${lengthOptions()}</select></label>
      <label>${tHtml("temperature")}<select name="temperature">${ordinalOptions([[0, t("any")], ...temperatureFilters.map(value => [value, `≥ ${value} °C`] as [number, string])], filters.temperature)}</select></label>
      ${directoryPickerField("operator")}
      <label>${tHtml("swimAccess")}<select name="access">
      ${ordinalOptions([["", t("any")], ["withoutMembership", t("withoutMembership")], ["memberSwimming", t("memberSwimming")]], filters.access)}
      </select></label>
      <label>${tHtml("swimBooking")}<select name="booking">
      ${ordinalOptions([["", t("any")], ["hideBookingOnly", t("hideBookingOnly")], ["bookingRequired", t("bookingRequired")]], filters.booking)}
      </select></label>
      <div class="opening-filter-field">
        <label for="opening-filter">${tHtml("openingFilter")}<select id="opening-filter" name="open" aria-describedby="opening-filter-hint">
        ${ordinalOptions(openingFilterOptions.map(value => [String(value), openingFilterLabel(value)]), String(filters.open))}
        </select></label>
        <p id="opening-filter-hint" class="muted">${tHtml("openingFilterHint")}</p>
      </div>
    </div>
    <fieldset class="geography-fields"><legend>${tHtml("location")}</legend><div class="field-selects">
      ${directoryPickerField("county")}${directoryPickerField("municipality")}
      <button class="button" type="button" data-action="near-me" aria-pressed="${Boolean(filters.radius)}">${icon("nearby", 17)}${tHtml("nearMe")}</button>
      <label id="radius-field" hidden>${tHtml("radius")}<select name="radius">${radiusChoices()}</select></label>
    </div></fieldset>
    ${filterDisclosure()}
    <fieldset><legend>${tHtml("facilityAmenities")}</legend><div class="amenity-choices">
    ${amenityKeys.map(key => `<label class="choice"><input name="amenities" type="checkbox" value="${key}" ${filters.amenities.has(key) ? "checked" : ""}>${icon(key, 17)}${tHtml(key)}</label>`).join("")}
    <label class="choice"><input name="spa" type="checkbox"${filters.spa ? " checked" : ""}>${icon("relaxArea", 17)}${tHtml("spa")}</label>
    </div></fieldset>
    <button class="button filter-results" data-action="filter-results"><span>${tHtml("jumpToResults")}</span>${icon("down", 16)}</button>
  </div>`;
}

function planDateOptions(today: string, selected: string) {
  const dateLabel = new Intl.DateTimeFormat(locale, { timeZone:"UTC", weekday:"short", month:"short", day:"numeric" });
  return ordinalOptions(Array.from({ length: planDateCount }, (_, offset) => {
    const day = addDays(today, offset);
    const label = dateLabel.format(new Date(day + "T12:00:00Z"));
    return [day, offset === 0 ? t("today") + " · " + label : label];
  }), selected);
}

function clockOptions(date: string, selected: number) {
  const skipped = skippedHour(date);
  const hours = Array.from({ length: 24 }, (_, hour): [number, string] => [hour, String(hour).padStart(2, "0")]);
  return ordinalOptions(hours.filter(([hour]) => hour !== skipped), selected);
}

function minuteOptions(selected: number) {
  const minutes = Array.from({ length: 60 }, (_, minute): [number, string] => [minute, String(minute).padStart(2, "0")]);
  return `<optgroup label="${tHtml("quarterHours")}">${ordinalOptions(minutes.filter(([minute]) => minute % 15 === 0), selected)}</optgroup>
    <optgroup label="${tHtml("otherMinutes")}">${ordinalOptions(minutes.filter(([minute]) => minute % 15 !== 0), selected)}</optgroup>`;
}

function planner() {
  const { date, minute } = filters.plan ?? localClock(new Date());
  const today = localClock(new Date()).date;
  return `<div class="extra-filters planner" id="planner"${plannerOpen ? "" : " hidden"}>
    <p class="plan-intro">${tHtml("planIntro")}</p>
    <div class="field-selects"><label>${tHtml("date")}<select name="plan-date" required>${planDateOptions(today, date)}</select></label>
    <div class="plan-clock" role="group" aria-labelledby="arrival-label"><span id="arrival-label">${tHtml("arrival")}</span>
      <div class="clock-selects">
        <select name="plan-hour" aria-label="${tHtml("hour")}">${clockOptions(date, Math.floor(minute / 60))}</select>
        <span aria-hidden="true">:</span>
        <select name="plan-minute" aria-label="${tHtml("minute")}">${minuteOptions(minute % 60)}</select>
      </div>
    </div><label class="plan-duration">${tHtml("timeToSwim")}<select name="plan-duration">
      ${ordinalOptions([[0, t("any")], ...swimDurations.map(value => [value,
        new Intl.NumberFormat(locale, { style: "unit", unit: "minute" }).format(value)] as [number, string])], filters.plan?.duration ?? 0)}
    </select></label></div></div>`;
}

function scheduleScrollUpdate() {
  if (scrollUpdateFrame) return;
  scrollUpdateFrame = requestAnimationFrame(() => {
    scrollUpdateFrame = 0;
    document.documentElement.toggleAttribute("data-page-scrolled", scrollY > 0);
    const menu = openResultsMenu();
    if (menu) {
      const trigger = document.getElementById(menu.dataset.trigger ?? "");
      const rect = trigger?.getBoundingClientRect();
      if (!trigger || !rect || rect.bottom <= 0 || rect.top >= innerHeight) {
        const restore = menu.contains(document.activeElement);
        closeResultsMenu(menu);
        if (restore) trigger?.focus({ preventScroll: true });
      } else {
        const box = menu.getBoundingClientRect();
        if (box.right > innerWidth || box.bottom > innerHeight
          || Math.abs(rect.top - Number(menu.dataset.triggerY)) > 1 || Math.abs(rect.right - Number(menu.dataset.triggerX)) > 1) {
          showResultsMenu(trigger);
        }
      }
    }
    const floating = root.querySelector("#floating-back-to-top");
    if (!floating) return;
    const inline = root.querySelector('.more-results [data-action="back-to-top"]');
    const list = inline && (root.querySelector("[data-back-to-top-list]") ?? root.querySelector("#results"))?.getBoundingClientRect();
    const inlineTop = inline?.getBoundingClientRect().top ?? Infinity;
    const viewportHeight = document.documentElement.clientHeight;
    const listTopIsAbove = Boolean(list && list.top <= 0);
    inline?.toggleAttribute("data-visible", listTopIsAbove && inlineTop < viewportHeight);
    const visible = list && listTopIsAbove && inlineTop >= viewportHeight &&
      floating.getBoundingClientRect().left >= list.right + 12;
    floating.toggleAttribute("data-visible", Boolean(visible));
  });
}

function directoryViewControls(activeView = view) {
  return `<div class="view-options"><div class="tabs view-switch">
      <button data-view="list" aria-pressed="${activeView === "list"}">${icon("list", 20)}${tHtml("list")}</button>
      <button data-view="map" aria-pressed="${activeView === "map"}">${icon("map", 20)}${tHtml("map")}</button>
    </div><button class="button density-toggle" data-action="density" aria-controls="results" aria-pressed="${settings.compact}"${activeView === "map" ? " hidden" : ""}>${icon("compact", 17)}${tHtml("compactList")}</button></div>`;
}

function resultCountLabel(count: number, spa = false) {
  return spa ? spaCountLabel(locale, count) : t(count === 1 ? "oneResult" : "results", { count });
}

function guideResultsView() {
  const guide = guideDirectoryScope();
  const nationalSpaGuide = guide?.spa && !guide.county;
  const options = nationalSpaGuide ? coverageSortOptions(t) : [["name", t("name")], ["nearest", t("nearest")]] satisfies [string, string][];
  return `<div class="guide-directory directory"${guide?.municipality ? ' id="municipality-results" tabindex="-1"' : ""}>
    <div class="controls"><div class="result-summary"><p id="result-count" role="status"></p>
      ${coverageLocationButton(t("mapLocate"), true)}
    </div>${directoryViewControls()}</div>
    <div class="guide-sort result-bar"${view === "map" ? " hidden" : ""}><label>${tHtml("sort")}
      <select name="guide-sort">${ordinalOptions(options, guideResultSort(guide))}</select>
    </label></div>
    <p id="location-state" role="status" hidden></p>
    ${nationalSpaGuide ? '<p id="ratings-state" class="muted" role="status" hidden></p>' : ""}
    <div id="chips" class="chips"></div>${backToTopButton(t("backToTop"), "floating")}<div id="results"></div>
  </div>`;
}

function catalogueView(activeView = view, sampleCard?: string) {
  const example = sampleCard !== undefined;
  const hasDaySpas = activeMarket === "se" || (catalogue ? spaFacilities(catalogue.facilities).length > 0 : currentPublishedPage()?.hasDaySpas);
  return `<div class="directory">
    <div class="title"><div class="directory-heading-line">
      <h1 id="directory-heading" tabindex="-1">${tHtml("heading")}</h1>
      <button type="button" class="icon-button spa-visit-info" data-action="directory-info"
        aria-haspopup="dialog" aria-label="${tHtml("showMore")}">${icon("info", 20)}</button>
    </div>
    <p class="coverage-note"><a href="${coveragePath("counties")}">${tHtml("browseCounties")}</a>
      ${hasDaySpas ? ` <span aria-hidden="true">·</span> <a href="${pagePath(spaPagePath())}">${e(spaGuideText(locale).title)}</a>` : ""}</p>
    ${featuredCityNavigation(t("location"))}</div>
    <div class="offline" role="status"${navigator.onLine ? " hidden" : ""}>${icon("info", 18)} ${tHtml("offline")}</div>
    <div class="search">${icon("search", 25)}<input type="search" autocapitalize="off" autocomplete="off" id="query" placeholder="${tHtml("search")}" aria-label="${tHtml("search")}" value="${example ? "" : e(filters.query)}">
      <button type="button" class="icon-button search-clear" data-action="clear-search" aria-label="${tHtml("clearSearch")}"${example || !filters.query ? " hidden" : ""}>${icon("close", 19)}</button>
    </div>
    <div class="controls"><div class="quick-filters">
       <button class="button open-filter" data-action="open-filter" aria-pressed="${filters.open === true}">${icon("clock", 20)}${tHtml("openNow")}</button>
       <button class="button" data-action="filters" aria-expanded="${extraOpen}" aria-controls="extra-filters">${icon("sliders", 19)}${tHtml("filters")}<span class="filter-count" hidden></span>${icon("down", 14)}</button>
       <button class="button plan-button" data-action="plan" aria-expanded="${plannerOpen}" aria-controls="planner">${icon("calendar", 19)}${tHtml("plan")}${icon("down", 14)}</button>
    </div>${directoryViewControls(activeView)}</div>
    ${example ? "" : filtersForm() + planner()}
    <div id="chips" class="chips"></div>
    <div class="result-bar"><div class="result-summary"><p id="result-count" role="status" tabindex="-1"></p>
      <button class="button nearest-sort" data-action="nearest-sort" aria-pressed="${sort === "nearest"}">${icon("nearby", 17)}${tHtml("nearest")}</button>
    </div><label><span>${tHtml("sort")}</span> <select id="sort">
    ${ordinalOptions([["availability", t("availability")], ["name", t("name")], ["nearest", t("nearest")],
      ["nearest-open", t("nearestOpen")], ["popular", t("popular")]], sort)}</select></label></div>
    ${example ? "" : `<div id="result-filter-note" hidden>${filterDisclosure()}</div>`}
    <p id="location-state" role="status" hidden></p>
    <p id="ratings-state" class="muted" role="status" hidden></p>
    ${example ? "" : backToTopButton(t("backToTop"), "floating")}
    <div id="results">${example ? `<div class="cards${settings.compact ? " compact-list" : ""}">${sampleCard}</div>` : ""}</div>
  </div>`;
}

type BrowsePage = NonNullable<ReturnType<typeof coveragePage>>;

function coverageMarkup(page: BrowsePage) {
  return coverageView(page, catalogue, ctx(), fetchFailed, {
    ratings,
    ratingStatus: ratingsChecked ? "ready" : !navigator.onLine || ratingsFailed ? "unavailable" : "loading",
    point: locationFix?.point,
    showLocationRequest: needsLocationRequest(),
    locating: locationPending,
    locationError,
  });
}

function updateCoverage(page: BrowsePage | undefined = coveragePage(), refreshMap = false) {
  const main = root.querySelector<HTMLElement>("#main");
  if (!main || !page) return;
  const countyMap = main.querySelector(".county-map");
  if (countyMap && page === "counties" && !refreshMap) {
    const onlyListed = new URLSearchParams(location.search).get(listedAreasParam) === "1";
    if (updateCountyMapTooltips(countyMap, t, catalogue, onlyListed, !!main.querySelector(".coverage-listed-toggle"))) return;
  }
  const focused = main.contains(document.activeElement) ? document.activeElement : null;
  main.innerHTML = coverageMarkup(page);
  revealCoverageMap();
  scheduleScrollUpdate();
  if (!focused) return;
  if (focused.matches('[data-action="back-to-top"]')) {
    requestAnimationFrame(() => main.querySelector<HTMLElement>('[data-action="back-to-top"][data-visible]')?.focus({ preventScroll: true }));
    return;
  }
  const sortControl = main.querySelector<HTMLSelectElement>('select[name="coverage-sort"]');
  const toggle = main.querySelector<HTMLElement>('[data-action="coverage-listed"]');
  const currentView = main.querySelector<HTMLElement>(".county-switch a[aria-current]");
  const heading = main.querySelector<HTMLElement>("#directory-heading");
  const legend = !!focused.closest(".municipality-legend");
  const control = focused.matches('[data-action="coverage-location"]')
    ? main.querySelector<HTMLElement>('[data-action="coverage-location"]:not([hidden])') ?? sortControl
    : focused.matches('select[name="coverage-sort"]') ? sortControl
    : focused.matches('[data-action="coverage-listed"]') ? toggle
    : focused.matches("a[href]") ? [...main.querySelectorAll<HTMLElement | SVGElement>("a[href]")].find(link =>
      link.getAttribute("href") === focused.getAttribute("href") && !!link.closest(".municipality-legend") === legend) ?? toggle
    : heading;
  (control ?? currentView ?? sortControl ?? heading)?.focus({ preventScroll: true });
}

function revealCoverageMap() {
  if (!revealMapOnMount) return;
  requestAnimationFrame(() => {
    const surface = root.querySelector(".county-map, .municipality-map");
    if (!revealMapOnMount || !surface) return;
    revealMapOnMount = false;
    revealMapSurface(surface);
  });
}

function popularCoverage() {
  const select = root.querySelector<HTMLSelectElement>('select[name="coverage-sort"]');
  return select?.value === "popular";
}

function guideResultSort(guide = guideDirectoryScope()) {
  const requested = new URLSearchParams(location.search).get("sort");
  if (requested === "nearest") return guide?.spa && locationError && !locationFix ? "name" : "nearest";
  if (requested === "name") return "name";
  if (guide?.spa && !guide.county && (requested === "count" || requested === "popular")) return requested;
  return guide?.spa && locationFix ? "nearest" : "name";
}

function popularDirectory(guide = guideDirectoryScope()) {
  return guide ? guideResultSort(guide) === "popular" : sort === "popular";
}

function nearestCoverageArea() {
  const select = root.querySelector<HTMLSelectElement>('select[name="coverage-sort"]');
  return select?.value === "nearest";
}

function render({ restoreSearchFocus = true } = {}) {
  if (!selectedFacility) venueWarmup.sync(undefined, false);
  if (isArmsCreditsPage()) {
    const title = imageCredits(locale);
    document.title = `${title} · Voltura Swim`;
    syncPageMetadata({ locale, trialCatalogue, description: document.title });
    root.innerHTML = shell(`<div class="title"><h1>${e(title)}</h1></div><div id="arms-credits"></div>`);
    loadArmsCredits(root.querySelector<HTMLElement>("#arms-credits")!, location.hash.slice(1));
    return;
  }
  if (isMarketChooser()) {
    if (isStatistics()) {
      marketLookup?.abort();
      marketLookup = undefined;
      marketLocationStatus = "idle";
      document.title = `${t("poolStatistics")} · Voltura Swim`;
      root.innerHTML = shell(statisticsView(locale));
      void showStatistics(root.querySelector<HTMLElement>("#nordic-results")!, locale);
      scheduleScrollUpdate();
      return;
    }
    document.title = `${t("chooseMarket")} · Voltura Swim`;
    root.innerHTML = shell(marketChooserView(locale));
    updateMarketCounts(root, locale);
    updateMarketLocationStatus(root, locale, marketLocationStatus);
    scheduleScrollUpdate();
    return;
  }
  const listPosition = !selectedFacility && view === "list" ? expandedListPosition() : undefined;
  const search = restoreSearchFocus ? root.querySelector<HTMLInputElement>("#query") : null;
  const selection = search && document.activeElement === search
    ? { start: search.selectionStart, end: search.selectionEnd, direction: search.selectionDirection } : undefined;
  cancelFavoriteReorder?.();
  cancelFavoriteReorder = undefined;
  const { hash } = location;
  resetCardObservers();
  ++mapSequence;
  map?.destroy();
  map = undefined;
  const venue = catalogue?.facilities.find(facility => facility.id === selectedFacility);
  const browse = selectedFacility ? undefined : coveragePage();
  const guide = browse && guideDirectoryScope();
  let content = browse ? coverageMarkup(browse) : catalogueView();
  if (guide) content += guideResultsView();
  const published = currentPublishedPage();
  if (venue) document.title = `${facilityPageTitle(venue.name, venue.municipality, locale)} · Voltura Swim`;
  else if (selectedFacility && !published) {
    document.title = `${t(loading ? "loading" : fetchFailed ? "failed" : "unknownFacility")} · Voltura Swim`;
  } else if (!selectedFacility && !browse) document.title = directoryTitle();
  const country = activeMarket === "se" ? "" : ` · ${localizedMarketName(activeMarket, locale)}`;
  if (browse === "stockholm-50m") {
    document.title = `${stockholmGuideText(locale).title} · Voltura Swim`;
  } else if (browse === "municipality") {
    const municipality = municipalityForPath(routedPath());
    if (municipality) document.title = `${municipalityGuideTitle(locale, municipality.name)}${country} · Voltura Swim`;
  } else if (browse === "spa") {
    document.title = `${spaGuideText(locale, spaCountyForPath(routedPath())).title} · Voltura Swim`;
  } else if (browse === "spa-counties") {
    document.title = `${spaGuideText(locale).counties}${country} · Voltura Swim`;
  } else if (browse) {
    const region = browse === "counties" ? countyName(readDirectoryArea().county) : "";
    const heading = region ? municipalityGuideTitle(locale, region) : t(browse === "statistics" ? "poolStatistics" : "browseCounties");
    const level = region && country ? ` · ${t("county")}` : "";
    document.title = `${heading}${level}${country} · Voltura Swim`;
  }
  if (selectedFacility) {
    content = venue ? detailMarkup(venue)
      : `<div class="detail">
        <div class="detail-tools"><a class="back" data-nav="home" href="${pagePath()}">${icon("back", 18)}${tHtml("back")}</a></div>
        ${published?.heading ? `<div class="detail-identity"><h1>${e(published.heading)}</h1></div>` : ""}
        <p class="empty" role="status">${tHtml(loading ? "loading" : fetchFailed ? "failed" : "unknownFacility")}</p>
        ${fetchFailed ? `<button class="button" data-action="retry">${tHtml("retry")}</button>` : ""}
      </div>`;
  }
  const publishedGuide = (browse === "municipality" || browse === "spa" || browse === "spa-counties" || routedPath().startsWith("counties/") || routedPath().startsWith("regions/")) &&
    new URLSearchParams(location.search).get("view") !== "map";
  // Show the normal controls while waiting. The published article is a fallback
  // for a failed download or a catalogue that predates this venue.
  if (!loading && published && (selectedFacility ? !venue : !catalogue && publishedGuide)) {
    content = locale === published.language ? published.content
      : `<article lang="${e(published.language)}">${published.content}</article>`;
    if (fetchFailed) content += `<p class="empty" role="status">${tHtml("failed")}</p>
      <button class="button" data-action="retry">${tHtml("retry")}</button>`;
  }
  updatePageMetadata(venue);
  lastDetailMarkup = selectedFacility ? content : "";
  const restoreMunicipalityLink = location.hash === "#municipality-results" && root.contains(document.activeElement)
    && document.activeElement?.id === "municipality-results";
  root.innerHTML = shell(content);
  syncPhotoViewer(venue);
  if (restoreMunicipalityLink) root.querySelector<HTMLElement>("#municipality-results")?.focus();
  revealCoverageMap();
  scheduleScrollUpdate();
  if (!selectedFacility && (!browse || guide)) {
    if (!guide) syncFilters();
    renderResults(listPosition);
    if (selection && !guide) {
      const input = root.querySelector<HTMLInputElement>("#query")!;
      input.focus({ preventScroll: true });
      input.setSelectionRange(selection.start, selection.end, selection.direction ?? undefined);
    }
  }
  if (venue && detailTab === "map") renderDetailMap(venue);
  syncVenueWarmup(venue);
  if (selectedFacility && hash === "#notices") requestAnimationFrame(() => root.querySelector("#notices")?.scrollIntoView());
  if (venue || (!browse || guide) && popularDirectory() || popularCoverage()) void loadRatings();
  maybeOfferWelcome();
}

function syncVenueWarmup(venue = catalogue?.facilities.find(facility => facility.id === selectedFacility)) {
  if (venue !== warmupVenue) {
    warmupVenue = venue;
    warmupPlan = venue && { venueId: venue.id, photos: () => gallery(venue).map(photo => photo.url),
      map: venue.sections.some(section => section.location) };
  }
  const allowed = !settings.tabsOnDemand && navigator.onLine && document.visibilityState === "visible";
  // When Photos opens, leave its one in-progress image available to the visible grid.
  venueWarmup.sync(warmupPlan, allowed && detailTab !== "photos" && detailTab !== "map", allowed && detailTab === "photos");
}

function maybeOfferWelcome() {
  if (activeMarket !== "se") return;
  if (!forceWelcome || tourOffered || tourOpen || dialog.open || selectedFacility || coveragePage() || location.hash === filteredResultsHash
    || filters.county || filters.municipality || !root.isConnected || !catalogue?.facilities.length) return;
  void openWelcomeTour(false);
}

async function openWelcomeTour(replay: boolean) {
  const data = catalogue;
  const example = data?.facilities.find(facility => facility.id === "eriksdalsbadet") ?? data?.facilities[0];
  const button = replay ? dialog.querySelector('[data-action="replay-tour"]') : null;
  if (!data || !example || (tourOpen && (tourOpen.close || !replay || button === tourOpen.button))) return;
  const request: NonNullable<typeof tourOpen> = { button };
  tourOpen = request;
  try {
    const { showWelcomeTour } = await import("./welcome-tour");
    if (tourOpen !== request || (replay ? !button?.isConnected || !dialog.open || modal !== "settings"
      : dialog.open || selectedFacility || coveragePage())) return;
    if (replay) dialog.close();
    request.close = showWelcomeTour({
      app: root, locale, replay,
      renderPage: sample => {
        const context = ctx();
        if (sample) return shell(facilityDetail(example, data.facilities, "hours", context, undefined, false, undefined,
          { vote: null, pending: false, unavailable: false }));
        const filters = initialFilters();
        const [result] = findFacilities([example], filters, "name", undefined, context.now, context.online);
        const card = facilityCard(result, context, thumbnails, filters.amenities, {
          compact: settings.compact, expanded: false, favorite: false, reorderable: false, index: 0, cardThumbnails: catalogue?.cardThumbnails, failedThumbnails,
        });
        return shell(catalogueView("list", card));
      },
      onClose: () => {
        tourOpen = undefined;
        if (map) map.resize();
        else if (selectedFacility && detailTab === "map") {
          const facility = catalogue?.facilities.find(venue => venue.id === selectedFacility);
          if (facility) renderDetailMap(facility);
        } else if (view === "map") renderResults();
        if (!appUpdates?.resumeReload()) showWaitingUpdate();
      },
    });
    tourOffered = true;
  } catch (error) {
    console.warn("Voltura Swim tour unavailable", error);
  } finally {
    if (tourOpen === request && !request.close) tourOpen = undefined;
  }
}

function selectedArea() {
  return new URLSearchParams(location.search).get("area") ?? undefined;
}

function detailMapSection(venue: Facility, area: string | undefined) {
  return venue.sections.find(section => section.id === area && section.location) ?? venue.sections.find(section => section.location);
}

function findNearbyPools(venue: Facility, point: Point, context: ViewContext) {
  const nearbyFilters = { ...initialFilters(), exclude: venue.id, radius: 50 };
  return findFacilities(catalogue!.facilities, nearbyFilters, "nearest", point, context.now, context.online).slice(0, 4);
}

function detailMarkup(venue: Facility) {
  const unreadable = unreadableRatings.has(venue.id);
  const summary = ratings.get(venue.id) ?? (ratingsChecked && !unreadable ? { count: 0, average: 0 } : undefined);
  const context = ctx();
  const area = selectedArea();
  const facilities = catalogue!.facilities;
  const returnGuide = detailHistory()?.returnGuide;
  const returnUrl = returnGuide && new URL(returnGuide);
  const back = returnUrl ? pagePath(routedPath(returnUrl.pathname)) + returnUrl.search : pagePath();
  const detail = facilityDetail(venue, facilities, detailTab, context, area, location.hash === "#notices", plannedVisit(), {
    summary, vote: myPoolRating(venue.id), pending: savingRatings.has(venue.id), unavailable: ratingsFailed || unreadable,
  }, back);
  const point = detailMapSection(venue, area)?.location;
  if (!point) return detail;
  const nearby = findNearbyPools(venue, point, context);
  if (!nearby.length) return detail;
  const selectedAmenities = new Set<AmenityKey>();
  const municipality = municipalityCode(venue);
  const county = countyForMunicipality(municipality);
  const locations = [
    { code: municipality, name: municipalityName(municipality), path: pagePath(municipalityPagePath(municipality)) },
    { code: county, name: countyName(county), path: coveragePath("counties", county) },
  ].filter(({ name }) => name);
  return detail + `<section class="detail nearby-pools" aria-labelledby="nearby-pools-heading">
    <h2 id="nearby-pools-heading">${tHtml("nearbyPools")}</h2>
    ${locations.length ? `<nav class="nearby-locations" aria-label="${tHtml("location")}">
      ${locations.map(({ code, name, path }) => `<a href="${e(path)}">${activeMarket === "se" ? `<img src="${base}arms/${code}.png" width="18" height="22" alt="" loading="lazy" decoding="async">` : ""}<span>${e(name)}</span></a>`).join(' <span aria-hidden="true">·</span> ')}
    </nav>` : ""}
    <div class="cards compact-list">${nearby.map((result, index) =>
      facilityCard(result, context, thumbnails, selectedAmenities, {
        nearby: true, compact: true, expanded: false, favorite: favorites.has(result.facility.id), reorderable: false, index, cardThumbnails: catalogue?.cardThumbnails, failedThumbnails,
      })).join("")}</div></section>`;
}

async function loadRatings() {
  if (trialCatalogue || !navigator.onLine || ratingsLoading || savingRatings.size || Date.now() - ratingsChecked < 60_000) return;
  ratingsLoading = true;
  const revision = ratingRevision;
  try {
    const updated = await fetchPoolRatings(ratingsNeedRevalidation);
    if (revision !== ratingRevision) return;
    ratings = updated.ratings;
    unreadableRatings = updated.unavailable;
    ratingsChecked = Date.now();
    ratingsNeedRevalidation = false;
    ratingsFailed = false;
  } catch {
    if (revision !== ratingRevision) return;
    ratingsFailed = true;
  } finally {
    ratingsLoading = false;
    // A vote made during the first GET invalidates the response. A save that
    // finished first could not start a replacement while that GET was active.
    if (revision !== ratingRevision && (selectedFacility || popularDirectory() || popularCoverage())) void loadRatings();
  }
  if (selectedFacility) updateDetail();
  else if (popularCoverage()) updateCoverage();
  else if (popularDirectory() && view === "list") renderResults();
  else renderRatingsState();
}

async function updateRating(id: string, stars: number | null) {
  if (!navigator.onLine || savingRatings.has(id)) return;
  savingRatings.add(id);
  ++ratingRevision;
  updateDetail();
  let feedback: Message;
  try {
    const saved = await savePoolRating(id, stars);
    ratings = new Map(ratings).set(id, saved);
    unreadableRatings.delete(id);
    ratingsNeedRevalidation = true;
    feedback = stars === null ? "ratingRemoved" : "ratingSaved";
  } catch {
    feedback = "ratingFailed";
  } finally {
    savingRatings.delete(id);
  }
  updateDetail();
  if (selectedFacility === id) toast(feedback);
  else if (popularCoverage()) updateCoverage();
  else if (!selectedFacility && popularDirectory() && view === "list") renderResults();
  if (selectedFacility || popularDirectory() || popularCoverage()) void loadRatings();
}

// Incoming status, source text or ratings can add or remove controls before the
// visitor's position. Identify the section and action instead of using DOM order.
function detailControlKey(item: HTMLElement) {
  const panel = item.closest("details");
  const owner = item.closest<HTMLElement>("[data-detail-section], [data-facility]");
  return JSON.stringify([owner?.dataset.detailSection, owner?.dataset.facility,
    panel?.dataset.disclosure ?? (panel?.id || panel?.className), item.tagName,
    item.getAttribute("href"), item.dataset.action, item.dataset.tab, item.dataset.photoKey,
    item.dataset.rating, item.getAttribute("popovertarget"), item.getAttribute("popovertargetaction")]);
}

// Leaflet owns the active dialog, its markers and keyboard focus. A status
// change can update both sides of that panel without detaching the map.
function refreshAroundDetailMap(main: HTMLElement, markup: string) {
  const panel = main.querySelector<HTMLElement>("#detail-map");
  const current = panel?.parentElement;
  if (!panel || !current || current.parentElement !== main) return false;
  const template = document.createElement("template");
  template.innerHTML = markup;
  const nextPanel = template.content.querySelector<HTMLElement>("#detail-map");
  const next = nextPanel?.parentElement;
  if (!nextPanel || !next || next.parentNode !== template.content) return false;
  const replaceNeighbors = (anchor: Element, replacement: Element) => {
    const nodes = [...replacement.parentNode!.childNodes];
    const index = nodes.indexOf(replacement);
    while (anchor.previousSibling) anchor.previousSibling.remove();
    while (anchor.nextSibling) anchor.nextSibling.remove();
    anchor.before(...nodes.slice(0, index));
    anchor.after(...nodes.slice(index + 1));
  };
  replaceNeighbors(panel, nextPanel);
  replaceNeighbors(current, next);
  return true;
}

function updateDetail() {
  const venue = catalogue?.facilities.find(facility => facility.id === selectedFacility);
  const main = root.querySelector<HTMLElement>("#main");
  if (!venue || !main) return;
  syncVenueWarmup(venue);
  document.title = `${facilityPageTitle(venue.name, venue.municipality, locale)} · Voltura Swim`;
  updatePageMetadata(venue);
  const sameMap = detailTab === "map" && map && navigator.onLine &&
    map.primarySectionId === detailMapSection(venue, selectedArea())?.id;
  if (sameMap) renderDetailMap(venue);
  const markup = detailMarkup(venue);
  if (markup === lastDetailMarkup && !(detailTab === "map" && map && !sameMap)) {
    syncPhotoViewer(venue);
    return;
  }
  lastDetailMarkup = markup;
  const oldDetails = new Map([...main.querySelectorAll("details")].map(item => [detailControlKey(item), item.open]));
  const selection = new Map([...main.querySelectorAll<HTMLSelectElement>("[data-schedule]")].map(item => [detailControlKey(item), item.value]));
  const focused = document.activeElement;
  const focus = focused instanceof HTMLElement && focused !== main && main.contains(focused) ? detailControlKey(focused) : undefined;
  const ratingOpen = main.querySelector("#pool-rating")?.matches(":popover-open");
  const before = scrollY;
  const keptMap = sameMap && refreshAroundDetailMap(main, markup);
  const viewport = detailTab === "map" && !keptMap ? map?.viewport() : undefined;
  if (detailTab === "map" && !keptMap) {
    ++mapSequence;
    map?.destroy();
    map = undefined;
  }
  if (!keptMap) main.innerHTML = markup;
  syncPhotoViewer(venue);
  if (ratingOpen) {
    const trigger = main.querySelector<HTMLButtonElement>(".rating-trigger");
    trigger?.focus({ preventScroll: true });
    main.querySelector<HTMLElement>("#pool-rating")?.showPopover({ source: trigger ?? undefined });
  }
  if (detailTab === "map" && !keptMap) renderDetailMap(venue, viewport);
  main.querySelectorAll("details").forEach(item => {
    const open = oldDetails.get(detailControlKey(item));
    if (open !== undefined) item.open = open;
  });
  main.querySelectorAll<HTMLSelectElement>("[data-schedule]").forEach(item => {
    const saved = selection.get(detailControlKey(item));
    if (saved && [...item.options].some(option => option.value === saved)) {
      item.value = saved;
      item.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
  if (focus && !focused?.isConnected) {
    const control = [...main.querySelectorAll<HTMLElement>("a, button, summary, select")].find(item => detailControlKey(item) === focus);
    const next = control?.matches('[data-rating="remove"][hidden]')
      ? main.querySelector<HTMLElement>(".rating-star") : control;
    const fallback = focused instanceof HTMLElement && focused.dataset.photoKey ? photoReturnControl(focused)
      : focused instanceof HTMLElement && focused.dataset.tab ? main.querySelector<HTMLElement>('.detail-tabs [aria-pressed="true"]') : undefined;
    (next ?? fallback)?.focus({ preventScroll: true });
  }
  scrollTo(0, before);
}

function syncResultFilterNote() {
  const note = root.querySelector<HTMLElement>("#result-filter-note");
  if (note) note.hidden = extraOpen || !catalogue || !(filters.amenities.size || filters.length || filters.temperature
    || filters.open || filters.plan || filters.booking === "bookingRequired");
}

function syncFilters() {
  const input = root.querySelector<HTMLInputElement>("#query");
  if (!input) return;
  input.value = filters.query;
  root.querySelector('[data-action="filters"]')?.setAttribute("aria-expanded", String(extraOpen));
  const extraPanel = root.querySelector<HTMLElement>("#extra-filters");
  if (extraPanel) extraPanel.hidden = !extraOpen;
  syncResultFilterNote();
  root.querySelector('[data-action="open-filter"]')?.setAttribute("aria-pressed", String(filters.open === true));
  root.querySelector('[data-action="plan"]')?.setAttribute("aria-expanded", String(plannerOpen));
  const planPanel = root.querySelector<HTMLElement>("#planner");
  if (planPanel) planPanel.hidden = !plannerOpen;
  for (const select of root.querySelectorAll<HTMLSelectElement>("#extra-filters select")) {
    if (select.name === "radius") select.value = String(filters.radius || 50);
    else select.value = String(filters[select.name as "environment" | "access" | "booking" | "length" | "temperature" | "open"]);
  }
  for (const key of ["operator", "county", "municipality"] as const) {
    const value = root.querySelector(`#${key}-value`);
    if (value) value.textContent = directoryPickerLabel(key);
  }
  root.querySelector('[data-action="near-me"]')?.setAttribute("aria-pressed", String(Boolean(filters.radius)));
  const radiusField = root.querySelector<HTMLElement>("#radius-field");
  if (radiusField) radiusField.hidden = !filters.radius;
  const spa = root.querySelector<HTMLInputElement>('#extra-filters input[name="spa"]');
  if (spa) spa.checked = filters.spa;
  for (const checkbox of root.querySelectorAll<HTMLInputElement>('#extra-filters input[name="amenities"]')) {
    checkbox.checked = filters.amenities.has(checkbox.value as AmenityKey);
  }
}

function directoryFilterLabels(current: Filters): Record<string, string> {
  return {
    query: current.query.trim(), open: current.open ? openingFilterLabel(current.open) : "",
    environment: current.environment ? t(current.environment) : "",
    access: current.access ? t(current.access) : "",
    booking: current.booking ? t(current.booking) : "",
    length: current.length ? formatLengths([current.length], locale, settings.units) : "",
    temperature: current.temperature ? `≥ ${current.temperature} °C` : "",
    operator: current.operator,
    area: current.radius ? "" : municipalityName(current.municipality) || countyName(current.county),
    radius: current.radius ? `${t("nearMe")} · ${radiusLabel(current.radius)}` : "",
    plan: current.plan ? `${formattedDate(current.plan.date, locale, { day: "numeric", month: "short" })} · ${time(current.plan.minute)}${current.plan.duration
      ? " · " + new Intl.NumberFormat(locale, { style: "unit", unit: "minute" }).format(current.plan.duration) : ""}` : "",
    exclude: current.exclude ? t("alternative") : "",
    spa: current.spa ? t("spa") : "",
    ...Object.fromEntries([...current.amenities].map(key => [key, t(key)])),
  };
}

function renderChips(current = filters) {
  const chips = root.querySelector<HTMLElement>("#chips")!;
  const focused = document.activeElement as HTMLElement | null;
  const focusKey = chips.contains(focused) ? focused?.dataset.remove ?? focused?.dataset.action : undefined;
  const badge = root.querySelector<HTMLElement>(".filter-count");
  if (badge) {
    const filterCount = [current.open, current.environment, current.access, current.booking, current.length, current.temperature, current.spa,
      current.operator, current.county || current.municipality || current.radius].filter(Boolean).length + current.amenities.size;
    badge.hidden = !filterCount;
    badge.textContent = filterCount ? new Intl.NumberFormat(locale).format(filterCount) : "";
  }
  const items = Object.entries(directoryFilterLabels(current)).filter(([key, label]) => key !== "query" && label);
  chips.innerHTML = items.map(([key, label]) => {
    const isOperator = key === "operator";
    return `<button class="chip" data-remove="${key}" aria-label="${e(t("remove", { filter: label }))}"${isOperator ? ` data-tooltip="${e(label)}"` : ""}>${isOperator ? operatorLogo(label, true) : e(label)}${icon("close", 15)}</button>`;
  }).join("")
    + (items.length ? `<button class="text-button clear" data-action="clear">${tHtml("clear")}</button>` : "");
  if (focusKey) [...chips.querySelectorAll("button")].find(button =>
    (button.dataset.remove ?? button.dataset.action) === focusKey)?.focus({ preventScroll: true });
  chips.hidden = items.length === 0;
  return items.length > 0 || Boolean(current.query.trim());
}

function resultCards(results: ReturnType<typeof findFacilities>, start: number, end: number, reorderable = false,
  matchingFavorites?: ReadonlySet<string>) {
  const context = ctx();
  const guide = guideDirectoryScope();
  const longCourseWords = routedPath() === stockholmLongCoursePath ? stockholmGuideText(locale) : undefined;
  const amenities = guide ? new Set<AmenityKey>() : filters.amenities;
  const showRatings = popularDirectory(guide);
  return results.slice(start, end).map((result, index) => {
    const sources = longCourseWords ? result.sections.flatMap(section => longCourseOfficialLinks(section, longCourseWords)
      .map(source => result.sections.length === 1 ? source : { ...source, label: `${t(section.environment)} · ${source.label}` })) : undefined;
    return facilityCard(result, context, thumbnails, amenities, { compact: settings.compact,
      expanded: expandedFeatures.has(result.facility.id), favorite: favorites.has(result.facility.id), reorderable, index: start + index,
      cardThumbnails: catalogue?.cardThumbnails, failedThumbnails, matchesFilters: matchingFavorites?.has(result.facility.id), sources,
      rating: showRatings ? ratings.get(result.facility.id) : undefined });
  }).join("");
}

function usesCardWindow() {
  return touchList.matches && nearbyCards && listResults.length > listPageSize;
}

function trackCardLayout(width: number) {
  const layout = JSON.stringify([width, settings.compact, locale, settings.units]);
  if (layout !== listCardLayout) {
    listCardLayout = layout;
    listCardEstimate = undefined;
    listCardHeights.clear();
  }
}

function windowCardSummaries() {
  const fallback = settings.compact ? 82 : 220;
  listCardEstimate ??= listCardHeights.size
    ? Math.round([...listCardHeights.values()].reduce((sum, height) => sum + height, 0) / listCardHeights.size) : fallback;
  const cardClass = settings.compact ? "card compact-card" : "card";
  return listResults.map((result, index) => {
    const { id, name } = result.facility;
    const { link } = facilityCardRoute(result);
    return `<article class="${cardClass}" data-facility="${e(id)}" data-window-index="${index}" data-window-placeholder
      style="min-height:${listCardHeights.get(id) ?? listCardEstimate}px"><h2><a href="${link}" data-nav="detail">${e(name)}</a></h2></article>`;
  }).join("");
}

function untrackCard(card: HTMLElement) {
  nearbyCards?.unobserve(card);
  const row = card.querySelector<HTMLElement>(".card-features");
  if (row) {
    featureResize.unobserve(row);
    nearbyFeatureRows.delete(row);
  }
}

function watchFeatureRow(row: HTMLElement) {
  nearbyFeatureRows.add(row);
  featureResize.observe(row);
}

function loadCardThumbnail(card: Element, lazy = false) {
  const thumb = card.querySelector<HTMLImageElement>(".lane-art img[data-src]");
  if (!thumb?.dataset.src) return;
  if (lazy) thumb.loading = "lazy";
  thumb.src = thumb.dataset.src;
  delete thumb.dataset.src;
}

function trackCards(cards: Iterable<Element>) {
  const rows: HTMLElement[] = [];
  for (const card of cards) {
    if (nearbyCards) {
      nearbyCards.observe(card);
      continue;
    }
    loadCardThumbnail(card, true);
    const row = card.querySelector<HTMLElement>(".card-features:not([data-expanded])");
    if (row) {
      watchFeatureRow(row);
      rows.push(row);
    }
  }
  fitFeatures(rows);
}

function resetCardObservers() {
  directoryWindow?.disconnect();
  directoryWindow = undefined;
  cancelListRealignment();
  cancelAnimationFrame(listAppendFrame);
  listAppendFrame = 0;
  nearbyCards?.disconnect();
  featureResize.disconnect();
  nearbyFeatureRows.clear();
}

function appendCards(cards: HTMLElement, end: number) {
  const start = visibleCards;
  cards.insertAdjacentHTML("beforeend", resultCards(listResults, start, end));
  visibleCards = end;
  const added: Element[] = [];
  for (let index = start; index < end; index++) added.push(cards.children[index]);
  trackCards(added);
}

function syncResultPaging() {
  const paging = root.querySelector(".results-paging");
  if (!paging) return;
  const remaining = listResults.length - visibleCards;
  if (showAll || remaining <= 0) {
    paging.remove();
    return;
  }
  const menuToggle = paging.querySelector<HTMLButtonElement>("#more-results-toggle");
  if (menuToggle) menuToggle.disabled = remaining <= listPageSize;
}

function cancelListRealignment() {
  cancelAnimationFrame(listRestoreFrame);
  listRestoreFrame = 0;
}

function restoreListPosition(cards: HTMLElement, position: ExpandedListState, onRestored?: () => void) {
  const card = position.facility && typeof position.offset === "number"
    ? cards.querySelector<HTMLElement>(`[data-facility="${CSS.escape(position.facility)}"]`) : null;
  const { offset } = position;
  if (!card || offset === undefined) {
    scrollTo({ top: position.top, behavior: "instant" });
    onRestored?.();
    return;
  }
  directoryWindow?.reveal(card);
  const align = () => {
    const shift = card.getBoundingClientRect().top - offset;
    if (Math.abs(shift) >= 1) scrollBy({ top: shift, behavior: "instant" });
  };
  align();
  if (getComputedStyle(card).contentVisibility !== "auto") {
    onRestored?.();
    return;
  }
  // Nearby desktop cards replace their estimated heights once they enter the viewport.
  let framesRemaining = 3;
  const realign = () => {
    if (!card.isConnected) return;
    align();
    if (--framesRemaining > 0) listRestoreFrame = requestAnimationFrame(realign);
    else {
      listRestoreFrame = 0;
      onRestored?.();
    }
  };
  listRestoreFrame = requestAnimationFrame(realign);
}

function continueShowingAll(cards: HTMLElement) {
  if (visibleCards >= listResults.length) {
    cards.removeAttribute("aria-busy");
    const restore = listPositionToRestore;
    listPositionToRestore = undefined;
    if (restore && sameListUrl(restore.url, listUrl())) {
      restoreListPosition(cards, restore, saveExpandedListPosition);
    }
    return;
  }
  cards.setAttribute("aria-busy", "true");
  listAppendFrame = requestAnimationFrame(() => {
    listAppendFrame = 0;
    appendCards(cards, Math.min(visibleCards + appendBatchSize, listResults.length));
    continueShowingAll(cards);
  });
}

function renderRatingsState() {
  const notice = root.querySelector<HTMLElement>("#ratings-state");
  if (!notice) return;
  notice.hidden = !popularDirectory() || Boolean(ratingsChecked) || navigator.onLine && !ratingsFailed;
  notice.textContent = notice.hidden ? "" : t("ratingsUnavailable");
}

function scrollToFilteredResults() {
  const heading = root.querySelector<HTMLElement>("#matching-results-heading");
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function directoryTitle() {
  if (activeMarket !== "se") {
    const title = municipalityGuideTitle(locale, localizedMarketName(activeMarket, locale));
    return `${view === "map" ? t("map") + " · " : ""}${title} · Voltura Swim`;
  }
  const heading = locale === "sv"
    ? view === "map" ? "Karta över simhallar och bassängbad i Sverige" : "Simhallar och bassängbad i Sverige"
    : view !== "map" ? t("intro") : locale === "en" ? "Swimming pool map of Sweden" : `${t("map")} · ${t("intro")}`;
  return `${heading} · Voltura Swim`;
}

function renderBackgroundResults() {
  const wait = 200 - (performance.now() - lastScrollAt);
  clearTimeout(backgroundResultsTimer);
  if (showAll && view === "list" && wait > 0) {
    backgroundResultsTimer = window.setTimeout(renderBackgroundResults, wait);
  } else renderResults();
}

function emptySearch(recovery: ReturnType<typeof directoryRecovery>, showUnconfirmed: boolean, now: Date, online: boolean, date?: string) {
  const heading = recovery.kind === "coverage" ? "noPoolListing" : "noResults";
  let actions: string;
  switch (recovery.kind) {
    case "time": {
      const { date, minute } = recovery.plan;
      const day = formattedDate(date, locale, { weekday: "short", day: "numeric", month: "short" });
      actions = `<button type="button" class="button" data-action="recover-search-time" data-recovery-focus="time"
        data-date="${date}" data-minute="${minute}">${icon("calendar", 17)}${tHtml("trySwimTime", { day, time: time(minute) })}</button>`;
      break;
    }
    case "radius":
    case "remove": {
      const count = t(recovery.count === 1 ? "oneResult" : "results", { count: recovery.count });
      const radius = recovery.kind === "radius";
      const label = radius ? t("widenSearchRadius", { radius: radiusLabel(recovery.radius) })
        : t("remove", { filter: directoryFilterLabels(filters)[recovery.filter] });
      const action = radius ? `data-action="recover-search-radius" data-radius="${recovery.radius}"` : `data-remove="${e(recovery.filter)}"`;
      actions = `<button type="button" class="button" ${action} data-recovery-focus="${recovery.kind}">
        ${icon(radius ? "nearby" : "filter", 17)}<span>${e(label)} <span class="recovery-count">· ${e(count)}</span></span></button>`;
      break;
    }
    case "unconfirmed": {
      const pools = recovery.pools.flatMap(({ facility, sections }) => sections.map(section => {
        const label = facility.sections.length > 1 ? `${facility.name} · ${localizedPoolLabel(section.name, locale).text}` : facility.name;
        const source = href(section.sources.hours.url);
        const message = detailedTimetable(facility, [section], now, online, date) ? "timetableNoMatch" : "unconfirmed";
        return `<li><div><strong>${e(label)}</strong><span class="badge unconfirmed">${icon("info", 15)}${tHtml(message)}</span></div>
          ${source === "#" ? "" : `<a href="${source}" data-recovery-focus="${e(facility.id + "/" + section.id)}"
            aria-label="${e(t("officialHours") + " · " + label)}">${tHtml("officialHours")}</a>`}</li>`;
      })).join("");
      return `<div class="empty search-empty"><h2 class="empty-message">${icon("search", 22)}${tHtml(heading)}</h2>
        <details class="recovery-hours"${showUnconfirmed ? " open" : ""}>
          <summary class="button" data-recovery-focus="unconfirmed">${icon("clock", 17)}${tHtml("reviewUnconfirmedHours")}${icon("down", 15)}</summary>
          <ul class="recovery-pools" role="list">${pools}</ul></details></div>`;
    }
    case "coverage":
      actions = `<a class="button" href="${coveragePath("counties", recovery.county)}" data-recovery-focus="coverage">${icon("map", 17)}${tHtml("browseCounties")}</a>
        <button type="button" class="text-button" data-action="report" data-recovery-focus="report"
          data-municipality="${e(recovery.municipality)}">${tHtml("reportMissing")}</button>`;
      break;
    case "filters":
      actions = `<button type="button" class="button" data-action="edit-search-filters" data-recovery-focus="filters">${icon("sliders", 17)}${tHtml("editFilters")}</button>`;
      break;
  }
  if (recovery.kind === "coverage" && filters.query.trim()) {
    actions = `<button class="button" data-action="clear-search">${tHtml("clearSearch")}</button>${actions}`;
  }
  return `<div class="empty search-empty"><h2 class="empty-message">${icon("search", 22)}${tHtml(heading)}</h2>
    <div class="recovery-actions">${actions}</div></div>`;
}

function renderResults(listPosition = view === "list" ? expandedListPosition() : undefined) {
  clearTimeout(backgroundResultsTimer);
  const target = root.querySelector<HTMLElement>("#results");
  if (!target) return;
  const clearSearch = root.querySelector<HTMLButtonElement>('[data-action="clear-search"]');
  if (clearSearch) clearSearch.hidden = !filters.query;
  const guide = guideDirectoryScope();
  if (!guide && locationFix && (!sortPreference || usesDistanceSort(sortPreference))) sort = sortPreference ?? "nearest";
  const { includeSection, ...scope } = guide ?? {};
  const activeFilters = guide ? { ...initialFilters(), ...scope, operator: guideOperator } : filters;
  scheduleScrollUpdate();
  cancelFavoriteReorder?.();
  cancelFavoriteReorder = undefined;
  const url = new URL(location.href);
  if (guide) {
    if (view === "map") url.searchParams.set("view", "map");
    else url.searchParams.delete("view");
    for (const link of root.querySelectorAll<HTMLAnchorElement>("[data-follow-spa-view]")) {
      const destination = new URL(link.href);
      if (view === "map") destination.searchParams.set("view", "map");
      else destination.searchParams.delete("view");
      if (link.href !== destination.href) link.href = destination.href;
    }
  } else {
    if (!routedPath(url.pathname) || isPoolMap(url.pathname)) {
      url.pathname = pagePath(view === "map" ? poolMapPath : "");
    }
    url.searchParams.delete(browseAreaParam);
    for (const key of ["county", "municipality"] as const) {
      if (filters[key]) url.searchParams.set(key, filters[key]);
      else url.searchParams.delete(key);
    }
  }
  if (url.href !== location.href) {
    const pageChanged = url.pathname !== location.pathname;
    history.replaceState(history.state, "", url);
    syncFooterLanguage();
    if (pageChanged) {
      syncPageLinks();
      updatePageMetadata();
    }
  }
  resetCardObservers();
  const { now, online } = ctx();
  const note = root.querySelector("#long-course-note-text");
  if (note && catalogue) {
    const text = stockholmLongCourseNote(catalogue, stockholmGuideText(locale), localClock(now).date);
    if (text !== note.textContent) note.textContent = text;
  }
  if (!guide) {
    if (filters.plan) refreshPlanDates(localClock(now).date);
    saveDirectoryState();
  }
  syncResultFilterNote();
  const filterKey = JSON.stringify([guide ? routedPath() : "", { ...activeFilters, amenities: [...activeFilters.amenities].sort() }]);
  const filtersChanged = filterKey !== featuresFilterKey;
  if (filtersChanged) {
    expandedFeatures.clear();
    featuresFilterKey = filterKey;
  }
  const facilities = catalogue?.facilities ?? [];
  const point = locationFix?.point;
  const resultSort = guide ? guideResultSort(guide) : sort;
  const results = findFacilities(facilities, activeFilters, resultSort === "count" ? "name" : resultSort, point, now, online, ratings, { includeSection });
  const waitingForLocation = Boolean(activeFilters.radius && !point && locationPending);
  const emptyResult = !results.length && !waitingForLocation;
  if (resultSort === "count") {
    const groups = new Map<string, typeof results>();
    for (const result of results) {
      const code = countyForMunicipality(municipalityCode(result.facility));
      const group = groups.get(code) ?? [];
      group.push(result);
      groups.set(code, group);
    }
    results.splice(0, results.length, ...[...groups].sort(([first, a], [second, b]) =>
      b.length - a.length || countyName(first).localeCompare(countyName(second), marketInfo.language)).flatMap(([, group]) => group));
  }
  const favoriteResults = !guide && view === "list" && favorites.size
    ? findFacilities(facilities.filter(facility => favorites.has(facility.id)), initialFilters(), "name", point, now, online)
    : [];
  const pinnedById = new Map(favoriteResults.map(result => [result.facility.id, result]));
  if (pinnedById.size) for (const result of results) {
    if (pinnedById.has(result.facility.id)) pinnedById.set(result.facility.id, result);
  }
  const pinned = [...favorites].flatMap(id => pinnedById.get(id) ?? []);
  const nextListKey = JSON.stringify([filterKey, resultSort]);
  if (nextListKey !== listResultKey) {
    if (!showAll || filtersChanged) visibleCards = listPageSize;
    listResultKey = nextListKey;
  }
  const count = root.querySelector<HTMLElement>("#result-count")!;
  const locationState = root.querySelector<HTMLElement>("#location-state");
  const sortSelect = root.querySelector<HTMLSelectElement>("#sort");
  const hideSortOptions = Boolean(catalogue && emptyResult);
  if (sortSelect) {
    sortSelect.value = sort;
    sortSelect.parentElement!.hidden = hideSortOptions;
  }
  const nearest = root.querySelector<HTMLButtonElement>('[data-action="nearest-sort"]');
  if (nearest) {
    nearest.hidden = hideSortOptions;
    nearest.setAttribute("aria-pressed", String(sort === "nearest"));
  }
  const density = root.querySelector<HTMLButtonElement>('[data-action="density"]');
  if (density) {
    density.hidden = view === "map";
    density.setAttribute("aria-pressed", String(settings.compact));
  }
  const guideSort = root.querySelector<HTMLElement>(".guide-sort");
  if (guideSort) guideSort.hidden = view === "map";
  const guideSortSelect = guideSort?.querySelector("select");
  if (guideSortSelect) guideSortSelect.value = resultSort;
  syncGuideLocationButton();
  if (locationState) {
    const show = guide ? view === "list" && (locationError || locationPending)
      : locationError || (usesDistanceSort(sort) || filters.radius) && locationPending;
    locationState.hidden = !show;
    updateLocationStatus(locationState, show ? t(locationPending ? "locating" : guide ? "mapLocationUnavailable" : "locationFailed") : "",
      show ? locationPending ? "info" : "warning" : undefined);
  }
  renderRatingsState();
  const resultCount = !catalogue || waitingForLocation ? "" : resultCountLabel(results.length, guide?.spa);
  if (count.textContent !== resultCount) count.textContent = resultCount;
  const filterTotal = root.querySelector(".filter-results span");
  if (filterTotal) filterTotal.textContent = resultCount || t("jumpToResults");
  const filtering = renderChips(guide ? { ...initialFilters(), operator: guideOperator } : filters);
  if (!catalogue) {
    // Reserve room beside the location button without announcing a snapshot as a live result.
    const listed = guide ? currentPublishedPage()?.listingCount : snapshotMarketCount(activeMarket);
    if (loading && listed) count.dataset.pendingCount = resultCountLabel(listed, guide?.spa);
    const message = loading && guide?.spa ? loadingSpas[locale] : t(loading ? "loading" : "failed");
    target.innerHTML = `<div class="empty"><p class="empty-message" role="status">${icon(loading ? "swim" : "info", 22)}${e(message)}</p>${loading ? "" : `<button class="button" data-action="retry">${tHtml("retry")}</button>`}</div>`;
    return;
  }
  if (view === "list" || !results.length) {
    const showFavoriteCards = pinned.length > 0 && !favoritesCollapsed;
    listResults = pinned.length && (!filtering || showFavoriteCards)
      ? results.filter(result => !pinnedById.has(result.facility.id)) : results;
    ++mapSequence;
    map?.destroy();
    map = undefined;
    const focused = document.activeElement as HTMLElement | null;
    const focusFacility = focused?.closest<HTMLElement>("[data-facility]")?.dataset.facility;
    const focusUrl = focused instanceof HTMLAnchorElement ? focused.getAttribute("href") : null;
    const focusDirections = Boolean(focused?.dataset.directions);
    const focusFeatures = focused?.matches(".more-features, [data-pill]");
    const featureText = focused?.matches("[data-pill]") ? focused.textContent : undefined;
    const collapsedWhileFocused = favoritesCollapsed && focused?.closest("#favorite-cards");
    const focusFavorite = focused?.matches(".favorite-button");
    const focusGrip = focused?.matches(".favorite-grip");
    const focusOperator = focused?.matches(".operator-filter");
    const menuOpener = focused?.closest<HTMLElement>("#more-results-menu")?.dataset.trigger;
    const pagingAction = menuOpener ? document.getElementById(menuOpener)?.dataset.action
      : focused?.matches(".more-results button") ? focused.dataset.action : undefined;
    const recoveryFocus = focused?.dataset.recoveryFocus;
    const resultNavigation = focused?.matches('[data-action="toggle-favorites"], [data-action="jump-to-results"], #matching-results-heading') ? focused : undefined;
    const cardClass = settings.compact ? "cards compact-list" : "cards";
    const matchingFavorites = filtering && showFavoriteCards
      ? new Set(results.filter(result => pinnedById.has(result.facility.id)).map(result => result.facility.id)) : undefined;
    const favoriteCards = pinned.length ? `<section class="favorites" aria-labelledby="favorites-title">
      <div class="pinned-heading"><h2 id="favorites-title"><button type="button" class="favorites-toggle" data-action="toggle-favorites"
        aria-expanded="${showFavoriteCards}" aria-controls="favorite-cards">${icon("heart", 19)}${tHtml("favorites")}<span class="favorites-chevron">${icon("chevron", 16)}</span></button></h2>
        ${filtering && showFavoriteCards ? `<button type="button" class="text-button jump-to-results" data-action="jump-to-results">${tHtml("jumpToResults")}${icon("down", 16)}</button>` : ""}</div>
      <div id="favorite-cards" ${showFavoriteCards ? `class="${cardClass} favorite-cards"` : "hidden"}>
        ${showFavoriteCards ? resultCards(pinned, 0, pinned.length, pinned.length > 1, matchingFavorites) : ""}</div></section>` : "";
    const windowed = showAll && usesCardWindow();
    if (windowed) {
      trackCardLayout(target.clientWidth);
      visibleCards = listResults.length;
    }
    const remaining = listResults.length - visibleCards;
    const listActions = view === "list" && listResults.length >= (guide ? 1 : listPageSize) ? `<div class="more-results">
      ${!showAll && remaining > 0 ? `<div class="results-paging">
        <button id="more-results-button" type="button" class="button" data-action="more-results">${tHtml("showMore")}</button>
        <button id="more-results-toggle" type="button" class="button" data-action="more-results-menu"${remaining <= listPageSize ? " disabled" : ""}
          aria-label="${tHtml("moreResultOptions")}" aria-haspopup="menu" aria-controls="more-results-menu" aria-expanded="false">${icon("chevron", 18)}</button>
        <div id="more-results-menu" class="results-context-menu" role="menu" hidden aria-labelledby="more-results-toggle">
          <button type="button" role="menuitem" tabindex="-1" data-action="all-results">${icon("list", 17)}${tHtml("showAll")}</button>
        </div></div>` : ""}
      ${backToTopButton(t("backToTop"), guide ? "conditional" : "inline")}</div>` : "";
    const emptyMarkup = !emptyResult ? "" : !guide || scope.municipality && !guideOperator
      ? emptySearch(directoryRecovery(facilities, activeFilters, point, now, online),
        !filtersChanged && Boolean(target.querySelector(".recovery-hours[open]")), now, online, activeFilters.plan?.date)
      : `<div class="empty"><h2 class="empty-message">${icon("search", 22)}${tHtml("noResults")}</h2>
        ${guideOperator ? `<button class="button" data-action="clear">${tHtml("clear")}</button>` : ""}</div>`;
    const matchingCards = listResults.length
      ? `<div class="${cardClass}" id="filtered-cards"${guide ? " data-back-to-top-list" : ""}${windowed ? " data-card-window" : ""}>${windowed ? windowCardSummaries() : resultCards(listResults, 0, visibleCards)}</div>${listActions}`
      : emptyMarkup;
    const showResultsHeading = pinned.length && (matchingCards || filtering) || filtering && location.hash === filteredResultsHash;
    const resultsSection = showResultsHeading ? `<section class="matching-results" aria-labelledby="matching-results-heading">
      <h2 id="matching-results-heading" tabindex="-1">${icon(filtering ? "filter" : "list", 19)}${tHtml(filtering ? "filteredResults" : "otherPools")}</h2>
      ${matchingCards || (matchingFavorites?.size ? `<p class="muted">${tHtml("matchesInFavorites")}</p>` : "")}</section>` : matchingCards;
    target.innerHTML = emptyResult ? resultsSection + favoriteCards : favoriteCards + resultsSection;
    trackCards(target.querySelectorAll(".cards > .card:not([data-window-placeholder])"));
    const matchingList = target.querySelector<HTMLElement>("#filtered-cards");
    if (matchingList) matchingList.dataset.listUrl = listUrl();
    history.scrollRestoration = showAll && matchingList ? "manual" : "auto";
    if (windowed && matchingList) {
      directoryWindow = observeCardWindow(matchingList, listCardHeights,
        index => resultCards(listResults, index, index + 1), card => trackCards([card]), untrackCard);
    }
    const favoriteList = target.querySelector<HTMLElement>(".favorite-cards");
    if (favoriteList && pinned.length > 1) cancelFavoriteReorder = bindFavoriteReorder(favoriteList, reorderFavorites);
    if (focusFacility) {
      const card = target.querySelector<HTMLElement>(`[data-facility="${focusFacility}"]`);
      if (card && card.parentElement === matchingList) directoryWindow?.reveal(card);
      const featureRow = focusFeatures && card?.querySelector<HTMLElement>(".card-features");
      if (featureRow) fitFeatures([featureRow]);
      const feature = featureRow && featureText
        ? [...featureRow.querySelectorAll<HTMLElement>("[data-pill]:not([hidden])")].find(node => node.textContent === featureText)
        : undefined;
      if (feature) feature.tabIndex = -1;
      const next = collapsedWhileFocused ? target.querySelector<HTMLElement>(".favorites-toggle")
        : focusGrip ? card?.querySelector<HTMLElement>(".favorite-grip")
        : focusFavorite ? card?.querySelector<HTMLElement>(".favorite-button")
        : focusDirections ? card?.querySelector<HTMLElement>("[data-directions]")
        : focusFeatures ? feature ?? card?.querySelector<HTMLElement>(".more-features:not([hidden])")
        : focusOperator ? card?.querySelector<HTMLElement>(".operator-filter")
        : [...(card?.querySelectorAll<HTMLAnchorElement>("a") ?? [])].find(link => link.getAttribute("href") === focusUrl);
      (next ?? card?.querySelector<HTMLElement>("h2 a") ?? directoryFocusTarget())?.focus({ preventScroll: true });
    } else if (resultNavigation) {
      const selector = resultNavigation.id ? "#matching-results-heading" : `[data-action="${resultNavigation.dataset.action}"]`;
      (target.querySelector<HTMLElement>(selector) ?? count).focus({ preventScroll: true });
    } else if (recoveryFocus) {
      (target.querySelector<HTMLElement>(`[data-recovery-focus="${CSS.escape(recoveryFocus)}"]`)
        ?? target.querySelector<HTMLElement>("[data-recovery-focus]") ?? count).focus({ preventScroll: true });
    } else if (pagingAction) {
      const restorePagingFocus = () => (target.querySelector<HTMLElement>(`.more-results [data-action="${pagingAction}"]:enabled`) ??
        target.querySelector<HTMLElement>(".more-results button:enabled") ?? directoryFocusTarget())?.focus({ preventScroll: true });
      if (guide && pagingAction === "back-to-top") requestAnimationFrame(restorePagingFocus);
      else restorePagingFocus();
    }
    if (!filtersChanged && listPosition && matchingList && sameListUrl(listPosition.url, listUrl())) {
      restoreListPosition(matchingList, listPosition);
    }
    if (showAll && matchingList) continueShowingAll(matchingList);
    if (jumpToFilteredResults) {
      jumpToFilteredResults = false;
      requestAnimationFrame(() => { if (location.hash === filteredResultsHash) scrollToFilteredResults(); });
    }
    return;
  }
  history.scrollRestoration = "auto";
  if (!online) {
    revealMapOnMount = false;
    map?.destroy();
    map = undefined;
    target.innerHTML = `<div class="empty">${tHtml("mapUnavailable")}</div>`;
    return;
  }
  if (!results.some(result => result.sections.some(section => section.location))) {
    revealMapOnMount = false;
    ++mapSequence;
    map?.destroy();
    map = undefined;
    target.innerHTML = `<p class="empty" role="status">${tHtml("mapNoPins")}</p>`;
    return;
  }
  if (map) {
    updateMap(map, results);
    revealMountedMap(map);
    return;
  }
  mountMap(target, results, active => {
    const saved = returnMap;
    returnMap = undefined;
    if (saved?.filterKey === filterKey) {
      const focused = document.activeElement;
      const restoreMarkerFocus = focused === document.body || focused === root.querySelector('[data-view="map"]');
      active.restoreViewport(saved.viewport, restoreMarkerFocus ? saved.section : undefined);
    }
  });
}

function renderDetailMap(venue: Facility, viewport?: ReturnType<SwimMap["viewport"]>) {
  const target = root.querySelector<HTMLElement>("#detail-map");
  if (!target) return;
  if (!navigator.onLine) {
    revealMapOnMount = false;
    target.textContent = t("mapUnavailable");
    return;
  }
  const section = detailMapSection(venue, selectedArea());
  if (!section?.location) {
    revealMapOnMount = false;
    return;
  }
  const context = ctx();
  const nearby = findNearbyPools(venue, section.location, context);
  const framingSections = new Set([section.id, ...nearby.map(pool => (pool.nearestSection ?? pool.sections[0]).id)]);
  const results = findFacilities(catalogue!.facilities, initialFilters(), "name", undefined, context.now, context.online)
    .map(pool => pool.facility.id === venue.id ? { ...pool, sections: [section] } : pool);
  if (map) updateMap(map, results, framingSections);
  else if (!target.querySelector("#map")) mountMap(target, results, active => {
    if (viewport) active.restoreViewport(viewport);
    active.highlightPrimaryPin(viewport?.primaryPulseStartedAt);
  }, { primarySectionId: section.id, framingSections });
}

function revealMountedMap(active: SwimMap) {
  if (!revealMapOnMount) return;
  revealMapOnMount = false;
  active.revealOnPage();
}

function mountMap(target: HTMLElement, results: ReturnType<typeof findFacilities>, afterMount: (active: SwimMap) => void,
  detail?: { primarySectionId: string; framingSections: ReadonlySet<string> }) {
  const primarySectionId = detail?.primarySectionId;
  const errorMessage = `<p class="map-error muted" hidden>${tHtml("mapUnavailable")}</p>`;
  const frame = `<div class="map-frame"><dialog id="map-surface" class="map-surface" aria-label="${tHtml("mapLabel")}" open>
      <div id="map" class="leaflet-shell" aria-label="${tHtml("mapLabel")}"></div></dialog></div>`;
  // A late tile error must leave the revealed map in place.
  target.innerHTML = frame + errorMessage;
  const error = target.querySelector<HTMLElement>(".map-error")!;
  const container = target.querySelector<HTMLElement>("#map")!;
  const surface = target.querySelector<HTMLDialogElement>("#map-surface")!;
  const sequence = ++mapSequence;
  const onError = (failed: boolean) => { error.hidden = !failed; };
  venueWarmup.openMap();
  void import("./map").then(({ createMap }) => {
    if (sequence !== mapSequence || !container.isConnected) return;
    map = createMap(container, surface, onError, {
      fullscreen: { open: t("fullscreenMap"), close: t("exitFullscreenMap") },
      locateLabel: t("mapLocate"), locatePending: t("locating"), locateError: t("mapLocationUnavailable"),
      zoom: { in: t("zoomIn"), out: t("zoomOut") }, leafletAbout: t("leafletAbout"), closePopup: t("close"),
      requestLocation: useLocation, primarySectionId,
      clusterLabel: mapPreview === "pins" ? undefined : count => t("results", { count }),
    });
    updateMap(map, results, detail?.framingSections);
    map.resize();
    afterMount(map);
    revealMountedMap(map);
  }).catch(() => {
    if (sequence !== mapSequence || !container.isConnected) return;
    revealMapOnMount = false;
    target.prepend(error);
    onError(true);
  });
}

function fitFeatures(rows: HTMLElement[]) {
  const measuredRows = rows.flatMap(row => {
    const available = row.clientWidth;
    if (row.hasAttribute("data-expanded") || !available || featureWidths.get(row) === available) return [];
    featureWidths.set(row, available);
    const more = row.querySelector<HTMLButtonElement>(".more-features")!;
    const pills = [...row.querySelectorAll<HTMLElement>("[data-pill]")];
    const transfer = more === document.activeElement ? pills.find(pill => pill.hidden) : undefined;
    return [{ row, available, pills, more, transfer }];
  });
  // Reveal and measure across the whole batch before writing the final layout.
  for (const { pills, more } of measuredRows) {
    for (const pill of pills) pill.hidden = false;
    more.hidden = false;
  }
  const visibleCounts = measuredRows.map(({ row, available, pills, more }) => {
    const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0;
    const widths = pills.map(pill => pill.getBoundingClientRect().width);
    let visible = widths.length;
    let used = widths.reduce((total, width) => total + width, 0) + gap * Math.max(0, visible - 1);
    if (used <= available) return visible;
    const buttonWidth = more.getBoundingClientRect().width;
    while (visible && used + gap + buttonWidth > available) {
      used -= widths[visible - 1] + (visible > 1 ? gap : 0);
      visible--;
    }
    return visible;
  });
  for (const [index, { pills, more, transfer }] of measuredRows.entries()) {
    const hidden = pills.slice(visibleCounts[index]);
    const hidesFocus = hidden.some(pill => document.activeElement === pill);
    more.hidden = hidden.length === 0;
    for (const pill of hidden) pill.hidden = true;
    if (hidden.length) {
      more.textContent = `+${hidden.length}`;
      more.setAttribute("aria-label", t("moreAmenities", { count: hidden.length }));
      if (hidesFocus) more.focus({ preventScroll: true });
    } else if (transfer) {
      transfer.tabIndex = -1;
      transfer.focus({ preventScroll: true });
    }
  }
}

function updateMap(active: SwimMap, results: ReturnType<typeof findFacilities>, framingSections?: ReadonlySet<string>) {
  const current = ctx();
  active.update(results, locationFix?.point, t("yourLocation"), (result, section) => facilityCardRoute(result, section).link, t("directions"),
    (result, section) => ({
      ...mapAvailabilitySummary(result, section, current),
      cover: cardThumbnail(thumbnails.get(section.id), catalogue?.cardThumbnails, failedThumbnails, current.now),
    }), locationPending, framingSections,
    name => localizedPoolLabel(name, locale).text);
}

function toast(key: Message) {
  const previous = root.querySelector<HTMLElement>(".toast");
  const box = (dialog.open ? dialog : root).querySelector<HTMLElement>(".toast");
  if (!box) return;
  clearTimeout(feedbackTimer);
  if (previous && previous !== box) previous.textContent = "";
  box.textContent = t(key);
  feedbackTimer = window.setTimeout(() => { box.textContent = ""; }, 2500);
}

function modalContent(kind: typeof modal, title: string, content: string, closeLabel = t("close")) {
  if (!dialog.open) restoreFocus = document.activeElement as HTMLElement;
  if (kind !== "photo") dialog.classList.remove("photo-fullscreen");
  modal = kind;
  dialog.setAttribute("aria-labelledby", "dialog-title");
  dialog.innerHTML = `<div class="dialog-frame"><div class="dialog-head"><h2 id="dialog-title">${e(title)}</h2>
    <button class="icon-button" autofocus data-action="close" aria-label="${e(closeLabel)}">${icon("close", 24)}</button></div>${content}</div><div class="toast" role="status"></div>`;
  if (!dialog.open) dialog.showModal();
  else if (kind === "update") dialog.querySelector<HTMLElement>('[data-action="update-now"]')?.focus();
}

// URL() accepts empty authorities and host labels that the report handler
// rejects. Check what will be submitted, after internationalized host conversion.
function validReportWebsite(value: string) {
  if (!value) return true;
  if (!/^https?:\/\/[^/\\?#\s]/iu.test(value) || !URL.canParse(value)) return false;
  const url = new URL(value);
  if (url.username || url.password) return false;
  if (url.hostname.startsWith("[")) return true;
  const host = url.hostname.replace(/\.$/u, "");
  return host.length <= 253 && host.split(".").every(part =>
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/iu.test(part));
}

function validateReportWebsite(field: HTMLInputElement) {
  field.setCustomValidity(validReportWebsite(field.value) ? "" : "https://example.org/…");
}

function showReportForm(correction?: Facility, reportMunicipality?: string) {
  const suggested = correction ? municipalityCode(correction) : reportMunicipality || guideDirectoryScope()?.municipality || filters.municipality
    || municipalityCode(catalogue?.facilities.find(facility => facility.id === selectedFacility) ?? { municipality: "" });
  const areas = municipalities.map(({ name }): [string, string] => [name, name]).sort((a, b) => a[1].localeCompare(b[1], marketInfo.language));
  const details = correction ? `<label><span id="correction-label">${tHtml("reportCorrectionDetails")}</span>
    <span class="report-counted-field"><textarea name="details" maxlength="${correctionMaxLength}" rows="4" required aria-labelledby="correction-label" aria-describedby="correction-count"></textarea>
    <span class="report-character-count" id="correction-count">${tHtml("reportCharactersLeft", { remaining: String(correctionMaxLength), limit: String(correctionMaxLength) })}</span></span></label>`
    : `<label>${tHtml("reportDetails")}<textarea name="details" maxlength="1200" rows="3"></textarea></label>`;
  modalContent("report", t(correction ? "reportCorrection" : "reportMissing"), `<form id="pool-report" class="report-form"${correction ? " data-correction" : ""}>
    ${correction ? '<input type="hidden" name="type" value="correction">' : ""}
    <label>${tHtml("reportName")}<input name="name" required pattern=".*\\S.*" maxlength="120" autocomplete="off"${correction ? ` value="${e(correction.name)}" readonly` : ""}></label>
    <label>${tHtml("municipality")}${correction
      ? `<input name="municipality" value="${e(municipalityName(suggested) || correction.municipality)}" readonly>`
      : `<select name="municipality" required><option value="" disabled${suggested ? "" : " selected"}>${tHtml("reportChooseMunicipality")}</option>${ordinalOptions(areas, municipalityName(suggested))}</select>`}</label>
    <label>${tHtml(correction ? "reportCorrectionSource" : "reportWebsite")}<input name="website" type="url" pattern="[Hh][Tt][Tt][Pp][Ss]?://(?![^\\x2f?#]*@).+" maxlength="500" inputmode="url" autocomplete="url"></label>
    ${details}
    <label class="report-company" aria-hidden="true">Company<input name="company" tabindex="-1" autocomplete="off"></label>
    <div class="report-response" role="status" tabindex="-1" hidden></div>
    <button class="button update-primary" type="submit">${tHtml(correction ? "reportSuggestionSend" : "reportSend")}</button>
  </form>`);
}

function requestDialogClose() {
  if (modal === "update") deferredUpdate = waitingUpdate;
  if (modal === "settings-privacy" || modal === "settings-credits") {
    const action = modal === "settings-privacy" ? "privacy" : "arms-credits";
    showSettings();
    dialog.querySelector<HTMLButtonElement>(`[data-action="${action}"]`)?.focus();
    return;
  }
  const form = dialog.querySelector<HTMLFormElement>("#pool-report");
  const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (form && submit && !submit.hidden) {
    if (submit.disabled) return;
    const changed = [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      'input:not([readonly], [type="hidden"], [name="company"]), select, textarea',
    )].some(field => field instanceof HTMLSelectElement
      ? [...field.options].some(option => option.selected !== option.defaultSelected)
      : field.value !== field.defaultValue);
    if (changed) {
      if (document.getElementById("report-discard")) return;
      const confirm = document.createElement("dialog");
      confirm.id = "report-discard";
      confirm.className = "report-discard";
      confirm.setAttribute("aria-labelledby", "report-discard-title");
      confirm.setAttribute("aria-describedby", "report-discard-body");
      confirm.innerHTML = `<form method="dialog" class="dialog-frame">
        <h2 id="report-discard-title">${tHtml("reportDiscardTitle")}</h2>
        <p id="report-discard-body">${tHtml("reportDiscardBody")}</p>
        <div class="report-discard-actions">
          <button type="submit" class="button subtle" value="keep" autofocus>${tHtml("reportKeepEditing")}</button>
          <button type="submit" class="button report-discard-button" value="discard">${tHtml("reportDiscard")}</button>
        </div></form>`;
      confirm.addEventListener("close", () => {
        confirm.remove();
        if (confirm.returnValue === "discard") dialog.close();
      }, { once: true });
      document.body.append(confirm);
      confirm.showModal();
      return;
    }
  }
  dialog.close();
}

function completeReport(form: HTMLFormElement, message: string) {
  const response = form.querySelector<HTMLElement>(".report-response")!;
  response.hidden = false;
  response.textContent = message;
  for (const control of Array.from(form.elements)) (control as HTMLElement).hidden = true;
  for (const label of form.querySelectorAll("label")) label.hidden = true;
  response.focus();
}

async function submitReport(form: HTMLFormElement) {
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const response = form.querySelector<HTMLElement>(".report-response")!;
  if (submit.disabled) return;
  const correction = form.hasAttribute("data-correction");
  const data = Object.fromEntries(new FormData(form));
  const fields = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select");
  for (const field of fields) field.disabled = true;
  submit.disabled = true;
  submit.textContent = t("reportSending");
  response.hidden = true;
  delete response.dataset.error;
  try {
    if (activeMarket !== "se") data.market = activeMarket;
    if (typeof data.website === "string" && data.website) data.website = new URL(data.website).href;
    const reply = await fetch(reportUrl, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
      signal: AbortSignal.timeout(15_000),
    });
    if (reply.ok && (await reply.json()).ok === true) {
      completeReport(form, t(correction ? "reportSuggestionSent" : "reportSent"));
      return;
    }
    response.hidden = false;
    response.textContent = t(reply.status === 429 ? "reportRateLimit" : "reportFailed");
  } catch {
    response.hidden = false;
    response.textContent = t("reportFailed");
  }
  response.dataset.error = "";
  for (const field of fields) field.disabled = false;
  submit.disabled = false;
  submit.textContent = t(correction ? "reportSuggestionSend" : "reportSend");
  response.focus();
}

function showWaitingUpdate(fromSettings = false) {
  if (tourOpen || (dialog.open && !(fromSettings && modal === "settings")) || !waitingUpdate || waitingUpdate === deferredUpdate) return;
  if (waitingUpdate.state !== "installed" && !(fromSettings && waitingUpdate.state === "activated")) return;
  modalContent("update", t("updateReady"), `<p class="update-hint">${tHtml("updateHint")}</p>
    <p class="update-hint update-status" role="status"></p>
    <div class="update-actions"><button class="button update-primary" data-action="update-now">${tHtml("updateNow")}</button>
    <button class="button" data-action="close">${tHtml("updateLater")}</button></div>`, t("updateLater"));
}

async function applyUpdate() {
  const button = dialog.querySelector<HTMLButtonElement>('[data-action="update-now"]');
  const status = dialog.querySelector<HTMLElement>(".update-status");
  if (!button || !status || button.disabled || !waitingUpdate || !appUpdates) return;
  const worker = waitingUpdate;
  button.disabled = true;
  try {
    await appUpdates.apply(worker, () => toast("updateApplyFailed"));
    if (waitingUpdate === worker) waitingUpdate = undefined;
    if (modal === "update" && button.isConnected) dialog.close();
    toast("updateInstalling");
  } catch {
    status.textContent = t("updateApplyFailed");
    button.disabled = false;
  }
}

async function checkUpdates() {
  if (checkingForAppUpdate) return;
  checkingForAppUpdate = true;
  toast("updateChecking");
  try {
    const result = await appUpdates?.check();
    if (modal === "settings" && result === "ready") {
      deferredUpdate = undefined;
      showWaitingUpdate(true);
    } else if (result !== "ready") toast(result === "applying" ? "updateInstalling"
      : result === "current" ? "updateCurrent" : result === "offline" ? "updateOffline" : "updateChecking");
  } catch { toast("updateFailed"); }
  finally { checkingForAppUpdate = false; }
}

function languageChoiceLabel(language: LanguagePreference) {
  if (language === "auto") {
    const automatic = resolveLanguage("auto", navigator.languages);
    const label = t("automatic");
    return `${icon("globe", 18)}<span>Auto${label === "Auto" ? "" : ` · ${e(label)}`} (${e(automatic.toUpperCase())})</span>`;
  }
  return `<img class="language-flag" src="${base}flags/${languageFlags[language]}.svg" width="24" height="18" alt=""><span lang="${e(language)}">${e(languages[language])}</span>`;
}

function displayedLanguage() {
  return preferredLanguage() === locale ? settings.language : locale;
}

function showLanguagePicker(trigger: HTMLElement) {
  const selected = displayedLanguage();
  const choices = languageChoices.map(language => `<li><button type="button" data-action="choose-language" data-language="${e(language)}"${language === selected ? ' aria-current="true"' : ""}>${languageChoiceLabel(language)}${language === selected ? icon("check", 18) : ""}</button></li>`).join("");
  modalContent("language", t("language"), `<ul class="language-choices" role="list">${choices}</ul>`);
  restoreFocus = trigger;
}

function directoryPickerOptions(key: DirectoryPicker) {
  const options = key === "operator"
    ? [...new Set(catalogue?.facilities.map(facility => facility.operator).filter(Boolean))].map(name => ({ code: name, name }))
    : key === "county" ? [...counties] : municipalities.filter(({ code }) => (!filters.county || countyForMunicipality(code) === filters.county));
  options.sort((a, b) => a.name.localeCompare(b.name, marketInfo.language));
  return [{ code: "", name: t(directoryPickerWords[key].all) }, ...options].map(({ code, name }) => {
    const prefix = !code ? "" : key === "operator" ? operatorLogo(name, true, true)
      : activeMarket === "se" ? `<img class="picker-arm" src="${base}arms/${code}.png" width="26" height="30" loading="lazy" decoding="async" alt="">` : "";
    const selected = code === filters[key];
    return `<li data-picker-name="${e(code ? foldSearchText(key === "municipality" ? name + " " + municipalityAlias(code) : name) : "")}"><button type="button" data-action="choose-directory-option" data-picker="${key}" data-value="${e(code)}"${selected ? ' aria-current="true"' : ""}>
      ${prefix}<span>${e(name)}</span>${selected ? icon("check", 18) : ""}</button></li>`;
  }).join("");
}

function showDirectoryPicker(key: DirectoryPicker, trigger: HTMLElement) {
  const { search } = directoryPickerWords[key];
  const choices = directoryPickerOptions(key);
  modalContent("directory-picker", t(key), `<div class="search directory-picker-search">${icon("search", 25)}
    <input type="search" id="directory-picker-query" autocomplete="off" autocapitalize="off" aria-controls="directory-picker-choices" placeholder="${tHtml(search)}" aria-label="${tHtml(search)}">
    <button type="button" class="icon-button search-clear" data-action="clear-picker-search" aria-label="${tHtml("clearSearch")}" hidden>${icon("close", 19)}</button>
    </div><ul id="directory-picker-choices" class="directory-picker-choices" role="list">${choices}</ul>
    <p id="directory-picker-empty" class="muted" role="status" hidden>${tHtml("noPickerMatches")}</p>`);
  restoreFocus = trigger;
  dialog.querySelector<HTMLInputElement>("#directory-picker-query")?.focus({ preventScroll: true });
}

function refreshDirectoryPicker() {
  if (modal !== "directory-picker" || !dialog.open) return;
  const list = dialog.querySelector<HTMLElement>("#directory-picker-choices")!;
  const key = list.querySelector<HTMLElement>("[data-picker]")!.dataset.picker as DirectoryPicker;
  const input = dialog.querySelector<HTMLInputElement>("#directory-picker-query")!;
  const value = list.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.value : undefined;
  const top = list.scrollTop;
  list.innerHTML = directoryPickerOptions(key);
  filterDirectoryPicker(input.value);
  list.scrollTop = top;
  if (value !== undefined) {
    const option = [...list.querySelectorAll<HTMLButtonElement>("li:not([hidden]) button")].find(button => button.dataset.value === value);
    (option ?? input).focus({ preventScroll: true });
  }
}

function filterDirectoryPicker(query: string) {
  const list = dialog.querySelector<HTMLElement>("#directory-picker-choices")!;
  const text = foldSearchText(query).trim().replace(/\s+/gu, " ");
  const suffix = list.querySelector('[data-picker="municipality"]') &&
    foldSearchText(marketInfo.municipality).split(" / ").find(name => text.endsWith(" " + name));
  const terms = (suffix ? text.slice(0, -suffix.length - 1) : text).split(" ").filter(Boolean);
  let matches = 0;
  for (const item of list.querySelectorAll<HTMLElement>("[data-picker-name]")) {
    const name = item.dataset.pickerName ?? "";
    item.hidden = !terms.every(term => name.includes(term));
    if (!item.hidden) matches++;
  }
  list.scrollTop = 0;
  dialog.querySelector<HTMLElement>("#directory-picker-empty")!.hidden = matches > 0;
  dialog.querySelector<HTMLButtonElement>('[data-action="clear-picker-search"]')!.hidden = !query;
}

function changeLanguage(language: LanguagePreference) {
  settings.language = language;
  saveSettings(preferredLanguage());
  render();
  if (modal === "language") {
    dialog.close();
  } else {
    restoreFocus = root.querySelector<HTMLElement>('[data-action="settings"]');
    showSettings();
    dialog.querySelector<HTMLElement>('[name="preference-language"]')?.focus();
  }
  void loadSourceCopy();
}

function setInstallEvent(event: InstallEvent | undefined) {
  installEvent = event;
  const button = dialog.querySelector<HTMLButtonElement>('[data-action="native-install"]');
  if (!button) return;
  if (!event && document.activeElement === button) button.closest("details")?.querySelector("summary")?.focus();
  button.hidden = !event;
}

function showSettings(showInstall = false) {
  const modes = [["system", "colorMode"], ["light", "colorModeLight"], ["dark", "colorModeDark"]] as const;
  const modeOptions = modes.map(([mode, glyph]) =>
    `<option value="${mode}"${mode === settings.mode ? " selected" : ""}>${icon(glyph, 20)}<span>${tHtml(mode)}</span></option>`).join("");
  const themeOptions = themeIds.map(theme =>
    `<option value="${theme}"${theme === settings.theme ? " selected" : ""}><span class="theme-swatch" aria-hidden="true" data-theme="${theme}" style="${themeSwatchStyle(theme)}"></span><span>${tHtml(theme)}</span></option>`
  ).join("");
  const weights = [["default", "uiWeightDefault"], ["light", "uiWeightLight"]] as const;
  const weightOptions = weights.map(([weight, label]) =>
    `<option value="${weight}"${weight === settings.uiWeight ? " selected" : ""}><span>${tHtml(label)}</span></option>`).join("");
  const units = [["metric", "metric"], ["imperial", "footprint"]] as const;
  const unitOptions = units.map(([unit, glyph]) =>
    `<option value="${unit}"${unit === settings.units ? " selected" : ""}>${icon(glyph)}<span>${tHtml(unit)}</span></option>`).join("");
  const selected = displayedLanguage();
  const languageOptions = languageChoices.map(language => {
    const lang = language === "auto" ? "" : ` lang="${e(language)}"`;
    return `<option${lang} value="${e(language)}"${language === selected ? " selected" : ""}>${languageChoiceLabel(language)}</option>`;
  }).join("");
  const installed = isInstalled();
  const canPrompt = Boolean(installEvent);
  const installation = installed ? "" : `<details data-install-settings${showInstall ? " open" : ""}><summary><span class="settings-action-label">${icon("download", 18)}${tHtml("install")}</span></summary><p>${tHtml(installGuidance(navigator, canPrompt), { install: t("install") })}</p>
    <button class="button" data-action="native-install"${canPrompt ? "" : " hidden"}>${icon("download")}${tHtml("install")}</button></details>`;
  modalContent("settings", t("settings"), `<div class="settings-fields">
    <div class="preference-group">
      <label><span>${tHtml("appearance")}</span><select class="select-preview" name="preference-mode"><button><selectedcontent></selectedcontent></button>${modeOptions}</select></label>
      <label><span>${tHtml("theme")}</span><select class="select-preview" name="preference-theme"><button><selectedcontent></selectedcontent></button>${themeOptions}</select></label>
      <label><span>${tHtml("uiWeight")}</span><select class="select-preview" name="preference-ui-weight"><button><selectedcontent></selectedcontent></button>${weightOptions}</select></label>
      <label><span>${tHtml("language")}</span><select class="language-select" name="preference-language"><button><selectedcontent></selectedcontent></button>${languageOptions}</select></label>
      <label><span>${tHtml("distanceUnits")}</span><select class="select-preview" name="preference-units"><button><selectedcontent></selectedcontent></button>${unitOptions}</select></label>
      <label><span>${tHtml("travelMode")}</span><select class="select-preview" name="preference-travel-mode"><button><selectedcontent></selectedcontent></button>${travelModeOptions(settings.travelMode)}</select></label>
      <label class="tabs-on-demand-preference"><span>${tHtml("tabsOnDemand")}</span><input type="checkbox" name="preference-tabs-on-demand"${settings.tabsOnDemand ? " checked" : ""}></label>
      <label class="pointer-light-preference"><span>${tHtml("pointerLight")}</span><input type="checkbox" name="preference-pointer-light"${settings.pointerLight ? " checked" : ""}></label>
    </div>${installation}
    <button class="button" data-action="replay-tour"${catalogue?.facilities.length ? "" : " hidden"}>${icon("route")}${e(replayTourLabel[locale])}</button>
    ${appUpdates ? `<button class="button" data-action="check-update">${icon("refresh")}${tHtml("checkUpdates")}</button>` : ""}
    <div class="settings-links">
      ${privacyLink(true)}
      <button type="button" class="text-button info-link" data-action="arms-credits" aria-haspopup="dialog">${icon("photo", 18)}${e(imageCredits(locale))}</button>
    </div>
    </div>`);
}

function privacyLink(inSettings = false) {
  return `<button type="button" class="text-button info-link" data-action="privacy" aria-haspopup="dialog">${inSettings ? icon("shield", 18) : ""}${e(privacyNotice[locale].title)}</button>`;
}

function showArmsCredits() {
  modalContent("settings-credits", imageCredits(locale), '<div id="settings-arms-credits"></div>', t("back"));
  dialog.querySelector<HTMLElement>('[data-action="close"]')?.focus({ preventScroll: true });
  loadArmsCredits(dialog.querySelector<HTMLElement>("#settings-arms-credits")!);
}

function loadArmsCredits(target: HTMLElement, anchor = "") {
  const language = locale;
  target.innerHTML = `<p role="status">${tHtml("loading")}</p>`;
  void import("./arms-credits").then(({ armsCredits }) => {
    if (!target.isConnected) return;
    target.innerHTML = armsCredits(language, anchor);
    if (anchor) target.querySelector("#" + CSS.escape(anchor))?.scrollIntoView();
  }).catch(() => {
    target.innerHTML = `<p role="status">${e(translate(language, "failed"))}</p>`;
  });
}

function showPrivacy() {
  const { title, sections, contact } = privacyNotice[locale];
  modalContent(modal === "settings" ? "settings-privacy" : "privacy", title, `<div class="privacy-copy">
    ${sections.map(([heading, body]) => `<section><h3>${e(heading)}</h3><p>${e(body)}</p></section>`).join("")}
    <p>${e(contact)} <a href="mailto:swim@voltura.se">swim@voltura.se</a></p>
  </div>`);
  const heading = dialog.querySelector<HTMLElement>("#dialog-title")!;
  heading.tabIndex = -1;
  dialog.scrollTop = 0;
  heading.focus({ preventScroll: true });
}

function parseTravelMode(value: unknown): TravelMode {
  return travelModes.find(([mode]) => mode === value)?.[0] ?? fallbackSettings.travelMode;
}

function travelModeOptions(selected: TravelMode) {
  return travelModes.map(([value, name, glyph]) =>
    `<option value="${value}"${value === selected ? " selected" : ""}>${icon(glyph, 18)}<span>${tHtml(name)}</span></option>`).join("");
}

function setDirectionsMode(mode: TravelMode) {
  for (const link of dialog.querySelectorAll<HTMLAnchorElement>("[data-provider]")) {
    const url = new URL(link.href);
    const apple = link.dataset.provider === "apple";
    const parameter = apple ? "mode" : "travelmode";
    if (mode) url.searchParams.set(parameter, !apple && mode === "cycling" ? "bicycling" : mode);
    else url.searchParams.delete(parameter);
    link.href = url.href;
  }
}

function directionOptions(venue: Facility, area?: string) {
  const areas = area ? venue.sections.filter(section => section.id === area) : venue.sections;
  const destinations = directionDestinations(areas);
  return destinations.map(({ sections, location, address }) => {
    const label = destinations.length === 1 && !area ? venue.name : sections.map(section => localizedPoolLabel(section.name, locale).text).join(" / ");
    return `<section data-destination="${e(sections[0].id)}"><h3>${e(label)}</h3>
      ${address ? `<p>${e(address)}</p>` : ""}
      <div class="direction-providers">
        <a class="button" data-provider="apple" href="${href(directions("apple", location, address, venue.municipality))}" target="_blank" rel="noopener"><img src="${e(appleMapsIcon)}" width="22" height="22" alt="">Apple Maps</a>
        <a class="button" data-provider="google" href="${href(directions("google", location, address, venue.municipality))}" target="_blank" rel="noopener"><img src="${e(googleMapsIcon)}" width="22" height="22" alt="">Google Maps</a>
      </div></section>`;
  }).join("");
}

function showDirections(venue: Facility, area?: string) {
  modalContent("directions", t("directions"), `<label class="direction-mode">${tHtml("travelMode")}<select class="select-preview" name="travel-mode"><button><selectedcontent></selectedcontent></button>${travelModeOptions(settings.travelMode)}</select></label>
    <div class="directions-options" data-venue="${e(venue.id)}" data-area="${e(area)}">${directionOptions(venue, area)}</div>`);
  if (settings.travelMode) setDirectionsMode(settings.travelMode);
}

function refreshDirections() {
  if (modal !== "directions" || !dialog.open) return;
  const options = dialog.querySelector<HTMLElement>(".directions-options")!;
  const venue = catalogue?.facilities.find(entry => entry.id === options.dataset.venue);
  const links = venue && directionOptions(venue, options.dataset.area || undefined);
  if (!links) {
    dialog.close();
    return;
  }
  const link = options.querySelector<HTMLAnchorElement>("a:focus");
  const destination = link?.closest<HTMLElement>("[data-destination]")?.dataset.destination;
  options.innerHTML = links;
  const mode = dialog.querySelector<HTMLSelectElement>('[name="travel-mode"]')!;
  setDirectionsMode(parseTravelMode(mode.value));
  if (link) {
    const replacement = [...options.querySelectorAll<HTMLAnchorElement>("a")].find(candidate =>
      candidate.dataset.provider === link.dataset.provider && candidate.closest<HTMLElement>("[data-destination]")?.dataset.destination === destination);
    (replacement ?? mode).focus({ preventScroll: true });
  }
}

function photoReturnControl(opener: HTMLElement) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>(".photo-grid [data-photo-key]")];
  const same = buttons.find(button => button.dataset.photoKey === opener.dataset.photoKey);
  return same ?? buttons[Math.min(Number(opener.dataset.photo), buttons.length - 1)]
    ?? root.querySelector<HTMLElement>('.detail-tabs [aria-pressed="true"]') ?? root.querySelector<HTMLElement>("#main .back");
}

// A catalogue or language refresh can replace the grid behind a still-open dialog.
// Keep the original opener and the currently viewed image independent of their old positions.
function syncPhotoViewer(venue?: Facility) {
  if (modal !== "photo" || !dialog.open || !activePhotoFacility) return;
  if (restoreFocus?.dataset.photoKey && !restoreFocus.isConnected) restoreFocus = photoReturnControl(restoreFocus);
  if (venue === activePhotoFacility) return;
  const previous = gallery(activePhotoFacility)[activePhoto];
  const index = venue && previous && venue.id === activePhotoFacility.id
    ? gallery(venue).findIndex(photo => galleryIdentity(photo) === galleryIdentity(previous)) : -1;
  if (!venue || index < 0) {
    dialog.close();
    return;
  }
  photoSwipeStart = undefined;
  activePhotoFacility = venue;
  renderPhoto(index, previous);
}

function showPhoto(venue: Facility, index: number) {
  const items = gallery(venue);
  if (!items.length) return;
  activePhotoFacility = venue;
  modalContent("photo", t("photos"), `<div class="lightbox">
    <div id="photo-stage" class="photo-stage">
      <img alt="" referrerpolicy="no-referrer" draggable="false">
      <span class="photo-error" hidden>${icon("photo")}${tHtml("photoError")}</span>
      <button type="button" class="icon-button fullscreen-toggle photo-fullscreen-toggle" data-action="photo-fullscreen" aria-controls="photo-stage"></button>
    </div>
    <p hidden></p>
    <div class="photo-links"><a class="photo-credit" target="_blank" rel="noopener"></a>
    <a class="photo-license" target="_blank" rel="license noopener" hidden></a>
    <a class="photo-original" target="_blank" rel="noopener">${tHtml("original")}</a></div>
    <div class="photo-nav"><button class="button" data-action="photo-prev">${tHtml("previous")}</button>
       <span role="status"></span><button class="button" data-action="photo-next">${tHtml("next")}</button></div>
  </div>`);
  setPhotoFullscreen(false);
  renderPhoto(index);
}

function renderPhoto(index: number, previous?: Photo) {
  if (!activePhotoFacility) return;
  const items = gallery(activePhotoFacility);
  activePhoto = (index + items.length) % items.length;
  const item = items[activePhoto];
  if (!item) return;
  const image = dialog.querySelector<HTMLImageElement>(".photo-stage img")!;
  const credit = dialog.querySelector<HTMLAnchorElement>(".photo-credit")!;
  const license = dialog.querySelector<HTMLAnchorElement>(".photo-license")!;
  const original = dialog.querySelector<HTMLAnchorElement>(".photo-original")!;
  const nav = dialog.querySelector<HTMLElement>(".photo-nav")!;
  const fullscreen = dialog.classList.contains("photo-fullscreen");
  const hidesLinks = fullscreen && !item.license && dialog.querySelector(".photo-links")?.contains(document.activeElement);
  if (hidesLinks || items.length < 2 && nav.contains(document.activeElement)) {
    dialog.querySelector<HTMLButtonElement>('[data-action="photo-fullscreen"]')?.focus({ preventScroll: true });
  } else if (!item.license && document.activeElement === license) credit.focus({ preventScroll: true });
  nav.hidden = items.length < 2;
  if (item.url !== previous?.url || item.preview !== previous.preview) {
    image.hidden = false;
    dialog.querySelector<HTMLElement>(".photo-stage .photo-error")!.hidden = true;
    image.dataset.preview = item.preview ?? "";
    image.src = httpsUrl(item.url);
  }
  original.href = httpsUrl(item.url);
  credit.href = httpsUrl(item.source);
  credit.textContent = `${t("photoBy")} · ${photoAttribution(item, activePhotoFacility.operator)}`;
  dialog.querySelector(".lightbox")?.classList.toggle("photo-licensed", Boolean(item.license));
  license.hidden = !item.license;
  license.textContent = item.license?.name ?? "";
  if (item.license) license.href = httpsUrl(item.license.url);
  else license.removeAttribute("href");
  nav.querySelector<HTMLElement>("[role=status]")!.textContent = `${activePhoto + 1} / ${items.length}`;
  updatePhotoCaption();
}

function setPhotoFullscreen(expanded: boolean, focus = false) {
  const button = dialog.querySelector<HTMLButtonElement>('[data-action="photo-fullscreen"]');
  if (!button) return;
  photoSwipeStart = undefined;
  dialog.classList.toggle("photo-fullscreen", expanded);
  const label = t(expanded ? "exitFullscreenPhoto" : "fullscreenPhoto");
  button.title = label;
  button.setAttribute("aria-label", label);
  button.setAttribute("aria-expanded", String(expanded));
  button.innerHTML = icon(expanded ? "exitFullscreen" : "fullscreen", 22);
  if (focus) button.focus({ preventScroll: true });
}

function navigatePhoto(step: -1 | 1, focus?: string) {
  if (modal === "photo" && activePhotoFacility && dialog.querySelector(".photo-nav:not([hidden])")) {
    renderPhoto(activePhoto + step);
    if (focus) dialog.querySelector<HTMLElement>(`[data-action="${focus}"]`)?.focus({ preventScroll: true });
  }
}

function updatePhotoCaption() {
  if (modal !== "photo" || !activePhotoFacility) return;
  const item = gallery(activePhotoFacility)[activePhoto];
  const image = dialog.querySelector<HTMLImageElement>(".lightbox img");
  if (!item || !image) return;
  const copy = localizedSource(item.caption || activePhotoFacility.name, locale);
  image.alt = copy.text;
  image.lang = copy.lang;
  const caption = dialog.querySelector<HTMLElement>(".lightbox p");
  if (caption) {
    caption.hidden = !item.caption;
    caption.textContent = copy.text;
    caption.lang = copy.lang;
  }
}

function directoryFocusTarget() {
  return root.querySelector<HTMLElement>("#directory-heading") ?? root.querySelector<HTMLElement>("#main");
}

function focusDirectoryReturn() {
  const card = returnId ? root.querySelector<HTMLElement>(`[data-facility="${CSS.escape(returnId)}"]`) : null;
  if (card && card.parentElement?.id === "filtered-cards") directoryWindow?.reveal(card);
  const control = view === "map" ? root.querySelector<HTMLElement>('[data-view="map"]')
    : card?.querySelector<HTMLElement>("h2 a");
  (control ?? directoryFocusTarget())?.focus({ preventScroll: true });
}

function openPage(url: string, mapSection?: string) {
  revealMapOnMount = false;
  const wasHome = !selectedFacility;
  const returnGuide = wasHome ? guideDirectoryScope() && location.href : detailHistory()?.returnGuide;
  if (wasHome) {
    returnScroll = scrollY;
    returnListPosition = expandedListPosition();
    if (returnListPosition) saveExpandedListPosition();
  }
  const next = new URL(url, location.href);
  selectedFacility = facilityId(next.pathname);
  if (next.href !== location.href) {
    history.pushState(selectedFacility ? { returnGuide, detailLanguage: locale } : {}, "", next);
    syncPageLinks();
  }
  if (wasHome && selectedFacility) {
    history.scrollRestoration = "auto";
    returnId = selectedFacility;
    returnMap = map && { viewport: map.viewport(), filterKey: featuresFilterKey, section: mapSection };
  }
  if (!selectedFacility && (guideDirectoryScope() || returnGuide)) {
    view = isPoolMap(location.pathname) || isGuideMap() ? "map" : "list";
  }
  const restore = !wasHome && !selectedFacility && !next.hash ? returnListPosition : undefined;
  if (restore) listPositionToRestore = restore;
  detailTab = savedDetailTab();
  render({ restoreSearchFocus: false });
  if (next.hash !== "#notices" && !(restore && sameListUrl(restore.url, listUrl()))) {
    scrollTo(0, !selectedFacility ? returnScroll : 0);
  }
  if (selectedFacility) root.querySelector<HTMLElement>("#main")?.focus({ preventScroll: true });
  else focusDirectoryReturn();
}

function clearFilters() {
  filters = initialFilters();
  locationError = false;
  plannerOpen = false;
  extraOpen = false;
  syncFilters();
  renderResults();
  root.querySelector<HTMLElement>('[data-action="filters"]')?.focus();
}

function clearPlan() {
  filters.plan = undefined;
  plannerOpen = false;
}

function setOpeningFilter(value: Filters["open"]) {
  filters.open = value;
  if (value) clearPlan();
  syncFilters();
  renderResults();
}

function refreshPlanDates(today: string) {
  if (!filters.plan) return;
  if (filters.plan.date < today) {
    clearPlan();
    syncFilters();
    return;
  }
  const dateSelect = root.querySelector<HTMLSelectElement>('[name="plan-date"]');
  if (dateSelect && dateSelect.options[0]?.value !== today) dateSelect.innerHTML = planDateOptions(today, filters.plan.date);
}

function togglePlanner() {
  const clock = localClock(new Date());
  refreshPlanDates(clock.date);
  plannerOpen = !plannerOpen;
  if (!plannerOpen || filters.plan) {
    syncFilters();
    return;
  }
  const minute = Math.ceil((clock.minute + 1) / 30) * 30;
  setSwimPlan({ date: minute >= 1440 ? addDays(clock.date, 1) : clock.date, minute: minute % 1440 }, clock.date);
  renderResults();
}

function setSwimPlan(plan: NonNullable<Filters["plan"]>, today: string) {
  if (Math.floor(plan.minute / 60) === skippedHour(plan.date)) plan = { ...plan, minute: plan.minute + 60 };
  filters.open = false;
  filters.plan = plan;
  plannerOpen = true;
  const panel = root.querySelector<HTMLElement>("#planner");
  const dateField = panel?.querySelector<HTMLSelectElement>('[name="plan-date"]');
  const hourField = panel?.querySelector<HTMLSelectElement>('[name="plan-hour"]');
  const minuteField = panel?.querySelector<HTMLSelectElement>('[name="plan-minute"]');
  const durationField = panel?.querySelector<HTMLSelectElement>('[name="plan-duration"]');
  if (dateField) dateField.innerHTML = planDateOptions(today, plan.date);
  if (hourField) hourField.innerHTML = clockOptions(plan.date, Math.floor(plan.minute / 60));
  if (minuteField) minuteField.value = String(plan.minute % 60);
  if (durationField) durationField.value = String(plan.duration ?? 0);
  syncFilters();
}

function renderLocationResults() {
  const venue = detailTab === "map" && catalogue?.facilities.find(facility => facility.id === selectedFacility);
  if (venue) renderDetailMap(venue);
  else if (nearestCoverageArea()) updateCoverage();
  else renderBackgroundResults();
}

function needsLocationRequest() {
  return !locationFix && (locationPermission?.state !== "granted" || locationError);
}

function scopedNearestSort() {
  const params = new URLSearchParams(location.search);
  const page = coveragePage(params);
  if (params.get("view") === "map") return false;
  const guide = guideDirectoryScope();
  if (guide) {
    return guideResultSort(guide) === "nearest" ||
      (guide.spa === true && !params.has("sort") && locationPermission?.state === "granted");
  }
  return (page === "counties" || page === "spa-counties") && readCoverageSort(params) === "nearest";
}

function syncGuideLocationButton() {
  const button = root.querySelector<HTMLButtonElement>('[data-action="coverage-location"]');
  if (!button) return;
  const focused = document.activeElement === button;
  button.hidden = view === "map" || !needsLocationRequest() ||
    (guideDirectoryScope()?.spa === true && (!locationPermissionChecked || locationPending));
  button.setAttribute("aria-disabled", String(locationPending));
  if (focused && button.hidden) root.querySelector<HTMLElement>('[data-view="list"]')?.focus({ preventScroll: true });
}

function finishLocationFailure(showFeedback = false) {
  locationPending = false;
  if (showFeedback) locationError = true;
  if (!locationFix && (usesDistanceSort(sort) || filters.radius)) {
    locationError = true;
    filters.radius = 0;
    if (usesDistanceSort(sort)) sort = defaultSort;
    syncFilters();
  }
  renderLocationResults();
}

function rememberLocationUse(state: "used" | "denied") {
  try { localStorage.setItem(locationUseKey, state); } catch {}
}

function useLocation(complete?: (found: boolean) => void, showCoverageFeedback = false, restoringAccess = false) {
  if (locationPending) return;
  const geo = browserLocation();
  const request = ++locationRequest;
  const isCurrent = () => request === locationRequest;
  const showFeedback = () => scopedNearestSort() || showCoverageFeedback && Boolean(guideDirectoryScope());
  stopLocationRefinement?.();
  locationError = false;
  const rememberFailure = (error?: GeolocationPositionError) => {
    if (!isCurrent()) return;
    stopLocationAcquisition = undefined;
    if (error?.code === 1) {
      locationFix = undefined;
      rememberLocationUse("denied");
    }
    finishLocationFailure(showFeedback());
    complete?.(false);
  };
  if (!geo) { rememberFailure(); return; }
  const receive = (fix: LocationFix) => {
    if (!isCurrent()) return;
    stopLocationAcquisition = undefined;
    locationFix = fix;
    rememberLocationUse("used");
    if (filters.radius) { filters.county = ""; filters.municipality = ""; syncFilters(); }
    locationPending = false;
    renderLocationResults();
    complete?.(true);
    if (document.visibilityState === "visible") {
      stopLocationRefinement = refineLocation(geo, fix, improved => {
        if (!isCurrent()) return;
        locationFix = improved;
        renderLocationResults();
      });
    }
  };
  locationPending = true;
  if (complete || showFeedback()) renderLocationResults();
  const stop = acquireLocation(geo, receive, rememberFailure,
    locationFix ? undefined : () => locationPermission?.state, { stopOnDenial: restoringAccess });
  if (locationPending && isCurrent()) {
    stopLocationAcquisition = () => {
      stop();
      complete?.(false);
    };
  }
}

function locationNeedsRefresh() {
  return !locationFix || Date.now() - locationFix.timestamp > locationRefreshAge;
}

function canRestoreLocation() {
  if (!locationPermissionChecked || locationRestoreAttempted || selectedFacility || !isAppleMobile(navigator)) return false;
  const spaGuide = guideDirectoryScope()?.spa === true;
  if (!spaGuide && coveragePage()) return false;
  const requested = spaGuide ? new URLSearchParams(location.search).get("sort") : null;
  if (view === "list" && requested && requested !== "nearest") return false;
  let priorUse: string | null = null;
  try { priorUse = localStorage.getItem(locationUseKey); } catch {}
  // iOS can report "prompt" until the page actually reads an existing location grant.
  return priorUse !== "denied" && (priorUse === "used" || usesDistanceSort(sortPreference)
    || spaGuide && (isInstalled() || requested === "nearest"));
}

function refreshGrantedLocation() {
  const permission = locationPermission?.state;
  if (locationPending || permission === "denied" || document.visibilityState !== "visible" || !locationNeedsRefresh()) return false;
  const restoringAccess = permission !== "granted" && !locationFix;
  if (restoringAccess) {
    if (!canRestoreLocation()) return false;
    locationRestoreAttempted = true;
  }
  useLocation(undefined, restoringAccess, restoringAccess);
  return true;
}

async function observeLocationPermission() {
  try {
    const permission = await navigator.permissions?.query({ name: "geolocation" });
    locationPermission = permission;
    permission?.addEventListener("change", () => {
      const state = permission.state;
      if (state === "denied") rememberLocationUse("denied");
      syncGuideLocationButton();
      if (state === "granted") refreshGrantedLocation();
      // A prompt status can coexist with a successful one-time location result.
      else if (state === "denied" && (locationFix || locationPending)) {
        ++locationRequest;
        stopLocationAcquisition?.();
        stopLocationAcquisition = undefined;
        stopLocationRefinement?.();
        stopLocationRefinement = undefined;
        locationFix = undefined;
        finishLocationFailure(scopedNearestSort() || locationPending && Boolean(guideDirectoryScope()));
      }
    });
  } catch {
    // Location remains available through Nearest when the browser cannot report permission status.
  } finally {
    locationPermissionChecked = true;
  }
  const refreshing = refreshGrantedLocation();
  syncGuideLocationButton();
  if (!refreshing && !selectedFacility && !coveragePage()) {
    const savedDistanceSort = !locationPermission && usesDistanceSort(sortPreference) ? sortPreference : undefined;
    if (savedDistanceSort) sort = savedDistanceSort;
    if (savedDistanceSort || filters.radius) useLocation();
  }
}

function selectSort(next: Sort) {
  sort = sortPreference = next;
  locationError = false;
  if (usesDistanceSort(sort) && locationNeedsRefresh()) useLocation();
  renderResults();
  if (sort === "popular") void loadRatings();
}

function selectScopedSort(choice: string, isGuide: boolean) {
  const url = new URL(location.href);
  url.searchParams.set("sort", choice);
  const next = readCoverageSort(url.searchParams);
  if (!isGuide) saveCoverageSort(next);
  if (next === "name" && (!isGuide || !guideDirectoryScope()?.spa)) url.searchParams.delete("sort");
  history.replaceState(history.state, "", url);
  syncFooterLanguage();
  locationError = false;
  if (isGuide) renderResults();
  else updateCoverage();
  if (next === "nearest" && locationNeedsRefresh()) useLocation(undefined, true);
  if (next === "popular") void loadRatings();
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

async function share(venue: Facility) {
  try {
    const url = new URL(location.href);
    const area = url.searchParams.get("area");
    if (area !== null && !venue.sections.some(section => section.id === area)) url.searchParams.delete("area");
    if (navigator.share) await navigator.share({ title: document.title, url: url.href });
    else {
      await navigator.clipboard.writeText(url.href);
      toast("copied");
    }
  } catch (error) {
    if (!(error instanceof DOMException) || error.name !== "AbortError") toast("shareFailed");
  }
}

function syncNearbyFavorites() {
  for (const button of root.querySelectorAll<HTMLButtonElement>('.nearby-pools [data-action="favorite"]')) {
    const id = button.closest<HTMLElement>("[data-facility]")?.dataset.facility;
    if (!id) continue;
    const saved = favorites.has(id);
    button.setAttribute("aria-pressed", String(saved));
    button.title = t(saved ? "favoriteRemove" : "favoriteAdd");
  }
}

window.addEventListener("storage", event => {
  const changedRating = ratingStorageChange(event);
  if (changedRating !== undefined) {
    if (changedRating === null) {
      ratings = new Map();
      unreadableRatings.clear();
    } else {
      const current = new Map(ratings);
      current.delete(changedRating);
      ratings = current;
      unreadableRatings.delete(changedRating);
    }
    ++ratingRevision;
    ratingsChecked = 0;
    ratingsNeedRevalidation = true;
    if (selectedFacility) updateDetail();
    if (selectedFacility || popularDirectory() || popularCoverage()) void loadRatings();
  }
  if (event.key !== favoritesKey && event.key !== favoritesCollapsedKey && event.key !== null) return;
  if (event.key !== favoritesCollapsedKey) favorites = restoreFavorites();
  if (event.key !== favoritesKey) favoritesCollapsed = restoreFavoritesCollapsed();
  if (selectedFacility) syncNearbyFavorites();
  else renderResults();
});

root.addEventListener("mousedown", event => {
  const target = event.target as Element;
  if (target.closest('[data-action="clear-search"]') && document.activeElement?.id === "query") event.preventDefault();
});

function openResultsMenu() {
  return root.querySelector<HTMLElement>("#more-results-menu:not([hidden])");
}

function closeResultsMenu(menu: HTMLElement) {
  menu.hidden = true;
  root.querySelector("#more-results-toggle")?.setAttribute("aria-expanded", "false");
}

function showResultsMenu(trigger: HTMLElement, point?: { x: number; y: number }) {
  const group = trigger.closest(".results-paging");
  const menu = group?.querySelector<HTMLElement>("#more-results-menu");
  if (!group?.querySelector("#more-results-toggle:enabled") || !menu) return false;
  const anchor = group.getBoundingClientRect();
  const triggerBox = trigger.getBoundingClientRect();
  menu.dataset.trigger = trigger.id;
  menu.dataset.triggerY = String(triggerBox.top);
  menu.dataset.triggerX = String(triggerBox.right);
  menu.hidden = false;
  root.querySelector("#more-results-toggle")?.setAttribute("aria-expanded", "true");
  const { clientWidth, clientHeight } = document.documentElement;
  const { width, height } = menu.getBoundingClientRect();
  const x = point?.x ?? anchor.right - width;
  const y = point?.y ?? anchor.bottom + 4;
  menu.style.left = `${Math.max(8, Math.min(x, clientWidth - width - 8))}px`;
  menu.style.top = `${Math.max(8, y + height > clientHeight - 8 ? (point ? y : anchor.top - 4) - height : y)}px`;
  menu.querySelector("button")?.focus({ preventScroll: true });
  return true;
}

root.addEventListener("contextmenu", event => {
  const trigger = (event.target as Element).closest<HTMLElement>("#more-results-button, #more-results-toggle");
  const point = event.clientX || event.clientY ? { x: event.clientX, y: event.clientY } : undefined;
  if (trigger && showResultsMenu(trigger, point)) event.preventDefault();
});

root.addEventListener("keydown", event => {
  if (event.key === "Escape" || event.key === "Tab") {
    const menu = openResultsMenu();
    if (menu) {
      if (event.key === "Escape") event.preventDefault();
      closeResultsMenu(menu);
      document.getElementById(menu.dataset.trigger ?? "")?.focus({ preventScroll: true });
    }
    return;
  }
  if (!event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
    && ["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key) && openResultsMenu()?.contains(event.target as Node)) {
    // The only menu item is already selected. Keep navigation keys inside the menu.
    event.preventDefault();
    return;
  }
  if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
  const trigger = (event.target as Element).closest<HTMLElement>("#more-results-button, #more-results-toggle");
  if (trigger && showResultsMenu(trigger)) event.preventDefault();
});

document.addEventListener("pointerdown", event => {
  const menu = openResultsMenu();
  if (menu && !(event.target as Element).closest("#more-results-menu, #more-results-toggle")) closeResultsMenu(menu);
}, true);

document.addEventListener("click", event => {
  const target = event.target as Element;
  const sameTab = !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
  const chooserView = target.closest<HTMLAnchorElement>("a[data-chooser-view]");
  if (chooserView && sameTab && !event.defaultPrevented) {
    event.preventDefault();
    if (chooserView.href !== location.href) {
      history.pushState(history.state, "", chooserView.href);
      render({ restoreSearchFocus: false });
      window.scrollTo(0, 0);
      if (isStatistics()) root.querySelector<HTMLElement>("#statistics-heading")?.focus({ preventScroll: true });
      root.querySelector<HTMLElement>('a[data-chooser-view][aria-current="page"]')?.focus({ preventScroll: true });
    }
    return;
  }
  const market = target.closest<HTMLElement>("a[data-market]")?.dataset.market;
  if (market && isMarket(market) && sameTab) {
    saveMarketPreference(market);
  }
  const link = target.closest('a:is([href*="view=map"], [href*="/map/"]):not([data-nav], [download], [target]:not([target="_self"]))');
  if (link && sameTab && !event.defaultPrevented) {
    const destination = new URL(link.getAttribute("href")!, location.href);
    if (destination.origin === location.origin && destination.href !== location.href &&
      (isPoolMap(destination.pathname) || destination.searchParams.get("view") === "map")) {
      rememberMapNavigation(destination);
    }
  }
  const clicked = target.closest<HTMLElement>("button, a[data-nav], a[data-english-page]");
  if (!clicked) return;
  if (clicked.hasAttribute("data-english-page") && sameTab) {
    settings.language = "en";
    saveSettings();
    return;
  }
  const { rating } = clicked.dataset;
  if (rating && selectedFacility) {
    if (trialCatalogue) return;
    void updateRating(selectedFacility, rating === "remove" ? null : Number(rating));
    return;
  }
  const { nav, action, view: nextView, remove, directions: destination, tab, photo, filterOperator } = clicked.dataset;
  if (filterOperator) {
    if (guideDirectoryScope()) guideOperator = filterOperator;
    else filters.operator = filterOperator;
    if (selectedFacility) openPage(pagePath());
    else {
      syncFilters();
      renderResults();
    }
    root.querySelector<HTMLButtonElement>('#chips [data-remove="operator"]')?.focus();
    return;
  }
  if (nav && clicked instanceof HTMLAnchorElement && sameTab) {
    event.preventDefault();
    openPage(clicked.href, clicked.dataset.mapSection);
  }
  if (nextView === "list" || nextView === "map") {
    view = nextView;
    revealMapOnMount = nextView === "map";
    if (!guideDirectoryScope()) document.title = directoryTitle();
    root.querySelectorAll("[data-view]").forEach(button => button.setAttribute("aria-pressed", String((button as HTMLElement).dataset.view === view)));
    renderResults();
  }
  if (remove) {
    if (remove === "open") filters.open = false;
    else if (remove === "spa") filters.spa = false;
    else if (remove === "plan") clearPlan();
    else if (remove === "area") { filters.county = ""; filters.municipality = ""; }
    else if (remove === "radius") filters.radius = 0;
    else if (remove === "exclude") filters.exclude = undefined;
    else if (remove === "operator" && guideDirectoryScope()) guideOperator = "";
    else if (remove === "query" || remove === "environment" || remove === "access" || remove === "booking" || remove === "operator") filters[remove] = "";
    else if (remove === "length" || remove === "temperature") filters[remove] = 0;
    else filters.amenities.delete(remove as AmenityKey);
    syncFilters();
    renderResults();
    const next = clicked.dataset.recoveryFocus ? root.querySelector<HTMLElement>("#result-count")
      : root.querySelector<HTMLElement>("#chips button") ?? root.querySelector<HTMLElement>("[data-action='filters'], [data-view='list']");
    next?.focus();
  }
  const venue = catalogue?.facilities.find(item => item.id === (destination || selectedFacility));
  if (destination && venue) showDirections(venue, clicked.dataset.area);
  if (isDetailTab(tab)) {
    if (tab !== detailTab) {
      history.replaceState({ ...detailHistory(), detailTab: tab }, "");
      detailTab = tab;
      revealMapOnMount = tab === "map";
      render();
    }
    const selectedTab = root.querySelector<HTMLElement>(`.detail-tabs [data-tab="${tab}"]`);
    selectedTab?.focus({ preventScroll: true });
    // Align the navigation with the sticky header so the selected content is
    // revealed without losing the controls or moving keyboard focus.
    if (tab !== "map") selectedTab?.closest(".detail-tabs")?.scrollIntoView({ block: "start" });
  }
  if (photo !== undefined && venue) showPhoto(venue, Number(photo));
  if (action === "filter-help") {
    const body = tHtml("filterHelpBody").replace(/\*\*(.+?)\*\*/u, "<strong>$1</strong>");
    modalContent("filter-help", t("filterHelpTitle"), `<p id="filter-help-body">${body}</p>`);
    dialog.setAttribute("aria-describedby", "filter-help-body");
  }
  if (action === "spa-visit-info" || action === "directory-info") {
    const directory = action === "directory-info";
    const text = directory ? catalogueIntro(locale, activeMarket) : spaGuideText(locale).visitAdvice;
    modalContent(action, t(directory ? "heading" : "beforeYouGo"), `<p id="guide-info">${e(text)}</p>`);
    dialog.setAttribute("aria-describedby", "guide-info");
    restoreFocus = clicked;
  }
  if (action === "filter-results") {
    extraOpen = false;
    syncFilters();
    const count = root.querySelector<HTMLElement>("#result-count");
    count?.focus({ preventScroll: true });
    count?.scrollIntoView({ block: "start" });
  }
  if (action === "filters") {
    extraOpen = !extraOpen;
    syncFilters();
  }
  if (action === "open-filter") setOpeningFilter(filters.open !== true);
  if (action === "plan") togglePlanner();
  if (action === "density" && view === "list") toggleListDensity();
  if (action === "toggle-favorites") {
    favoritesCollapsed = !favoritesCollapsed;
    try { localStorage.setItem(favoritesCollapsedKey, String(favoritesCollapsed)); } catch {}
    renderResults();
    root.querySelector<HTMLElement>('[data-action="toggle-favorites"]')?.focus({ preventScroll: true });
    return;
  }
  if (action === "favorite") {
    const id = clicked.closest<HTMLElement>("[data-facility]")?.dataset.facility;
    if (!id) return;
    const wasSaved = favorites.delete(id);
    if (!wasSaved) favorites.add(id);
    saveFavorites();
    if (selectedFacility) syncNearbyFavorites();
    else {
      renderResults();
      if (!event.detail && document.activeElement?.matches(".favorite-button")) {
        document.activeElement.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    }
    toast(wasSaved ? "favoriteRemoved" : "favoriteAdded");
  }
  if (action === "more-features") {
    const row = clicked.closest<HTMLElement>(".card-features")!;
    const id = row.closest<HTMLElement>("[data-facility]")!.dataset.facility!;
    expandedFeatures.add(id);
    row.setAttribute("data-expanded", "");
    nearbyFeatureRows.delete(row);
    featureResize.unobserve(row);
    const hidden = [...row.querySelectorAll<HTMLElement>("[data-pill][hidden]")];
    for (const pill of hidden) pill.hidden = false;
    clicked.hidden = true;
    hidden[0]?.setAttribute("tabindex", "-1");
    hidden[0]?.focus({ preventScroll: true });
  }
  if (action === "near-me") {
    filters.radius = filters.radius ? 0 : 50;
    if (filters.radius) {
      if (locationFix) { filters.county = ""; filters.municipality = ""; }
      locationError = false;
      if (locationNeedsRefresh()) useLocation();
    }
    syncFilters();
    renderResults();
  }
  if (action === "more-results-menu") {
    const menu = openResultsMenu();
    if (menu) {
      closeResultsMenu(menu);
      clicked.focus({ preventScroll: true });
    } else showResultsMenu(clicked);
  }
  if (action === "more-results" || action === "all-results") {
    const cards = root.querySelector<HTMLElement>("#filtered-cards");
    if (cards && !showAll) {
      const firstAdded = visibleCards;
      showAll = action === "all-results";
      if (showAll) history.scrollRestoration = "manual";
      if (showAll && usesCardWindow()) {
        const results = root.querySelector<HTMLElement>("#results")!;
        trackCardLayout(results.clientWidth);
        for (const card of cards.querySelectorAll<HTMLElement>(":scope > [data-facility]")) {
          if (card.dataset.facility) listCardHeights.set(card.dataset.facility, card.getBoundingClientRect().height);
        }
        renderResults();
        root.querySelector<HTMLElement>(`#filtered-cards > .card:nth-child(${firstAdded + 1}) h2 a`)
          ?.focus({ preventScroll: true });
        saveExpandedListPosition();
      } else {
        appendCards(cards, Math.min(visibleCards + (showAll ? appendBatchSize : listPageSize), listResults.length));
        const menu = openResultsMenu();
        if (menu) closeResultsMenu(menu);
        syncResultPaging();
        cards.children[firstAdded]?.querySelector<HTMLAnchorElement>("h2 a")?.focus({ preventScroll: showAll });
        if (showAll) {
          saveExpandedListPosition();
          continueShowingAll(cards);
        }
      }
    }
  }
  if (action === "jump-to-results") scrollToFilteredResults();
  if (action === "back-to-top") {
    root.querySelector<HTMLElement>("#directory-heading")?.focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: "smooth" });
  }
  if (action === "coverage-location") {
    if (guideDirectoryScope()?.spa) selectScopedSort("nearest", true);
    else useLocation(undefined, true);
  }
  if (action === "coverage-listed") {
    const url = new URL(location.href);
    if (url.searchParams.get(listedAreasParam) === "1") url.searchParams.delete(listedAreasParam);
    else url.searchParams.set(listedAreasParam, "1");
    history.replaceState(history.state, "", url);
    syncFooterLanguage();
    updateCoverage(undefined, true);
  }
  if (action === "nearest-sort") selectSort(sort === "nearest" ? defaultSort : "nearest");
  if (action === "clear-search") {
    const input = root.querySelector<HTMLInputElement>("#query");
    if (!input) return;
    filters.query = input.value = "";
    input.focus({ preventScroll: true });
    renderResults();
  }
  if (action === "clear") {
    if (guideDirectoryScope()) {
      guideOperator = "";
      renderResults();
      root.querySelector<HTMLElement>('[data-view][aria-pressed="true"]')?.focus();
    } else clearFilters();
  }
  if (action === "edit-search-filters") {
    extraOpen = true;
    syncFilters();
    root.querySelector<HTMLElement>('[data-action="filters"]')?.focus();
  }
  if (action === "recover-search-time" || action === "recover-search-radius") {
    if (action === "recover-search-time") {
      const { date, minute } = clicked.dataset;
      if (!date || minute === undefined) return;
      setSwimPlan({ ...filters.plan, date, minute: Number(minute) }, localClock(new Date()).date);
    } else {
      filters.radius = Number(clicked.dataset.radius);
      syncFilters();
    }
    renderResults();
    root.querySelector<HTMLElement>("#result-count")?.focus();
    return;
  }
  if (action === "report") showReportForm(undefined, clicked.dataset.municipality);
  if (action === "suggest-correction" && venue) showReportForm(venue);
  if (action === "settings" || action === "install") showSettings(action === "install");
  if (action === "language") showLanguagePicker(clicked);
  if (action === "suggest-market" && marketLocationStatus !== "locating") {
    marketLocationStatus = "locating";
    updateMarketLocationStatus(root, locale, marketLocationStatus);
    const lookup = marketLookup = new AbortController();
    void locateMarket(lookup.signal).then(state => {
      if (lookup.signal.aborted) return;
      marketLookup = undefined;
      if (isMarket(state)) {
        marketLocationStatus = "idle";
        if (isMarketChooser()) {
          saveMarketPreference(state);
          location.assign(marketHome(state));
        }
        return;
      }
      marketLocationStatus = state;
      updateMarketLocationStatus(root, locale, marketLocationStatus);
    });
  }
  if (action === "toggle-color-mode") {
    settings.mode = document.documentElement.dataset.mode === "dark" ? "light" : "dark";
    saveSettings();
  }
  const picker = clicked.dataset.picker as DirectoryPicker | undefined;
  if (action === "directory-picker" && picker) showDirectoryPicker(picker, clicked);
  if (action === "choose-directory-option" && modal === "directory-picker" && picker) {
    const value = clicked.dataset.value ?? "";
    if (filters[picker] !== value) {
      filters[picker] = value;
      if (picker === "county") filters.municipality = "";
      if (picker === "municipality" && value) filters.county = countyForMunicipality(value);
      if (picker !== "operator") {
        filters.radius = 0;
        locationError = false;
      }
      syncFilters();
      renderResults();
    }
    dialog.close();
  }
  if (action === "clear-picker-search" && modal === "directory-picker") {
    const input = dialog.querySelector<HTMLInputElement>("#directory-picker-query")!;
    input.value = "";
    filterDirectoryPicker("");
    input.focus({ preventScroll: true });
  }
  if (action === "choose-language" && modal === "language") {
    const language = languageChoices.find(key => key === clicked.dataset.language);
    if (language === settings.language && preferredLanguage() === locale) dialog.close();
    else if (language) changeLanguage(language);
  }
  if (action === "privacy") showPrivacy();
  if (action === "arms-credits") showArmsCredits();
  if (action === "replay-tour") void openWelcomeTour(true);
  if (action === "close") requestDialogClose();
  if (action === "check-update") void checkUpdates();
  if (action === "update-now") void applyUpdate();
  if (action === "native-install" && installEvent) {
    const prompt = installEvent;
    setInstallEvent(undefined);
    try {
      void prompt.prompt().catch(() => toast("installFailed"));
      dialog.close();
    } catch { toast("installFailed"); }
  }
  if (action === "retry") void loadCatalogue();
  if (action === "share" && venue) void share(venue);
  if (action === "source-original") {
    toggleSourceOriginal();
    updateDetail();
  }
  if (action === "alternative" && selectedFacility) {
    filters.query = "";
    filters.exclude = selectedFacility;
    if (!filters.plan) filters.open = true;
    openPage(pagePath());
  }
  if (action === "photo-fullscreen") setPhotoFullscreen(!dialog.classList.contains("photo-fullscreen"), true);
  if (action === "photo-prev" || action === "photo-next") navigatePhoto(action === "photo-prev" ? -1 : 1, action);
});

function updatePlanInputs() {
  const date = root.querySelector<HTMLSelectElement>('[name="plan-date"]')?.value;
  const hour = root.querySelector<HTMLSelectElement>('[name="plan-hour"]')?.value;
  const minute = root.querySelector<HTMLSelectElement>('[name="plan-minute"]')?.value;
  const durationField = root.querySelector<HTMLSelectElement>('[name="plan-duration"]')?.value;
  const duration = swimDurations.find(value => String(value) === durationField);
  if (!date || !hour || !minute) return;
  const value = Number(hour) * 60 + Number(minute);
  if (filters.plan?.date === date && filters.plan.minute === value && filters.plan.duration === duration) return;
  const plan = { date, minute: value, ...(duration && { duration }) };
  if (filters.plan?.date !== date) setSwimPlan(plan, localClock(new Date()).date);
  else filters.plan = plan;
  renderResults();
}

document.addEventListener("input", event => {
  const input = event.target as HTMLInputElement;
  if (input.id === "query") { filters.query = input.value; renderResults(); }
  if (input.id === "directory-picker-query") filterDirectoryPicker(input.value);
});

document.addEventListener("change", event => {
  const control = event.target as HTMLInputElement | HTMLSelectElement;
  if (control.form?.id === "pool-report") return;
  if (control.id === "sort") {
    selectSort(control.value as Sort);
  } else if (control.name === "coverage-sort" || control.name === "guide-sort") {
    selectScopedSort(control.value, control.name === "guide-sort");
  } else if (control.name === "travel-mode" && modal === "directions") {
    setDirectionsMode(parseTravelMode(control.value));
  } else if (["plan-date", "plan-hour", "plan-minute", "plan-duration"].includes(control.name)) {
    updatePlanInputs();
  } else if (control.name === "radius") {
    filters.radius = Number(control.value);
    renderResults();
  } else if (control.id === "opening-filter") {
    setOpeningFilter(openingFilterOptions.find(value => String(value) === control.value) ?? false);
  } else if (control.name === "environment") { filters.environment = control.value as typeof filters.environment; renderResults(); }
  else if (control.name === "access") { filters.access = control.value as typeof filters.access; renderResults(); }
  else if (control.name === "booking") { filters.booking = control.value as typeof filters.booking; renderResults(); }
  else if (control.name === "spa" && control instanceof HTMLInputElement) { filters.spa = control.checked; renderResults(); }
  else if (control.name === "length" || control.name === "temperature") { filters[control.name] = Number(control.value); renderResults(); }
  else if (control.name === "amenities" && control instanceof HTMLInputElement) {
    if (control.checked) filters.amenities.add(control.value as AmenityKey);
    else filters.amenities.delete(control.value as AmenityKey);
    renderResults();
  } else if (control.name === "preference-language") {
    changeLanguage(control.value as LanguagePreference);
  } else if (control.name.startsWith("preference-")) {
    if (control.name === "preference-mode") settings.mode = control.value as Settings["mode"];
    if (control.name === "preference-theme" && isTheme(control.value)) settings.theme = control.value;
    if (control.name === "preference-ui-weight") settings.uiWeight = control.value === "light" ? "light" : fallbackSettings.uiWeight;
    if (control.name === "preference-units") settings.units = control.value === "imperial" ? "imperial" : "metric";
    if (control.name === "preference-travel-mode") settings.travelMode = parseTravelMode(control.value);
    if (control.name === "preference-pointer-light" && control instanceof HTMLInputElement) settings.pointerLight = control.checked;
    if (control.name === "preference-tabs-on-demand" && control instanceof HTMLInputElement) {
      settings.tabsOnDemand = control.checked;
      syncVenueWarmup();
    }
    saveSettings();
    if (control.name === "preference-units") {
      if (selectedFacility) updateDetail();
      else {
        const lengths = root.querySelector<HTMLSelectElement>('select[name="length"]');
        if (lengths) lengths.innerHTML = lengthOptions();
        const radius = root.querySelector<HTMLSelectElement>('select[name="radius"]');
        if (radius) radius.innerHTML = radiusChoices();
        renderLocationResults();
      }
    }
  } else if (control.dataset.schedule) {
    const [sectionId, index] = control.dataset.schedule.split(":");
    const venue = catalogue?.facilities.find(item => item.id === selectedFacility);
    const data = venue?.sections.find(section => section.id === sectionId)?.schedules[Number(index)];
    const output = control.closest(".schedule")?.querySelector<HTMLElement>("[data-windows]");
    if (data?.windows && output) output.innerHTML = laneRows(control.value, data.windows, ctx());
  }
});

document.addEventListener("load", event => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement) || !img.matches(".lane-art img, .pool-popup-cover")) return;
  img.dataset.loaded = "";
}, true);

document.addEventListener("error", event => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;
  if (img.matches(".lane-art img, .pool-popup-cover")) {
    if (img.dataset.thumbnail) failedThumbnails.set(img.dataset.thumbnail, Date.now() + thumbnailRetryDelay);
    img.hidden = true;
    return;
  }
  const preview = img.dataset.preview && httpsUrl(img.dataset.preview);
  if (preview && preview !== "#" && preview !== img.src) {
    delete img.dataset.preview;
    img.src = preview;
    return;
  }
  const fallback = img.nextElementSibling;
  if (fallback instanceof HTMLElement && fallback.classList.contains("photo-error")) {
    img.hidden = true;
    fallback.hidden = false;
    const button = img.closest<HTMLButtonElement>("button.photo");
    if (button) {
      button.lang = locale;
      button.setAttribute("aria-label", `${t("photoError")} · ${img.alt}`);
    }
  }
}, true);

dialog.addEventListener("close", () => {
  if (modal === "settings" && !restoreFocus?.isConnected) {
    restoreFocus = (restoreFocus?.dataset.action === "install" ? root.querySelector<HTMLElement>('[data-action="install"]') : null)
      ?? root.querySelector<HTMLElement>('[data-action="settings"]');
  }
  if (modal === "directory-picker" && !restoreFocus?.isConnected) {
    const key = restoreFocus?.dataset.picker;
    restoreFocus = root.querySelector<HTMLElement>(`[data-action="directory-picker"][data-picker="${key}"]`);
  }
  if (modal === "privacy" && !restoreFocus?.isConnected) {
    restoreFocus = root.querySelector<HTMLElement>('footer [data-action="privacy"]');
  }
  if (modal === "directions" && restoreFocus && !restoreFocus.isConnected) {
    const { directions, area } = restoreFocus.dataset;
    restoreFocus = [...root.querySelectorAll<HTMLElement>("[data-directions]")].find(button =>
      button.dataset.directions === directions && button.dataset.area === area)
      ?? root.querySelector<HTMLElement>(".detail-links .directions:enabled, .detail-tools .back, #result-count");
  }
  if (modal === "language" && !restoreFocus?.isConnected) {
    restoreFocus = root.querySelector<HTMLElement>('[data-action="language"]');
  }
  if (modal === "filter-help" && !restoreFocus?.isConnected) {
    restoreFocus = root.querySelector<HTMLElement>('[data-action="filter-help"]:not([hidden] *)')
      ?? root.querySelector<HTMLElement>('[data-action="filters"]');
  }
  if ((modal === "spa-visit-info" || modal === "directory-info") && !restoreFocus?.isConnected) {
    restoreFocus = root.querySelector<HTMLElement>(`[data-action="${modal}"]`);
  }
  if (modal === "report" && !restoreFocus?.isConnected && restoreFocus?.dataset.action === "suggest-correction") {
    restoreFocus = root.querySelector<HTMLElement>('[data-action="suggest-correction"]');
  }
  if (modal === "report" && !restoreFocus?.isConnected && restoreFocus?.dataset.recoveryFocus === "report") {
    restoreFocus = root.querySelector<HTMLElement>('[data-recovery-focus="report"]') ?? root.querySelector<HTMLElement>("#result-count");
  }
  if (modal === "report" && !restoreFocus?.isConnected && restoreFocus?.dataset.action === "report") {
    restoreFocus = root.querySelector<HTMLElement>('footer [data-action="report"]');
  }
  dialog.removeAttribute("aria-describedby");
  dialog.classList.remove("photo-fullscreen");
  modal = "";
  activePhotoFacility = undefined;
  photoSwipeStart = undefined;
  if (tourOpen) return;
  restoreFocus?.focus();
  if (!appUpdates?.resumeReload()) showWaitingUpdate();
  maybeOfferWelcome();
});
dialog.addEventListener("submit", event => {
  const form = event.target;
  if (form instanceof HTMLFormElement && form.id === "pool-report") {
    event.preventDefault();
    const website = form.querySelector<HTMLInputElement>('[name="website"]')!;
    validateReportWebsite(website);
    if (!website.reportValidity()) return;
    if (trialCatalogue) {
      const response = form.querySelector<HTMLElement>(".report-response")!;
      response.hidden = false;
      response.textContent = t("pilotReportsUnavailable");
      response.focus();
    } else if (import.meta.env.DEV && form.hasAttribute("data-correction")) completeReport(form, t("reportSuggestionSent"));
    else void submitReport(form);
  }
});
dialog.addEventListener("input", event => {
  const field = event.target;
  if (field instanceof HTMLInputElement && field.form?.id === "pool-report" && field.name === "website") {
    validateReportWebsite(field);
    return;
  }
  if (!(field instanceof HTMLTextAreaElement) || field.name !== "details" || !field.form?.hasAttribute("data-correction")) return;
  field.setCustomValidity(field.value && !field.value.trim() ? t("reportCorrectionDetails") : "");
  const remaining = Math.max(0, field.maxLength - field.value.length);
  const count = field.form.querySelector<HTMLElement>("#correction-count");
  if (count) count.textContent = t("reportCharactersLeft", { remaining: String(remaining), limit: String(field.maxLength) });
});
dialog.addEventListener("click", event => {
  if (event.target === dialog && modal !== "update") requestDialogClose();
  else if (modal === "directions" && !event.defaultPrevented && (event.target as Element).closest("a[data-provider]")) dialog.close();
});
dialog.addEventListener("mousedown", event => {
  if ((event.target as Element).closest('[data-action="clear-picker-search"]') && document.activeElement?.id === "directory-picker-query") event.preventDefault();
});
dialog.addEventListener("cancel", event => {
  event.preventDefault();
  if (dialog.classList.contains("photo-fullscreen")) setPhotoFullscreen(false, true);
  else requestDialogClose();
});
dialog.addEventListener("touchstart", event => {
  const target = event.target as Element;
  photoSwipeStart = dialog.classList.contains("photo-fullscreen") && event.touches.length === 1
    && target.closest(".photo-stage") && !target.closest("button") ? event.touches[0] : undefined;
}, { passive: true });
dialog.addEventListener("touchend", event => {
  const start = photoSwipeStart;
  photoSwipeStart = undefined;
  const end = event.changedTouches[0];
  if (!start || event.touches.length || end?.identifier !== start.identifier) return;
  const horizontal = end.clientX - start.clientX;
  const vertical = end.clientY - start.clientY;
  if (Math.abs(horizontal) >= 48 && Math.abs(horizontal) > Math.abs(vertical) * 1.5) {
    navigatePhoto(horizontal < 0 ? 1 : -1);
  }
}, { passive: true });
dialog.addEventListener("touchcancel", () => { photoSwipeStart = undefined; }, { passive: true });
dialog.addEventListener("keydown", event => {
  if ((event.target as HTMLElement).id === "directory-picker-query" && !event.isComposing && event.key === "ArrowDown") {
    const first = dialog.querySelector<HTMLButtonElement>("#directory-picker-choices li:not([hidden]) button");
    if (first) { event.preventDefault(); first.focus(); }
  }
  if (modal === "photo" && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.isComposing
    && (event.key === "ArrowLeft" || event.key === "ArrowRight") && dialog.querySelector(".photo-nav:not([hidden])")) {
    event.preventDefault();
    const previous = event.key === "ArrowLeft";
    navigatePhoto(previous ? -1 : 1, previous ? "photo-prev" : "photo-next");
  }
});

window.addEventListener("popstate", () => {
  // The tour temporarily detaches the app. Restore it before focusing a history destination.
  tourOpen?.close?.();
  tourOpen = undefined;
  restoreRegionalLink();
  revealMapOnMount = false;
  const previous = selectedFacility;
  selectedFacility = facilityId();
  if (dialog.open && (modal === "photo" || modal === "directions" || modal === "directory-picker")) {
    restoreFocus = null;
    dialog.close();
  }
  applySettings(pageLanguage());
  if (!selectedFacility && guideDirectoryScope()) {
    view = isGuideMap() ? "map" : "list";
  } else if (!selectedFacility && !coveragePage()) {
    view = isPoolMap(location.pathname) ? "map" : "list";
    const area = readDirectoryArea();
    Object.assign(filters, area);
    if (area.county) filters.radius = 0;
  }
  if (!previous && selectedFacility) {
    returnScroll = scrollY;
    returnListPosition = expandedListPosition();
    returnId = selectedFacility;
    returnMap = map && { viewport: map.viewport(), filterKey: featuresFilterKey, section: map.focusedSection() };
  }
  const savedPosition = previous && !selectedFacility && showAll && !location.hash
    ? returnListPosition ?? restoreExpandedList() : undefined;
  const restore = savedPosition && sameListUrl(savedPosition.url, listUrl()) ? savedPosition : undefined;
  if (restore) listPositionToRestore = restore;
  detailTab = savedDetailTab();
  render({ restoreSearchFocus: false });
  if (!selectedFacility) {
    if (!restore) scrollTo(0, returnScroll);
    if (previous) focusDirectoryReturn();
  } else if (previous !== selectedFacility) {
    root.querySelector<HTMLElement>("#main")?.focus({ preventScroll: true });
  }
});
function refreshConnectionState() {
  if (selectedFacility && detailTab !== "map" && catalogue?.facilities.some(venue => venue.id === selectedFacility)) {
    updateDetail();
    if (navigator.onLine) void loadRatings();
  } else render();
}
window.addEventListener("hashchange", syncFooterLanguage);
window.addEventListener("online", () => {
  failedThumbnails.clear();
  // An unchanged catalogue would otherwise leave failed photos hidden on this tab.
  if (detailTab === "photos" && root.querySelector(".photo-grid img[hidden]")) lastDetailMarkup = "";
  refreshConnectionState();
  if (modal === "photo" && dialog.querySelector(".photo-stage img[hidden]")) renderPhoto(activePhoto);
  void loadCatalogue(false);
});
window.addEventListener("offline", refreshConnectionState);
window.addEventListener("beforeinstallprompt", event => { event.preventDefault(); setInstallEvent(event as InstallEvent); });
window.addEventListener("appinstalled", () => {
  installedHere = true;
  installEvent = undefined;
  root.querySelector('[data-action="install"]')?.remove();
  const installation = dialog.querySelector("[data-install-settings]");
  if (installation?.contains(document.activeElement)) dialog.querySelector<HTMLElement>('[data-action="close"]')?.focus();
  installation?.remove();
});
dark.addEventListener("change", () => applySettings());

async function loadSourceCopy() {
  if (isMarketChooser()) return;
  const activeLocale = locale;
  const activeRelease = release;
  void loadCataloguePhrases(activeLocale, () => {
    if (locale !== marketInfo.language && selectedFacility) {
      updateDetail();
      updatePhotoCaption();
    }
  });
  await refreshSourceText(activeLocale, release, () => void loadCatalogue(false));
  if (locale === activeLocale && release === activeRelease && selectedFacility) {
    updateDetail();
    updatePhotoCaption();
  }
}

async function loadCatalogue(showBusy = true, initial?: InitialCatalogue) {
  if (isMarketChooser() || isArmsCreditsPage() || fetchingCatalogue) return;
  fetchingCatalogue = true;
  clearTimeout(retryTimer);
  // The county map can be used while the catalogue loads. Keep its active link focused.
  const renderCatalogueState = () => {
    const replay = dialog.querySelector<HTMLButtonElement>('[data-action="replay-tour"]');
    if (replay) replay.hidden = !catalogue?.facilities.length;
    if (root.querySelector(".county-map")) {
      root.querySelector("#catalogue-age")!.textContent = catalogueAge();
      updateCoverage();
    } else render();
  };
  if (showBusy && !catalogue) {
    loading = true;
    fetchFailed = false;
    renderCatalogueState();
  }
  try {
    if (!catalogue && !import.meta.env.DEV) {
      const saved = await (initial?.cached ?? offlineCatalogue().catch(() => undefined));
      if (saved) {
        normalizeCatalogueTemperatures(saved.data);
        catalogue = saved.data;
        release = saved.release;
        thumbnails = facilityThumbnails(catalogue.facilities);
        // The cached directory is still useful if the network fails. When it
        // predates the requested venue, keep its heading until the live check.
        loading = Boolean(navigator.onLine && selectedFacility && currentPublishedPage() &&
          !catalogue.facilities.some(facility => facility.id === selectedFacility));
        void loadSourceCopy();
        if (!loading) renderCatalogueState();
      }
    }
    const result = await (initial?.fresh ?? liveCatalogue(release));
    if (!result) { fetchFailed = false; void loadSourceCopy(); return; }
    const { data } = result;
    const first = !catalogue || loading;
    loading = false;
    normalizeCatalogueTemperatures(data);
    const changed = release !== result.release;
    release = result.release;
    catalogue = data;
    retryCount = 0;
    void loadSourceCopy();
    if (changed) {
      thumbnails = facilityThumbnails(data.facilities);
      refreshDirections();
      refreshDirectoryPicker();
    }
    fetchFailed = false;
    if (first) renderCatalogueState();
    else if (changed) {
      const age = root.querySelector<HTMLElement>("#catalogue-age");
      if (age) age.textContent = catalogueAge();
      const browse = coveragePage();
      if (selectedFacility) {
        if (data.facilities.some(facility => facility.id === selectedFacility)) updateDetail();
        else render();
      }
      else if (browse && !guideDirectoryScope()) {
        updateCoverage(browse);
        if (popularCoverage()) void loadRatings();
      } else renderBackgroundResults();
    }
  } catch {
    const firstFailure = !fetchFailed || loading;
    fetchFailed = true;
    if (!catalogue) {
      loading = false;
      if (firstFailure) renderCatalogueState();
      if (document.visibilityState === "visible") retryTimer = window.setTimeout(() => {
        if (document.visibilityState === "visible") void loadCatalogue(false);
      }, [1000, 3000, 8000][retryCount++] ?? 30000);
    }
  } finally {
    fetchingCatalogue = false;
    // A failed or unchanged live check leaves the older cached catalogue in place.
    if (catalogue && loading) {
      loading = false;
      renderCatalogueState();
    }
  }
}

export function start(initial: InitialCatalogue) {
  applySettings();
  render();
  installTooltips();
  installMunicipalityHighlight(root);
  if (!isMarketChooser()) void observeLocationPermission();
  void loadCatalogue(false, initial);
}

// A suspended tab can skip many timer ticks. The same catalogue can have
// different opening status, open-now matches or planning dates on return.
function refreshClock() {
  if (document.visibilityState !== "visible" || isMarketChooser()) return;
  refreshRegionalGuide();
  if (selectedFacility) updateDetail();
  else if (root.querySelector("#results")) renderBackgroundResults();
}

window.setInterval(() => {
  if (document.visibilityState !== "visible" || isMarketChooser()) return;
  refreshClock();
  if (selectedFacility ? detailTab === "map" : nearestCoverageArea() || root.querySelector("#results")) refreshGrantedLocation();
  if (selectedFacility || popularDirectory() || popularCoverage()) void loadRatings();
}, 60_000);
window.setInterval(() => { if (document.visibilityState === "visible") void loadCatalogue(false); }, 5 * 60_000);
window.addEventListener("pagehide", () => {
  venueWarmup.stop();
  saveExpandedListPosition();
  stopLocationRefinement?.();
});
window.addEventListener("pageshow", event => {
  if (!event.persisted) return;
  syncVenueWarmup();
  refreshClock();
});
document.addEventListener("visibilitychange", () => {
  syncVenueWarmup();
  if (document.visibilityState !== "visible") {
    saveExpandedListPosition();
    stopLocationRefinement?.();
    return;
  }
  refreshClock();
  if (!isMarketChooser()) refreshGrantedLocation();
  void loadCatalogue(false);
});
const appUpdates = watchForAppUpdates(base + "sw.js", worker => {
  waitingUpdate = worker;
  showWaitingUpdate(checkingForAppUpdate);
}, () => !tourOpen && !(dialog.open && (modal === "report" || modal === "update"))
  && !(deferredUpdate && deferredUpdate === waitingUpdate));
