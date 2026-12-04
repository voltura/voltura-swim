import { cities, cityForMunicipality, cityForPath, cityPagePath, cityPageTitle, counties, countyName, municipalityCode, municipalities } from "./geography";
import { countyMap } from "./county-map";
import { icon } from "./icons";
import { countyPagePath, escape as e, facilityPath, filteredResultsHash, pagePath, routedPath } from "./html";
import { publicLapLengths, type Catalog } from "./model";
import { formatLengths } from "./preferences";
import { stockholmCountyCode, stockholmLongCourseBody, stockholmLongCourseCopy, stockholmLongCoursePath } from "./stockholm-long-course";
import type { ViewContext } from "./views";

const countyRoute = /^counties(?:\/(\d{2}))?\/?$/u;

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

export function coveragePath(page: "counties" | "statistics", county = "") {
  return page === "counties" ? pagePath(countyPagePath(county)) : pagePath() + "?browse=statistics";
}

export function directoryPath(county: string, municipality?: string) {
  return pagePath() + "?" + new URLSearchParams({ county, ...(municipality && { municipality }) });
}

export function municipalityPath(county: string, code: string) {
  const city = cityForMunicipality(code);
  return city ? pagePath(cityPagePath(city.slug)) : directoryPath(county, code);
}

function longCourseLink(swedish: boolean) {
  const words = stockholmLongCourseCopy[swedish ? "sv" : "en"];
  return `<p class="coverage-explainer"><a href="${pagePath(stockholmLongCoursePath)}">${words.title}</a></p>`;
}

function cityDirectory(city: NonNullable<ReturnType<typeof cityForPath>>, catalog: Catalog | undefined,
  { t, locale, units }: ViewContext, failed: boolean) {
  const county = city.code.slice(0, 2);
  const swedish = locale === "sv";
  const header = `<nav class="coverage-nav" aria-label="${e(t("location"))}"><a class="back" href="${coveragePath("counties", county)}">${icon("back", 18)}${e(countyName(county))}</a></nav>
    <div class="title"><h1>${e(cityPageTitle(city.name, swedish))}</h1></div>
    <p class="coverage-explainer"><a href="${e(directoryPath(county, city.code) + filteredResultsHash)}">${e(t("allPoolsInCounty", { county: city.name }))}</a></p>
    ${county === stockholmCountyCode ? longCourseLink(swedish) : ""}`;
  if (!catalog) return `${header}<p class="empty" role="status">${e(t(failed ? "failed" : "loading"))}</p>
    ${failed ? `<button class="button" data-action="retry">${e(t("retry"))}</button>` : ""}`;
  const facilities = catalog.facilities.filter(facility => municipalityCode(facility) === city.code)
    .sort((a, b) => a.name.localeCompare(b.name, "sv"));
  return `${header}<ul class="coverage-list" role="list">${facilities.map(facility => {
    const lengths = publicLapLengths(facility);
    return `<li><a href="${e(facilityPath(facility.id))}"><span>${e(facility.name)}</span>
      ${lengths.length ? `<span class="coverage-count">${e(formatLengths(lengths, locale, units))}</span>` : ""}</a></li>`;
  }).join("")}</ul>`;
}

export function coverageView(page: NonNullable<ReturnType<typeof coveragePage>>, catalog: Catalog | undefined,
  context: ViewContext, failed: boolean) {
  const { t, locale } = context;
  if (page === "stockholm-50m") {
    const language = locale === "sv" ? "sv" : "en";
    const header = `<nav class="coverage-nav" aria-label="${e(t("location"))}"><a class="back" href="${coveragePath("counties", stockholmCountyCode)}">${icon("back", 18)}${e(countyName(stockholmCountyCode))}</a></nav>
      <div class="title"><h1>${stockholmLongCourseCopy[language].title}</h1></div>`;
    return header + (catalog ? stockholmLongCourseBody(catalog, language, pagePath)
      : `<p class="empty" role="status">${e(t(failed ? "failed" : "loading"))}</p>
        ${failed ? `<button class="button" data-action="retry">${e(t("retry"))}</button>` : ""}`);
  }
  const city = page === "city" ? cityForPath(routedPath()) : undefined;
  if (city) return cityDirectory(city, catalog, context, failed);
  const { county: selectedCounty } = readDirectoryArea();
  const region = page === "counties" ? counties.find(({ code }) => code === selectedCounty) : undefined;
  const title = region?.name ?? t(page === "statistics" ? "poolStatistics" : "browseCounties");
  const links = `<nav class="coverage-nav" aria-label="${e(t("location"))}"><a class="back" href="${pagePath()}">${icon("back", 18)}${e(t("back"))}</a>
    ${page === "statistics" || region ? `<a href="${coveragePath("counties")}">${e(t("browseCounties"))}</a>` : ""}
    ${page === "counties" ? `<a href="${coveragePath("statistics")}">${e(t("poolStatistics"))}</a>` : ""}</nav>`;
  let header = `${links}<div class="title"><h1>${e(title)}</h1></div>`;
  const countyPath = (code: string) => coveragePath("counties", code);
  if (page === "counties" && !region) {
    const map = new URLSearchParams(location.search).get("view") === "map";
    const listUrl = coveragePath("counties");
    header += `<nav class="tabs county-switch" aria-label="${e(title)}">
      <a class="button" href="${e(listUrl)}"${map ? "" : ' aria-current="page"'}>${icon("list", 20)}${e(t("list"))}</a>
      <a class="button" href="${e(listUrl)}?view=map"${map ? ' aria-current="page"' : ""}>${icon("map", 20)}${e(t("map"))}</a>
    </nav>`;
    if (map) return header + countyMap(title, countyPath);
  }
  if (!catalog) return `${header}<p class="empty" role="status">${e(t(failed ? "failed" : "loading"))}</p>
    ${failed ? `<button class="button" data-action="retry">${e(t("retry"))}</button>` : ""}`;

  const municipalityCounts = new Map<string, number>();
  const countyCounts = new Map<string, number>();
  const listed = new Set<string>();
  for (const facility of catalog.facilities) {
    if (listed.has(facility.id)) continue;
    listed.add(facility.id);
    const code = municipalityCode(facility);
    if (!code) continue;
    const county = code.slice(0, 2);
    municipalityCounts.set(code, (municipalityCounts.get(code) ?? 0) + 1);
    countyCounts.set(county, (countyCounts.get(county) ?? 0) + 1);
  }
  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "sv");
  const number = new Intl.NumberFormat(locale);
  const rows = (items: { code: string; name: string }[], counts: Map<string, number>, url: (code: string) => string) =>
    `<ul class="coverage-list" role="list">${items.map(({ code, name }) => `<li><a href="${e(url(code))}"><span>${e(name)}</span>
      <span class="coverage-count">${e(t(counts.get(code) === 1 ? "oneListedPool" : "listedPoolsCount", { count: counts.get(code) ?? 0 }))}</span></a></li>`).join("")}</ul>`;

  if (page === "statistics") {
    const withListings = municipalities.filter(({ code }) => municipalityCounts.has(code)).sort((a, b) =>
      municipalityCounts.get(b.code)! - municipalityCounts.get(a.code)! || byName(a, b));
    return `${header}<dl class="coverage-summary">
      ${([
        ["listedPools", number.format(listed.size)],
        ["municipalitiesListed", number.format(municipalityCounts.size)],
        ["countiesListed", `${number.format(countyCounts.size)} / ${number.format(counties.length)}`],
      ] as const).map(([label, amount]) => `<div><dt>${e(t(label))}</dt><dd>${e(amount)}</dd></div>`).join("")}
    </dl>
    <h2 class="coverage-heading">${e(t("mostListedPools"))}</h2>
    ${rows(withListings, municipalityCounts, code => municipalityPath(code.slice(0, 2), code))}`;
  }
  if (!region) return `${header}${rows([...counties].sort(byName), countyCounts, countyPath)}`;
  if (!countyCounts.has(region.code)) return `${header}<p class="coverage-explainer">${e(t("noPoolsListed"))}</p>`;
  const inCounty = municipalities.filter(({ code }) => code.startsWith(region.code) && municipalityCounts.has(code)).sort(byName);
  const cityGuide = cities.find(item => item.code.startsWith(region.code) && municipalityCounts.has(item.code));
  return `${header}<p class="coverage-explainer"><a href="${e(directoryPath(region.code))}">${e(t("allPoolsInCounty", { county: region.name }))}</a></p>
    ${region.code === stockholmCountyCode ? longCourseLink(locale === "sv") : ""}
    ${cityGuide ? `<p class="coverage-explainer"><a href="${pagePath(cityPagePath(cityGuide.slug))}">${e(cityPageTitle(cityGuide.name, locale === "sv"))}</a></p>` : ""}
    ${rows(inCounty, municipalityCounts, code => directoryPath(region.code, code) + filteredResultsHash)}`;
}
