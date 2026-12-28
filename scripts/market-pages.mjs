import { mkdir, writeFile } from "node:fs/promises";
import { listedPoolCountLabel } from "../src/coverage-list.ts";
import { facilityPageTitle } from "../src/geography.ts";
import { municipalityGuideTitle, spaCountLabel, spaGuideText } from "../src/guide-copy.ts";
import { alternativeRegionRoutes, geographyForMarket } from "../src/market-geography.ts";
import { escape as e, href, sectionWebsite } from "../src/html.ts";
import { languages, translate } from "../src/i18n.ts";
import { localizedMarketName, marketFlag, markets } from "../src/markets.ts";
import { catalogueIntro } from "../src/market-translations.ts";
import { amenityKeys, publicLapLengths, sectionAmenity } from "../src/model.ts";
import { directions } from "../src/location.ts";
import { phoneContacts } from "../src/phone.ts";
import { featuredNordicCities } from "../src/nordic-cities.ts";
import { spaFacilities, spaPagePath, spaRegionIndexPath } from "../src/spa-guides.ts";
import { localBuildDate, staticNordicHours, staticText, staticVisitorFacts } from "./static-visitor-facts.mjs";
import { withAppRevision } from "./search-pages.mjs";

export async function publishMarketPages({ dist, template, base, site, revision, catalogue, catalogues, locations, production, now = new Date() }) {
  const link = (path, name) => `<a href="${e(base + path)}">${e(name)}</a>`;
  const list = entries => `<ul>${entries.map(entry => `<li>${entry}</li>`).join("")}</ul>`;
  const publish = async ({ path, locale = "en", title, heading = title, description = title, body, alternates, canonicalPath = path, index = true }) => {
    const url = site + "/" + canonicalPath;
    const fullTitle = e(`${title} · Voltura Swim`);
    // The country chooser keeps the site-wide sharing copy from index.html.
    const pageTemplate = path ? template
      .replace('<html lang="en"', `<html lang="${locale}"`)
      .replace("<title>Voltura Swim</title>", () => `<title>${fullTitle}</title>`)
      .replace('property="og:title" content="Voltura Swim"', () => `property="og:title" content="${fullTitle}"`)
      .replace(/((?:name|property)="(?:description|og:description)" content=")[^"]+/gu, (_match, prefix) => prefix + e(description)) : template;
    const markup = pageTemplate
      .replaceAll(site + '/"', e(url) + '"')
      .replace("</head>", () => `${index ? "" : '<meta name="robots" content="noindex">'}
        ${production && !path ? '<meta name="google-site-verification" content="IgaWcUJSeCeBDPc2B6g16qNweuWu149sjShGiNw_Cks">' : ""}
        ${Object.entries(index ? alternates ?? {} : {}).map(([lang, other]) => `<link rel="alternate" hreflang="${lang}" href="${e(site + "/" + other)}">`).join("")}
      </head>`)
      .replace('<div id="app"></div>', () => `<div id="app"><main class="page" data-published-page><div class="title"><h1>${e(heading)}</h1></div>${body}</main></div>`);
    const directory = new URL(path, dist);
    await mkdir(directory, { recursive: true });
    await writeFile(new URL("index.html", directory), withAppRevision(markup, revision));
    if (index && !locations.includes(url)) locations.push(url);
  };

  const published = catalogues.filter(({ pilot }) => !pilot);
  if (!published.length) {
    await publish({ path: "se/", title: "Swimming pools in Sweden", body: list([link("counties/", "Counties and municipalities")]),
      canonicalPath: "", index: false });
  }
  await publish({ path: "se/sv/", locale: "sv", title: "Simhallar och bassängbad i Sverige", body: list([link("sv/", "Sverige")]),
    canonicalPath: "sv/", index: false });
  if (published.length) {
    const chooser = [{ market: "se", snapshot: catalogue }, ...published].map(({ market, snapshot }) => {
      const count = new Set(snapshot.facilities.map(({ id }) => id)).size;
      return `<li><a href="${e(base + market + "/")}"><span class="coverage-place market-place">${marketFlag(market, base)}
        <span>${e(markets[market].name)}</span></span><span class="coverage-count">${e(listedPoolCountLabel("en", count))}</span></a></li>`;
    }).join("");
    await publish({ path: "", title: "Choose a country or region", body: `<ul class="coverage-list" role="list">${chooser}</ul>` });
  }
  for (const { market, snapshot, pilot } of catalogues) {
    const info = markets[market];
    const today = localBuildDate(now, market);
    const geo = geographyForMarket(market, now);
    const marketLanguages = market === "fi" ? ["en", "fi", "sv"] : ["en", info.language];
    const byMunicipality = Map.groupBy(snapshot.facilities, facility => facility.municipalityCode);
    const cities = featuredNordicCities(market);
    const spas = spaFacilities(snapshot.facilities);
    const regionForMunicipality = new Map(geo.municipalities.map(([code, , region]) => [code, region]));
    const spasByRegion = Map.groupBy(spas, facility => regionForMunicipality.get(facility.municipalityCode));
    for (const locale of marketLanguages) {
      const prefix = lang => market + "/" + (lang === "en" ? "" : lang + "/");
      const t = (message, values) => translate(locale, message, values);
      const page = (relative, title, body, index = !pilot, description = title, heading = title) => {
        const alternates = Object.fromEntries(marketLanguages.map(lang => [lang, prefix(lang) + relative]));
        const languageLinks = marketLanguages.filter(lang => lang !== locale).map(lang =>
          `<a lang="${lang}" hreflang="${lang}" href="${e(base + alternates[lang])}">${e(languages[lang])}</a>`).join(" · ");
        return publish({ path: prefix(locale) + relative, locale, title, heading, description, body: body + `<p>${languageLinks}</p>`, index,
          alternates: { ...alternates, "x-default": alternates.en } });
      };
      const venueUrl = facility => prefix(locale) + "bad/" + facility.id.slice(market.length + 1) + "/";
      const regionLink = code => {
        const region = regionForMunicipality.get(code);
        const name = geo.regions.find(([id]) => id === region)?.[1];
        return name ? link(prefix(locale) + `regions/${region}/`, name) : "";
      };
      const venueSummary = facility => {
        const lengths = publicLapLengths(facility).map(length => `${new Intl.NumberFormat(locale).format(length)} m`);
        const addresses = facility.sections.map(section => section.address);
        const settings = facility.sections.map(section => t(section.environment));
        const amenities = amenityKeys.filter(key => facility.sections.some(section =>
          sectionAmenity(section, key, today).available === true)).map(key => t(key));
        const facts = [...new Set([...addresses, ...settings, ...lengths, ...amenities].filter(Boolean))];
        return [link(venueUrl(facility), facility.name), ...facts.map(e)].join(" · ");
      };
      const venues = list(snapshot.facilities.map(facility => link(venueUrl(facility), facility.name)));
      const marketName = localizedMarketName(market, locale);
      const home = link(prefix(locale), marketName);
      const regionsHome = link(prefix(locale) + "regions/", t("browseRegions"));
      const regions = list(geo.regions.map(([code, name]) => link(prefix(locale) + "regions/" + code + "/", name)));
      const cityLinks = cities.filter(city => byMunicipality.has(city.code))
        .map(city => link(prefix(locale) + city.path, municipalityGuideTitle(locale, city.name)));
      const guide = cityLinks.length ? list(cityLinks) : "";
      const intro = catalogueIntro(locale, market);
      const spaCopy = spaGuideText(locale, "", market);
      const spaHome = spas.length ? link(prefix(locale) + spaPagePath(), spaCopy.title) : "";
      await page("", municipalityGuideTitle(locale, marketName),
        `<p>${e(intro)}</p><p>${regionsHome}${spaHome ? " · " + spaHome : ""}</p>` + guide + regions + venues, !pilot, intro);
      if (spas.length) {
        const indexPath = spaRegionIndexPath(market);
        const spaIndex = geo.regions.length > 1 ? link(prefix(locale) + indexPath, spaCopy.counties) : "";
        const spaList = facilities => `<p>${e(spaCountLabel(locale, facilities.length))}</p>` +
          list(facilities.map(facility => link(venueUrl(facility), facility.name)));
        await page(spaPagePath(), spaCopy.title,
          `<p>${e(spaCopy.intro)}</p><p>${home}${spaIndex ? " · " + spaIndex : ""}</p>` + spaList(spas), !pilot, spaCopy.intro);
        if (spaIndex) {
          const title = `${spaCopy.counties} · ${marketName}`;
          const links = geo.regions.map(([code, name]) =>
            link(prefix(locale) + spaPagePath(code), `${name} · ${spaCountLabel(locale, spasByRegion.get(code)?.length ?? 0)}`));
          await page(indexPath, title, `<p>${spaHome}</p>` + list(links), !pilot, title, spaCopy.counties);
          for (const [code] of geo.regions) {
            const copy = spaGuideText(locale, code, market, now);
            const regionalSpas = spasByRegion.get(code) ?? [];
            await page(spaPagePath(code), copy.title, `<p>${e(copy.intro)}</p><p>${spaHome} · ${spaIndex}</p>` +
              spaList(regionalSpas), !pilot && regionalSpas.length > 0, copy.intro);
          }
        }
      }
      // The visitor's date can cross a regional change between two deployments.
      // Keep direct links routable without indexing duplicate or future guides.
      for (const [other, current] of alternativeRegionRoutes(market, now)) {
        const paths = spas.length ? ["regions/", "spas/"] : ["regions/"];
        for (const path of paths) {
          const label = path === "regions/" ? t("browseRegions") : spaCopy.counties;
          const links = current.map(id => link(prefix(locale) + path + id + "/",
            geo.regions.find(([code]) => code === id)[1]));
          await publish({ path: prefix(locale) + path + other + "/", locale, title: label + " · " + marketName,
            body: list(links), index: false,
            canonicalPath: prefix(locale) + (current.length === 1 ? path + current[0] + "/"
              : path === "regions/" ? path : spaRegionIndexPath(market)) });
        }
      }
      await page("map/", `${t("map")} · ${municipalityGuideTitle(locale, marketName)}`, `<p>${home}</p>` + venues);
      await page("regions/", `${t("browseRegions")} · ${marketName}`, `<p>${home}</p>` + guide + regions);
      for (const [region, name] of geo.regions) {
        const municipalities = geo.municipalities.filter(([, , code]) => code === region);
        const heading = municipalityGuideTitle(locale, name);
        const title = `${heading} · ${locale === info.language ? info.region : t("region")} · ${marketName}`;
        await page(`regions/${region}/`, title, `<p>${regionsHome}</p>` +
          list(municipalities.map(([code, label]) => {
            const venues = byMunicipality.get(code) ?? [];
            return link(prefix(locale) + `municipalities/${code}/`, label) + " · " +
              e(listedPoolCountLabel(locale, venues.length)) + (venues.length ? list(venues.map(venueSummary)) : "");
          })),
        !pilot && municipalities.some(([code]) => byMunicipality.has(code)), title, heading);
      }
      for (const [code, name] of geo.municipalities) {
        const facilities = byMunicipality.get(code) ?? [];
        const path = `municipalities/${code}/`;
        const map = link(prefix(locale) + path + "?view=map", t("map"));
        const count = listedPoolCountLabel(locale, facilities.length);
        const heading = municipalityGuideTitle(locale, name);
        await page(path, `${heading} · ${marketName}`, `<p>${home} · ${regionLink(code)} · ${map}</p><p>${e(count)}</p>` +
          list(facilities.map(venueSummary)), !pilot && facilities.length > 0, `${heading} · ${count} · ${marketName}`, heading);
      }
      for (const facility of snapshot.facilities) {
        const city = link(prefix(locale) + `municipalities/${facility.municipalityCode}/`, facility.municipality);
        const lengths = publicLapLengths(facility).map(length => `${new Intl.NumberFormat(locale).format(length)} m`);
        const title = `${facility.name} · ${municipalityGuideTitle(locale, facility.municipality)}`;
        const details = facility.sections.map(section => {
          const { address, sources, contact } = section;
          const website = sectionWebsite(section);
          const setting = t(section.environment);
          const amenities = amenityKeys.filter(key => sectionAmenity(section, key, today).available === true).map(key => t(key));
          const heading = facility.sections.length > 1 ? `${section.name} · ${setting}` : setting;
          const facts = { locale, market, now, operator: facility.operator, heading: "h3" };
          const copy = text => staticText(text, locale, market);
          const links = [[website, t("website")], [sources.hours.url, t("officialHours")]]
            .filter(([url], i) => url && href(url) !== "#" && (i === 1 || url !== sources.hours.url))
            .map(([url, label]) => `<a href="${href(url)}">${e(label)}</a>`);
          const url = directions("google", section.location, address, facility.municipality);
          if (url) {
            links.push(`<a href="${href(url)}">${e(t("directions"))}</a>`);
          }
          const notes = [...new Set((section.visit?.notes ?? []).map(copy))];
          const references = (section.visit?.links ?? []).filter(({ url }) =>
            url !== website && url !== sources.hours.url && href(url) !== "#");
          return `<section><h2>${e(heading)}</h2><p>${e(address || facility.municipality)}</p>
            ${notes.length ? list(notes.map(e)) : ""}
            ${section.reservationOnly ? `<p>${e(t("bookingRequired"))}</p>` : ""}
            ${section.memberSwimming ? `<p>${e(t("memberSwimming"))}</p>` : ""}
            ${staticNordicHours(section, facts)}${staticVisitorFacts(section, facts)}
            ${amenities.length ? `<h3>${e(t("amenity"))}</h3>${list(amenities.map(e))}` : ""}
            ${phoneContacts(contact?.phone, market).map(({ number, label }) =>
              `<p>${e(t("phone"))} · <a href="tel:${number}">${e(label)}</a></p>`).join("")}
            ${contact?.email ? `<p>${e(t("email"))} · <a href="mailto:${e(contact.email)}">${e(contact.email)}</a></p>` : ""}
            ${references.length ? list(references.map(item => `<a href="${href(item.url)}">${e(copy(item.title ?? item.label))}</a>`)) : ""}
            ${links.length ? `<p>${links.join(" · ")}</p>` : ""}</section>`;
        }).join("");
        await page(venueUrl(facility).slice(prefix(locale).length), facilityPageTitle(facility.name, facility.municipality, locale), `<p>${city} · ${regionLink(facility.municipalityCode)} · ${home}</p>
          ${facility.operator ? `<p>${e(t("operator"))} · ${e(facility.operator)}</p>` : ""}
          ${lengths.length ? `<p>${e(t("length"))} · ${e(lengths.join(", "))}</p>` : ""}
          ${details}`, !pilot, `${title} · ${marketName} · ${t("pools")} · ${t("officialHours")}`, facility.name);
      }
    }
  }
}
