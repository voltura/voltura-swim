import { mkdir, writeFile } from "node:fs/promises";
import { cities, cityForMunicipality, cityPagePath, cityPageTitle, counties, countyName, facilityPageTitle, municipalityCode } from "../src/geography.ts";
import { browseAreaParam, countyPagePath, escape as html, facilityPagePath, filteredResultsHash, href, poolMapPath, swedishPagePath } from "../src/html.ts";
import { publicLapLengths, swimmingLength } from "../src/model.ts";
import { stockholmCountyCode, stockholmLongCourseBody, stockholmLongCourseCopy, stockholmLongCoursePath } from "../src/stockholm-long-course.ts";

const byName = (a, b) => a.name.localeCompare(b.name, "sv");
const list = items => `<ul>${items.map(item => `<li>${item}</li>`).join("")}</ul>`;
const languages = ["en", "sv"];
const copy = {
  en: {
    home: "Swimming pools in Sweden",
    introduction: "Find swimming pools in Sweden, with opening hours, facilities and directions.",
    map: "Swimming pool map of Sweden",
    mapIntro: "Explore swimming facilities across Sweden. Select a county to browse its facilities by name.",
    counties: "Swimming pools by county",
    countyIntro: "Choose one of Sweden’s 21 counties to find swimming facilities.",
    county: name => `Swimming pools in ${name}`,
    countySummary: name => `Find swimming facilities, pool details and visitor information in ${name}, Sweden.`,
    citySummary: name => `Find swimming pools in ${name}. Compare listed lap-pool lengths and see opening hours and visitor information for each facility.`,
    allCityPools: name => `View the filtered list for ${name}`,
    emptyCounty: "No facilities listed.",
    facilitySummary: (name, area) => `${name} in ${area}, Sweden. See pool details, opening hours and directions.`,
    sizes: "Listed pool lengths",
    booking: "Advance booking required",
    membership: "Swimming via membership",
    operator: name => `Official information from ${name}`,
    access: "Accessibility information",
    noScript: "Enable JavaScript for live opening hours, filters and directions.",
    alternate: "Svenska",
  },
  sv: {
    home: "Simhallar och bassängbad i Sverige",
    introduction: "Hitta simhallar och bassängbad i hela Sverige. Se öppettider, bassänger och vägbeskrivningar.",
    map: "Karta över simhallar och bassängbad i Sverige",
    mapIntro: "Utforska simhallar och bassängbad i hela Sverige. Välj ett län för att se vilka bad som finns där.",
    counties: "Simhallar och bassängbad per län",
    countyIntro: "Välj ett av Sveriges 21 län för att hitta simhallar och bassängbad.",
    county: name => `Simhallar och bassängbad i ${name}`,
    countySummary: name => `Hitta simhallar och bassängbad i ${name}. Se bassängmått, öppettider och besöksinformation.`,
    citySummary: name => `Hitta simhallar och andra bassängbad i ${name}. Jämför angivna längder för motionsbassänger och se öppettider och besöksinformation för varje bad.`,
    allCityPools: name => `Visa filtrerade resultat för ${name}`,
    emptyCounty: "Inga bad finns listade.",
    facilitySummary: (name, area) => `${name} i ${area}. Se bassänger, öppettider och vägbeskrivning.`,
    sizes: "Angivna bassänglängder",
    booking: "Förbokning krävs",
    membership: "Bad via medlemskap",
    operator: name => `Officiell information från ${name}`,
    access: "Tillgänglighetsinformation",
    noScript: "Aktivera JavaScript för aktuella öppettider, filter och vägbeskrivningar.",
    alternate: "English",
  },
};

const relativePath = (path, language) => language === "sv" ? swedishPagePath(path) : path;

export function withAppRevision(document, revision) {
  return document.replace("</head>", `<meta name="voltura-swim-revision" content="${revision}">\n  </head>`);
}

export async function publishSearchPages({ dist, template, base, site, catalogue, production, createRevision }) {
  const facilities = [...catalogue.facilities].sort(byName);
  const byMunicipality = Map.groupBy(facilities, municipalityCode);
  const byCounty = Map.groupBy(facilities, facility => municipalityCode(facility).slice(0, 2));
  const sortedCounties = [...counties].sort(byName);
  const locations = [];
  let revision;

  for (const language of languages) {
    const words = copy[language];
    const swedish = language === "sv";
    const alternate = swedish ? "en" : "sv";
    const format = new Intl.NumberFormat(language);
    const lengths = values => values.map(value => `${format.format(value)} m`).join(" · ");
    const absolute = (path, lang = language) => site + "/" + relativePath(path, lang);
    const pathFor = path => base + relativePath(path, language);
    const link = (path, label) => `<a href="${html(pathFor(path))}">${html(label)}</a>`;
    const cityLink = city => link(cityPagePath(city.slug), cityPageTitle(city.name, swedish));
    const longCourse = stockholmLongCourseCopy[language];
    const longCourseLink = `<p>${link(stockholmLongCoursePath, longCourse.title)}</p>`;
    const countyDirectory = link(countyPagePath(), words.counties);
    const poolMap = link(poolMapPath, words.map);
    const countyLinks = list(sortedCounties.map(({ code, name }) => link(countyPagePath(code), name)));

    async function publish(path, heading, description, body, title = heading) {
      const location = absolute(path);
      const pageTitle = html(`${title} · Voltura Swim`);
      const alternateLinks = languages.map(lang =>
        `<link rel="alternate" hreflang="${lang}" href="${html(absolute(path, lang))}">`);
      if (production && !path && !swedish) {
        alternateLinks.push('<meta name="google-site-verification" content="IgaWcUJSeCeBDPc2B6g16qNweuWu149sjShGiNw_Cks">');
      }
      const languageLink = `<p><a lang="${alternate}" hreflang="${alternate}" href="${html(base + relativePath(path, alternate))}">${words.alternate}</a></p>`;
      const document = template
        .replace('<html lang="en"', `<html lang="${language}"`)
        .replace("<title>Voltura Swim</title>", () => `<title>${pageTitle}</title>`)
        .replace('property="og:title" content="Voltura Swim"', () => `property="og:title" content="${pageTitle}"`)
        .replace(/((?:name|property)="(?:description|og:description)" content=")[^"]+/gu, (_match, prefix) => prefix + html(description))
        .replace(/(property="og:image:alt" content=")[^"]+/u, (_match, prefix) => prefix + html(`Voltura Swim. ${words.home}.`))
        .replaceAll(site + '/"', html(location) + '"')
        .replace("</head>", () => `  ${alternateLinks.join("\n    ")}\n  </head>`)
        .replace('<div id="app"></div>', () => `<div id="app"><main class="page" data-published-page>
          <div class="title"><h1>${html(heading)}</h1></div>${body}${languageLink}
        </main></div>`)
        .replace("Enable JavaScript for live opening hours, filters and directions.", words.noScript);
      const directory = new URL(relativePath(path, language), dist);
      await mkdir(directory, { recursive: true });
      if (!path && !swedish) revision = createRevision(document);
      await writeFile(new URL("index.html", directory), withAppRevision(document, revision));
      locations.push(location);
    }

    await publish("", words.home, words.introduction, `<p>${html(words.introduction)}</p>${list([countyDirectory, poolMap, ...cities.map(cityLink)])}`);
    await publish(poolMapPath, words.map, words.mapIntro, `<p>${html(words.mapIntro)}</p>${countyLinks}`);
    await publish(countyPagePath(), words.counties, words.countyIntro,
      `<p>${html(words.countyIntro)}</p>${countyLinks}<p>${poolMap}</p>${list(cities.map(cityLink))}`);
    for (const { code, name } of counties) {
      const venues = byCounty.get(code) ?? [];
      const cityLinks = cities.filter(city => city.code.startsWith(code) && byMunicipality.has(city.code)).map(cityLink);
      await publish(countyPagePath(code), words.county(name), words.countySummary(name),
        `<p>${countyDirectory}</p>${code === stockholmCountyCode ? longCourseLink : ""}${cityLinks.length ? list(cityLinks) : ""}
        ${venues.length ? list(venues.map(venue =>
          `${link(facilityPagePath(venue.id), venue.name)} · ${html(venue.municipality)}`)) : `<p>${words.emptyCounty}</p>`}`);
    }

    for (const city of cities) {
      const county = city.code.slice(0, 2);
      const countyLink = link(countyPagePath(county), countyName(county));
      const filtered = `${pathFor("")}?${new URLSearchParams({ county, municipality: city.code, [browseAreaParam]: "1" })}${filteredResultsHash}`;
      const venues = (byMunicipality.get(city.code) ?? []).map(venue => {
        const lapLengths = publicLapLengths(venue);
        return link(facilityPagePath(venue.id), venue.name) + (lapLengths.length ? ` · ${lengths(lapLengths)}` : "");
      });
      const summary = words.citySummary(city.name);
      await publish(cityPagePath(city.slug), cityPageTitle(city.name, swedish), summary,
        `<p>${html(summary)}</p><p><a href="${html(filtered)}">${html(words.allCityPools(city.name))}</a></p>
        ${county === stockholmCountyCode ? longCourseLink : ""}${list(venues)}<p>${countyLink}</p>`);
    }

    await publish(stockholmLongCoursePath, longCourse.title, longCourse.description,
      `<p class="coverage-explainer">${link(countyPagePath(stockholmCountyCode), countyName(stockholmCountyCode))}</p>
      ${stockholmLongCourseBody(catalogue, language, pathFor)}`);

    for (const facility of facilities) {
      const code = municipalityCode(facility);
      const county = counties.find(item => item.code === code.slice(0, 2));
      const city = cityForMunicipality(code);
      const addresses = [...new Set(facility.sections.map(section => section.address).filter(Boolean))];
      const sizes = [...new Set(facility.sections.flatMap(section => section.pools)
        .map(swimmingLength).filter(Boolean))].sort((a, b) => a - b);
      const description = words.facilitySummary(facility.name, facility.municipality);
      const sources = new Map();
      const sectionLabel = section => facility.sections.length > 1 ? ` · ${section.name}` : "";
      for (const section of facility.sections) {
        const operatorUrl = href(section.website ?? section.sources.hours.url);
        if (operatorUrl !== "#" && !sources.has(operatorUrl)) {
          sources.set(operatorUrl, words.operator(facility.operator) + sectionLabel(section));
        }
      }
      for (const section of facility.sections) {
        const accessibilityUrl = href(section.sources.accessibility?.url);
        if (accessibilityUrl !== "#" && !sources.has(accessibilityUrl)) {
          sources.set(accessibilityUrl, words.access + sectionLabel(section));
        }
      }
      const visit = facility.sections.flatMap(section => {
        const details = [section.reservationOnly && words.booking, section.memberSwimming && words.membership].filter(Boolean);
        return details.map(detail => html(facility.sections.length > 1 ? `${section.name} · ${detail}` : detail));
      });
      await publish(facilityPagePath(facility.id), facility.name, description, `
        <p>${html(description)}</p>
        ${addresses.length ? list(addresses.map(html)) : ""}
        ${sizes.length ? `<p>${words.sizes} · ${lengths(sizes)}</p>` : ""}
        ${visit.length ? list([...new Set(visit)]) : ""}
        ${sources.size ? list([...sources].map(([url, label]) => `<a href="${url}">${html(label)}</a>`)) : ""}
        ${list([...(city ? [cityLink(city)] : []), county ? link(countyPagePath(county.code), words.county(county.name)) : countyDirectory])}`,
      facilityPageTitle(facility.name, facility.municipality, swedish));
    }
  }
  return { revision, locations };
}
