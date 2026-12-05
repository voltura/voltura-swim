import { localClock } from "./availability";
import { cities, cityForMunicipality, cityForPath, cityPagePath, cityPageTitle, counties, countyName, municipalities } from "./geography";
import { countyMap } from "./county-map";
import { areaAverage, sortCoverageAreas, summarizeCoverage, type CoverageSort } from "./coverage-sort";
import { icon } from "./icons";
import { base, browseAreaParam, countyPagePath, escape as e, filteredResultsHash, ordinalOptions, pagePath, poolMapPath, routedPath } from "./html";
import type { Language } from "./i18n";
import { formatDistance } from "./preferences";
import type { Point } from "./location";
import type { PoolRatings } from "./ratings";
import type { Catalog, Section } from "./model";
import { municipalityMap } from "./municipality-map";
import { stockholmGuideText } from "./stockholm-50m-translations";
import { isLongCourse, stockholmCountyCode, stockholmLongCourseDisclosure, stockholmLongCourseNote, stockholmLongCoursePath } from "./stockholm-long-course";
import { backToTopButton, coverageLocationButton, type ViewContext } from "./views";

const countyRoute = /^counties(?:\/(\d{2}))?\/?$/u;
const coverageSortKey = "voltura-swim-coverage-sort";

export function guideDirectoryScope(): { county?: string; municipality?: string; length?: number; includeSection?: (section: Section) => boolean } | undefined {
  const path = routedPath();
  if (path === stockholmLongCoursePath) return { county: stockholmCountyCode, length: 50, includeSection: isLongCourse };
  const city = cityForPath(path);
  return city ? { municipality: city.code } : undefined;
}

export function coveragePage(params = new URLSearchParams(location.search)) {
  const path = routedPath();
  if (path === stockholmLongCoursePath) return "stockholm-50m";
  if (cityForPath(path)) return "city";
  if (countyRoute.test(path)) return "counties";
  const page = params.get("browse");
  return page === "counties" || page === "statistics" ? page : undefined;
}

export function readDirectoryArea(params = new URLSearchParams(location.search)) {
  const route = routedPath().match(countyRoute);
  if (route) return { county: counties.find(({ code }) => code === route[1])?.code ?? "", municipality: "" };
  const municipality = municipalities.find(item => item.code === params.get("municipality"))?.code ?? "";
  const county = counties.find(item => item.code === params.get("county"))?.code ?? "";
  return { county: municipality ? municipality.slice(0, 2) : county, municipality };
}

export function readCoverageSort(params = new URLSearchParams(location.search)): CoverageSort {
  let sort = params.get("sort");
  if (sort === null && coveragePage(params) === "counties") {
    try { sort = localStorage.getItem(coverageSortKey); } catch {}
  }
  return sort === "count" || sort === "popular" || sort === "nearest" ? sort : "name";
}

export function saveCoverageSort(sort: CoverageSort) {
  try { localStorage.setItem(coverageSortKey, sort); } catch {}
}

export function coveragePath(page: "counties" | "statistics", county = "") {
  return page === "counties" ? pagePath(countyPagePath(county)) : pagePath() + "?browse=statistics";
}

export function directoryPath(county: string, municipality?: string, map = false) {
  return pagePath(map ? poolMapPath : "") + "?" + new URLSearchParams({ county, ...(municipality && { municipality }), [browseAreaParam]: "1" });
}

export function municipalityPath(county: string, code: string) {
  const city = cityForMunicipality(code);
  return city ? pagePath(cityPagePath(city.slug)) : directoryPath(county, code);
}

function longCourseLink(locale: Language) {
  return `<p class="coverage-explainer"><a href="${pagePath(stockholmLongCoursePath)}">${e(stockholmGuideText(locale).title)}</a></p>`;
}

function coverageHeading(title: string, code?: string) {
  const arm = code ? `<img src="${base}arms/${code}.png" width="48" height="54" alt="">` : "";
  return `<div class="title"><h1 id="directory-heading" tabindex="-1"${arm ? ' class="area-title"' : ""}>${arm}<span>${e(title)}</span></h1></div>`;
}

function cityDirectory(city: NonNullable<ReturnType<typeof cityForPath>>, { t, locale }: ViewContext) {
  const county = city.code.slice(0, 2);
  const swedish = locale === "sv";
  return `<nav class="coverage-nav" aria-label="${e(t("location"))}"><a class="back" href="${coveragePath("counties", county)}">${icon("back", 18)}${e(countyName(county))}</a></nav>
    ${coverageHeading(cityPageTitle(city.name, swedish), city.code)}
    <p class="coverage-explainer"><a href="${e(directoryPath(county, city.code) + filteredResultsHash)}">${e(t("allPoolsInCounty", { county: city.name }))}</a></p>
    ${county === stockholmCountyCode ? longCourseLink(locale) : ""}`;
}

export function coverageView(page: NonNullable<ReturnType<typeof coveragePage>>, catalog: Catalog | undefined,
  context: ViewContext, failed: boolean, state: {
    ratings: PoolRatings; ratingStatus: "loading" | "ready" | "unavailable";
    point?: Point; showLocationRequest: boolean; locating: boolean; locationError: boolean;
  }) {
  const { t, locale, now, units } = context;
  if (page === "stockholm-50m") {
    const words = stockholmGuideText(locale);
    const note = stockholmLongCourseNote(catalog, words, localClock(now).date);
    return `<nav class="coverage-nav" aria-label="${e(t("location"))}"><a class="back" href="${coveragePath("counties", stockholmCountyCode)}">${icon("back", 18)}${e(countyName(stockholmCountyCode))}</a></nav>
      ${coverageHeading(words.title, stockholmCountyCode)}
      <p class="coverage-explainer">${e(words.intro)}</p>
      ${stockholmLongCourseDisclosure("more" in words ? words.more : t("showMore"), note)}`;
  }
  const city = page === "city" ? cityForPath(routedPath()) : undefined;
  if (city) return cityDirectory(city, context);
  const { county: selectedCounty } = readDirectoryArea();
  const region = page === "counties" ? counties.find(({ code }) => code === selectedCounty) : undefined;
  const title = region?.name ?? t(page === "statistics" ? "poolStatistics" : "browseCounties");
  const params = new URLSearchParams(location.search);
  const map = page === "counties" && params.get("view") === "map";
  const sort = readCoverageSort(params);
  const countyPath = (code = "", asMap = false) => {
    const query = new URLSearchParams();
    if (asMap) query.set("view", "map");
    if (sort !== "name" || params.has("sort")) query.set("sort", sort);
    const search = query.toString();
    return coveragePath("counties", code) + (search ? `?${search}` : "");
  };
  const links = `<nav class="coverage-nav" aria-label="${e(t("location"))}"><a class="back" href="${pagePath()}">${icon("back", 18)}${e(t("back"))}</a>
    ${page === "statistics" || region ? `<a href="${e(countyPath("", map))}">${e(t("browseCounties"))}</a>` : ""}
    ${page === "counties" ? `<a href="${coveragePath("statistics")}">${e(t("poolStatistics"))}</a>` : ""}</nav>`;
  const header = links + coverageHeading(title, region?.code);
  const armsCredits = `<p class="coverage-credits"><a href="${base}arms/credits.html">${locale === "sv" ? "Bildkällor" : "Image credits"} · Wikimedia Commons</a></p>`;
  let viewSwitch = "";
  if (page === "counties") {
    viewSwitch = `<nav class="tabs county-switch" aria-label="${e(title)}">
      <a class="button" href="${e(countyPath(region?.code))}"${map ? "" : ' aria-current="page"'}>${icon("list", 20)}${e(t("list"))}</a>
      <a class="button" href="${e(countyPath(region?.code, true))}"${map ? ' aria-current="page"' : ""}>${icon("map", 20)}${e(t("map"))}</a>
    </nav>`;
    if (map && !region) return header + viewSwitch + countyMap(title, code => countyPath(code, true), t, catalog);
  }
  if (!catalog) return `${header}${viewSwitch}<p class="empty" role="status">${e(t(failed ? "failed" : "loading"))}</p>
    ${failed ? `<button class="button" data-action="retry">${e(t("retry"))}</button>` : ""}${region ? armsCredits : ""}`;

  const point = page === "counties" && sort === "nearest" ? state.point : undefined;
  const { totals, listedCount } = summarizeCoverage(catalog.facilities, state.ratings, point);
  const countLabel = (count: number) => t(count === 1 ? "oneListedPool" : "listedPoolsCount", { count });
  const number = new Intl.NumberFormat(locale);
  const ratingNumber = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const rows = (items: { code: string; name: string }[], url: (code: string) => string, showRatings = false, scrollButtons = false) =>
    `<ul class="coverage-list" role="list"${scrollButtons ? " data-back-to-top-list" : ""}>${items.map(({ code, name }) => {
      const area = totals.get(code);
      const count = area?.count ?? 0;
      const average = showRatings ? areaAverage(area) : undefined;
      const km = area?.nearest ?? Infinity;
      const distance = point && Number.isFinite(km) ? formatDistance(km, locale, units) : "";
      return `<li><a href="${e(url(code))}">
        <span class="coverage-place"><img src="${base}arms/${code}.png" width="30" height="32" loading="lazy" decoding="async" alt=""><span>${e(name)}</span></span>
        <span class="coverage-meta"><span class="coverage-count">${e(countLabel(count))}</span>
        ${average === undefined ? "" : `<span class="coverage-rating" title="${e(t("popular"))}">${icon("star", 15)}${ratingNumber.format(average)}/5</span>`}
        ${distance ? `<span class="distance" title="${e(t("nearest"))}">${e(distance)}</span>` : ""}</span>
      </a></li>`;
    }).join("")}</ul>
    ${scrollButtons ? `${backToTopButton(t("backToTop"), "floating")}
      <div class="more-results coverage-actions">${backToTopButton(t("backToTop"), "conditional")}</div>` : ""}
    ${armsCredits}`;

  const sortableRows = (items: { code: string; name: string }[], url: (code: string) => string) => {
    if (items.length < 2) return viewSwitch + rows(items, url);
    const popular = sort === "popular";
    const nearest = sort === "nearest";
    const ratingMessage = !popular ? undefined : state.ratingStatus === "loading" ? "ratingsLoading" : state.ratingStatus === "unavailable" ? "ratingsUnavailable"
      : items.some(({ code }) => areaAverage(totals.get(code)) !== undefined) ? undefined : "ratingNone";
    const locationMessage = nearest && (state.locating ? "locating" : state.locationError ? "mapLocationUnavailable" : undefined);
    const message = ratingMessage || locationMessage;
    const options = ordinalOptions([["name", t("name")], ["count", t("sortCount")], ["popular", t("popular")], ["nearest", t("nearest")]], sort);
    return `<div class="coverage-controls result-bar">${viewSwitch}
      ${nearest ? coverageLocationButton(t("mapLocate"), !state.showLocationRequest, state.locating) : ""}
      <label>${e(t("sort"))}<select name="coverage-sort">${options}</select></label>
    </div>${message ? `<p class="coverage-explainer" role="status">${e(t(message))}</p>` : ""}
    ${rows(sortCoverageAreas(items, totals, sort), url, popular, true)}`;
  };

  if (page === "statistics") {
    const withListings = municipalities.filter(({ code }) => totals.has(code));
    const withCounties = counties.filter(({ code }) => totals.has(code)).length;
    return `${header}<dl class="coverage-summary">
      ${([
        ["listedPools", number.format(listedCount)],
        ["municipalitiesListed", number.format(withListings.length)],
        ["countiesListed", `${number.format(withCounties)} / ${number.format(counties.length)}`],
      ] as const).map(([label, amount]) => `<div><dt>${e(t(label))}</dt><dd>${e(amount)}</dd></div>`).join("")}
    </dl>
    <h2 class="coverage-heading">${e(t("mostListedPools"))}</h2>
    ${rows(sortCoverageAreas(withListings, totals, "count"), code => municipalityPath(code.slice(0, 2), code))}`;
  }
  if (!region) return `${header}${sortableRows(counties, countyPath)}`;
  if (!totals.has(region.code)) return `${header}${viewSwitch}<p class="coverage-explainer">${e(t("noPoolsListed"))}</p>${armsCredits}`;
  const inCounty = municipalities.filter(({ code }) => code.startsWith(region.code) && totals.has(code));
  const cityGuide = cities.find(item => item.code.startsWith(region.code) && totals.has(item.code));
  const introduction = `${header}<p class="coverage-explainer"><a href="${e(directoryPath(region.code, undefined, map))}">${e(t("allPoolsInCounty", { county: region.name }))}</a></p>
    ${region.code === stockholmCountyCode ? longCourseLink(locale) : ""}
    ${cityGuide ? `<p class="coverage-explainer"><a href="${pagePath(cityPagePath(cityGuide.slug))}">${e(cityPageTitle(cityGuide.name, locale === "sv"))}</a></p>` : ""}`;
  if (map) {
    const entries = sortCoverageAreas(inCounty, totals, "name").map(item => ({ ...item, countLabel: countLabel(totals.get(item.code)!.count) }));
    return introduction + viewSwitch + municipalityMap(region.code, title, entries, code => directoryPath(region.code, code, true),
      t("municipalitiesListed")) + armsCredits;
  }
  return introduction + sortableRows(inCounty, code => directoryPath(region.code, code) + filteredResultsHash);
}
