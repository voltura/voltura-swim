import { skellefteaDaySpa } from "./vana-skelleftea-day-spa.mjs";
import { borlangeDaySpa } from "./vana-borlange-day-spa.mjs";
import { kirunaDaySpa } from "./vana-kiruna-day-spa.mjs";
import { normal, parseWeek } from "./stockholm.mjs";
import { shownBookVisitNode } from "./swedish-day-pass-hours.mjs";
import { spaEdition } from "./swedish-spa-editions.mjs";
import { addDays, holidayDates, weekday } from "../src/availability.ts";
import { bookingHidden, weekdays, minutes, clockRanges, dateOf, lines, heading, addOverride, publicHolidays, emptyWeek, makeGroup, poolHoursWithin, fullClock, isoWeekStart, eslovClock } from "./swedish-timetable.mjs";

function parseSeason($, venue, source, today) {
  if (venue.id === "hestraviken-herrgardsvillan-relax") {
    // Separate building and private bath on the same hotel property.
    // The day-rental fee must be published independently of the cheaper
    // overnight-guest fee; private rental must not become ordinary spa hours.
    $(bookingHidden + ",[inert],style").remove();
    const title = $("h1");
    const box = $("h2:contains('Boka din egen tid') + .text-content");
    const rows = box.find("p").toArray().map(node => normal($(node).text()));
    const building = $("p").toArray().filter(node => normal($(node).text()).startsWith(
      "Upplev total avkoppling i Hestravikens privata relaxavdelning, belägen i Herrgårdsvillan."));
    if (title.length !== 1 || normal(title.text()) !== "Privat massagepool" ||
        building.length !== 1 || box.length !== 1 ||
        !rows.some(row => row.includes(venue.requiredText)) ||
        rows.filter(row => /^[1-9][0-9 ]* kr per person och timme$/u.test(row)).length !== 1 ||
        rows.filter(row => /^[1-9][0-9 ]* kr per person och timme för boende gäster$/u.test(row)).length !== 1) {
      throw Error("Unverified Herrgårdsvillan private rental");
    }
    return {};
  }
  if (venue.id === "cape-east-utomhuspool") {
    // Elementor retains the old standalone pool offer in an all-device
    // hidden template. It must not refresh either public access or closure.
    $(".elementor-hidden-desktop.elementor-hidden-tablet.elementor-hidden-mobile,[hidden],[aria-hidden=true i],[inert],template,noscript").remove();
  }
  const text = normal($("main").text() || $("body").text());
  if (venue.requiredText && !text.includes(venue.requiredText)) throw new Error("Unrecognized public admission page");
  if (venue.summerHoursPattern) {
    const [, hoursText, lastDay] = text.match(new RegExp(venue.summerHoursPattern, "iu")) ?? [];
    const interval = hoursText && clockRanges(eslovClock(hoursText.replace(/([.:]\d{2}\s*[-–]\s*\d{1,2})-(\d{2})$/u, "$1:$2")))?.[0];
    if (!interval) throw new Error("Missing published summer hours");
    const timeLabel = number => String(Math.floor(number / 60)).padStart(2, "0") + ":" + String(number % 60).padStart(2, "0");
    const publishedHours = `${timeLabel(interval.start)}–${timeLabel(interval.end)}`;
    const visit = { ...venue.visit, notes: [
      lastDay ? `Publicerade sommartider: ${publishedHours} till och med ${lastDay}. Kontrollera säsongsdatumen före besöket.`
        : `Sommarens ordinarie öppettider är ${publishedHours}. Kontrollera säsongsdatumen före besöket.`,
      ...(venue.visit?.notes ?? []),
    ] };
    if (venue.outdoorSummerOnly) return { visit };
    const year = Number(today.slice(0, 4));
    if (today < year + "-05-01") return { visit, closure: { from: year + "-01-01", to: year + "-04-30", text: "Stängt för säsongen", url: source.url } };
    if (today > year + "-09-30") return { visit, closure: { from: year + "-10-01", to: year + 1 + "-04-30", text: "Stängt för säsongen", url: source.url } };
    return { visit };
  }
  if (venue.format === "summer" && /öppnar i juni och stänger i augusti|öppet under sommaren mellan juni och augusti|öppet under juni\s*[-–]\s*augusti|öppet årligen sommartid från början av juni och fram till skolstarten i augusti|utomhuspool på Kraja Camping.{0,240}Vintertid finns även en simhall/iu.test(text)) {
    const year = Number(today.slice(0, 4));
    if (today < year + "-06-01") return { closure: { from: year + "-01-01", to: year + "-05-31", text: "Stängt för säsongen", url: source.url } };
    if (today > year + "-08-31") return { closure: { from: year + "-09-01", to: year + 1 + "-05-31", text: "Stängt för säsongen", url: source.url } };
  }
  const closureText = venue.closedSelector ? normal($(venue.closedSelector).first().text()) : text;
  if (venue.closedMonthsPattern) {
    const period = closureText.match(new RegExp(venue.closedMonthsPattern, "iu"));
    if (period) {
      const [, firstMonth, lastMonth, year] = period;
      const from = dateOf("1 " + firstMonth, today, year);
      const lastMonthStart = dateOf("1 " + lastMonth, today, year);
      if (!from || !lastMonthStart || lastMonthStart < from) throw new Error("Invalid published closure months");
      const nextMonthStart = new Date(Date.UTC(Number(year), Number(lastMonthStart.slice(5, 7)), 1)).toISOString().slice(0, 10);
      const to = addDays(nextMonthStart, -1);
      if (today <= to) return { closure: { from, to, text: venue.closureText, url: source.url } };
    }
  }
  if (venue.closedPattern && new RegExp(venue.closedPattern, "iu").test(closureText)) {
    if (venue.closureNotice) return { notices: [{ text: venue.closureNotice, url: source.url, ongoing: true }] };
    return { closure: { text: venue.closureText ?? "Stängt för säsongen", url: source.url } };
  }
  if (venue.closedOnDatePattern) {
    const date = closureText.match(new RegExp(venue.closedOnDatePattern, "iu"))?.[1];
    if (date && dateOf(date, today) === today) {
      return { closure: { from: today, to: today, text: "Stängt", url: source.url } };
    }
  }
  if (venue.seasonPattern) {
    const season = text.match(new RegExp(venue.seasonPattern, "iu"));
    if (!season) throw new Error("No published outdoor season found");
    const currentYear = Number(today.slice(0, 4));
    const year = Number((season.groups ? season.groups.year : season[3]) ?? currentYear);
    const opens = dateOf(season[1], today, year);
    const closes = dateOf(season[2], today, year);
    if (!opens || !closes || opens > closes) throw new Error("Invalid outdoor season dates");
    const closure = today < opens
      ? { from: year > currentYear ? today : `${year}-01-01`, to: addDays(opens, -1), text: "Stängt för säsongen", url: source.url }
      : undefined;
    if (today > closes && currentYear === year) return { closure: { from: addDays(closes, 1), to: `${year}-12-31`, text: "Stängt för säsongen", url: source.url } };
    if (season.groups?.dailyHours && today <= closes) {
      const intervals = clockRanges(season.groups.dailyHours);
      if (!intervals?.length) throw new Error("Missing published daily swimming hours");
      const week = Array.from({ length: 7 }, () => intervals);
      const hours = venue.groups.map(group => ({ ...makeGroup(group, week, source), validFrom: opens, validTo: closes }));
      return closure ? { closure, hours } : { hours };
    }
    if (closure) return { closure };
  }
  const reservation = venue.reservationEvidence;
  if (reservation) {
    const rule = new RegExp(reservation.pattern, "iu");
    if (!lines($, $(reservation.selector)).some(line => rule.test(line))) return {};
    const url = reservation.url ?? source.url;
    const linked = !reservation.url || $("a[href]").toArray().some(node => {
      const href = $(node).attr("href");
      return URL.canParse(href, source.url) && new URL(href, source.url).href === url;
    });
    return {
      reservationOnly: true,
      booking: linked ? [{ title: reservation.title, url }] : [],
      bookingSource: { ...source },
    };
  }
  return {};
}

function parseSatraBrunnSwim($, venue, source) {
  const title = heading($, "^Allmänbad i Pool & Bubbelpool$");
  const rows = lines($, title.nextUntil("h1,h2,h3,h4", "p"))
    .map(row => row.replace(/\s*&\s*/gu, " och "));
  const week = parseWeek(rows);
  if (!week.some(day => day?.length)) throw new Error("Missing Sätra Brunn public swimming hours");
  return { hours: [makeGroup(venue.groups[0], week.map(day => day ?? []), source)] };
}

function completeSpaWeek(venue, source, rows, spec = venue.groups[0]) {
  const week = parseWeek(rows);
  if (week.some(day => day === null) || !week.some(day => day.length)) {
    throw new Error("Missing public swimming hours for " + venue.name);
  }
  return makeGroup(spec, week, source);
}

const kostaDaySpaPage = "https://kostabodaarthotel.se/dagsspa/";
const kostaBookingChannel = "https://online.bookvisit.com/extras?channelId=22893edf-14af-413c-93e4-debe5fa01b80";
const kostaHeldagProduct = "https://online.bookvisit.com/extras/c922ad67-daef-48fc-852e-c12e8ffe7015?channelid=22893edf-14af-413c-93e4-debe5fa01b80";

function hasKostaFullDayBooking($, venue, source, channel) {
  const oneText = (page, selector, text) => page(selector).length === 1 && normal(page(selector).text()) === text;
  const kostaName = "Kosta Boda Art Hotel";
  if (source.url !== kostaDaySpaPage || venue.hoursCalendarUrl !== kostaBookingChannel || !channel ||
    $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== kostaDaySpaPage ||
    !oneText($, "main h1", "Dagspa i Småland på " + kostaName)) return false;
  const onlineBooking = $("main a[href]").filter((_, node) => normal($(node).text()) === "Boka dagsspa online");
  if (onlineBooking.length !== 1 || onlineBooking.attr("href") !== kostaBookingChannel ||
    !["Boka servicetjänster", "Upplevelse utan övernattning"].some(name =>
      oneText(channel, "title", name + " – " + kostaName))) return false;
  const canonical = channel("link[rel=canonical]");
  if (canonical.length && (canonical.length !== 1 || canonical.attr("href") !== kostaBookingChannel)) return false;
  const businesses = channel("script[type='application/ld+json']").toArray().flatMap(node => {
    try {
      const data = JSON.parse(channel(node).text());
      return data?.["@type"] === "LodgingBusiness" ? [data] : [];
    } catch { return []; }
  });
  if (businesses.length !== 1 || businesses[0].name !== kostaName ||
    businesses[0].url !== "https://online.bookvisit.com/extras") return false;
  const offer = channel('main#outer_div [role=listitem] a[href], main div#outer_div #main_content_container [role=list] [role=listitem] a[href]').filter((_, node) => {
    const link = channel(node);
    const title = link.find("h2,h3,h4");
    return title.length === 1 && normal(title.text()) === "Dagspa heldag" &&
      shownBookVisitNode(channel, link, true);
  });
  const href = offer.attr("href");
  return offer.length === 1 && URL.canParse(href, kostaBookingChannel) &&
    new URL(href, kostaBookingChannel).href === kostaHeldagProduct;
}

export const martenslundPensionerId = "piggelins-martenslund";
const martenslundPensionerUrl = "https://www.piggelins.se/bad-for-pensionarer/";
const pensionerLabel = "Pensionärsbad";
const pensionerAudience = "Endast pensionärer bosatta i Lunds kommun.";
const pensionerNotice = "Operatören uppger att pensionärsbadet är julstängt men anger inget bekräftat återöppningsdatum.";

const pensionerInterval = interval => ({ ...interval, restricted: true, note: pensionerAudience });

export function removeObsoleteMartenslundHours(fallback) {
  if (!fallback) return fallback;
  const [section] = fallback.sections;
  if (section.id !== martenslundPensionerId || section.sources.hours.url !== martenslundPensionerUrl) return fallback;
  const legacy = intervals => (intervals ?? []).some(interval => !interval.restricted || interval.publicBookable);
  const old = group => group.kind === "swim" && group.label === pensionerLabel;
  const hours = section.hours.filter(group => !old(group) || !group.week.some(legacy));
  const exceptions = section.exceptions.filter(item => !old(item) || !legacy(item.intervals));
  if (hours.length === section.hours.length && exceptions.length === section.exceptions.length) return fallback;
  return { ...fallback, sections: [{ ...section, hours, exceptions,
    sources: hours.length ? section.sources : { ...section.sources, hours: { ...section.sources.hours, checkedAt: "" } },
  }] };
}

function parseSpaDayHours($, venue, source, today, accessPage) {
  const edition = spaEdition($, venue, source, today, accessPage);
  if (edition) return edition;
  if (venue.id === "kosta-boda-art-hotel-spa" && venue.spaDayHours.publicBooking &&
    !hasKostaFullDayBooking($, venue, source, accessPage)) {
    throw new Error("Missing Kosta Boda full-day public booking offer");
  }
  const { selector, week: regularWeek, dated = [], seasons, match, walkInPattern, holidayCap, reviewedThrough, additionalProgramme } = venue.spaDayHours;
  const martenslund = venue.id === martenslundPensionerId;
  if (reviewedThrough && today > reviewedThrough) return {};
  if (martenslund) {
    const visibleParagraphs = $("p").filter((_, node) => !$(node).closest(bookingHidden).length);
    const rows = lines($, visibleParagraphs);
    const audience = /^För dig som är pensionär boende i Lunds kommun finns det möjlighet att bada i vår varmvattenbassäng på Mårtenslunds äldreboende[.]$/iu;
    if (source.url !== martenslundPensionerUrl || $('link[rel="canonical"]').attr("href") !== martenslundPensionerUrl ||
        normal($("h1").first().text()) !== "Bad för pensionärer i Lund" || !rows.some(row => audience.test(row)) ||
        venue.groups.length !== 1 || venue.groups[0].label !== pensionerLabel || venue.groups[0].kind !== "swim") {
      throw new Error("Missing exact Mårtenslund pensioner swimming evidence");
    }
    if (rows.some(row => /^Badet har nu julstängt\b/iu.test(row))) {
      return { notices: [{ text: pensionerNotice, url: source.url }] };
    }
  }
  const vimmerby = venue.id === "vimmerby-stadshotell-spa";
  const region = vimmerby ? $(selector).filter((_, node) => !$(node).closest(bookingHidden).length) : $(selector);
  if (vimmerby && (region.length !== 2 || region.first().next()[0] !== region.last()[0] ||
      !/Vimmerby Stadshotell Spa$/iu.test(normal($("title").text())))) {
    throw new Error("Missing unique Vimmerby day-spa timetable");
  }
  const visible = vimmerby || venue.id === "kosta-boda-art-hotel-spa"
    ? region.clone().find(vimmerby ? bookingHidden : "script,style,template,noscript,[hidden],[aria-hidden=true i]").remove().end() : region;
  const rows = lines($, visible);
  const text = rows.join("\n");
  if (match && !text.includes(match)) {
    throw new Error("Unrecognized published spa timetable for " + venue.name);
  }
  const readRanges = range => clockRanges(fullClock(range.replace(/\s+till\s+/giu, "–")
    .replace(/([–-]\s*)00([.:])00(?![\d.:])/gu, (_match, dash, sep) => `${dash}24${sep}00`)));
  const spec = venue.groups[0];
  const readWeek = (rules, published, closedUnlistedDays, programme = spec) => {
    const week = closedUnlistedDays ? weekdays.map(() => []) : emptyWeek();
    for (const { from, to, pattern } of rules ?? []) {
      const match = published.match(new RegExp(pattern, "imu"));
      if (!match) throw new Error("Missing published spa opening hours for " + venue.name);
      const windows = match.slice(1).flatMap(range => readRanges(range) ?? []);
      if (!windows.length && !/^stängt$/iu.test(match[1])) {
        throw new Error("Invalid published spa hours for " + venue.name);
      }
      for (let day = from; day <= to; day++) week[day] = windows;
    }
    return makeGroup(programme, week, source);
  };
  let hours;
  if (seasons) {
    const weekStart = addDays(today, -weekday(today));
    // Warmbadhuset publishes one evergreen annual programme, not an edition tied to Monday.
    const seasonAnchor = venue.id === "warmbadhuset-vastervik" ? today : weekStart;
    const year = Number(seasonAnchor.slice(0, 4));
    const headings = seasons.map(season => ({ ...season, index: rows.findIndex(row => row.includes(season.heading)) }))
      .filter(season => season.index >= 0).sort((a, b) => a.index - b.index);
    hours = headings.flatMap(({ from, to, week, index, closedUnlistedDays }, position) => {
      const endYearOffset = Number(to < from);
      const { validFrom, validTo } = [year - 1, year, year + 1]
        .map(startYear => ({ validFrom: `${startYear}-${from}`, validTo: `${startYear + endYearOffset}-${to}` }))
        .find(period => period.validTo >= seasonAnchor);
      if (reviewedThrough && validTo > reviewedThrough) return [];
      const published = rows.slice(index + 1, headings[position + 1]?.index).join("\n");
      return [{ ...readWeek(week, published, closedUnlistedDays), validFrom, validTo }];
    }).sort((a, b) => a.validFrom.localeCompare(b.validFrom));
    if (!hours.some(group => group.validFrom <= today && today <= group.validTo)) {
      throw new Error("Unrecognized published spa timetable for " + venue.name);
    }
  } else hours = [readWeek(regularWeek, text)];
  if (additionalProgramme) {
    hours.push(readWeek(additionalProgramme.week, text, false, { ...spec, label: additionalProgramme.label }));
  }
  const exceptions = [];
  for (const { from, to, pattern } of dated) {
    if (to < today) continue;
    const match = text.match(new RegExp(pattern, "imu"));
    const intervals = match && readRanges(match[1]);
    if (reviewedThrough && !intervals) throw new Error("Missing reviewed spa exception on " + from);
    if (intervals) exceptions.push({ from, to, label: spec.label, kind: spec.kind, intervals });
  }
  if (venue.id === "nynas-havsbad-spa" && today <= "2027-04-11") {
    // The operator's December edition specifies these Sundays but does
    // not print a year. They align with 2027, never a rolling season rule.
    const url = "https://nynashavsbad.se/sv/oppettider";
    const title = $("main h4").filter((_, x) => normal($(x).text()) === "ÖPPETTIDER");
    const seasonalSunday = /^Perioden 17 januari\s*[-–]\s*11 april stänger Receptionen och Havsbadet 16 på söndagar och restaurangen stänger kl 12 på söndagen[.]$/u;
    if (source.url !== url || $('link[rel="canonical"]').attr("href") !== url || title.length !== 1 ||
        lines($, $("main .cms-text-content > p")).filter(row => seasonalSunday.test(row)).length !== 1) {
      throw new Error("Missing the reviewed Nynäs Havsbad Sunday edition");
    }
    const sunday = hours[0].week[6];
    if (sunday?.length !== 1 || sunday[0].start >= 960) throw new Error("Unrecognized Nynäs Havsbad Sunday hours");
    for (let date = "2027-01-17"; date <= "2027-04-11"; date = addDays(date, 7)) {
      if (date >= today) addOverride(exceptions, hours[0], date, [{ ...sunday[0], end: Math.min(sunday[0].end, 960) }]);
    }
  }
  const proof = venue.spaDayHours.publicBookingProof;
  if (proof && (!accessPage || accessPage("link[rel=canonical]").attr("href") !== venue.hoursCalendarUrl ||
    !lines(accessPage, accessPage(proof.selector)).some(row => row.includes(proof.marker)))) {
    throw new Error("Missing independent public day-spa admission for " + venue.name);
  }
  const policy = accessPage ?? $;
  const reservationOnly = walkInPattern ? !new RegExp(walkInPattern, "iu").test(normal(policy("body").text())) : undefined;
  const holidayClosing = holidayCap && lines($, $(holidayCap.selector)).join(" ").match(new RegExp(holidayCap.pattern, "iu"))?.[1];
  const cap = holidayClosing && readRanges("00:00–" + holidayClosing)?.[0]?.end;
  const holidays = cap ? holidayCap.names.map(name => ({ name, kind: "cap", end: cap })) : [];
  if (venue.spaDayHours.publicBooking) {
    if (!venue.reservationOnly || walkInPattern || !match) throw new Error("Missing guarded public booking policy");
    const booked = intervals => intervals?.map(interval => ({ ...interval, restricted: true, publicBookable: true })) ?? null;
    for (const group of hours) {
      group.week = group.week.map(booked);
      if (venue.id === "smadalaro-gard-spa") {
        if (group.week.some((day, weekday) => day?.length !== (weekday === 5 ? 1 : 4) ||
          day.some((slot, i) => slot.end - slot.start !== 180 || i > 0 && day[i - 1].end > slot.start))) {
          throw new Error("Unrecognized Smådalarö public spa slots");
        }
        group.weeklyBookingSlots = true;
      }
    }
    for (const exception of exceptions) exception.intervals = booked(exception.intervals);
  }
  if (martenslund) {
    for (const group of hours) group.week = group.week.map(day => day?.map(pensionerInterval) ?? null);
    for (const item of exceptions) item.intervals = item.intervals.map(pensionerInterval);
  }
  return { hours, exceptions, holidays, reservationOnly };
}

function parseMoraHotelSpa($, venue, source) {
  const details = lines($, heading($, "^Information om vår spaavdelning$").nextUntil("h1,h2,h3,h4", "p"));
  const line = details.find(row => /Spat är öppet dagligen kl\./iu.test(row));
  const interval = line && /Spat är öppet dagligen kl\.\s*(\d{1,2}[.:]\d{2})\s+till\s+(\d{1,2}[.:]\d{2})/iu.exec(line);
  if (!interval || !details.some(row => /förbokning av spa är inte möjlig/iu.test(row))) {
    throw new Error("Missing Mora Hotel drop-in spa timetable");
  }
  return { hours: [completeSpaWeek(venue, source, ["Måndag–söndag " + interval[1] + "–" + interval[2]])] };
}

function parseHallstabergetSpa($, venue, source) {
  const details = lines($, $(".jet-toggle__content-inner p"));
  const interval = details.map(row => /^Öppettider,? Spa:\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})\s+alla dagar året om\b/iu.exec(row)).find(Boolean);
  if (!interval || !details.some(row => /^Entré till spa\b/iu.test(row)) ||
    !details.some(row => /^Fredagar: i mån av plats[.!]?$/iu.test(row))) {
    throw new Error("Missing Hallstaberget spa hours or day-entry terms");
  }
  return { hours: [completeSpaWeek(venue, source, ["Måndag–söndag " + interval[1]])] };
}

function parseStrawberrySpaHours($, venue, source) {
  const items = heading($, "^Öppettider$").parent().next("ul.facility-list").children("li");
  const rows = items.toArray().map(item => {
    const fields = $(item).children("p").clone();
    fields.find('[aria-hidden="true"]').remove();
    return lines($, fields).join(" ");
  });
  return { hours: [completeSpaWeek(venue, source, rows)] };
}

function parseArlandaPool($, venue, source) {
  if (!lines($, $("main p")).some(row => /utomhuspoolen och relaxen.{0,180}träningskort för en dag/iu.test(row))) {
    throw new Error("Missing Arlanda pool day pass");
  }
  return parseStrawberrySpaHours($, venue, source);
}

function parseElementsSundsvall($, venue, source, _today, faq) {
  if (!faq || !lines(faq, faq("main p")).some(row => /Vi tar drop in i mån av plats/iu.test(row))) {
    throw new Error("Missing Elements Sundsvall drop-in terms");
  }
  return parseStrawberrySpaHours($, venue, source);
}

function parseSanktJorgenPoolClub($, venue, source, today) {
  const title = $("main h2,main h3,main h4").filter((_, node) => /^Spa & Pool Club$/iu.test(normal($(node).text())));
  if (title.length !== 1) throw new Error("Missing unique Sankt Jörgen Spa & Pool Club card");
  const rows = lines($, title.nextUntil("h1,h2,h3,h4", "p"));
  const span = "(\\d{1,2}[.:]\\d{2}\\s*[-–]\\s*\\d{1,2}[.:]\\d{2})";
  const named = [
    ["Måndag-torsdag", "mån\\s*[-–]\\s*tors"],
    ["Fredag", "fre"],
    ["Lördag", "lör"],
    ["Söndag", "sön och röda dagar"],
  ];
  const weeklyRows = named.map(([label, pattern]) => {
    const matches = rows.map(row => row.match(new RegExp("^" + pattern + ":\\s*" + span + "$", "iu"))).filter(Boolean);
    if (matches.length !== 1) throw new Error("Missing unique Sankt Jörgen Pool Club hours for " + label);
    return label + " " + matches[0][1];
  });
  const group = completeSpaWeek(venue, source, weeklyRows);
  const exceptions = [];
  const year = Number(today.slice(0, 4));
  for (const edition of [year, year + 1]) {
    const calendar = holidayDates(edition);
    // These are dates of a recurring, explicitly published red-day rule,
    // not the neighbouring gym's one-off Christmas timetable.
    for (const name of publicHolidays) {
      const date = calendar[name];
      if (date >= today) addOverride(exceptions, group, date, group.week[6]);
    }
  }
  return { hours: [group], exceptions };
}

function parseVanaSpa($, venue, source, today, _supportingPage, previousSection) {
  if (venue.id === "vana-spa-vasastan") {
    const titles = $("main p strong,main p b").filter((_, node) => /^Öppettider Spa$/iu.test(normal($(node).text())));
    if (titles.length !== 1) throw new Error("Missing Vana Spa opening hours scoped uniquely to Vasastan");
    const text = lines($, titles.closest("p")).join(" ").split(/Öppettider Gym/iu)[0].replace(/[,\s]+$/u, "");
    const clocks = text.match(/^Öppettider Spa[,]?\s*Måndag\s*[-–]\s*fredag\s*:?\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})\s*,?\s*Lördag\s*[-–]\s*söndag\s*:?\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})$/iu);
    if (!clocks) throw new Error("Unrecognized Vana Spa Vasastan spa opening hours");
    return { hours: [completeSpaWeek(venue, source, ["Måndag-fredag " + clocks[1], "Lördag-söndag " + clocks[2]])] };
  }
  const scope = $("main").length ? $("main") : $("body");
  const title = heading($, "^Öppettider$");
  let block;
  if (title.length) {
    block = lines($, title.nextUntil("h1,h2,h3,h4,h5,h6"));
  } else {
    // Vasastan publishes the spa hours inline ("Öppettider Spa, Måndag-fredag ...")
    // instead of under an Öppettider heading.
    const spa = scope.find("p,li").toArray()
      .map(node => normal($(node).text()))
      .find(text => /Öppettider Spa/iu.test(text));
    if (!spa) throw new Error("Missing Vana Spa opening hours for " + venue.name);
    block = [spa.slice(spa.search(/Öppettider Spa/iu) + "Öppettider Spa".length)];
  }
  // The gym hours follow the spa hours on the same page (Vasastan: same
  // paragraph; Borlänge: a later "Öppettider gym" section). Cut there.
  const text = block.join("\n").split(/Öppettider Gym/iu)[0];
  const segments = text.split("\n").flatMap(line =>
    // Split a comma-separated line at weekday boundaries, but never inside
    // a weekday list ("Måndag, tisdag: 09.00-21.30" stays one line: the
    // weekday there is followed by a comma or a colon, not a range dash
    // or a time).
    line.split(/,\s*(?=(?:måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag)(?:\s*[-–]|\s+\d))/iu));
  // Ranges past midnight (Snäckviken Fri 13.00-01.00, Sat 10.00-01.00) are
  // split at 24:00, with the spill carried to the next day.
  const overnight = [];
  const rewritten = segments.map(segment => {
    const prefix = segment.match(/^(.*?)(?=\d{1,2}[.:]\d{2})/u)?.[1] ?? "";
    const last = [...prefix.toLowerCase().matchAll(/måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag/gu)]
      .map(match => weekdays.indexOf(match[0])).at(-1);
    if (last === undefined) return segment;
    return segment.replace(/(\d{1,2}[.:]\d{2})\s*[-–]\s*(\d{1,2}[.:]\d{2})/gu, (match, start, end) => {
      if (minutes(...start.split(/[.:]/u)) < minutes(...end.split(/[.:]/u))) return match;
      overnight.push(weekdays[(last + 1) % 7] + ": 00.00-" + end);
      return start + "-24.00";
    });
  });
  const week = parseWeek([...rewritten, ...overnight]).map(day => day ?? []);
  if (!week.some(day => day.length)) throw new Error("Missing Vana Spa opening hours for " + venue.name);
  const group = makeGroup(venue.groups[0],
    week.map(day => [...day].sort((a, b) => a.start - b.start)), source);
  const exceptions = [];
  for (const rule of venue.vanaSpaExceptions ?? []) {
    if (rule.to < today) continue;
    const published = rule.unconfirmedIfMissing ? text.split(/Avvikande öppettider/iu)[1] ?? "" : text;
    const match = published.match(new RegExp(rule.pattern, "imu"));
    if (!match && rule.unconfirmedIfMissing) {
      const prior = previousSection?.sources?.hours?.url === source.url &&
        previousSection.exceptions.some(item => item.from === rule.from && item.to === rule.to &&
          item.kind === group.kind && item.label === group.label && Array.isArray(item.intervals));
      // In the corrected Eskilstuna notice the previously isolated 31/1
      // window is explicitly published as 31/12. Retire that particular
      // January claim only on a complete replacement notice. Keep the
      // disputed January date unknown until it is independently confirmed.
      const corrected = venue.id === "vana-spa-eskilstuna" && rule.from === "2027-01-31" &&
        previousSection?.exceptions.some(item => item.from === rule.from &&
          item.intervals?.length === 1 && item.intervals[0].start === 540 && item.intervals[0].end === 1290) &&
        lines($, $("main #spaSectionFour p:contains('Avvikande öppettider')").filter((_, node) =>
          !$(node).closest(bookingHidden).length).clone().find(bookingHidden).remove().end()).join("|") ===
          "Avvikande öppettider|23/12: 09.00-19.00|24/12: 09.00-14.00|25/12: 11.30-21.30|31/12: 09.00-21.30|1/1: Stängt";
      if (prior && !corrected) throw new Error("Missing previously confirmed Vana Spa exception for " + venue.name + " on " + rule.from);
      exceptions.push({ from: rule.from, to: rule.to, label: group.label, kind: group.kind, unconfirmed: true });
      continue;
    }
    if (!match) throw new Error("Missing reviewed Vana Spa exception for " + venue.name + " on " + rule.from);
    const intervals = match[1] ? clockRanges(match[1]) : [];
    if (intervals === null) throw new Error("Invalid reviewed Vana Spa exception for " + venue.name + " on " + rule.from);
    for (let date = rule.from; date <= rule.to; date = addDays(date, 1)) addOverride(exceptions, group, date, intervals);
  }
// NOTE (2026-12-11, decided): the seed keeps reservationOnly for these
  // bookable day spas, as do the already-wired Sense Spa and Wellbox.
  // Under the new availability logic a reservationOnly section with
  // verified hours counts toward confirmed coverage as "booking" and is
  // never presented as walk-in open, so the flag stays where booking is
  // required (Skellefteå, Eskilstuna, Kiruna, Snäckviken — verified
  // 2026-12-11). It was removed from Vana Spa Vasastan's seed entry
  // because walk-in is possible there; Saltsjöqvarn and Borlänge are
  // unresolved and keep the flag. Vasastan citation (2026-12-11): Elite
  // Palace Hotel page, https://www.elite.se/hotell/stockholm/elite-palace-hotel-stockholm/
  // — "För att besöka Vana Spa rekommenderar vi att man förbokar sitt
  // spabesök eller behandling." (pre-booking recommended, not required),
  // and the spa page invites walk-ins ("Kom förbi för en avkopplande
  // spadag"). No live slot inventory is published on those pages.
  return skellefteaDaySpa($, venue, source, today, previousSection, group, exceptions) ??
    { hours: [borlangeDaySpa($, venue, source, group) ?? kirunaDaySpa($, venue, source, group) ?? group], exceptions };
}

function parseElementsGoteborg($, venue, source, today, faq, prior) {
  if (!faq || !lines(faq, faq("main p")).some(row => /Vi tar emot dropin i mån av plats/iu.test(row))) {
    throw new Error("Missing Elements Göteborg drop-in terms");
  }
  if (venue.requiredText && !normal($("main").text() || $("body").text()).includes(venue.requiredText)) {
    throw new Error("Unrecognized Elements Göteborg visit page");
  }
  const title = heading($, "^Öppettider$");
  const rows = lines($, title.nextUntil("h1,h2,h3,h4", "p"))
    .filter(row => !/^Måndag: Endast på förfrågan$/iu.test(row));
  const week = parseWeek(rows).map(day => day ?? []);
  if (!week.some(day => day.length)) throw new Error("Missing Elements Göteborg spa hours");
  const group = makeGroup(venue.groups[0], week, source);
  const exceptions = [];
  const closureRows = rows.filter(row => /\bStängt \d{1,2}-\d{1,2} \p{L}+/u.test(row));
  const changedRows = rows.filter(row => /^\p{L}+ \d{1,2}\/\d{1,2}:/u.test(row));
  if (closureRows.length || changedRows.length) {
    const metadata = $('meta[property="article:modified_time"]');
    const published = metadata.length === 1 && metadata.attr("content")?.match(/^(20\d{2})-12-(\d{2})T/u);
    if (!published || closureRows.length > 1 || changedRows.length > 1 ||
      $('link[rel="canonical"]').attr("href") !== source.url || source.url !== "https://elementsspa.co/goteborg/besok/" ||
      published[0].slice(0, 10) > today) throw Error("Missing Elements Göteborg holiday edition");
    const closed = closureRows[0]?.match(/^(?:OBS! )?Stängt (\d{1,2})-(\d{1,2}) december[.]?$/u);
    if (closureRows.length) {
      const from = closed && dateOf(closed[1] + "/12", today, published[1]);
      const to = closed && dateOf(closed[2] + "/12", today, published[1]);
      if (!from || !to || from > to || Number(closed[1]) < 20 || Number(closed[2]) - Number(closed[1]) > 7 ||
        Number(closed[1]) < Number(published[2])) throw Error("Invalid Elements Göteborg holiday closure");
      for (let date = from; date <= to; date = addDays(date, 1)) if (date >= today) addOverride(exceptions, group, date, []);
    }
    if (changedRows.length) {
      const altered = changedRows[0].match(/^(\p{L}+) ([1-7])\/1: Öppet (\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})[.]?$/u);
      const date = altered && dateOf(altered[2] + "/1", today, Number(published[1]) + 1);
      const intervals = altered && clockRanges(altered[3]);
      if (!date || !intervals?.length || weekday(date) !== weekdays.indexOf(altered[1].toLowerCase())) {
        throw Error("Invalid Elements Göteborg holiday hours");
      }
      if (date >= today) addOverride(exceptions, group, date, intervals);
    }
  }
  if (prior?.exceptions.some(row => row.from >= today && !exceptions.some(item => item.from === row.from))) {
    throw Error("Missing previously verified Elements Göteborg holiday override");
  }
  // NOTE (2026-12-10, held): the seed keeps reservationOnly for these
  // bookable day spas, as do the already-wired Sense Spa and Wellbox.
  // Dropping the flag is a product decision for Joakim; flip it by
  // removing reservationOnly from the seed entries and returning
  // reservationOnly: false here.
  return { hours: [group], exceptions };
}

function parseHotelSkansenSpa($, venue, source, today, _special, prior) {
  const areas = [
    { title: "^SPA$", text: /^Externa gäster i mån av plats\s*(.+)$/iu },
    { title: "^ROOFTOP$", text: /^Externa gäster\s+måndag\s*[-–]\s*söndag\s+från\s+(.+?)\s+i mån av plats\b/iu },
  ];
  const hours = areas.map(({ title, text }, index) => {
    const regular = heading($, title).nextUntil("h1,h2,h3,h4", "p");
    const rows = index === 0 ? regular.filter((_, node) => /^NEDRE SPA\b/iu.test(normal($(node).text()))) : regular;
    const time = lines($, rows).map(row => text.exec(row)).find(Boolean)?.[1];
    if (!time) throw new Error("Missing Hotel Skansen external admission hours for " + venue.groups[index].label);
    return completeSpaWeek(venue, source, ["Måndag–söndag " + time], venue.groups[index]);
  });
  // Bind the holiday announcement to each pool, not the property's other schedules.
  const scopes = areas.map(({ title }) => lines($, heading($, title).nextUntil("h1,h2,h3,h4", "p")).join(" "));
  const seasonal = scopes.some(scope => /\ben liten paus före jul\b/iu.test(scope));
  if (seasonal) {
    const edition = $('meta[property="article:modified_time"]');
    const shown = edition.length === 1 && edition.attr("content")?.match(/^(20\d{2})-12-(\d{2})T/u);
    const time = String.raw`(\d{1,2}[.:]\d{2})`;
    const readArea = (scope, label) => {
      const match = scope.match(new RegExp("\\b" + label + " stänger (\\d{1,2}) december(?: kl\\.?)?\\s+" + time +
        " och öppnar igen (\\d{1,2}) december(?: kl\\.?)?\\s+" + time + "\\b", "iu"));
      const headingDates = scope.match(/\bEn liten paus före jul (\d{1,2})[–-](\d{1,2}) december\b/iu);
      if (!match || !headingDates || !shown || headingDates[1] !== match[1] ||
        Number(headingDates[2]) !== Number(match[3]) - 1 ||
        Number(shown[2]) >= Number(match[3]) || Number(match[1]) >= Number(match[3]) - 1) return;
      const from = dateOf(match[1] + "/12", today, shown[1]), to = dateOf(match[3] + "/12", today, shown[1]);
      if (!from || !to || ![match[2], match[4]].every(value => /^(?:[01]?\d|2[0-3])[.:][0-5]\d$/u.test(value))) return;
      return { from, to, shut: match[2].replace(".", ":"), reopen: match[4].replace(".", ":") };
    };
    const lower = readArea(scopes[0], "Spa"), rooftop = readArea(scopes[1], "Rooftop");
    if (!lower || !rooftop || ["from", "to", "shut", "reopen"].some(key => lower[key] !== rooftop[key])) {
      throw new Error("Missing or conflicting Hotel Skansen spa closure dates");
    }
    const { from, to, shut, reopen } = lower;
    if (to < today) return { hours, exceptions: [] };
    // The operator announces exact boundaries for both public spa areas.
    // Intersect these with the separately published external-guest timetable.
    // This does not certify capacity or any of the hotel's later hours.
    const minute = value => minutes(...value.split(":"));
    const only = (group, date, floor, ceiling) => (group.week[weekday(date)] ?? [])
      .map(window => ({ ...window, start: Math.max(window.start, floor), end: Math.min(window.end, ceiling) }))
      .filter(window => window.start < window.end);
    const exceptions = hours.flatMap(group => [
      { from, to: from, label: group.label, kind: group.kind, intervals: only(group, from, 0, minute(shut)) },
      { from: addDays(from, 1), to: addDays(to, -1), label: group.label, kind: group.kind, intervals: [] },
      { from: to, to, label: group.label, kind: group.kind, intervals: only(group, to, minute(reopen), 1440) },
    ]);
    const day = date => Number(date.slice(-2));
    return { hours, exceptions, notices: [{ from, to, url: source.url,
      text: "Juluppehåll för nedre spa och rooftop: stänger " + day(from) + " december kl. " + shut +
        ", öppnar igen " + day(to) + " december kl. " + reopen + "." }] };
  }
  if (prior?.notices?.some(notice => notice.to >= today && notice.url === source.url &&
    notice.text.startsWith("Juluppehåll för nedre spa och rooftop:"))) {
    throw new Error("Could not reverify Hotel Skansen’s published spa closure");
  }
  const closure = lines($, $("main p")).map(row => row.match(
    /Hotellet stänger efter utcheckning den (\d{1,2} december),? och öppnar igen till lunch den (\d{1,2} december) (20\d{2})\./iu)).find(Boolean);
  const exceptions = [];
  if (closure) {
    const from = dateOf(closure[1], today, closure[3]), to = dateOf(closure[2], today, closure[3]);
    if (!from || !to || addDays(from, 1) >= to) throw new Error("Invalid Hotel Skansen Christmas closure");
    exceptions.push({ from, to: from, kind: "swim", unconfirmed: true },
      { from: addDays(from, 1), to: addDays(to, -1), kind: "swim", intervals: [] },
      { from: to, to, kind: "swim", unconfirmed: true });
  }
  return { hours, exceptions };
}

function parseElementsUmea($, venue, source) {
  const title = heading($, "^Öppettider$");
  const regular = title.next("p");
  if (normal(regular.children("strong").first().text()).toLowerCase() !== "ordinarie öppettider" ||
    !lines($, $("main p")).some(row => /vi tar drop in i mån av plats/iu.test(row))) {
    throw new Error("Missing Elements Umeå spa hours or drop-in terms");
  }
  return { hours: [completeSpaWeek(venue, source, lines($, regular))] };
}

function spaChristmasHours($, rows, group, today) {
  const edition = $('meta[property="article:modified_time"]').attr("content")?.match(/^(20\d{2})-(0[1-9]|1[0-2])-\d\d/u);
  if (!edition) throw new Error("Missing date for the published spa holiday timetable");
  const year = Number(edition[1]) - Number(edition[2] === "01");
  const dayHours = new Map(), spill = new Map();
  for (const row of rows) {
    const dated = row.match(/^(\d{1,2})\/(12|1)\s*:\s*(.+)$/u);
    if (!dated) continue;
    const date = dateOf(dated[1] + "/" + dated[2], today, year + Number(dated[2] === "1"));
    if (!date) throw new Error("Invalid date in spa holiday timetable");
    const time = dated[3].match(/^(\d{1,2})[.:](\d\d)\s*[-–—]\s*(\d{1,2})[.:](\d\d)\b/u);
    const start = time && minutes(time[1], time[2]), end = time && minutes(time[3], time[4]);
    if (time && start < 1440 && end < start && end <= 6 * 60) {
      dayHours.set(date, [{ start, end: 1440 }]);
      if (end > 0) spill.set(addDays(date, 1), { start: 0, end });
    } else {
      const intervals = clockRanges(dated[3]);
      if (intervals === null) throw new Error("Invalid spa holiday time on " + date);
      dayHours.set(date, intervals);
    }
  }
  if (!dayHours.size) throw new Error("Missing dated spa holiday hours");
  for (const [date, interval] of spill) {
    const intervals = dayHours.get(date) ?? group.week[weekday(date)];
    dayHours.set(date, [interval, ...intervals]);
  }
  const exceptions = [];
  for (const [date, intervals] of dayHours) addOverride(exceptions, group, date, intervals);
  return exceptions;
}

function parseElementsStockholm($, venue, source, today) {
  const title = heading($, "^Öppettider$");
  if (!/drop in i mån av plats|Har ni drop in tider\?\s*I mån av plats/iu.test(lines($, $("main p")).join(" "))) {
    throw new Error("Missing Elements Stockholm drop-in terms");
  }
  const group = completeSpaWeek(venue, source, lines($, title.next("p")));
  const holiday = title.parent().children("p").filter((_, node) =>
    /^Öppettider jul & nyår:$/iu.test(normal($(node).text()))).first();
  const exceptions = holiday.length ? spaChristmasHours($, lines($, holiday.next("p")), group, today) : [];
  return { hours: [group], exceptions };
}

function parseRonnebyGardenSpa($, venue, source, today) {
  const spa = $(".elementor-widget-container > strong").filter((_, node) => /^Garden Spa$/iu.test(normal($(node).text()))).first();
  const rows = lines($, spa.parent());
  const childTimes = rows.findIndex(row => /^Barntider:/iu.test(row));
  if (childTimes < 0 || !/För ej boende gäster/iu.test($(".elementor-widget-container").text())) {
    throw new Error("Missing Garden Spa public admission hours");
  }
  const regular = rows.slice(0, childTimes).map(row => row.replace(/(?<!\p{L})(mån|tor|fre|lör|sön)(?!\p{L})/giu,
    prefix => weekdays.find(day => day.startsWith(prefix.toLowerCase()))));
  const group = completeSpaWeek(venue, source, regular);
  const holiday = rows.findIndex(row => /^Öppettider i spa under julen:/iu.test(row));
  const exceptions = holiday >= 0 ? spaChristmasHours($, rows.slice(holiday + 1), group, today) : [];
  const booking = rows.map(row =>
    /^Poolen (?:är )?abonnerad (?:på )?tisdagar kl\.?\s*(.*?)\s+(?:(?:mellan|under)\s+)?vecka\s+(\d{1,2})\s*[-–]\s*(\d{1,2})\.?$/iu.exec(row)).find(Boolean);
  if (booking) {
    const year = Number($('meta[property="article:modified_time"]').attr("content")?.slice(0, 4));
    const intervals = clockRanges(booking[1]);
    const first = Number(booking[2]), last = Number(booking[3]);
    if (!year || intervals?.length !== 1 || first < 1 || first > last || last > 53) throw new Error("Invalid Garden Spa pool booking");
    const [{ start, end }] = intervals;
    const publicSwim = poolHoursWithin(group.week[1], [{ start: 0, end: start }, { start: end, end: 1440 }]);
    for (let week = first; week <= last; week++) {
      const date = addDays(isoWeekStart(year, week), 1);
      if (!exceptions.some(override => override.from === date)) addOverride(exceptions, group, date, publicSwim);
    }
  }
  return { hours: [group], exceptions };
}

export { parseSeason, parseSatraBrunnSwim, parseSpaDayHours, parseMoraHotelSpa, parseHallstabergetSpa, parseStrawberrySpaHours, parseArlandaPool, parseElementsSundsvall, parseSanktJorgenPoolClub, parseVanaSpa, parseElementsGoteborg, parseHotelSkansenSpa, parseElementsUmea, parseElementsStockholm, parseRonnebyGardenSpa };
