import { activeMarket } from "./markets.ts";
import { localClock } from "./availability";
import { countyForMunicipality, counties, countyName, municipalities, municipalityForPath, municipalityPagePath } from "./geography";
import { imageCredits, municipalityGuideTitle, onlyListedAreasLabel, spaCountLabel, spaGuideText } from "./guide-copy";
import { countyMap } from "./county-map";
import { coverageRow } from "./coverage-list";
import { areaAverage, sortCoverageAreas, summarizeCoverage, type CoverageSort } from "./coverage-sort";
import { icon } from "./icons";
import { base, browseAreaParam, countyPagePath, escape as e, filteredResultsHash, ordinalOptions, pagePath, poolMapPath, routedPath } from "./html";
import type { Language } from "./i18n";
import { formatDistance } from "./preferences";
import type { Point } from "./location";
import { locationStatusContent } from "./location-status";
import type { PoolRatings } from "./ratings";
import type { Catalog, Section } from "./model";
import { municipalityMap } from "./municipality-map";
import { municipalityArms, regionArms } from "./region-arms";
import { spaCounties, spaCountyForPath, spaFacilities, spaPagePath, spaRegionIndexPath } from "./spa-guides";
import { stockholmGuideText } from "./stockholm-50m-translations";
import { isLongCourse, stockholmCountyCode, stockholmLongCourseDisclosure, stockholmLongCourseNote, stockholmLongCoursePath } from "./stockholm-long-course";
import { backToTopButton, coverageLocationButton, type ViewContext } from "./views";

const countyRoute = /^(?:counties|regions)(?:\/([0-9]{1,3}))?\/?$/u;
const coverageSortKey = "voltura-swim-coverage-sort";
export const listedAreasParam = "listed";

export function guideDirectoryScope(): { county?: string; municipality?: string; spa?: boolean; length?: number; includeSection?: (section: Section) => boolean } | undefined {
  const path = routedPath();
  if (activeMarket === "se" && path === stockholmLongCoursePath) return { county: stockholmCountyCode, length: 50, includeSection: isLongCourse };
  const spaCounty = spaCountyForPath(path);
  if (spaCounty !== undefined) return { county: spaCounty, spa: true };
  const municipality = municipalityForPath(path);
  if (municipality) return { municipality: municipality.code };
}

export function coveragePage(params = new URLSearchParams(location.search)) {
  const path = routedPath();
  if (activeMarket === "se" && path === stockholmLongCoursePath) return "stockholm-50m";
  if (municipalityForPath(path)) return "municipality";
  if (path === spaRegionIndexPath()) return "spa-counties";
  if (spaCountyForPath(path) !== undefined) return "spa";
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

function coverageArms(code: string, regional: boolean) {
  if (!code) return "";
  if (activeMarket === "se") return `${code}.png`;
  return regional ? regionArms(activeMarket, code) : municipalityArms(activeMarket, code);
}

function coverageHeading(title: string, code = "", intro = "", regional = false) {
  const file = coverageArms(code, regional);
  const arm = file ? `<img src="${base}arms/${file}" width="48" height="54" alt="">` : "";
  return `<div class="title"><h1 id="directory-heading" tabindex="-1"${arm ? ' class="area-title"' : ""}>${arm}<span>${e(title)}</span></h1>${intro}</div>`;
}

function armsCreditLink(locale: Language, section = "") {
  const source = section === "#municipal" ? "" : " · Wikimedia Commons";
  return `<p class="coverage-credits"><a href="${base}arms/credits.html${section}">${e(imageCredits(locale))}${source}</a></p>`;
}

function municipalityDirectory(municipality: NonNullable<ReturnType<typeof municipalityForPath>>, { t, locale }: ViewContext) {
  const { code, name } = municipality;
  const county = countyForMunicipality(code);
  return `<nav class="coverage-nav" aria-label="${e(t("location"))}"><a class="back" href="${coveragePath("counties", county)}">${icon("back", 18)}${e(countyName(county))}</a></nav>
    ${coverageHeading(municipalityGuideTitle(locale, name), code)}
    <p class="coverage-explainer"><a href="${e(directoryPath(county, code) + filteredResultsHash)}">${e(t("allPoolsInCounty", { county: name }))}</a></p>
    ${activeMarket === "se" && county === stockholmCountyCode ? longCourseLink(locale) : ""}
    ${municipalityArms(activeMarket, code) ? armsCreditLink(locale, "#municipal") : ""}`;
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
  if (municipality) return municipalityDirectory(municipality, context);
  if (page === "spa") {
    const county = spaCountyForPath(routedPath()) ?? "";
    const armsCode = county || (activeMarket === "ax" ? counties[0]?.code ?? "" : "");
    const words = spaGuideText(locale, county);
    const national = spaGuideText(locale);
    const params = new URLSearchParams(location.search);
    const mapQuery = params.get("view") === "map" ? "?view=map" : "";
    const showRegions = counties.length > 1;
    const indexQuery = new URLSearchParams(mapQuery);
    if (params.get(listedAreasParam) === "1") indexQuery.set(listedAreasParam, "1");
    const countyIndex = pagePath(spaRegionIndexPath()) + (indexQuery.size ? "?" + indexQuery : "");
    const back = county ? showRegions ? countyIndex : pagePath(spaPagePath()) + mapQuery : pagePath();
    const intro = `<p class="spa-intro"><span>${e(words.intro)}</span><button type="button" class="icon-button spa-visit-info"
      data-action="spa-visit-info" aria-haspopup="dialog" aria-label="${e(t("beforeYouGo"))}">${icon("info", 20)}</button></p>`;
    return `<nav class="coverage-nav spa-header-nav${county ? "" : " spa-overview-nav"}" aria-label="${e(t("location"))}"><a class="back" href="${back}"${county ? " data-follow-spa-view" : ""}>${icon("back", 18)}${e(county ? showRegions ? national.counties : national.title : t("back"))}</a>
      ${county ? `<a href="${coveragePath("counties", county) + mapQuery}" data-follow-spa-view>${e(countyName(county))}</a>`
        : showRegions ? `<span class="spa-county-nav"><span aria-hidden="true">·</span><a href="${countyIndex}" data-follow-spa-view>${e(words.counties)}</a></span>` : ""}</nav>
      ${coverageHeading(words.title, armsCode, intro, true)}
      ${regionArms(activeMarket, armsCode) ? armsCreditLink(locale, "#nordic") : ""}`;
  }
  const spaDirectory = page === "spa-counties";
  const countyDirectory = spaDirectory || page === "counties";
  const spaWords = spaGuideText(locale);
  const { county: selectedCounty } = readDirectoryArea();
  const region = page === "counties" ? counties.find(({ code }) => code === selectedCounty) : undefined;
  const title = spaDirectory ? spaWords.counties : region?.name ?? t(page === "statistics" ? "poolStatistics" : "browseCounties");
  const params = new URLSearchParams(location.search);
  const onlyListed = params.get(listedAreasParam) === "1";
  const map = activeMarket === "se" && countyDirectory && params.get("view") === "map";
  const sort = readCoverageSort(params);
  const countyPath = (code = "", asMap = false) => {
    const query = new URLSearchParams();
    if (asMap) query.set("view", "map");
    if (sort !== "name" || params.has("sort")) query.set("sort", sort);
    if (onlyListed) query.set(listedAreasParam, "1");
    const search = query.toString();
    const path = spaDirectory ? pagePath(spaRegionIndexPath()) : coveragePath("counties", code);
    return path + (search ? `?${search}` : "");
  };
  const back = spaDirectory ? pagePath(spaPagePath()) + (map ? "?view=map" : "") : pagePath();
  const links = `<nav class="coverage-nav${spaDirectory ? " spa-header-nav" : ""}" aria-label="${e(t("location"))}"><a class="back" href="${back}">${icon("back", 18)}${e(spaDirectory ? spaWords.title : t("back"))}</a>
    ${page === "statistics" || region ? `<a href="${e(countyPath("", map))}">${e(t("browseCounties"))}</a>` : ""}
    ${page === "counties" ? `<a href="${coveragePath("statistics")}">${e(t("poolStatistics"))}</a>` : ""}</nav>`;
  const header = links + coverageHeading(title, region?.code, "", true);
  const armsCredits = activeMarket === "se" ? armsCreditLink(locale)
    : (region ? regionArms(activeMarket, region.code) : countyDirectory && counties.some(({ code }) => regionArms(activeMarket, code)))
      ? armsCreditLink(locale, "#nordic") : "";
  let viewSwitch = "";
  if (countyDirectory && activeMarket === "se") {
    viewSwitch = `<nav class="tabs county-switch" aria-label="${e(title)}">
      <a class="button" href="${e(countyPath(region?.code))}"${map ? "" : ' aria-current="page"'}>${icon("list", 20)}${e(t("list"))}</a>
      <a class="button" href="${e(countyPath(region?.code, true))}"${map ? ' aria-current="page"' : ""}>${icon("map", 20)}${e(t("map"))}</a>
    </nav>`;
  }
  if (!catalog) return `${header}${viewSwitch}<p class="empty" role="status">${e(t(failed ? "failed" : "loading"))}</p>
    ${failed ? `<button class="button" data-action="retry">${e(t("retry"))}</button>` : ""}${region ? armsCredits : ""}`;

  const point = countyDirectory && !map && sort === "nearest" ? state.point : undefined;
  const facilities = spaDirectory ? spaFacilities(catalog.facilities) : catalog.facilities;
  const { totals, listedCount } = summarizeCoverage(facilities, state.ratings, point, spaDirectory);
  const countLabel = (count: number) => spaDirectory ? spaCountLabel(locale, count)
    : t(count === 1 ? "oneListedPool" : "listedPoolsCount", { count });
  const filterAreas = (items: typeof counties) => onlyListed ? items.filter(({ code }) => totals.has(code)) : items;
  const listingToggle = (items: typeof counties) => items.some(({ code }) => !totals.has(code))
    ? `<button type="button" class="button coverage-listed-toggle" data-action="coverage-listed" aria-pressed="${onlyListed}">${e(onlyListedAreasLabel[locale])}</button>`
    : "";
  const emptyAreas = `<p class="coverage-explainer">${e(spaDirectory ? countLabel(0) : t("noPoolsListed"))}</p>`;
  const number = new Intl.NumberFormat(locale);
  const ratingNumber = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const rows = (items: { code: string; name: string }[], url: (code: string) => string, regional = false, showRatings = false, scrollButtons = false) =>
    `<ul class="coverage-list" role="list"${scrollButtons ? " data-back-to-top-list" : ""}>${items.map(({ code, name }) => {
      const area = totals.get(code);
      const count = area?.count ?? 0;
      const average = showRatings ? areaAverage(area) : undefined;
      const km = area?.nearest ?? Infinity;
      const distance = point && Number.isFinite(km) ? formatDistance(km, locale, units) : "";
      const rating = average === undefined ? "" : `<span class="coverage-rating" title="${e(t("popular"))}">${icon("star", 15)}${ratingNumber.format(average)}/5</span>`;
      const distanceLabel = distance ? `<span class="distance" title="${e(t("nearest"))}">${e(distance)}</span>` : "";
      const arms = coverageArms(code, regional);
      return coverageRow(base, code, name, url(code), countLabel(count), rating + distanceLabel, arms);
    }).join("")}</ul>
    ${scrollButtons ? `${backToTopButton(t("backToTop"), "floating")}
      <div class="more-results coverage-actions">${backToTopButton(t("backToTop"), "conditional")}</div>` : ""}
    ${armsCredits || (!regional && items.some(({ code }) => municipalityArms(activeMarket, code)) ? armsCreditLink(locale, "#municipal") : "")}`;

  const sortableRows = (items: { code: string; name: string }[], url: (code: string) => string, regional = false) => {
    const shown = filterAreas(items);
    const toggle = listingToggle(items);
    if (items.length < 2) return (viewSwitch || toggle ? `<div class="coverage-controls result-bar">${viewSwitch}${toggle}</div>` : "") +
      (shown.length ? rows(shown, url, regional) : emptyAreas + armsCredits);
    const popular = sort === "popular";
    const nearest = sort === "nearest";
    const ratingMessage = !popular ? undefined : state.ratingStatus === "loading" ? "ratingsLoading" : state.ratingStatus === "unavailable" ? "ratingsUnavailable"
      : shown.some(({ code }) => areaAverage(totals.get(code)) !== undefined) ? undefined : "ratingNone";
    const locationMessage = nearest && (state.locating ? "locating" : state.locationError ? "mapLocationUnavailable" : undefined);
    const tone = state.locating ? "info" : "warning";
    const status = ratingMessage ? `<p class="coverage-explainer" role="status">${e(t(ratingMessage))}</p>`
      : locationMessage ? `<p class="coverage-explainer" role="status" data-location-status="${tone}">${locationStatusContent(t(locationMessage), tone)}</p>` : "";
    const options = ordinalOptions(coverageSortOptions(t), sort);
    return `<div class="coverage-controls result-bar">${viewSwitch}${toggle}
      ${nearest ? coverageLocationButton(t("mapLocate"), !state.showLocationRequest, state.locating) : ""}
      <label>${e(t("sort"))}<select name="coverage-sort">${options}</select></label>
    </div>${status}
    ${shown.length ? rows(sortCoverageAreas(shown, totals, sort), url, regional, popular, true) : emptyAreas + armsCredits}`;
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
    const spaPath = (code: string, asMap = false) => {
      const query = new URLSearchParams();
      if (asMap) query.set("view", "map");
      if (onlyListed) query.set(listedAreasParam, "1");
      return pagePath(spaPagePath(code)) + (query.size ? "?" + query : "");
    };
    if (map) {
      const tooltips = new Map(filterAreas(counties).map(({ code, name }) => [code, `${name} · ${countLabel(totals.get(code)?.count ?? 0)}`]));
      return header + `<div class="coverage-controls result-bar">${viewSwitch}${listingToggle(counties)}</div>` +
        countyMap(title, code => tooltips.has(code) ? spaPath(code, true) : undefined, t, catalog, tooltips);
    }
    return header + sortableRows(counties, spaPath, true);
  }
  if (map && !region) return header + `<div class="coverage-controls result-bar">${viewSwitch}${listingToggle(counties)}</div>` +
    countyMap(title, code => !onlyListed || totals.has(code) ? countyPath(code, true) : undefined, t, catalog);
  if (!region) return header + sortableRows(counties, countyPath, true);
  const inCounty = municipalities.filter(({ code }) => countyForMunicipality(code) === region.code);
  const spaGuide = spaCounties(catalog.facilities).some(county => county.code === region.code);
  const introduction = `${header}<p class="coverage-explainer"><a href="${e(directoryPath(region.code, undefined, map))}">${e(t("allPoolsInCounty", { county: region.name }))}</a></p>
    ${activeMarket === "se" && region.code === stockholmCountyCode ? longCourseLink(locale) : ""}
    ${spaGuide ? `<p class="coverage-explainer"><a href="${pagePath(spaPagePath(counties.length > 1 ? region.code : "")) + (map ? "?view=map" : "")}">${e(spaGuideText(locale, counties.length > 1 ? region.code : "").title)}</a></p>` : ""}`;
  if (map && activeMarket === "se") {
    const entries = sortCoverageAreas(filterAreas(inCounty), totals, "name").map(item => ({ ...item, countLabel: countLabel(totals.get(item.code)?.count ?? 0) }));
    return introduction + `<div class="coverage-controls result-bar">${viewSwitch}${listingToggle(inCounty)}</div>` +
      municipalityMap(region.code, title, entries, code => pagePath(municipalityPagePath(code)) + "?view=map",
      t("municipalitiesListed")) + armsCredits;
  }
  return introduction + sortableRows(inCounty, code => pagePath(municipalityPagePath(code)));
}
