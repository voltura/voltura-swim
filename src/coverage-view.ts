import { activeMarket } from "./markets.ts";
import { localClock } from "./availability";
import { countyForMunicipality, counties, countyName, municipalities, municipalityForPath, municipalityPagePath } from "./geography";
import { imageCredits, municipalityGuideTitle, spaCountLabel, spaGuideText } from "./guide-copy";
import { countyMap } from "./county-map";
import { coverageRow } from "./coverage-list";
import { areaAverage, sortCoverageAreas, summarizeCoverage, type CoverageSort } from "./coverage-sort";
import { icon } from "./icons";
import { base, browseAreaParam, countyPagePath, escape as e, filteredResultsHash, ordinalOptions, pagePath, poolMapPath, routedPath } from "./html";
import { translate, type Language } from "./i18n";
import { formatDistance } from "./preferences";
import type { Point } from "./location";
import type { PoolRatings } from "./ratings";
import type { Catalog, Coverage, Section } from "./model";
import { municipalityMap } from "./municipality-map";
import { featuredNordicCities } from "./nordic-cities";
import { spaCounties, spaCountyForPath, spaCountyIndexPath, spaFacilities, spaPagePath } from "./spa-guides";
import { stockholmGuideText } from "./stockholm-50m-translations";
import { isLongCourse, stockholmCountyCode, stockholmLongCourseDisclosure, stockholmLongCourseNote, stockholmLongCoursePath } from "./stockholm-long-course";
import { backToTopButton, coverageLocationButton, type ViewContext } from "./views";

const countyRoute = /^(?:counties|regions)(?:\/([0-9]{1,3}))?\/?$/u;
const coverageSortKey = "voltura-swim-coverage-sort";

export function guideDirectoryScope(): { county?: string; municipality?: string; spa?: boolean; length?: number; includeSection?: (section: Section) => boolean } | undefined {
  const path = routedPath();
  if (activeMarket === "se" && path === stockholmLongCoursePath) return { county: stockholmCountyCode, length: 50, includeSection: isLongCourse };
  const spaCounty = activeMarket === "se" ? spaCountyForPath(path) : undefined;
  if (spaCounty !== undefined) return { county: spaCounty, spa: true };
  const municipality = municipalityForPath(path);
  if (municipality) return { municipality: municipality.code };
}

export function coveragePage(params = new URLSearchParams(location.search)) {
  const path = routedPath();
  if (activeMarket === "se" && path === stockholmLongCoursePath) return "stockholm-50m";
  if (municipalityForPath(path)) return "municipality";
  if (activeMarket === "se" && path === spaCountyIndexPath) return "spa-counties";
  if (activeMarket === "se" && spaCountyForPath(path) !== undefined) return "spa";
  if (countyRoute.test(path)) return "counties";
  const page = params.get("browse");
  return page === "counties" || page === "statistics" ? page : undefined;
}

export function readDirectoryArea(params = new URLSearchParams(location.search)) {
  const route = routedPath().match(countyRoute);
  if (route) return { county: counties.find(({ code }) => code === route[1])?.code ?? "", municipality: "" };
  const municipality = municipalities.find(item => item.code === params.get("municipality"))?.code ?? "";
  const county = counties.find(item => item.code === params.get("county"))?.code ?? "";
  return { county: municipality ? countyForMunicipality(municipality) : county, municipality };
}

export function readCoverageSort(params = new URLSearchParams(location.search)): CoverageSort {
  let sort = params.get("sort");
  const page = coveragePage(params);
  if (sort === null && (page === "counties" || page === "spa-counties")) {
    try { sort = localStorage.getItem(coverageSortKey); } catch {}
  }
  return sort === "count" || sort === "popular" || sort === "nearest" ? sort : "name";
}

export function saveCoverageSort(sort: CoverageSort) {
  try { localStorage.setItem(coverageSortKey, sort); } catch {}
}

export function coverageSortOptions(t: ViewContext["t"]): [CoverageSort, string][] {
  return [["name", t("name")], ["count", t("sortCount")], ["popular", t("popular")], ["nearest", t("nearest")]];
}

export function coveragePath(page: "counties" | "statistics", county = "") {
  return page === "counties" ? pagePath(countyPagePath(county)) : pagePath() + "?browse=statistics";
}

export function directoryPath(county: string, municipality?: string, map = false) {
  return pagePath(map ? poolMapPath : "") + "?" + new URLSearchParams({ county, ...(municipality && { municipality }), [browseAreaParam]: "1" });
}

function longCourseLink(locale: Language) {
  return `<p class="coverage-explainer"><a href="${pagePath(stockholmLongCoursePath)}">${e(stockholmGuideText(locale).title)}</a></p>`;
}

function coverageHeading(title: string, code?: string, intro = "") {
  const arm = activeMarket === "se" && code ? `<img src="${base}arms/${code}.png" width="48" height="54" alt="">` : "";
  return `<div class="title"><h1 id="directory-heading" tabindex="-1"${arm ? ' class="area-title"' : ""}>${arm}<span>${e(title)}</span></h1>${intro}</div>`;
}

function coverageStatus(status: Coverage["status"] | undefined, locale: Language) {
  if (status === "coverage verified") return translate(locale, "coverageReviewed");
  if (status === "reviewed with no eligible pool") return translate(locale, "coverageNoEligiblePool");
  if (status === "in review") return translate(locale, "coverageInReview");
  return translate(locale, "coverageUnreviewed");
}

function municipalityReview(coverage: Coverage | undefined, locale: Language) {
  const sources = coverage?.sources ?? [];
  const label = translate(locale, "coverageSources");
  return `<p class="coverage-explainer">${e(coverageStatus(coverage?.status, locale))}</p>
    ${sources.length ? `<details class="coverage-explainer"><summary>${label}</summary><ul>${sources.map(url =>
      `<li><a href="${e(url)}" target="_blank" rel="noopener">${e(new URL(url).hostname)}</a></li>`).join("")}</ul></details>` : ""}`;
}

function municipalityDirectory(municipality: NonNullable<ReturnType<typeof municipalityForPath>>, { t, locale }: ViewContext, catalog?: Catalog) {
  const { code, name } = municipality;
  const county = countyForMunicipality(code);
  const featuredCity = featuredNordicCities(activeMarket).some(city => city.code === code);
  return `<nav class="coverage-nav" aria-label="${e(t("location"))}"><a class="back" href="${coveragePath("counties", county)}">${icon("back", 18)}${e(countyName(county))}</a></nav>
    ${coverageHeading(municipalityGuideTitle(locale, name), code)}
    ${activeMarket !== "se" && !featuredCity && catalog ? municipalityReview(catalog.coverage?.find(entry => entry.municipalityCode === code), locale) : ""}
    <p class="coverage-explainer"><a href="${e(directoryPath(county, code) + filteredResultsHash)}">${e(t("allPoolsInCounty", { county: name }))}</a></p>
    ${activeMarket === "se" && county === stockholmCountyCode ? longCourseLink(locale) : ""}`;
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
  const municipality = page === "municipality" ? municipalityForPath(routedPath()) : undefined;
  if (municipality) return municipalityDirectory(municipality, context, catalog);
  if (page === "spa") {
    const county = spaCountyForPath(routedPath()) ?? "";
    const words = spaGuideText(locale, county);
    const national = spaGuideText(locale);
    const mapQuery = new URLSearchParams(location.search).get("view") === "map" ? "?view=map" : "";
    const countyIndex = pagePath(spaCountyIndexPath) + mapQuery;
    const back = county ? countyIndex : pagePath();
    const intro = `<p class="spa-intro"><span>${e(words.intro)}</span><button type="button" class="icon-button spa-visit-info"
      data-action="spa-visit-info" aria-haspopup="dialog" aria-label="${e(t("beforeYouGo"))}">${icon("info", 20)}</button></p>`;
    return `<nav class="coverage-nav spa-header-nav${county ? "" : " spa-overview-nav"}" aria-label="${e(t("location"))}"><a class="back" href="${back}"${county ? " data-follow-spa-view" : ""}>${icon("back", 18)}${e(county ? national.counties : t("back"))}</a>
      ${county ? `<a href="${coveragePath("counties", county) + mapQuery}" data-follow-spa-view>${e(countyName(county))}</a>`
        : `<span class="spa-county-nav"><span aria-hidden="true">·</span><a href="${countyIndex}" data-follow-spa-view>${e(words.counties)}</a></span>`}</nav>
      ${coverageHeading(words.title, county, intro)}`;
  }
  const spaDirectory = page === "spa-counties";
  const countyDirectory = spaDirectory || page === "counties";
  const spaWords = spaGuideText(locale);
  const { county: selectedCounty } = readDirectoryArea();
  const region = page === "counties" ? counties.find(({ code }) => code === selectedCounty) : undefined;
  const title = spaDirectory ? spaWords.counties : region?.name ?? t(page === "statistics" ? "poolStatistics" : "browseCounties");
  const params = new URLSearchParams(location.search);
  const map = countyDirectory && params.get("view") === "map";
  const sort = readCoverageSort(params);
  const countyPath = (code = "", asMap = false) => {
    const query = new URLSearchParams();
    if (asMap) query.set("view", "map");
    if (sort !== "name" || params.has("sort")) query.set("sort", sort);
    const search = query.toString();
    const path = spaDirectory ? pagePath(spaCountyIndexPath) : coveragePath("counties", code);
    return path + (search ? `?${search}` : "");
  };
  const back = spaDirectory ? pagePath(spaPagePath()) + (map ? "?view=map" : "") : pagePath();
  const links = `<nav class="coverage-nav${spaDirectory ? " spa-header-nav" : ""}" aria-label="${e(t("location"))}"><a class="back" href="${back}">${icon("back", 18)}${e(spaDirectory ? spaWords.title : t("back"))}</a>
    ${page === "statistics" || region ? `<a href="${e(countyPath("", map))}">${e(t("browseCounties"))}</a>` : ""}
    ${page === "counties" ? `<a href="${coveragePath("statistics")}">${e(t("poolStatistics"))}</a>` : ""}</nav>`;
  const header = links + coverageHeading(title, region?.code);
  const armsCredits = activeMarket === "se" ? `<p class="coverage-credits"><a href="${base}arms/credits.html">${e(imageCredits(locale))} · Wikimedia Commons</a></p>` : "";
  let viewSwitch = "";
  if (countyDirectory && activeMarket === "se") {
    viewSwitch = `<nav class="tabs county-switch" aria-label="${e(title)}">
      <a class="button" href="${e(countyPath(region?.code))}"${map ? "" : ' aria-current="page"'}>${icon("list", 20)}${e(t("list"))}</a>
      <a class="button" href="${e(countyPath(region?.code, true))}"${map ? ' aria-current="page"' : ""}>${icon("map", 20)}${e(t("map"))}</a>
    </nav>`;
    if (map && !region && !spaDirectory) return header + viewSwitch + countyMap(title, code => countyPath(code, true), t, catalog);
  }
  if (!catalog) return `${header}${viewSwitch}<p class="empty" role="status">${e(t(failed ? "failed" : "loading"))}</p>
    ${failed ? `<button class="button" data-action="retry">${e(t("retry"))}</button>` : ""}${region ? armsCredits : ""}`;

  const point = countyDirectory && !map && sort === "nearest" ? state.point : undefined;
  const facilities = spaDirectory ? spaFacilities(catalog.facilities) : catalog.facilities;
  const { totals, listedCount } = summarizeCoverage(facilities, state.ratings, point, spaDirectory);
  const countLabel = (count: number) => spaDirectory ? spaCountLabel(locale, count)
    : t(count === 1 ? "oneListedPool" : "listedPoolsCount", { count });
  const number = new Intl.NumberFormat(locale);
  const ratingNumber = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const rows = (items: { code: string; name: string }[], url: (code: string) => string, showRatings = false, scrollButtons = false) =>
    `<ul class="coverage-list" role="list"${scrollButtons ? " data-back-to-top-list" : ""}>${items.map(({ code, name }) => {
      const area = totals.get(code);
      const count = area?.count ?? 0;
      const average = showRatings ? areaAverage(area) : undefined;
      const km = area?.nearest ?? Infinity;
      const distance = point && Number.isFinite(km) ? formatDistance(km, locale, units) : "";
      const rating = average === undefined ? "" : `<span class="coverage-rating" title="${e(t("popular"))}">${icon("star", 15)}${ratingNumber.format(average)}/5</span>`;
      const distanceLabel = distance ? `<span class="distance" title="${e(t("nearest"))}">${e(distance)}</span>` : "";
      const finding = catalog.coverage?.find(entry => entry.municipalityCode === code);
      const review = activeMarket !== "se" && municipalities.some(item => item.code === code) ?
        `<small>${e(coverageStatus(finding?.status, locale))}</small>` : "";
      return coverageRow(base, code, name, url(code), countLabel(count), rating + distanceLabel + review, activeMarket === "se");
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
    const options = ordinalOptions(coverageSortOptions(t), sort);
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
    ${rows(sortCoverageAreas(withListings, totals, "count"), code => pagePath(municipalityPagePath(code)))}`;
  }
  if (spaDirectory) {
    const regions = counties.filter(({ code }) => totals.has(code));
    if (map) {
      const tooltips = new Map(regions.map(({ code, name }) => [code, `${name} · ${countLabel(totals.get(code)!.count)}`]));
      return header + viewSwitch + countyMap(title, code => totals.has(code) ? pagePath(spaPagePath(code)) + "?view=map" : undefined, t, catalog, tooltips);
    }
    return header + sortableRows(regions, code => pagePath(spaPagePath(code)));
  }
  if (!region) {
    const complete = catalog.coverage?.filter(item => item.status !== "in review").length ?? 0;
    const summary = activeMarket === "se" ? "" : `<p class="coverage-explainer">${locale === "sv"
      ? `${number.format(complete)} av ${number.format(municipalities.length)} kommuner färdiggranskade.`
      : `${number.format(complete)} of ${number.format(municipalities.length)} municipalities have completed coverage reviews.`}</p>`;
    return header + summary + sortableRows(counties, countyPath);
  }
  if (activeMarket === "se" && !totals.has(region.code)) return `${header}${viewSwitch}<p class="coverage-explainer">${e(t("noPoolsListed"))}</p>${armsCredits}`;
  const inCounty = municipalities.filter(({ code }) => countyForMunicipality(code) === region.code && (activeMarket !== "se" || totals.has(code)));
  const spaGuide = activeMarket === "se" && spaCounties(catalog.facilities).some(county => county.code === region.code);
  const introduction = `${header}<p class="coverage-explainer"><a href="${e(directoryPath(region.code, undefined, map))}">${e(t("allPoolsInCounty", { county: region.name }))}</a></p>
    ${activeMarket === "se" && region.code === stockholmCountyCode ? longCourseLink(locale) : ""}
    ${spaGuide ? `<p class="coverage-explainer"><a href="${pagePath(spaPagePath(region.code)) + (map ? "?view=map" : "")}">${e(spaGuideText(locale, region.code).title)}</a></p>` : ""}`;
  if (map && activeMarket === "se") {
    const entries = sortCoverageAreas(inCounty, totals, "name").map(item => ({ ...item, countLabel: countLabel(totals.get(item.code)!.count) }));
    return introduction + viewSwitch + municipalityMap(region.code, title, entries, code => pagePath(municipalityPagePath(code)) + "?view=map",
      t("municipalitiesListed")) + armsCredits;
  }
  return introduction + sortableRows(inCounty, code => pagePath(municipalityPagePath(code)));
}
