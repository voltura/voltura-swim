import {isNynasRule160,collectNynas160,cachedNynas160} from "./swedish-nynas-booking160.mjs";
import {scopedAdmissionVenue159,collectScopedAdmission159} from "./swedish-scoped-admission159.mjs";
import {isClarionArlandaRule158,collectClarionArlanda158} from "./swedish-clarion-arlanda-admission158.mjs";
import {bookvisitVenue158,collectBookvisit158,cachedBookvisit158,retainedBookvisit158} from "./swedish-bookvisit-calendar158.mjs";
import {spaTransportVenue158,retainedSpaTransport158,currentSpaAuthority158} from "./swedish-spa-transport158.mjs";
import {isClarionGrandRule158,collectClarionGrand158} from "./swedish-clarion-grand-admission158.mjs";
import {isRiksgransenRule157,collectRiksgransen157} from "./swedish-riksgransen-admission157.mjs";
import {isNattaroRule157,collectNattaro157,cachedNattaro157} from "./swedish-nattaro-bookvisit157.mjs";
import {isPiteIndoorRule157,collectPiteIndoor157} from "./swedish-pite-indoor-admission157.mjs";
import {isArabadetRule155,collectArabadetAdmission155} from "./swedish-arabadet-admission155.mjs";
import {isPrivateSeasonRule152,parsePrivateSeasonAdmission152,preferPrivateCurrentSeason152} from "./swedish-private-season-admission-152.mjs";
import {isOutdoorStandingRule153,inactiveLegacyOutdoor153,parseOutdoorStandingAdmission153} from "./swedish-outdoor-standing-admission-153.mjs";
import {isVarbergCalendar150,collectVarbergCalendar150,cachedVarbergCalendar150} from "./swedish-varberg-calendar150.mjs";
import {isLandbadetStandingRule,collectLandbadetStanding} from "./swedish-landbadet-admission-144.mjs";
import {isTjornbroStandingRule,parseTjornbroStanding} from "./swedish-tjornbro-admission-143.mjs";
import {isOrmobadetStandingRule,parseOrmobadetStanding} from "./swedish-ormobadet-admission-143.mjs";
import {isFalsterboStandingRule,parseFalsterboStanding} from "./swedish-falsterbo-admission-142.mjs";
import {collectPiggelinsContinuing140} from "./piggelins-continuing-140.mjs";
import {collectCapeEastPriorSeason139} from "./cape-east-prior-season-139.mjs";
import {isTorebodaAnnualRule,parseTorebodaAnnual} from "./swedish-toreboda-admission-138.mjs";
import {isSiljansnasCombinedRule,parseSiljansnasCombined} from "./swedish-siljansnas-admission-137.mjs";
import {collectSonjasCamping2027,isSonjasCampingRule,isSonjasPreviousRule} from "./swedish-sonjas-admission-135.mjs";
import {isVocoPartialRule,parseVocoPartialSpa} from "./swedish-voco-partial-admission-131.mjs";
import {isLillaTariffRule,cachedLillaTariff,parseLillaTariffVisible,lillaTariffFormat} from "./swedish-lilla-sauna-tariff-130.mjs";
import { bohusgardenAdmission } from "./swedish-bohusgarden.mjs";
import {isRegisteredBooking127,parseRegisteredBooking127} from "./swedish-registered-booking-admission-127.mjs";
import { isVenjanSpringRule, parseVenjanSpringAdmission } from "./venjan-spring-2027.mjs";
import {currentErsbodaAdmission} from "./ersboda-public-admission.mjs";
import { collectKusthotelletSpaBrunch } from "./kusthotellet-spa-brunch-admission.mjs";
import { collectCommonSeasonalOutdoorAdmission, isCommonSeasonalOutdoorOwner } from "./common-seasonal-outdoor-admission.mjs";
import { collectVilanOutdoorDay } from "./vilan-outdoor-admission.mjs";
import { collectSimrishamn2027Admission } from "./simrishamn-adopted-2027-admission.mjs";
import { collectAllehallenOutdoorDay } from "./allehallen-outdoor-admission.mjs";
import { load } from "cheerio";
import {collectOsterasScoped2027,isOsterasScopedOwner} from "./osteras-2027-scoped-admission.mjs";
import { collectOsterasOutdoorDayAdmission, collectFagerstaOutdoorDayAdmission, cachedFagerstaOutdoorDayAdmission, collectGoteborgOutdoorDayAdmission, cachedGoteborgOutdoorDayAdmission, collectGoteborgCommonAdmission, cachedGoteborgCommonAdmission } from "./jan1-extension-current-admission.mjs";
import { parseOxieAdmission } from "./oxie-current-admission.mjs";
import { collectJan1CurrentPublicAdmission } from "./jan1-current-public-admission.mjs";
import { parseAnsia2027Admission, parseSaby2027Admission, parseOrkelljungaHolidayOffer, collectSkepparholmenBreakfastOffer } from "./jan1-seasonal-admission.mjs";
import { cachedJan1ApprovedMunicipalAdmission, collectJan1ApprovedMunicipalAdmission, isJan1ApprovedMunicipalOwner } from "./jan1-approved-municipal-admission.mjs";
import { parseExperiumAnnualAdmission, collectWineryDaycationAdmission, parseStrandbadenMorningAdmission, collectSenseSpaPublicAdmission, collectSkistarPublicDayAdmission } from "./swedish-resort-public-products.mjs";
import { parseBarnensGard2027Admission } from "./barnens-gard-2027-admission.mjs";
import { parseElementsUmeaAdmission } from "./elements-umea-admission.mjs";
import { parseBillingehusDaySpaAdmission } from "./billingehus-day-spa-admission.mjs";
import { parseSteamPoolClubAdmission } from "./steam-pool-club-admission.mjs";
import { parseHjortvikenSessionAdmission } from "./hjortviken-session-admission.mjs";
import { parseCloudSpaAdmission } from "./cloud-spa-admission.mjs";
import { isSpringWaterTrainingRule, parseSpringWaterTraining } from "./swedish-spring-water-training-admission.mjs";
import { isMaryhillPassRule, parseMaryhillPassTerms, isStarbyDepartureRule, parseStarbyDepartureAddon } from "./maryhill-starby-admission.mjs";
import { collectKristinedalValueCards } from "./kristinedal-value-card-admission.mjs";
import { isGavleLoanRule, collectGavleLibraryLoan } from "./gavle-library-loan-admission.mjs";
import { isHoganasFamilyLoanRule, parseHoganasFamilyLoan } from "./hoganas-family-loan-admission.mjs";
import { isHudikRelaxRule, parseHudikRelaxEvent } from "./hudik-relax-events-admission.mjs";
import { isLaholmAnniversaryRule, parseLaholmAnniversary } from "./laholm-anniversary-admission.mjs";
import { parseGislavedYouthSummer } from "./gislaved-youth-summer-admission.mjs";
import { collectSodertornPublicCards } from "./sodertorn-public-card-admission.mjs";
import { collectBokameraPrivateHire } from "./bokamera-private-hire-admission.mjs";
import { parseTosselilla2027Admission } from "./tosselilla-2027-admission.mjs";
import { parseSturebadetMembership } from "./sturebadet-membership-admission.mjs";
import { hogbyDaySpaService } from "./hogby-day-spa-services.mjs";
import { municipalAccordionRows } from "./municipal-accordion.mjs";
import { bookVisitProductRows, shownBookVisitNode, canonical, only } from "./swedish-day-pass-hours.mjs";
import { readAdmissionPdf } from "./admission-pdf.mjs";
import { normal } from "./stockholm.mjs";
import { collectFilbornaAdmission } from "./filborna-admission.mjs";
import { bokaSeAdmission } from "./boka-se-admission.mjs";
import { collectMonaCourseAdmission } from "./mona-course-admission.mjs";
import { parseVattenhusetCourses } from "./vattenhuset-course-admission.mjs";
import { collectGavleBabysimAdmission } from "./gavle-babysim-admission.mjs";
import { parseSkellefteaTrainingAdmission } from "./skelleftea-training-admission.mjs";
import { collectTrampoolinCourseAdmission } from "./trampoolin-course-admission.mjs";
import { collectAquaBarnCourseAdmission } from "./aquabarn-course-admission.mjs";
import { collectMedleyCourseAdmission } from "./medley-course-admission.mjs";
import { collectAndrumRetreatAdmission } from "./andrum-retreat-admission.mjs";
import { parseHavsbadenAdmission } from "./havsbaden-admission.mjs";
import { parseStockholmSwimPasses } from "./stockholm-swim-pass-admission.mjs";
import { isTransientSourceError } from "./source-response.mjs";
import { admissionVisible } from "../src/model.ts";
import { ulricehamnPublicDayAdmission } from "./swedish-public-kallbad.mjs";
import { cachedBorasApprovedAdmission, collectBorasApprovedAdmission } from "./boras-adopted-2027-admission.mjs";
import { cachedFagerstaApprovedAdmission, collectFagerstaApprovedAdmission } from "./fagersta-adopted-2027-admission.mjs";
import { cachedOsthammarApprovedAdmission, collectOsthammarApprovedAdmission } from "./osthammar-adopted-2027-admission.mjs";

const resortAdmissionOwners = new Map([
  ["experiumAnnual", "experium-aventyrsbad"],
  ["wineryDaycation", "the-winery-hotel-rooftop-pool"],
  ["strandbadenMorning", "falkenberg-strandbad"],
  ["senseSpaFrom", "sense-spa-lulea"],
]);
const headings = "h1,h2,h3,h4,h5,h6";
const defaultRows = "tr,p,li";
const money = /\b\d[\d\s]*(?:[.,]\d{1,2})?\s*(?:kr\b|kronor\b|SEK\b|:-)/giu;
const free = /(?<![\p{L}\d])(?:gratis(?:bad)?|fri (?:bad)?entré|fritt inträde|kostnadsfri(?:tt)?|avgiftsfritt)(?![\p{L}\d])/iu;

function admissionCell($, cell) {
  const element = $(cell).clone();
  element.find("br").replaceWith(" ");
  element.find("p,div").before(" ").after(" ");
  return normal(element.text());
}

function amountColumnRow($, node, cells, priceColumn, labelColumn) {
  const table = $(node).closest("table");
  const heading = table.find("tr").toArray().find(row => $(row).children("th,td").toArray()
    .some(cell => admissionCell($, cell) === priceColumn));
  if (!heading || heading === node) return "";
  const headers = $(heading).children("th,td").toArray().map(cell => admissionCell($, cell));
  const index = headers.indexOf(priceColumn);
  const labelIndex = labelColumn ? headers.indexOf(labelColumn) : 0;
  if (index < 0 || labelIndex < 0 || labelIndex === index || headers.lastIndexOf(priceColumn) !== index || cells.length !== headers.length) return "";
  const label = cells[labelIndex];
  const charge = cells[index];
  if (!label || !charge || !/\p{L}|^\d{1,2}\s*[-–]\s*\d{1,2}$/u.test(label)) return "";
  const price = /^\d+(?: \d{3})*(?:[.,]\d{1,2})?$/u.test(charge) ? `${charge} kr` : charge;
  const audience = /\b(?:vuxen|barn|familj)\b/iu.test(headers[labelIndex]) ? ` (${headers[labelIndex]})` : "";
  const period = /^(?:pris|kostnad)(?: \(kr\))?$/iu.test(priceColumn) ? "" : ` (${priceColumn})`;
  return `${label}${audience}${period} – ${price}`;
}

function loadAdmissionPage(html) {
  const $ = load(html);
  $("script,style,template,noscript,[hidden]").remove();
  const title = normal($("title").first().text());
  if (/\b404\b|sidan (?:kunde inte|kan inte) hittas|page not found|just a moment|access denied/iu.test(title)) {
    throw new Error("Official admission page is unavailable");
  }
  return $;
}

// Published day offers can be streamed in a React segment. The booking
// helper verifies its canonical address, sole product title and reveal
// instruction; never read prices out of arbitrary hidden DOM or scripts.
function bookVisitAdmission(html, rule) {
  const $ = load(html);
  const name = normal($("h1").first().text());
  const rows = bookVisitProductRows($, rule.canonical ?? rule.url, name);
  if (!rows.length || rule.product && name !== rule.product ||
      !rows.some(row => row.includes(rule.match))) throw new Error("Missing named BookVisit day pass");
  if (rule.familyPriceCard) {
    // The booking product displays adult/child prices together in a named
    // card; match within the verified, revealed product rather than treating
    // the calendar's unselected total or optional treatments as entrance.
    const { heading, conditions, childLabel } = rule.familyPriceCard;
    const escape = value => value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    const pattern = new RegExp(escape(heading) + "(\\d+):- vuxen\\s*\\|\\s*(\\d+):- barn" + escape(conditions), "gu");
    const prices = rows.flatMap(row => [...row.matchAll(pattern)]);
    if (prices.length !== 1) throw Error("Missing unique BookVisit family admission card");
    return { prices: ["Vuxen – " + prices[0][1] + " kr", childLabel + " – " + prices[0][2] + " kr"], terms: [conditions] };
  }
  const price = new RegExp(rule.priceRows, "u");
  let candidates = rule.priceInTitle ? [name.replace(/(\d)kr$/u, "$1 kr")] : rows;
  if (rule.fromPricePrefix) {
    // The operator writes only “Från 545” by the title. Require the
    // currency declaration on that same booking page before adding SEK.
    const currency = $("p").filter((_, node) => normal($(node).text()) === "Priser visas i SEK");
    const amount = rows[0].startsWith(name) && /^Från (\d{2,5}) \| /u.exec(rows[0].slice(name.length).trim());
    if (!amount || !shownBookVisitNode($, currency, true)) throw new Error("Missing BookVisit starting price or currency");
    candidates = ["Från " + amount[1] + " SEK"];
  }
  const prices = candidates.filter(line => price.test(line) && line.match(money));
  const terms = rule.conditions.map(condition => {
    const matches = rows.filter(line => line === condition);
    if (matches.length !== 1) throw new Error("Missing BookVisit day-pass conditions");
    return matches[0].replace(/^• /u, "");
  });
  return { prices, terms };
}

// BookVisit may quote a fee only after visitors pick a date. Validate
// the named product or linked offer without turning it into a fixed price.
function bookVisitLink(html, rule) {
  const $ = load(html);
  if (!canonical($, rule.canonical) || !only($("title"), rule.pageTitle)) {
    throw Error("Unexpected BookVisit reservation page");
  }
  if (rule.card) {
    const offer = $("a[href]").filter((_, node) => $(node).attr("href") === rule.card);
    const heading = offer.find("h2");
    if (offer.length !== 1 || !only(heading, rule.product) || !shownBookVisitNode($, heading, true) ||
        heading.closest("[inert],nav,footer").length || heading.children().length) {
      throw Error("Missing BookVisit day-pass link");
    }
  } else {
    const rows = bookVisitProductRows($, rule.canonical, rule.product);
    if (!rows.some(line => line.includes(rule.match))) throw Error("Missing BookVisit day-pass description");
  }
  return { prices: [], terms: [] };
}

function htmlAdmission(html, rule, today) {
  const $ = loadAdmissionPage(html);
  if (rule.accordionLabels) {
    const pattern = new RegExp(rule.priceRows, "u");
    const prices = rule.accordionLabels.map(label => {
      const rows = municipalAccordionRows($, rule.url, rule.pageTitle, label);
      const fees = rows.filter(line => pattern.test(line) && line.match(money));
      if (fees.length !== 1) throw new Error("Missing municipal season ticket for " + label);
      return label + " – " + fees[0];
    });
    return { prices, terms: [] };
  }
  const medley = rule.format === "medley";
  const main = $(rule.selector ?? (medley ? ".toggle-wrapper" : "main"));
  const scope = !main.length && !rule.selector && !medley ? $("body") : main;
  if (!scope.length || rule.match && !normal(scope.text()).toLocaleLowerCase("sv").includes(rule.match.toLocaleLowerCase("sv"))) {
    throw new Error("Missing verified admission content");
  }
  if (!(rule.prices || rule.terms)) return { prices: [], terms: [] };
  if (!rule.selector && !rule.heading && !rule.caption) throw new Error("Admission extraction needs a reviewed page section");
  if (rule.editionHeading) {
    const pattern = new RegExp(rule.editionHeading, "u");
    const editions = scope.find(headings).toArray().flatMap(node => normal($(node).text()).match(pattern)?.[1] ?? []);
    if (editions.length !== 1) throw new Error("Missing unique admission tariff edition");
    if (editions[0] !== today.slice(0, 4)) return { prices: [], terms: [] };
  }

  const rows = rule.rows ?? (medley ? ".price-item,p" : defaultRows);
  const priceColumns = rule.priceColumns ?? (rule.priceColumn ? [rule.priceColumn] : []);
  const rowSelectors = [headings, rows, "caption", rule.audienceHeading].filter(Boolean).join(",");
  const nodes = scope.filter(rows).add(scope.find(rowSelectors)).toArray();
  let first = 0;
  let end = nodes.length;
  if (rule.heading) {
    const titles = nodes.map((node, index) => $(node).is(headings) && normal($(node).text()) === rule.heading ? index : -1).filter(index => index >= 0);
    if (titles.length !== 1) throw new Error("Expected one verified admission heading: " + rule.heading);
    const headingIndex = titles[0];
    const level = Number(nodes[headingIndex].tagName.slice(1));
    first = headingIndex + 1;
    const next = nodes.findIndex((node, index) => index >= first && $(node).is(headings) && Number(node.tagName.slice(1)) <= level);
    if (next >= 0) end = next;
  }
  let candidates = nodes.slice(first, end);
  if (rule.caption) {
    const captions = candidates.filter(node => $(node).is("caption") && normal($(node).text()) === rule.caption);
    if (captions.length !== 1) throw new Error("Expected one verified admission table: " + rule.caption);
    candidates = $(captions[0]).closest("table").find(rows).toArray();
  }
  if (rule.validFrom && today < rule.validFrom || rule.validTo && today > rule.validTo) return { prices: [], terms: [] };
  const headingYear = (rule.caption ?? rule.heading)?.match(/\b20\d{2}\b/u)?.[0];
  if (headingYear && !rule.validFrom && !rule.validTo && headingYear !== today.slice(0, 4)) return { prices: [], terms: [] };

  const audienceLine = rule.audienceLine && new RegExp(rule.audienceLine, "iu");
  const readRows = (selected, includeAudience = false) => selected.filter(node => $(node).is(rows) && !$(node).parents(rows).length)
    .flatMap(node => {
      const element = $(node).clone();
      if (medley && element.is(".price-item")) {
        const label = normal(element.children(".price-label").text()).replace(/,$/u, "");
        const value = normal(element.children(".price-value").text());
        if (!label || !value) return "";
        const charge = /^\d+(?: \d{3})*(?:[.,]\d{1,2})?$/u.test(value) ? value + " kr" : value;
        return label + " – " + charge;
      }
      if (rule.pairedPriceLabels && element.is("li")) {
        const pair = element.children("span");
        const label = normal(pair.first().text());
        const charge = normal(pair.last().text());
        if (pair.length !== 2 || element.children().length !== 2 ||
            !rule.pairedPriceLabels.includes(label) || !charge.match(money)) return "";
        return label + " – " + charge;
      }
      if (!element.is("tr") && rule.lineBreakRows) {
        element.find("br").replaceWith("\n");
        element.find("p,li").before("\n").after("\n");
        const lines = element.text().split("\n").map(normal);
        if (!includeAudience || !audienceLine) return lines;
        const audiences = lines.filter(line => audienceLine.test(line));
        if (audiences.length !== 1) return [];
        return lines.map(line => audiences[0] + " – " + line);
      }
      element.find("br").replaceWith(" ");
      if (!element.is("tr")) {
        const text = normal(element.text());
        if (rule.includeNextParenthesis && text.match(money)) {
          const note = normal($(node).next(rows).text());
          if (/^\([^()]+\)$/u.test(note)) return text + " " + note;
        }
        // Split a long paragraph only at a reviewed sentence boundary. The
        // booking conditions stay visible even when the row exceeds 280 chars.
        if (rule.termsStart || rule.priceStart) {
          const boundary = text.indexOf(". " + (rule.termsStart ?? rule.priceStart));
          if (boundary >= 0) return [text.slice(0, boundary + 1), text.slice(boundary + 2)];
        }
        return text;
      }
      const cells = element.children("th,td").toArray().map(cell => admissionCell($, cell));
      if (priceColumns.length) return priceColumns.map(column => amountColumnRow($, node, cells, column, rule.labelColumn));
      return cells.filter(cell => cell.match(money)).length <= 1 ? [...new Set(cells.filter(Boolean))].join(" – ") : "";
    }).filter(text => text.length > 0 && text.length <= 280);
  const termsPattern = rule.terms && new RegExp(rule.terms, "iu");
  const priceRows = rule.priceRows && new RegExp(rule.priceRows, "iu");
  const entries = medley ? candidates.filter(node => $(node).is(".price-item")) : candidates;
  let audience = "";
  let audienceLevel = 0;
  const priceLines = rule.audienceHeading ? entries.flatMap(node => {
    if ($(node).is(rule.audienceHeading)) {
      audience = normal($(node).text()).replace(/(\d+) år —$/u, "$1 år och äldre");
      audienceLevel = $(node).is(headings) ? Number(node.tagName.slice(1)) : Infinity;
      return [];
    }
    if ($(node).is(headings) && Number(node.tagName.slice(1)) <= audienceLevel) audience = "";
    return readRows([node]).flatMap(text => {
      if (audienceLine?.test(text)) {
        audience = text;
        audienceLevel = Infinity;
        return [];
      }
      return audience ? [audience + " – " + text] : [];
    });
  }) : readRows(entries, true);
  if (rule.exactPriceRows && Object.keys(rule.exactPriceRows).some(row =>
    priceLines.filter(line => line === row).length !== 1)) throw Error("Missing exact reviewed changing tariff row");
  const normalizedPrice = text => {
    // Native booking pages can put the currency before the amount. Keep the
    // "from" qualifier when moving it into the Swedish display order.
    if (rule.sekFirst) return text.replace(/^(From )?SEK (\d+(?:[.,]\d{2})?)$/u, (_, from, fee) =>
      (from ? "Från " : "Pris ") + fee.replace(".", ",") + " SEK");
    if (rule.priceChangeOn) {
      // The reviewed tariff prints next year's fee in parentheses on
      // the same line. Read both prices under the dated heading.
      const offer = /^(.*: (?:[^:]+ år )?)(\d+)\s*kr -\s*(ingår [^()]+) \(\*(\d+) kr\)$/u.exec(text);
      if (!offer) return "";
      const [, guest, current, included, next] = offer;
      return guest + (today < rule.priceChangeOn ? current : next) + " kr – " + included;
    }
    if (rule.timedChildPrices) {
      const match = /^(\d{2}[.]\d{2}-\d{2}[.]\d{2}) (\d+ kr) (\d+ kr|–)$/u.exec(text);
      if (!match) return "";
      return match[1] + " – Vuxen " + match[2] + ", barn " + rule.timedChildPrices + " " + match[3];
    }
    // Match the complete reviewed answer, including the response to a FAQ. A mention
    // of free entry alone can also refer to a concession or a different attraction.
    if (rule.freeAdmissionRow) return text === rule.freeAdmissionRow ? "Fri entré" : "";
    // A reviewed row may print an old age band alongside its explicit
    // successor. Replace only the exact full published line, never a
    // partial amount or a different tariff.
    if (rule.exactPriceRows && Object.hasOwn(rule.exactPriceRows, text)) return rule.exactPriceRows[text];
    const value = text.replace(/(\d\s+)konor\b/giu, "$1kronor")
      .replace(/^(Provbad|Gästbiljett) \1: /u, "$1: ")
      .replace(/(\d{3,4}),-\/p (?=\()/u, "$1 kr/p ")
      .replace(/^Undgom, (?=12-18 år )/u, "Ungdom, ");
    if (rule.dottedLeaders) return value.replace(/(?:[.] ){1,16}(?=\d+:-$)/u, "").replace(/^- /u, "");
    return rule.swedishBarePricePerPerson ? value.replace(/(\d+)\s*-(?=\s*\/person$)/iu, "$1:-") : value;
  };
  const prices = rule.prices ? [...new Set(priceLines.map(normalizedPrice).filter(text => {
    if (priceRows && !priceRows.test(text)) return false;
    const amounts = [...text.matchAll(money)];
    return (amounts.length > 0 && text.replace(money, "").match(/\p{L}{2,}/u)) || (amounts.length === 0 && free.test(text));
  }))].slice(0, 12) : [];
  const termNodes = medley && rule.heading ? $(nodes[first - 1]).siblings("p").toArray() : candidates;
  const terms = termsPattern ? [...new Set(readRows(termNodes).filter(text => !prices.includes(text) && termsPattern.test(text)))].slice(0, 6) : [];
  if (rule.pairedPriceLabels && !rule.pairedPriceLabels.every(label =>
    prices.filter(text => text.startsWith(label + " – ")).length === 1)) {
    throw new Error("Missing named admission tier");
  }
  if (prices.length && ((rule.requireTerms && !terms.length) || (rule.termsStart && !terms.some(line => line.startsWith(rule.termsStart))) ||
      (rule.priceStart && terms.length === 0))) {
    throw new Error("Missing reviewed admission conditions");
  }
  return { prices, terms };
}

function currentCalendarTariff(rule, today) {
  if (!rule.calendarYear) return rule;
  // Some operators display two simultaneously published annual tariffs.
  // Scope the extraction to the current local calendar year, not the
  // next table, an ambiguous duplicate or a stale previous-year table.
  const year = today.slice(0, 4);
  return { ...rule, ...Object.fromEntries(["selector","heading","caption"].flatMap(key =>
    typeof rule[key] === "string" ? [[key, rule[key].replaceAll("{year}", year)]] : [])) };
}

function completeNamedPriceRows(rule, prices) {
  const labels = rule.requiredPricePrefixes;
  return labels === undefined || Array.isArray(labels) && labels.length === prices.length &&
    new Set(labels).size === labels.length &&
    labels.every(label => typeof label === "string" && label.endsWith(":") &&
      prices.filter(price => price.startsWith(label)).length === 1);
}

async function verifiedAdmission(rule, fetchOfficial, stamp, today, bookVisitPace) {
  rule = currentCalendarTariff(rule, today);
  let values = { prices: [], terms: [] };
  const pdf = rule.format === "pdf";
  if (rule.advertisedAt) {
    const $ = loadAdmissionPage(await fetchOfficial(rule.advertisedAt));
    if (!normal($("body").text())) throw new Error("Missing readable official admission page");
    const matches = $("a[href]").toArray().some(element => {
      try {
        const href = new URL($(element).attr("href"), rule.advertisedAt).href;
        return pdf ? href.split("#")[0] === rule.url.split("#")[0] : href === rule.url;
      }
      catch { return false; }
    });
    if (!matches) return null;
  }
  const active = (!rule.validFrom || today >= rule.validFrom) && (!rule.validTo || today <= rule.validTo);
  if (pdf && (!rule.advertisedAt || rule.pdfTable && active)) {
    const bytes = await fetchOfficial(rule.url, "bytes");
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw new Error("Expected the official admission PDF");
    if (rule.pdfTable && active) {
      values.prices = await readAdmissionPdf(bytes, rule.pdfTable);
    }
  } else if (rule.format === lillaTariffFormat) {
    if(active)values=parseLillaTariffVisible(await fetchOfficial(rule.url,lillaTariffFormat));
  } else if (rule.format === "vocoPartialSpa131") {
    if(active) values=parseVocoPartialSpa(await fetchOfficial(rule.url),rule);
  } else if (rule.format === "registeredBooking127") {
    if(active)values=parseRegisteredBooking127(await fetchOfficial(rule.url),rule);
  } else if (rule.format === "bohusgardenOvernight") {
    if (active) values=bohusgardenAdmission(await fetchOfficial(rule.url),rule,today);
  } else if (rule.format === "venjanSpring2027") {
    if(active) values=parseVenjanSpringAdmission(await fetchOfficial(rule.url),rule,today);
  } else if (rule.format === "landbadetStanding144") {
    if(active)values=await collectLandbadetStanding(rule,fetchOfficial,today);
  } else if (rule.format === "nynasBooking160") {
    if(active)values=await collectNynas160(rule,fetchOfficial,today);
  } else if (rule.format === "swedishScopedAdmission159") {
    if(active)values=await collectScopedAdmission159(rule,fetchOfficial,today);
  } else if (rule.format === "bookvisitCalendar158") {
    if(active)values=await collectBookvisit158(rule,fetchOfficial,today,bookVisitPace);
  } else if (rule.format === "clarionArlandaGuest158") {
    if(active)values=await collectClarionArlanda158(rule,fetchOfficial,today);
  } else if (rule.format === "clarionGrandGuest158") {
    if(active)values=await collectClarionGrand158(rule,fetchOfficial,today);
  } else if (rule.format === "riksgransenPartial157") {
    if(active)values=await collectRiksgransen157(rule,fetchOfficial,today);
  } else if (rule.format === "nattaroBooking157") {
    if(active)values=await collectNattaro157(rule,fetchOfficial,today);
  } else if (rule.format === "piteIndoorStanding157") {
    if(active)values=await collectPiteIndoor157(rule,fetchOfficial,today);
  } else if (rule.format === "arabadetTally155") {
    if(active)values=await collectArabadetAdmission155(rule,fetchOfficial,today);
  } else if (rule.format === "outdoorStanding153") {
    if(active)values=parseOutdoorStandingAdmission153(await fetchOfficial(rule.url),rule,today);
  } else if (rule.format === "privateSeasonStanding152") {
    if(active)values=parsePrivateSeasonAdmission152(await fetchOfficial(rule.url),rule,today);
  } else if (rule.format === "tjornbroStanding143") {
    if(active)values=parseTjornbroStanding(await fetchOfficial(rule.url),rule,today);
  } else if (rule.format === "ormobadetStanding143") {
    if(active)values=parseOrmobadetStanding(await fetchOfficial(rule.url),rule,today);
  } else if (rule.format === "falsterboStanding142") {
    if(active)values=parseFalsterboStanding(await fetchOfficial(rule.url),rule,today);
  } else if (rule.format === "torebodaAnnual138") {
    if(active) values=parseTorebodaAnnual(await fetchOfficial(rule.url),rule,today);
  } else if (rule.format === "varbergCalendar150") {
    if(active) values=await collectVarbergCalendar150(rule,fetchOfficial,today,bookVisitPace);
  } else if (rule.format === "siljansnasCombined137") {
    if(active) values=parseSiljansnasCombined(await fetchOfficial(rule.url),rule,today);
  } else if (rule.format === "sonjasCamping2027") {
    if(active) values=await collectSonjasCamping2027(rule,fetchOfficial,today);
  } else if (rule.format === "jan1GoteborgCommon2027") {
    if (active) values = await collectGoteborgCommonAdmission(rule, fetchOfficial, today);
  } else if (rule.format === "jan1GoteborgOutdoorDay") {
    if (active) values = await collectGoteborgOutdoorDayAdmission(rule, fetchOfficial, today);
  } else if (rule.format === "jan1FagerstaOutdoorDay") {
    if (active) values = await collectFagerstaOutdoorDayAdmission(rule, fetchOfficial, today);
  } else if (rule.format === "osterasScoped2027") {
    if (active) values = await collectOsterasScoped2027(rule, fetchOfficial, today);
  } else if (rule.format === "jan1OsterasOutdoorDay") {
    if (active) values = await collectOsterasOutdoorDayAdmission(rule, fetchOfficial, today);
  } else if (rule.format === "jan1OrkelljungaHoliday") {
    if (active) values = parseOrkelljungaHolidayOffer(await fetchOfficial(rule.url), rule);
  } else if (rule.format === "jan1SkepparholmenBreakfast") {
    if (active) values = await collectSkepparholmenBreakfastOffer(rule, fetchOfficial, today);
  } else if (rule.format === "oxieCurrentAdmission") {
    if (active) values = parseOxieAdmission(await fetchOfficial(rule.url), rule, today);
  } else if (rule.format === "jan1CurrentPublicAdmission") {
    if (active) values = await collectJan1CurrentPublicAdmission(rule, fetchOfficial, today);
  } else if (rule.format === "jan1Saby2027") {
    if (active) values = parseSaby2027Admission(await fetchOfficial(rule.url), rule);
  } else if (rule.format === "jan1Ansia2027") {
    if (active) values = parseAnsia2027Admission(await fetchOfficial(rule.url), rule);
  } else if (rule.format === "jan1ApprovedMunicipal2027") {
    if (active) values = await collectJan1ApprovedMunicipalAdmission(rule, fetchOfficial, today);
  } else if (rule.format === "osthammarAdopted2027") {
    if (active) values = await collectOsthammarApprovedAdmission(rule, fetchOfficial, today);
  } else if (rule.format === "fagerstaAdopted2027") {
    if (active) values = await collectFagerstaApprovedAdmission(rule, fetchOfficial, today);
  } else if (rule.format === "borasAdopted2027") {
    if (active) values = await collectBorasApprovedAdmission(rule, fetchOfficial, today);
  } else if (rule.format === "filbornaFaq" || rule.format === "filbornaNews") {
    if (active) values = await collectFilbornaAdmission(rule, fetchOfficial);
  } else if (active && rule.format === "hogbyDaySpa") {
    const { from } = hogbyDaySpaService(await fetchOfficial(rule.url), "badpaket");
    values = { prices: ["Från " + from + " kr"], terms: [] };
  } else if (active && rule.format === "sturebadetMembership") {
    values = parseSturebadetMembership(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "ulricehamnDayAdmission") {
    values = ulricehamnPublicDayAdmission(load(await fetchOfficial(rule.url)), { url: rule.url });
  } else if (active && rule.format === "tosselilla2027") {
    values = parseTosselilla2027Admission(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "stockholmSwimPasses") {
    values = parseStockholmSwimPasses(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "andrumRetreat") {
    values = await collectAndrumRetreatAdmission(rule, fetchOfficial, today);
  } else if (active && rule.format === "medleyCourse") {
    values = await collectMedleyCourseAdmission(rule, fetchOfficial, stamp, today);
  } else if (active && rule.format === "aquaBarnCourse") {
    values = await collectAquaBarnCourseAdmission(rule, fetchOfficial, today);
  } else if (active && rule.format === "trampoolinCourse") {
    values = await collectTrampoolinCourseAdmission(rule, fetchOfficial, today);
  } else if (active && rule.format === "skellefteaTraining") {
    values = parseSkellefteaTrainingAdmission(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "gavleBabysim") {
    values = await collectGavleBabysimAdmission(rule, fetchOfficial);
  } else if (active && rule.format === "vattenhusetCourses") {
    values = parseVattenhusetCourses(await fetchOfficial(rule.url), rule, today);
  } else if (active && rule.format === "monaCourse") {
    values = await collectMonaCourseAdmission(rule, fetchOfficial, today);
  } else if (active && rule.format === "bokaSeCards") {
    values = bokaSeAdmission(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "experiumAnnual") {
    values = parseExperiumAnnualAdmission(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "wineryDaycation") {
    values = await collectWineryDaycationAdmission(rule, fetchOfficial);
  } else if (active && rule.format === "kusthotelletSpaBrunch") {
    values = await collectKusthotelletSpaBrunch(rule, fetchOfficial, today);
  } else if (active && rule.format === "commonSeasonalOutdoorDay") {
    values = await collectCommonSeasonalOutdoorAdmission(rule, fetchOfficial);
  } else if (active && rule.format === "vilanOutdoorDay") {
    values = await collectVilanOutdoorDay(rule, fetchOfficial, today);
  } else if (active && rule.format === "allehallenOutdoorDay") {
    values = await collectAllehallenOutdoorDay(rule, fetchOfficial);
  } else if (active && rule.format === "piggelinsContinuing140") {
    values = await collectPiggelinsContinuing140(rule, fetchOfficial, today);
  } else if (active && rule.format === "capeEastPriorSeason139") {
    values = await collectCapeEastPriorSeason139(rule, fetchOfficial, today);
  } else if (active && rule.format === "simrishamn2027") {
    values = await collectSimrishamn2027Admission(rule, fetchOfficial, today);
  } else if (active && rule.format === "skistarPublicDay") {
    values = await collectSkistarPublicDayAdmission(rule, fetchOfficial, today);
  } else if (active && rule.format === "senseSpaFrom") {
    values = await collectSenseSpaPublicAdmission(rule, fetchOfficial);
  } else if (active && rule.format === "strandbadenMorning") {
    values = parseStrandbadenMorningAdmission(await fetchOfficial(rule.url), rule);
  } else if (rule.format === "barnensGard2027") {
    if (active) values = parseBarnensGard2027Admission(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "elementsUmeaSpa") {
    values = parseElementsUmeaAdmission(await fetchOfficial(rule.url), rule);
  } else if (rule.format === "gavleLibraryLoan") {
    if (active) values = await collectGavleLibraryLoan(rule, fetchOfficial);
  } else if (rule.format === "hoganasFamilyLoan2027") {
    if (active) values = parseHoganasFamilyLoan(await fetchOfficial(rule.url), rule, today);
  } else if (rule.format === "hudikRelaxEvent2027") {
    if (active) values = parseHudikRelaxEvent(await fetchOfficial(rule.url), rule, today);
  } else if (rule.format === "laholmAnniversary2027") {
    if (active) values = parseLaholmAnniversary(await fetchOfficial(rule.url), rule, today);
  } else if (rule.format === "gislavedYouthSummer") {
    if (active) values = parseGislavedYouthSummer(await fetchOfficial(rule.url), rule, today);
  } else if (active && rule.format === "sodertornPublicCards") {
    values = await collectSodertornPublicCards(rule, fetchOfficial);
  } else if (active && rule.format === "bokameraPrivateHire") {
    values = await collectBokameraPrivateHire(rule, fetchOfficial);
  } else if (active && rule.format === "kristinedalValueCards") {
    values = await collectKristinedalValueCards(rule, fetchOfficial);
  } else if (active && rule.format === "maryhillPassTerms") {
    values = parseMaryhillPassTerms(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "starbyDepartureAddon") {
    values = parseStarbyDepartureAddon(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "springWaterTraining2027") {
    values = parseSpringWaterTraining(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "cloudSpaCurrentDay") {
    values = parseCloudSpaAdmission(await fetchOfficial(rule.url), rule);
  } else if (rule.format === "hjortvikenSession2027") {
    if (active) values = parseHjortvikenSessionAdmission(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "steamPoolClubFrom") {
    values = parseSteamPoolClubAdmission(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "billingehusDaySpa") {
    values = parseBillingehusDaySpaAdmission(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "havsbadenDaySpa") {
    values = parseHavsbadenAdmission(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "bookVisitLink") {
    values = bookVisitLink(await fetchOfficial(rule.url), rule);
  } else if (active && rule.format === "bookVisit") {
    values = bookVisitAdmission(await fetchOfficial(rule.url), rule);
  } else if (!rule.advertisedAt) {
    values = htmlAdmission(await fetchOfficial(rule.url), rule, today);
  }
  if (active && !completeNamedPriceRows(rule, values.prices)) {
    throw Error("Missing complete named admission tiers");
  }
  if (active && rule.requiredPriceRows && values.prices.length !== rule.requiredPriceRows) {
    throw Error("Missing complete verified admission prices");
  }
  if (active && rule.requiredTermRows !== undefined && values.terms.length !== rule.requiredTermRows) {
    throw Error("Missing complete verified admission conditions");
  }
  const scope = rule.caption ?? rule.heading;
  return { title: rule.title, url: rule.url, checkedAt: stamp,
    ...(scope && values.prices.length && { scope }), ...values };
}

function sameTariffPeriod(rule, previous, today) {
  if (!previous || rule.validFrom && today < rule.validFrom || rule.validTo && today > rule.validTo) return false;
  const headingYear = (rule.caption ?? rule.heading)?.match(/\b20\d{2}\b/u)?.[0];
  if (headingYear && !rule.validFrom && !rule.validTo && headingYear !== today.slice(0, 4)) return false;
  if (!rule.priceChangeOn && !rule.editionHeading && !rule.calendarYear) return true;
  if (!Number.isFinite(Date.parse(previous.checkedAt))) return false;
  const checked = new Date(previous.checkedAt).toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" });
  if ((rule.editionHeading || rule.calendarYear) && checked.slice(0, 4) !== today.slice(0, 4)) return false;
  return !rule.priceChangeOn || (checked < rule.priceChangeOn) === (today < rule.priceChangeOn);
}

// Only individually reviewed, complete ordinary tariff rows are eligible.
// Keep the original day and timestamp: a transient request failure cannot
// establish a new tariff edition, renew evidence, or override a successful
// source that changed/withdrew its contents.
function transportLastGood(rule, previous, stamp, today) {
  const counts = rule.transportLastGood;
  if (!counts || rule.format && rule.format !== "pdf" ||
      !Number.isSafeInteger(counts.prices) || counts.prices < 1 ||
      !Number.isSafeInteger(counts.terms) || counts.terms < 0 ||
      !previous || previous.title !== rule.title || previous.url !== rule.url ||
      previous.prices.length !== counts.prices || previous.terms.length !== counts.terms ||
      new Set(previous.prices).size !== counts.prices || new Set(previous.terms).size !== counts.terms ||
      !completeNamedPriceRows(rule, previous.prices) ||
      rule.requiredPriceRows !== undefined && rule.requiredPriceRows !== counts.prices ||
      rule.requiredTermRows !== undefined && rule.requiredTermRows !== counts.terms ||
      rule.format === "pdf" && rule.pdfTable?.count !== counts.prices ||
      !sameTariffPeriod(rule, previous, today) || !admissionVisible(previous, new Date(stamp))) return false;
  const scoped = currentCalendarTariff(rule, today);
  return previous.scope === (scoped.caption ?? scoped.heading) &&
    new Date(previous.checkedAt).toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" }) === today;
}

// Preserve the two explicitly superseded historical day tariffs for
// historical verification, without collecting an inactive edition or showing
// its stale title beside a distinct current day tariff on the same URL.
const publicDayEditionPairs = new Map([
  ["skultunabadet",{url:"https://www.vasteras.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bad-badhus-och-simning/badanlaggningar/skultunabadet.html",oldTitle:"Priser och badentré 2026",currentTitle:"Publicerade engångsavgifter – Skultunabadet"}],
  ["strandangsbadet",{url:"https://www.kalix.se/Uppleva/Friluftsliv-motion-och-idrott/Idrottsanlaggningar-och-bad/Avgifter/",oldTitle:"Dagkort 2026 – Strandängsbadet",currentTitle:"Publicerad kommunal dagkortstaxa"}],
]);
const jonkopingEditionPairs = new Map([
  ["norrahammar-sportcenter",{url:"https://www.jonkoping.se/fritid-kultur--natur/idrott-motion-och-bad/bad-simhallar-och-utomhusbassanger/norrahammar-sportcenter/priser-entreavgift",selector:"#svid12_4da3cff01874b5a045d30223",heading:"Priser 2027"}],
  ["stadsgardsbadet",{url:"https://www.jonkoping.se/fritid-kultur--natur/idrott-motion-och-bad/bad-simhallar-och-utomhusbassanger/stadsgardsbadet-raslatt/priser-entreavgifter",selector:"#svid12_15b168bb18ba908dc725ae6d",caption:"Priser och entréavgifter från 2 januari 2027"}],
]);
function inactivePublicDayEdition(facility,section,rule,today) {
  // Both operator pages removed their old table at the effective date.
  // An expired table must not produce a false failure or empty offer beside
  // the current exact tariff. Continue to verify every active edition.
  const jonkoping=jonkopingEditionPairs.get(section.id);
  if(jonkoping&&facility.id===section.id&&rule.url===jonkoping.url){
    const old=rule.title==="Priser och badentré"&&rule.selector===jonkoping.selector&&rule.validTo==="2027-01-01";
    const current=rule.title==="Priser och badentré från 2 januari 2027"&&rule.validFrom==="2027-01-02"&&
      (jonkoping.heading?rule.heading===jonkoping.heading:rule.caption===jonkoping.caption);
    if(old||current)return old?today>rule.validTo:today<rule.validFrom;
  }
  // This separately labelled historical summer offer belongs only to its
  // reviewed 2027 context. Never emit an empty offer or fetch before/after it.
  if(section.id==="cape-east-utomhuspool"&&rule.format==="capeEastPriorSeason139"&&
      rule.url==="https://capeeast.se/sv/activities/"&&rule.title==="Senast publicerade sommarpriser – ej bekräftade 2027"&&
      rule.validFrom==="2027-01-01"&&rule.validTo==="2027-05-31")return today<rule.validFrom||today>rule.validTo;
  if(facility.id==="falsterbo-utomhuspool"&&section.id===facility.id&&rule.url==="https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/falsterbo-utomhuspool"&&rule.title==="Badentré"&&rule.validTo==="2026-12-31")return today>rule.validTo;
  if(facility.id==="ormobadet"&&section.id===facility.id&&rule.url==="https://www.laget.se/KongaSK/Page/259486"&&rule.title==="Badentré 2026"&&rule.validTo==="2026-12-31")return today>rule.validTo;
  if(facility.id==="landbadet-uddevalla"&&section.id===facility.id&&rule.url==="https://www.uddevallasim.se/sida/?ID=498060"&&rule.title==="Dagsentré (2026)"&&rule.validTo==="2026-12-31")return today>rule.validTo;
  if(isVarbergCalendar150(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(isLandbadetStandingRule(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(isPrivateSeasonRule152(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(isTjornbroStandingRule(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(isOrmobadetStandingRule(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(isFalsterboStandingRule(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(isSonjasPreviousRule(facility.id,section.id,rule)||isSonjasCampingRule(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(isVenjanSpringRule(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(isHoganasFamilyLoanRule(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(rule.format==="osterasScoped2027"&&isOsterasScopedOwner(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(isSpringWaterTrainingRule(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(isHudikRelaxRule(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(isLaholmAnniversaryRule(facility.id,section.id,rule))return today<rule.validFrom||today>rule.validTo;
  if(rule.format==="gislavedYouthSummer"&&facility.id===rule.gislavedVenue&&section.id===rule.gislavedVenue&&
      ["gislebadet","horsjobadet"].includes(facility.id))return today<rule.validFrom||today>rule.validTo;
  // The new sea-bath price is a distinct 2027 public product, not an
  // empty historical or future placeholder alongside independent sauna fees.
  if(facility.id==="badholmarna-bovallstrand"&&section.id===facility.id&&
    rule.url==="https://www.badholmarna.se/"&&rule.title==="Fri entré – havsbadet"&&
    rule.format==="jan1CurrentPublicAdmission"&&rule.currentPublicVenue===section.id&&
    rule.validFrom==="2027-01-01"&&rule.validTo==="2027-12-31")return today<rule.validFrom||today>rule.validTo;
  const pair=publicDayEditionPairs.get(section.id);
  if(!pair||facility.id!==section.id||rule.url!==pair.url)return false;
  const historical=rule.title===pair.oldTitle&&rule.validTo==="2026-12-31";
  const current=rule.title===pair.currentTitle&&rule.format==="jan1CurrentPublicAdmission"&&
    rule.currentPublicVenue===section.id&&rule.validFrom==="2027-01-01"&&rule.validTo==="2027-12-31";
  return (historical||current)&&Boolean(rule.validFrom&&today<rule.validFrom||rule.validTo&&today>rule.validTo);
}

export async function refreshAdmission(facilities, rules, previousSections, fetchOfficial, trySource, stamp, today,{bookVisitPace}={}) {
  await Promise.all(facilities.flatMap(facility => facility.sections.map(async section => {
    const sources = rules[section.id];
    if (!sources?.length) {
      delete section.admission;
      return;
    }
    const checked = await Promise.all(sources.map(async rule => {
      if(rule.format==="nynasBooking160"&&(today<rule.validFrom||today>rule.validTo||!isNynasRule160(facility.id,section.id,rule)))return undefined;
      if(rule.format==="swedishScopedAdmission159"&&(today<rule.validFrom||today>rule.validTo||!scopedAdmissionVenue159(facility.id,section.id,rule)))return undefined;
      if(rule.format==="bookvisitCalendar158"&&(today<rule.validFrom||today>rule.validTo||!bookvisitVenue158(facility.id,section.id,rule)))return undefined;
      if(rule.format==="clarionArlandaGuest158"&&(today<rule.validFrom||today>rule.validTo||!isClarionArlandaRule158(facility.id,section.id,rule)))return undefined;
      if(rule.format==="clarionGrandGuest158"&&(today<rule.validFrom||today>rule.validTo||!isClarionGrandRule158(facility.id,section.id,rule)))return undefined;
      if(rule.format==="riksgransenPartial157"&&(today<rule.validFrom||today>rule.validTo||!isRiksgransenRule157(facility.id,section.id,rule)))return undefined;
      if(rule.format==="nattaroBooking157"&&(today<rule.validFrom||today>rule.validTo||!isNattaroRule157(facility.id,section.id,rule)))return undefined;
      if(rule.format==="piteIndoorStanding157"&&(today<rule.validFrom||today>rule.validTo||!isPiteIndoorRule157(facility.id,section.id,rule)))return undefined;
      if(rule.format==="arabadetTally155"&&(today<rule.validFrom||today>rule.validTo||!isArabadetRule155(facility.id,section.id,rule)))return undefined;
      if(rule.format==="outdoorStanding153"&&(today<rule.validFrom||today>rule.validTo||!isOutdoorStandingRule153(facility.id,section.id,rule)))return undefined;
      if(inactiveLegacyOutdoor153(facility.id,section.id,rule,today))return undefined;
      if(inactivePublicDayEdition(facility,section,rule,today))return undefined;
      const scopedSpa=spaTransportVenue158(facility.id,section.id,rule);
      const scopedBookvisit=bookvisitVenue158(facility.id,section.id,rule);
      let scopedSpaTransient=false,scopedSpaAmount;
      let firstReadFailed = false, reads = 0;
      const read = rule.transportLastGood ? async (...args) => {
        // Exact primary source only, before receiving any other current evidence.
        reads++;
        try { return await fetchOfficial(...args); }
        catch (error) {
          if (reads === 1 && args[0] === (rule.advertisedAt ?? rule.url) && isTransientSourceError(error)) firstReadFailed = true;
          throw error;
        }
      } : scopedSpa ? async (...args)=>{
        const raw=await fetchOfficial(...args);
        const amount=currentSpaAuthority158(scopedSpa,args[0],raw);
        if(amount!==undefined)scopedSpaAmount=amount;
        return raw;
      } : fetchOfficial;
      const current = await trySource(`${facility.name} admission · ${rule.advertisedAt ?? rule.url}`, () => {
        if(rule.format==="nynasBooking160"){
          const matching=previousSections.get(section.id)?.admission?.filter(offer=>offer.url===rule.url&&offer.title===rule.title)??[];
          const cached=matching.length===1?cachedNynas160(rule,matching[0],stamp,today):undefined;
          if(cached)return cached;
        }
        if(rule.format==="bookvisitCalendar158"){
          const matching=previousSections.get(section.id)?.admission?.filter(offer=>offer.url===rule.url&&offer.title===rule.title)??[];
          const cached=matching.length===1?cachedBookvisit158(rule,matching[0],stamp,today):undefined;
          if(cached)return cached;
        }
        if(rule.format==="nattaroBooking157"){
          const matching=previousSections.get(section.id)?.admission?.filter(offer=>offer.url===rule.url&&offer.title===rule.title)??[];
          const cached=matching.length===1?cachedNattaro157(rule,matching[0],stamp,today):undefined;
          if(cached)return cached;
        }
        if(rule.format==="varbergCalendar150"){
          if(!isVarbergCalendar150(facility.id,section.id,rule))throw Error("Incorrect Varberg day spa attachment");
          const matching=previousSections.get(section.id)?.admission?.filter(offer=>offer.url===rule.url&&offer.title===rule.title)??[];
          const cached=matching.length===1?cachedVarbergCalendar150(rule,matching[0],stamp,today):undefined;
          if(cached)return cached;
        }
        if(rule.format==="landbadetStanding144"&&!isLandbadetStandingRule(facility.id,section.id,rule))throw Error("Incorrect Landbadet tariff attachment");
        if(rule.format==="privateSeasonStanding152"&&!isPrivateSeasonRule152(facility.id,section.id,rule))throw Error("Incorrect private seasonal tariff attachment");
        if(rule.format==="tjornbroStanding143"&&!isTjornbroStandingRule(facility.id,section.id,rule))throw Error("Incorrect Tjörnbro tariff attachment");
        if(rule.format==="ormobadetStanding143"&&!isOrmobadetStandingRule(facility.id,section.id,rule))throw Error("Incorrect Örmobadet tariff attachment");
        if(rule.format==="falsterboStanding142"&&!isFalsterboStandingRule(facility.id,section.id,rule))throw Error("Incorrect Falsterbo seasonal tariff attachment");
        if(rule.format==="torebodaAnnual138"&&!isTorebodaAnnualRule(facility.id,section.id,rule))throw Error("Incorrect Töreboda annual tariff attachment");
        if(rule.format==="siljansnasCombined137"&&!isSiljansnasCombinedRule(facility.id,section.id,rule))throw Error("Incorrect Siljansnäs combined pool/gym attachment");
        if(rule.format==="sonjasCamping2027"&&!isSonjasCampingRule(facility.id,section.id,rule))throw Error("Incorrect Sonjas Camping pool admission attachment");
        if(rule.format==="vocoPartialSpa131"&&!isVocoPartialRule(facility.id,section.id,rule))throw Error("Incorrect Voco partial spa admission attachment");
        if(rule.format==="registeredBooking127"&&!isRegisteredBooking127(facility.id,section.id,rule))throw Error("Incorrect registered hire product attachment");
        if(rule.format===lillaTariffFormat){
          if(!isLillaTariffRule(facility.id,section.id,rule))throw Error("Incorrect Lilla Sauna private-hire attachment");
          const matching=previousSections.get(section.id)?.admission?.filter(p=>p.url===rule.url&&p.title===rule.title)??[];
          const cache=cachedLillaTariff(facility.id,section.id,rule,matching,stamp);
          if(cache)return cache;
        }
        if(rule.format==="bohusgardenOvernight" && (facility.id!=="bohusgarden" || section.id!==rule.bohusVenue)) throw Error("Incorrect Bohusgården overnight admission attachment");
        if(rule.format==="ersbodaVerifiedOpening")return currentErsbodaAdmission(facility,section,rule,stamp,today);
        const resortAdmissionOwner = resortAdmissionOwners.get(rule.format);
        if (resortAdmissionOwner && (facility.id !== resortAdmissionOwner || section.id !== resortAdmissionOwner)) throw Error("Incorrect resort admission product attachment");
        if (rule.format === "skistarPublicDay" && (facility.id !== rule.skistarVenue || section.id !== rule.skistarVenue)) throw Error("Incorrect SkiStar day admission product attachment");
        if (rule.format === "kusthotelletSpaBrunch" && (facility.id!=="kusthotellet-styrso-havskuren"||section.id!=="kusthotellet-styrso-havskuren")) throw Error("Incorrect Kusthotellet public spa package attachment");
        if (rule.format === "commonSeasonalOutdoorDay" && !isCommonSeasonalOutdoorOwner(facility.id,section.id,rule)) throw Error("Incorrect seasonal common outdoor admission attachment");
        if (rule.format === "vilanOutdoorDay" && (facility.id!=="vilanbadet"||section.id!=="vilanbadet-utomhusbad")) throw Error("Incorrect Vilanbadet common admission attachment");
        if (rule.format === "allehallenOutdoorDay" && (facility.id!=="allehallen"||section.id!=="allehallen-utomhuspool")) throw Error("Incorrect Alléhallen common admission attachment");
        if (rule.format === "simrishamn2027" && (facility.id !== rule.simrishamnVenue || section.id !== rule.simrishamnVenue)) throw Error("Incorrect Simrishamn 2027 admission attachment");
        if (rule.format === "barnensGard2027" && (facility.id !== "barnens-gard-vattenland" || section.id !== "barnens-gard-vattenland")) throw Error("Incorrect Barnens Gård admission attachment");
        if (rule.format === "elementsUmeaSpa" && (facility.id !== "elements-spa-umea" || section.id !== "elements-spa-umea")) throw Error("Incorrect Elements Spa admission attachment");
        if (rule.format === "gavleLibraryLoan" && !isGavleLoanRule(facility.id,section.id,rule)) throw Error("Incorrect Gävle library loan attachment");
        if (rule.format === "hoganasFamilyLoan2027" && !isHoganasFamilyLoanRule(facility.id,section.id,rule)) throw Error("Incorrect Höganäs family loan attachment");
        if (rule.format === "hudikRelaxEvent2027" && !isHudikRelaxRule(facility.id,section.id,rule)) throw Error("Incorrect Hudik relax event attachment");
        if (rule.format === "laholmAnniversary2027" && !isLaholmAnniversaryRule(facility.id,section.id,rule)) throw Error("Incorrect Laholm anniversary attachment");
        if (rule.format === "gislavedYouthSummer" && (facility.id !== rule.gislavedVenue || section.id !== rule.gislavedVenue)) throw Error("Incorrect Gislaved youth summer attachment");
        if (rule.format === "sodertornPublicCards" && (facility.id !== rule.sodertornVenue || section.id !== rule.sodertornVenue)) throw Error("Incorrect Södertörn card attachment");
        if (rule.format === "bokameraPrivateHire" && (facility.id !== rule.privateHireVenue || section.id !== rule.privateHireVenue)) throw Error("Incorrect BokaMera private hire attachment");
        if (rule.format === "kristinedalValueCards" && (facility.id !== "kristinedals-simhall" || section.id !== "kristinedals-simhall")) throw Error("Incorrect Kristinedal card attachment");
        if (rule.format === "maryhillPassTerms" && !isMaryhillPassRule(facility.id, section.id, rule)) throw Error("Incorrect Maryhill day-pass attachment");
        if (rule.format === "starbyDepartureAddon" && !isStarbyDepartureRule(facility.id, section.id, rule)) throw Error("Incorrect Starby departure add-on attachment");
        if (rule.format === "springWaterTraining2027" && !isSpringWaterTrainingRule(facility.id, section.id, rule)) throw Error("Incorrect water training attachment");
        if (rule.format === "venjanSpring2027" && !isVenjanSpringRule(facility.id,section.id,rule)) throw Error("Incorrect Venjan spring admission attachment");
        if (rule.format === "cloudSpaCurrentDay" && (facility.id !== "hotell-ostersund-cloud-spa" || section.id !== "hotell-ostersund-cloud-spa")) throw Error("Incorrect Cloud Spa admission attachment");
        if (rule.format === "hjortvikenSession2027" && (facility.id !== "hjortviken-pool-club" || !["hjortviken-pool-club", "hjortviken-pool-club-utomhus"].includes(section.id))) throw Error("Incorrect Hjortviken day-session attachment");
        if (rule.format === "steamPoolClubFrom" && (facility.id !== "steam-hotel-voltage-lounge" || section.id !== "steam-hotel-voltage-lounge")) throw Error("Incorrect Steam Hotel day-spa attachment");
        if (rule.format === "billingehusDaySpa" && (facility.id !== "billingehus-elevation-spa" || section.id !== "billingehus-elevation-spa")) throw Error("Incorrect Billingehus day-package attachment");
        if (rule.format === "jan1GoteborgCommon2027") {
          if (facility.id !== rule.goteborgVenue || section.id !== rule.goteborgVenue) throw Error("Incorrect Göteborg common tariff attachment");
          const matching=previousSections.get(section.id)?.admission?.filter(offer=>offer.url===rule.url && offer.title===rule.title)??[];
          const cached=matching.length===1 ? cachedGoteborgCommonAdmission(rule,section.id,matching[0],stamp,today):undefined;
          if(cached) return cached;
        }
        if (rule.format === "jan1GoteborgOutdoorDay") {
          if (facility.id !== "lundbybadet" || section.id !== "lundbybadet-utomhus") throw Error("Incorrect Göteborg outdoor admission attachment");
          const matching=previousSections.get(section.id)?.admission?.filter(offer=>offer.url===rule.url && offer.title===rule.title)??[];
          const cached=matching.length===1 ? cachedGoteborgOutdoorDayAdmission(rule,section.id,matching[0],stamp,today):undefined;
          if(cached) return cached;
        }
        if (rule.format === "jan1FagerstaOutdoorDay") {
          if (facility.id !== "fagerstahallen" || section.id !== "fagerstahallen-utebad") throw Error("Incorrect Fagersta outdoor admission attachment");
          const matching = previousSections.get(section.id)?.admission?.filter(offer => offer.url === rule.url && offer.title === rule.title) ?? [];
          const cached=matching.length===1 ? cachedFagerstaOutdoorDayAdmission(rule,section.id,matching[0],stamp,today) : undefined;
          if (cached) return cached;
        }
        if (rule.format === "osterasScoped2027" && !isOsterasScopedOwner(facility.id,section.id,rule)) throw Error("Incorrect Österåsbadet scoped 2027 admission attachment");
        if (rule.format === "jan1OsterasOutdoorDay" && (facility.id !== "osterasbadet" || section.id !== "osterasbadet-utebadet")) throw Error("Incorrect Österåsbadet outdoor admission attachment");
        if (rule.format === "jan1OrkelljungaHoliday" && (facility.id !== "orkelljunga-simhall" || section.id !== "orkelljunga-simhall")) throw Error("Incorrect Örkelljunga holiday admission attachment");
        if (rule.format === "jan1SkepparholmenBreakfast" && (facility.id !== "skepparholmen-nacka-spa" || section.id !== "skepparholmen-nacka-spa")) throw Error("Incorrect Skepparholmen package attachment");
        if (rule.format === "oxieCurrentAdmission" && (facility.id !== "oxievangsbadet" || section.id !== "oxievangsbadet")) throw Error("Incorrect Oxievångsbadet admission attachment");
        if (rule.format === "jan1CurrentPublicAdmission" && (facility.id !== rule.currentPublicVenue || section.id !== rule.currentPublicVenue)) throw Error("Incorrect current public admission attachment");
        if (rule.format === "jan1Saby2027" && (facility.id !== "saby-sim-och-sporthall" || section.id !== "saby-sim-och-sporthall")) throw Error("Incorrect Säby admission attachment");
        if (rule.format === "jan1Ansia2027" && (facility.id !== "ansia-badpark" || section.id !== "ansia-badpark")) throw Error("Incorrect Ansia seasonal admission attachment");
        if (rule.format === "jan1ApprovedMunicipal2027") {
          if (!isJan1ApprovedMunicipalOwner(facility.id, section.id, rule)) throw Error("Incorrect municipal annual tariff attachment");
          const matching = previousSections.get(section.id)?.admission?.filter(offer => offer.url === rule.url && offer.title === rule.title) ?? [];
          const cached = matching.length === 1 ? cachedJan1ApprovedMunicipalAdmission(section.id, rule, matching[0], stamp, today) : undefined;
          if (cached) return cached;
        }
        if (rule.format === "piggelinsContinuing140" && section.id !== "piggelins-martenslund") throw Error("Incorrect Mårtenslund continuing course attachment");
        if (rule.format === "capeEastPriorSeason139" && section.id !== "cape-east-utomhuspool") throw Error("Incorrect Cape East outdoor rate attachment");
        if (rule.format === "osthammarAdopted2027") {
          if (section.id !== rule.osthammarVenue) throw Error("Incorrect Östhammar annual tariff attachment");
          const matching = previousSections.get(section.id)?.admission?.filter(offer => offer.url === rule.url && offer.title === rule.title) ?? [];
          const cached = matching.length === 1 ? cachedOsthammarApprovedAdmission(section.id, rule, matching[0], stamp, today) : undefined;
          if (cached) return cached;
        }
        if (rule.format === "fagerstaAdopted2027") {
          if (section.id !== "fagerstahallen") throw Error("Incorrect Fagersta annual tariff attachment");
          const matching = previousSections.get(section.id)?.admission?.filter(offer => offer.url === rule.url && offer.title === rule.title) ?? [];
          const cached = matching.length === 1 ? cachedFagerstaApprovedAdmission(section.id, rule, matching[0], stamp, today) : undefined;
          if (cached) return cached;
        }
        if (rule.format === "borasAdopted2027") {
          if (section.id !== rule.borasVenue) throw Error("Incorrect Borås annual tariff attachment");
          const matching = previousSections.get(section.id)?.admission?.filter(offer => offer.url === rule.url && offer.title === rule.title) ?? [];
          const cached = matching.length === 1 ? cachedBorasApprovedAdmission(section.id, rule, matching[0], stamp, today) : undefined;
          if (cached) return cached;
        }
        if(scopedSpa||scopedBookvisit)return verifiedAdmission(rule,read,stamp,today,bookVisitPace).catch(error=>{scopedSpaTransient=isTransientSourceError(error);throw error;});
        return verifiedAdmission(rule, read, stamp, today, bookVisitPace);
      });
      if (current !== undefined) return current;
      if((scopedSpa||scopedBookvisit)&&scopedSpaTransient){
        const matching=previousSections.get(section.id)?.admission?.filter(offer=>offer.url===rule.url&&offer.title===rule.title)??[];
        if(matching.length===1&&sources.filter(other=>other.url===rule.url&&other.title===rule.title).length===1){
          const retained=scopedSpa?retainedSpaTransport158(scopedSpa,rule,matching[0],stamp,today,scopedSpaAmount):retainedBookvisit158(rule,matching[0],stamp,today);
          if(retained)return retained;
        }
      }
      if(rule.format==="nynasBooking160")return undefined;
      if(rule.format==="swedishScopedAdmission159")return undefined;
      if(rule.format==="bookvisitCalendar158")return undefined;
      if(rule.format==="clarionArlandaGuest158")return undefined;
      if(rule.format==="clarionGrandGuest158")return undefined;
      if(rule.format==="riksgransenPartial157")return undefined;
      if(rule.format==="nattaroBooking157")return undefined;
      if(rule.format==="varbergCalendar150")return undefined;
      if(rule.format==="landbadetStanding144")return undefined;
      if(rule.format==="piteIndoorStanding157")return undefined;
      if(rule.format==="arabadetTally155")return undefined;
      if(rule.format==="outdoorStanding153")return undefined;
      if(rule.format==="privateSeasonStanding152")return undefined;
      if(rule.format==="tjornbroStanding143")return undefined;
      if(rule.format==="ormobadetStanding143")return undefined;
      if(rule.format==="falsterboStanding142")return undefined;
      if(rule.format==="laholmAnniversary2027"||rule.format==="hudikRelaxEvent2027"||rule.format==="hoganasFamilyLoan2027"||rule.format==="gavleLibraryLoan")return undefined;
      const matching = previousSections.get(section.id)?.admission?.filter(source => source.url === rule.url) ?? [];
      const previous = matching.find(source => source.title === rule.title)
        ?? (matching.length === 1 && sources.filter(other => other.url === rule.url).length === 1 ? matching[0] : undefined);
      if (firstReadFailed && matching.filter(source => source.title === rule.title).length === 1 &&
          sources.filter(other => other.url === rule.url && other.title === rule.title).length === 1 &&
          transportLastGood(rule, previous, stamp, today)) return previous;
      // Older snapshots stored some verified fees only in terms. On a
      // failed first refresh retain their original scope and check time.
      const legacyTerms = previous && previous.title === rule.title && previous.prices.length === 0 && previous.terms?.length;
      if (rule.retainLastGoodOnFailure && sameTariffPeriod(rule, previous, today) &&
          (previous.prices.length === rule.requiredPriceRows || legacyTerms)) return previous;
      return previous && { ...previous, title: rule.title, prices: [], terms: [] };
    }));
    const preferred = preferPrivateCurrentSeason152(facility.id,section.id,sources,checked);
    section.admission = preferred.some(Boolean) ? preferred.filter(Boolean) : undefined;
  })));
}
