import { mkdir, writeFile } from "node:fs/promises";
import { addDays, generallyBookable, hoursFor, hoursInPeriod, localClock, noticeApplies, sameHoursProgramme, time, visitDisruption, weekday } from "../src/availability.ts";
import { coverageRow } from "../src/coverage-list.ts";
import { cities, counties, countyName, facilityPageTitle, municipalities, municipalityCode, municipalityName, municipalityPagePath } from "../src/geography.ts";
import { municipalityGuideTitle, spaCountLabel, spaGuideText } from "../src/guide-copy.ts";
import { countyPagePath, escape as html, facilityPagePath, href, poolMapPath, sectionWebsite, swedishPagePath } from "../src/html.ts";
import { applyReviewedAbsences, amenityKeys, backfillReviewedSpas, publicLapLengths, sectionAmenity, swimmingLength } from "../src/model.ts";
import { directions } from "../src/location.ts";
import { phoneContacts } from "../src/phone.ts";
import { facilityThumbnails, photoAttribution } from "../src/photos.ts";
import { spaCountyIndexPath, spaFacilities, spaGuideCopy, spaPagePath } from "../src/spa-guides.ts";
import { matchesSwedishPages } from "./swedish-pages.mjs";
import { translate } from "../src/i18n.ts";
import { staticText, staticVisitorFacts } from "./static-visitor-facts.mjs";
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
    hours: "Swimming hours",
    entry: "Entry hours",
    notices: "Visit notices",
    checkHours: "Check current hours and entry rules with the operator.",
    amenities: "Amenities",
    contact: "Contact",
    directions: "Directions",
    closed: "Closed",
    unpublished: "Hours not published",
    limited: "Restricted access",
    photoBy: "Photo source",
    validRange: (from, to) => `Valid ${from} – ${to}`,
    validFrom: from => `Valid from ${from}`,
    validUntil: to => `Valid until ${to}`,
    checked: date => `Checked ${date}`,
    amenity: {
      sauna: "Sauna", hotTub: "Hot tub", gym: "Gym", classes: "Classes", babysim: "Baby swimming",
      divingTower: "Diving tower", cafe: "Café", accessible: "Accessibility adaptations", relaxArea: "Relaxation area",
    },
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
    hours: "Badtider",
    entry: "Insläppstider",
    notices: "Meddelanden inför besöket",
    checkHours: "Kontrollera aktuella badtider och insläppsregler hos arrangören.",
    amenities: "Utbud",
    contact: "Kontakt",
    directions: "Vägbeskrivning",
    closed: "Stängt",
    unpublished: "Öppettider ej publicerade",
    limited: "Begränsad tillgång",
    photoBy: "Bildkälla",
    validRange: (from, to) => `Gäller ${from} – ${to}`,
    validFrom: from => `Gäller från ${from}`,
    validUntil: to => `Gäller till ${to}`,
    checked: date => `Kontrollerad ${date}`,
    amenity: {
      sauna: "Bastu", hotTub: "Bubbelpool", gym: "Gym", classes: "Gruppträning", babysim: "Babysim",
      divingTower: "Hopptorn", cafe: "Café", accessible: "Tillgänglighetsanpassad", relaxArea: "Relaxavdelning",
    },
    noScript: "Aktivera JavaScript för aktuella öppettider, filter och vägbeskrivningar.",
    alternate: "English",
  },
};

const relativePath = (path, language) => language === "sv" ? swedishPagePath(path) : path;

export function withAppRevision(document, revision) {
  return document.replace("</head>", `<meta name="voltura-swim-revision" content="${revision}">\n  </head>`);
}

export async function publishSearchPages({ dist, template, base, site, catalogue, production, international = false, createRevision, now = new Date() }) {
  const facilities = [...catalogue.facilities].sort(byName);
  const byMunicipality = Map.groupBy(facilities, municipalityCode);
  const byCounty = Map.groupBy(facilities, facility => municipalityCode(facility).slice(0, 2));
  const sortedCounties = [...counties].sort(byName);
  const sortedMunicipalities = [...municipalities].sort(byName);
  backfillReviewedSpas(facilities);
  applyReviewedAbsences(facilities);
  const spas = spaFacilities(facilities);
  const spasByCounty = Map.groupBy(spas, facility => municipalityCode(facility).slice(0, 2));
  const locations = [];
  let revision;
  // Use Stockholm dates even on UTC build hosts. The static timetable is for
  // a dated week, not a promise that these hours repeat on future holidays.
  const { date: today } = localClock(now);
  const weekStart = addDays(today, -weekday(today));
  const week = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const thumbnails = facilityThumbnails(facilities);
  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  for (const language of languages) {
    const words = copy[language];
    const swedish = language === "sv";
    const alternate = swedish ? "en" : "sv";
    const format = new Intl.NumberFormat(language);
    const lengths = values => values.map(value => `${format.format(value)} m`).join(" · ");
    const relative = (path, lang) => international && !path && lang === "en" ? "se/" : relativePath(path, lang);
    const absolute = (path, lang = language) => site + "/" + relative(path, lang);
    const pathFor = path => base + relative(path, language);
    const link = (path, label) => `<a href="${html(pathFor(path))}">${html(label)}</a>`;
    const municipalityLink = ({ code, name }) => link(municipalityPagePath(code), municipalityGuideTitle(language, name));
    const spaLink = (county = "") => link(spaPagePath(county), spaGuideText(language, county).title);
    const longCourse = stockholmLongCourseCopy[language];
    const longCourseLink = `<p>${link(stockholmLongCoursePath, longCourse.title)}</p>`;
    const countyDirectory = link(countyPagePath(), words.counties);
    const poolMap = link(poolMapPath, words.map);
    const countyLinks = list(sortedCounties.map(({ code, name }) => link(countyPagePath(code), name)));

    async function publish(path, heading, description, body, { title = heading, navigation = "", intro = "", index = true, image, structuredData } = {}) {
      const location = absolute(path);
      const pageTitle = html(`${title} · Voltura Swim`);
      const alternateLinks = index ? languages.map(lang =>
        `<link rel="alternate" hreflang="${lang}" href="${html(absolute(path, lang))}">`) : ['<meta name="robots" content="noindex">'];
      if (production && !international && !path && !swedish) {
        alternateLinks.push('<meta name="google-site-verification" content="IgaWcUJSeCeBDPc2B6g16qNweuWu149sjShGiNw_Cks">');
      }
      const languageLink = `<p><a lang="${alternate}" hreflang="${alternate}" href="${html(base + relative(path, alternate))}">${words.alternate}</a></p>`;
      // A per-page photo replaces the generic social image; its size is unknown,
      // so the 1000x525 dimensions of the generic image must not be kept.
      const structuredDataScript = structuredData
        ? `<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</gu, "\\u003c")}</script>\n  ` : "";
      const document = template
        .replace('<html lang="en"', `<html lang="${language}"`)
        .replace("<title>Voltura Swim</title>", () => `<title>${pageTitle}</title>`)
        .replace('property="og:title" content="Voltura Swim"', () => `property="og:title" content="${pageTitle}"`)
        .replace(/((?:name|property)="(?:description|og:description)" content=")[^"]+/gu, (_match, prefix) => prefix + html(description))
        .replace(/((?:property="og|name="twitter):image" content=")[^"]+/gu, (match, prefix) => image ? prefix + href(image.url) : match)
        .replace(/((?:property="og|name="twitter):image:alt" content=")[^"]+/gu, (match, prefix) => {
          if (image) return prefix + html(image.alt);
          return swedish ? prefix + "Voltura Swim. Bad, öppettider och vägbeskrivningar i hela Norden." : match;
        })
        .replace(/\n[ ]*<meta property="og:image:(?:width|height)" content="[^"]+">/gu, image ? "" : "$&")
        .replaceAll(site + '/"', html(location) + '"')
        .replace("</head>", () => `  ${structuredDataScript}${alternateLinks.join("\n    ")}\n  </head>`)
        .replace('<div id="app"></div>', () => `<div id="app"><main class="page" data-published-page>
          ${navigation}<div class="title"><h1>${html(heading)}</h1>${intro ? `<p>${html(intro)}</p>` : ""}</div>${body}${languageLink}
        </main></div>`)
        .replace("Enable JavaScript for live opening hours, filters and directions.", words.noScript);
      const directory = new URL(relative(path, language), dist);
      await mkdir(directory, { recursive: true });
      if (!path && !swedish) revision = createRevision(document);
      await writeFile(new URL("index.html", directory), withAppRevision(document, revision));
      if (index) locations.push(location);
    }

    const cityLinks = cities.filter(({ code }) => byMunicipality.has(code)).map(municipalityLink);
    await publish("", words.home, words.introduction,
      `<p>${html(words.introduction)}</p>${list([countyDirectory, poolMap, spaLink(), ...cityLinks])}`);
    await publish(poolMapPath, words.map, words.mapIntro, `<p>${html(words.mapIntro)}</p>${countyLinks}`);
    await publish(countyPagePath(), words.counties, words.countyIntro,
      `<p>${html(words.countyIntro)}</p>${countyLinks}<p>${poolMap}</p>${list(cityLinks)}`);
    for (const { code, name } of counties) {
      const venues = byCounty.get(code) ?? [];
      const localLinks = sortedMunicipalities.filter(municipality => municipality.code.startsWith(code)).map(municipalityLink);
      await publish(countyPagePath(code), words.county(name), words.countySummary(name),
        `<p>${countyDirectory}</p>${code === stockholmCountyCode ? longCourseLink : ""}${spasByCounty.has(code) ? `<p>${spaLink(code)}</p>` : ""}
        ${localLinks.length ? list(localLinks) : ""}
        ${venues.length ? list(venues.map(venue =>
          `${link(facilityPagePath(venue.id), venue.name)} · ${html(venue.municipality)}`)) : `<p>${words.emptyCounty}</p>`}`);
    }

    for (const { code, name } of sortedMunicipalities) {
      const county = code.slice(0, 2);
      const countyLink = link(countyPagePath(county), countyName(county));
      const venues = (byMunicipality.get(code) ?? []).map(venue => {
        const lapLengths = publicLapLengths(venue);
        return link(facilityPagePath(venue.id), venue.name) + (lapLengths.length ? ` · ${lengths(lapLengths)}` : "");
      });
      const summary = words.citySummary(name);
      await publish(municipalityPagePath(code), municipalityGuideTitle(language, name), summary,
        `<p>${html(summary)}</p><p><a href="#municipality-results">${html(words.allCityPools(name))}</a></p>
        ${county === stockholmCountyCode ? longCourseLink : ""}<div id="municipality-results" tabindex="-1">${venues.length ? list(venues) : `<p>${words.emptyCounty}</p>`}</div><p>${countyLink}</p>`,
        { index: venues.length > 0 });
    }

    await publish(stockholmLongCoursePath, longCourse.title, longCourse.description,
      `<p class="coverage-explainer">${link(countyPagePath(stockholmCountyCode), countyName(stockholmCountyCode))}</p>
      ${stockholmLongCourseBody(catalogue, language, pathFor)}`);

    const spaDirectoryTitle = spaGuideText(language).counties;
    const spaDirectory = link(spaCountyIndexPath, spaDirectoryTitle);
    const spaRows = sortedCounties.map(({ code, name }) => {
      const count = spasByCounty.get(code)?.length ?? 0;
      return coverageRow(base, code, name, pathFor(spaPagePath(code)), spaCountLabel(language, count));
    });
    await publish(spaCountyIndexPath, spaDirectoryTitle, spaGuideCopy("", language).description,
      `<ul class="coverage-list" role="list">${spaRows.join("")}</ul>`, {
        navigation: `<nav class="coverage-nav spa-header-nav">${spaLink()}</nav>`,
      });

    for (const county of ["", ...sortedCounties.map(({ code }) => code)]) {
      const words = spaGuideCopy(county, language);
      const entries = (county ? spasByCounty.get(county) ?? [] : spas).map(facility => {
        const sections = facility.sections.filter(section => section.spaSource);
        const sources = [...new Set(sections.map(section => href(section.spaSource)))].filter(url => url !== "#");
        const official = sources.length === 1 ? ` · <a href="${sources[0]}">${html(words.official)}</a>` : "";
        const booking = sections.every(section => section.reservationOnly) ? ` · ${html(words.booking)}` : "";
        return `${link(facilityPagePath(facility.id), facility.name)} · ${html(facility.municipality)}${booking}${official}`;
      });
      const navigation = county
        ? `<nav class="coverage-nav spa-header-nav">${spaDirectory}${link(countyPagePath(county), countyName(county))}</nav>`
        : `<nav class="coverage-nav spa-header-nav spa-overview-nav">${link("", swedish ? "Tillbaka till baden" : "Back to pools")}
          <span class="spa-county-nav"><span aria-hidden="true">·</span>${spaDirectory}</span></nav>`;
      await publish(spaPagePath(county), words.title, words.description, entries.length ? list(entries) : `<p>${html(spaCountLabel(language, 0))}</p>`,
        { navigation, intro: words.intro, index: !county || entries.length > 0 });
    }

    const copyText = text => staticText(text, language, "se");
    const privateOnly = section => section.nonPublicAccess === "privateHire" || section.nonPublicAccess === "schoolClubOnly";
    const weekdayFormat = new Intl.DateTimeFormat(language, { weekday: "long", timeZone: "UTC" });
    const dateFormat = new Intl.DateTimeFormat(language, { timeZone: "Europe/Stockholm", year: "numeric", month: "short", day: "numeric" });
    const formatDay = index => weekdayFormat.format(new Date(Date.UTC(2026, 0, 5 + index)));
    const formatDate = value => {
      const date = new Date(`${value}T00:00:00Z`);
      return Number.isNaN(date.getTime()) ? String(value) : dateFormat.format(date);
    };
    const formatChecked = value => {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
    };
    const hoursTable = (section, programme) => `<table><caption>${html(words.validRange(formatDate(week[0]), formatDate(week[6])))}</caption><tbody>${week.map((date, index) => {
      const hours = programme.find(item => hoursInPeriod(item, date)) ?? programme[0];
      const intervals = hoursFor(section, hours, date);
      return `<tr><th scope="row">${html(formatDay(index))}</th><td>${intervals === null ? html(words.unpublished) : intervals.length ? intervals.map(interval =>
        `${time(interval.start)}–${time(interval.end)}${interval.restricted ? ` (${html(generallyBookable(interval) && !privateOnly(section) ? words.booking : words.limited)})` : ""}${interval.note ? ` (${html(copyText(interval.note))})` : ""}`).join(" · ") : html(words.closed)}</td></tr>`;
    }).join("")}</tbody></table>`;
    const publishedProgrammes = (section, kind) => {
      const groups = [];
      for (const group of section.hours.filter(item => item.kind === kind)) {
        const existing = groups.find(([first]) => sameHoursProgramme(first, group));
        if (existing) existing.push(group);
        else groups.push([group]);
      }
      return groups.filter(programme => week.some(date => hoursFor(section,
        programme.find(item => hoursInPeriod(item, date)) ?? programme[0], date) !== null));
    };
    const validityText = hours => {
      // Some imported hours have no checked date; omit it rather than failing.
      const checked = formatChecked(hours.source.checkedAt);
      const validity = hours.validFrom && hours.validTo ? words.validRange(formatDate(hours.validFrom), formatDate(hours.validTo))
        : hours.validFrom ? words.validFrom(formatDate(hours.validFrom))
        : hours.validTo ? words.validUntil(formatDate(hours.validTo)) : "";
      return [validity, checked ? words.checked(checked) : ""].filter(Boolean).join(" · ");
    };
    const sectionDetails = (section, { municipality, operator }, heading) => {
      const parts = [];
      const dateRange = (from, to) => from && from === to ? formatDate(from) : from && to ? words.validRange(formatDate(from), formatDate(to))
        : from ? words.validFrom(formatDate(from)) : to ? words.validUntil(formatDate(to)) : "";
      const closure = section.closure;
      const notices = [
        ...(closure && (!closure.to || closure.to >= today) ? [closure] : []),
        ...section.notices.filter(notice => week.some(date => date >= today && visitDisruption(section, notice, date))),
      ];
      if (notices.length) {
        parts.push(`<${heading}>${html(words.notices)}</${heading}>`);
        parts.push(list(notices.map(notice => {
          const url = href(notice.url);
          const text = html(copyText(notice.text));
          const dates = dateRange(notice.from, notice.to);
          return `${url === "#" ? text : `<a href="${url}">${text}</a>`}${dates ? ` · ${html(dates)}` : ""}`;
        })));
      }
      // A section-wide closure governs its own dates, not the rest of the week.
      if (!closure || !week.every(date => noticeApplies(closure, date))) {
        const programmes = [["swim", words.hours], ["entry", words.entry]].map(([kind, label]) =>
          [label, publishedProgrammes(section, kind)]);
        if (programmes.some(([, groups]) => groups.length)) {
          const official = href(section.sources.hours.url);
          parts.push(`<p>${official === "#" ? html(words.checkHours) : `<a href="${official}">${html(words.checkHours)}</a>`}</p>`);
          const programmeHeading = heading === "h2" ? "h3" : "h4";
          for (const [label, groups] of programmes) {
            if (!groups.length) continue;
            parts.push(`<${heading}>${html(label)}</${heading}>`);
            for (const programme of groups) {
              const weekHours = programme.filter(hours => week.some(date => hoursInPeriod(hours, date)
                && hoursFor(section, hours, date, "se") !== null));
              const title = copyText(programme[0].label);
              const url = href(programme[0].source.url);
              if (title) parts.push(`<${programmeHeading}>${html(title)}</${programmeHeading}>`);
              if (url !== "#" && url !== official) parts.push(`<p><a href="${url}">${html(words.checkHours)}</a></p>`);
              parts.push(hoursTable(section, programme));
              for (const hours of weekHours) {
                const checked = validityText(hours);
                if (checked) parts.push(`<p>${html(checked)}</p>`);
              }
              const notes = [...new Set(weekHours.flatMap(hours => hours.notes).map(copyText))];
              if (notes.length) parts.push(list(notes.map(html)));
            }
          }
        }
      }
      const available = amenityKeys.filter(key => sectionAmenity(section, key, today).available === true);
      if (available.length) {
        parts.push(`<${heading}>${html(words.amenities)}</${heading}>`);
        parts.push(list(available.map(key => html(words.amenity[key]))));
      }
      parts.push(staticVisitorFacts(section, { locale: language, market: "se", now, operator, heading }));
      const contact = section.contact;
      if (contact?.phone || contact?.email) {
        const ways = [
          ...phoneContacts(contact.phone, "se").map(({ number, label }) => `<a href="tel:${number}">${html(label)}</a>`),
          contact.email ? `<a href="mailto:${html(contact.email)}">${html(contact.email)}</a>` : "",
        ].filter(Boolean);
        parts.push(`<p>${html(words.contact)}: ${ways.join(" · ")}</p>`);
      }
      const url = directions("google", section.location, section.address, municipality);
      if (url) parts.push(`<p><a href="${href(url)}">${html(words.directions)}</a></p>`);
      return parts.join("\n        ");
    };
    const openingHours = facility => {
      const [section] = facility.sections;
      // Business hours are not the sum of pool programmes or access windows.
      // Only emit a single regular unrestricted timetable with no other rules.
      if (facility.upcoming || facility.sections.length !== 1 || section.hours.length !== 1 ||
        section.closure || section.notices.length || section.holidays.length || section.exceptions.length ||
        section.reservationOnly || section.memberSwimming || section.nonPublicAccess || section.statusRequired || section.outdoorStatusRequired) return [];
      const [hours] = section.hours;
      if (hours.kind !== "swim" || hours.bookingSlots || hours.weeklyBookingSlots || !(Date.parse(hours.source.checkedAt) <= +now) || !hoursInPeriod(hours, today) || hours.poolKind || hours.poolLength || hours.poolName ||
        hours.closedOnEvenWeekday !== undefined || hours.notes.length ||
        hours.week.some(intervals => intervals === null || intervals.some(interval => interval.restricted || interval.ticketSalesClosed || interval.publicBookable || interval.note || interval.end >= 1440))) return [];
      return hours.week.flatMap((intervals, index) => intervals.map(interval => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: dayNames[index],
        opens: time(interval.start),
        closes: time(interval.end),
        ...(hours.validFrom ? { validFrom: hours.validFrom } : {}),
        ...(hours.validTo ? { validTo: hours.validTo } : {}),
      })));
    };
    const structuredData = (facility, photo) => {
      const pageUrl = absolute(facilityPagePath(facility.id));
      const first = facility.sections.find(section => section.location) ?? facility.sections[0];
      const phone = facility.sections.flatMap(section => phoneContacts(section.contact?.phone, "se"))[0]?.number;
      const email = facility.sections.find(section => section.contact?.email)?.contact.email;
      const data = {
        "@context": "https://schema.org",
        "@type": "SportsActivityLocation",
        name: facility.name,
        description: words.facilitySummary(facility.name, facility.municipality),
        url: pageUrl,
        address: {
          "@type": "PostalAddress",
          streetAddress: first?.address,
          addressLocality: facility.municipality,
          addressCountry: "SE",
        },
        ...(first?.location ? { geo: { "@type": "GeoCoordinates", latitude: first.location[0], longitude: first.location[1] } } : {}),
        ...(photo ? { image: photo.preview ?? photo.url } : {}),
        ...(phone ? { telephone: phone } : {}),
        ...(email ? { email } : {}),
      };
      const hours = openingHours(facility);
      if (hours.length) data.openingHoursSpecification = hours;
      return data;
    };

    for (const facility of facilities) {
      const code = municipalityCode(facility);
      const county = counties.find(item => item.code === code.slice(0, 2));
      const municipality = municipalityName(code);
      const addresses = [...new Set(facility.sections.map(section => section.address).filter(Boolean))];
      const sizes = [...new Set(facility.sections.flatMap(section => section.pools).filter(pool => !pool.restricted)
        .map(swimmingLength).filter(Boolean))].sort((a, b) => a - b);
      const description = words.facilitySummary(facility.name, facility.municipality);
      const sources = new Map();
      const sectionLabel = section => facility.sections.length > 1 ? ` · ${section.name}` : "";
      for (const section of facility.sections) {
        const operatorUrl = href(sectionWebsite(section));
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
        const details = privateOnly(section) ? [translate(language, section.nonPublicAccess)]
          : [(section.reservationOnly || section.nonPublicAccess === "bookingRequired") && words.booking, section.memberSwimming && words.membership].filter(Boolean);
        return details.map(detail => html(facility.sections.length > 1 ? `${section.name} · ${detail}` : detail));
      });
      // Photos are hotlinked from the operator, never stored in Git; reuse the
      // same cover-photo choice the app makes for this facility.
      const photo = facility.sections.map(section => thumbnails.get(section.id)).find(Boolean);
      const caption = copyText(photo?.caption);
      const image = photo ? { url: photo.preview ?? photo.url, alt: caption || facility.name } : undefined;
      const licenseLink = photo?.license && href(photo.license.url) !== "#"
        ? ` · <a href="${href(photo.license.url)}" rel="license">${html(photo.license.name)}</a>` : "";
      const attribution = photo && photoAttribution(photo);
      const figure = photo ? `<figure><img src="${href(image.url)}" alt="${html(image.alt)}" loading="lazy">${photo.caption || attribution ? `<figcaption>${photo.caption ? `${html(caption)} · ` : ""}<a href="${href(photo.source)}">${html(words.photoBy)}${attribution ? ` ${html(attribution)}` : ""}</a>${licenseLink}</figcaption>` : ""}</figure>` : "";
      const sections = facility.sections.map(section => facility.sections.length > 1
        ? `<h2>${html(section.name)}</h2>\n        ${sectionDetails(section, facility, "h3")}` : sectionDetails(section, facility, "h2")).join("\n        ");
      await publish(facilityPagePath(facility.id), facility.name, description, `
        <p>${html(description)}</p>
        ${figure}
        ${addresses.length ? list(addresses.map(html)) : ""}
        ${sizes.length ? `<p>${words.sizes} · ${lengths(sizes)}</p>` : ""}
        ${sections}
        ${visit.length ? list([...new Set(visit)]) : ""}
        ${sources.size ? list([...sources].map(([url, label]) => `<a href="${url}">${html(label)}</a>`)) : ""}
        ${list([...(municipality ? [municipalityLink({ code, name: municipality })] : []),
          county ? link(countyPagePath(county.code), words.county(county.name)) : countyDirectory])}`,
      {
        title: facilityPageTitle(facility.name, facility.municipality, language),
        image,
        structuredData: structuredData(facility, photo),
      });
    }
  }
  if (!matchesSwedishPages(catalogue, locations, site)) throw new Error("Missing Swedish facility pages");
  // Vite copies these standalone pages from public/ios with production canonicals.
  if (production) {
    for (const prefix of ["ios/", "ios/sv/"]) {
      locations.push(site + "/" + prefix + "privacy/", site + "/" + prefix + "support/");
    }
  }
  return { revision, locations };
}
