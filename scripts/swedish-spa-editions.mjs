import { normal } from "./stockholm.mjs";
import { addOverride, bookingHidden, clockRanges, fullClock, lines, makeGroup } from "./swedish-timetable.mjs";

const hidden = bookingHidden + ",[inert],style";
const visible = ($, selector) => $(selector).filter((_, node) => !$(node).closest(hidden).length)
  .clone().find(hidden).remove().end();
function one($, selector, text) {
  const block = visible($, selector);
  return block.length === 1 && normal(block.text()) === text;
}
const current = ($, url) => $ && $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === url;
function span(row, prefix, suffix = "") {
  const range = row?.slice(prefix.length, suffix ? -suffix.length : undefined);
  if (!row?.startsWith(prefix) || !row.endsWith(suffix) ||
      !/^\d\d?(?:[.:]\d\d)?\s*(?:[-–]| till )\s*\d\d?(?:[.:]\d\d)?$/u.test(range)) {
    throw Error("Unexpected spa timetable row for " + prefix);
  }
  return clockRanges(fullClock(range.replace(" till ", "–")));
}
const pass = (row, prefix) => span(row, prefix).map(slot => ({ ...slot, restricted: true, publicBookable: true }));

// Reception and restaurant programmes on this page refer to a past season.
// The operator keeps its current ordinary and holiday spa hours together in
// the spa footer and the corresponding public offer on a second page.
function strana($, venue, source, today, accessPage) {
  const rows = lines($, visible($, venue.spaDayHours.selector));
  if (!rows.some(line => line.startsWith("Jullov"))) return;
  const proof = venue.spaDayHours.publicBookingProof;
  const offer = accessPage && visible(accessPage, proof.selector);
  if (!current($, source.url) || !venue.reservationOnly || !current(accessPage, venue.hoursCalendarUrl) ||
      offer.length !== 1 || !normal(offer.text()).includes(proof.marker) || rows.length !== 9 ||
      rows[0] !== "Spa" || rows[1] !== "Jullov 25 dec–3 jan" || rows[4] !== "Ordinarie tider") {
    throw Error("Unverified Strana holiday or day entrance");
  }
  const workdays = pass(rows[5], "Mån-tor ");
  const group = { ...makeGroup(venue.groups[0], [...Array(4).fill(workdays), pass(rows[6], "Fre "),
    pass(rows[7], "Lör "), pass(rows[8], "Sön ")], source), facilityOnly: true };
  const winter = pass(rows[2], "Alla dagar ");
  const eve = pass(rows[3], "Nyårsafton ");
  // The newer day-spa offer adds a separate evening pass on the first two
  // days of January. The ordinary footer still ends at 18:00; do not extend
  // that programme on general holiday wording or a restaurant timetable.
  const offerPanel = visible(accessPage, "#s27-dagspa .n-h:has(>h2:contains('Tider och priser'))");
  const extraRows = lines(accessPage, offerPanel.find("div[data-t='jul']"));
  const extraPass = one(accessPage, "#s27-dagspa h1", "Dagspa") &&
    one(accessPage, "#s27-dagspa h3:contains('Ocean Dagspa')", "Ocean Dagspa") &&
    visible(accessPage, '#s27-dagspa li:has(>h3:contains("Ocean Dagspa")) > a[href^="https://online.bookvisit.com/extras/7822d54c-e1f0-4a51-b736-48c519c0cdae?"]').length === 1 &&
    offerPanel.length === 1 && extraRows.length === 5 &&
    extraRows[0] === "Till och med 3 januari" &&
    extraRows[1] === "Alla dagar 9–18, 595 kr" &&
    extraRows[2] === "Nyårsafton 9–16, 595 kr" &&
    extraRows[3] === "1 och 2 januari även 17–20" &&
    extraRows[4] === "Från 4 januari" &&
    winter.length === 1 && winter[0].start === 540 && winter[0].end === 1080;
  const extended = extraPass ? [{ ...winter[0], end: 1200,
    note: "Separat kvällspass 17–20 den 1 och 2 januari. Kontrollera lediga tider vid bokning." }] : winter;
  const january = extraPass ? [["2027-01-01", "2027-01-02", extended], ["2027-01-03", "2027-01-03", winter]]
    : [["2027-01-01", "2027-01-03", winter]];
  const exceptions = [];
  for (const [from, to, intervals] of [
    ["2026-12-25", "2026-12-30", winter], ["2026-12-31", "2026-12-31", eve], ...january,
  ]) {
    if (to >= today) exceptions.push({ from, to, intervals, label: group.label, kind: group.kind });
  }
  return { hours: [group], exceptions, bookingSource: { url: venue.hoursCalendarUrl, checkedAt: source.checkedAt } };
}

function orbaden($, venue, source) {
  const url = "https://orbaden.se/spa/dagspa/";
  if (!current($, url)) return;
  const accordion = visible($, "main .wp-block-accordion-item:has(.wp-block-accordion-heading__toggle-title)");
  const panel = accordion.find(".wp-block-accordion-panel");
  const rows = lines($, panel);
  const channel = "https://reservations.bookvisit.com/extras?channelId=b9e2e176-2060-46ab-b339-dc40fc0c67ad&culture=sv-SE";
  if (!venue.reservationOnly || !one($, "main h1", "Dagspa") || accordion.length !== 1 || panel.length !== 1 ||
      normal(accordion.find(".wp-block-accordion-heading__toggle-title").text()) !== "Öppettider" ||
      rows[4] !== "Barntider:" || !rows.includes("Förbokning krävs.") ||
      !visible($, 'main a[href="' + channel + '"]').toArray().some(node => normal($(node).text()) === "Boka här") ||
      !lines($, visible($, "main")).some(line => line.startsWith("När du bokar spaentré ingår alltid tillgång till hela spaavdelningen med pool"))) {
    throw Error("Unverified Orbaden public spa entrance");
  }
  const midweek = pass(rows[1], "Tisdag–torsdag "), weekend = pass(rows[2], "Fredag–lördag ");
  const week = [pass(rows[0], "Måndag "), midweek, midweek, midweek, weekend, weekend, pass(rows[3], "Söndag ")];
  return { hours: [{ ...makeGroup(venue.groups[0], week, source), facilityOnly: true }] };
}

function kloster($, venue, source, today) {
  const region = visible($, venue.spaDayHours.selector);
  const rows = lines($, region);
  if (!rows.some(line => line.includes("31 maj 2027"))) return;
  const revised = rows[11] === "Torsdag 31 december, nyårsafton, har vi öppet 10.00 till 00.00. Dagen är fullbokad, och kvar att boka är midnattsspat 19.00 till 00.00.";
  const old = rows[12] === "1 juni till 5 oktober" && rows[14] === "Konferenser och bokade sällskap";
  if (!current($, source.url) || region.length !== 1 || !one($, "main h1", "Spa i Vadstena vid Vättern") ||
      rows[0] !== "Öppettider" || rows[1] !== "Från 1 januari till 31 maj 2027" ||
      rows[9] !== "Till och med 31 december 2026" ||
      (revised ? rows.length !== 27 || rows[13] !== "1 juni till 29 augusti" ||
        rows[15] !== "30 augusti till 23 september" || rows[18] !== "Från 24 september" ||
        rows[24] !== "Konferenser och bokade sällskap" ||
        rows[25] !== "Kommer ni som konferens eller med ett eget sällskap har vi öppet för er också efter ordinarie stängning. Konferensgäster har vanligtvis spat kl. 17.30 till 19.00, och det är alltid tiden i er bokning som gäller." ||
        rows[26] !== "Har du bokat ett paket står din spatid i bekräftelsen. Vi rekommenderar alltid att du bokar din plats i förväg, eftersom tiden du önskar kan bli fullbokad. Vill du hellre komma spontant erbjuder vi alltid drop-in samma dag, i mån av plats." : !old) ||
      today > (revised ? "2027-12-31" : "2027-10-05")) {
    throw Error("Unrecognized KlosterSPA season");
  }
  const spec = venue.groups[0];
  const season = (validFrom, validTo, week) => ({ ...makeGroup(spec, week, source), validFrom, validTo });
  const holiday = span(rows[revised ? 12 : 11], "Tisdag till torsdag ");
  const midweek = span(rows[3], "Tisdag till torsdag ");
  const december = season("2026-12-28", "2026-12-31", [span(rows[10], "Måndag 28 december har vi öppet ", "."),
    holiday, holiday, holiday, null, null, null]);
  const spring = season("2027-01-01", "2027-05-31", [span(rows[2], "Måndag ", " (ingen lunchservering)"),
    midweek, midweek, midweek, span(rows[4], "Fredag "), span(rows[5], "Lördag "), span(rows[6], "Söndag ")]);
  const summer = season("2027-06-01", revised ? "2027-08-29" : "2027-10-05", Array(7).fill(span(rows[revised ? 14 : 13], "Alla dagar ")));
  const exceptions = [];
  if (revised) {
    // At the time of this operator edition only the separately booked
    // midnight spa remains. Never advertise the full daytime entry.
    addOverride(exceptions, december, "2026-12-31", [
      { start: 1140, end: 1440, restricted: true, publicBookable: true,
        note: "Dagen är fullbokad. Midnattsspa: förboka och kontrollera lediga platser." },
    ]);
  }
  addOverride(exceptions, spring, "2027-01-02", span(rows[7], "Lördag 2 januari har vi öppet ", "."));
  addOverride(exceptions, spring, "2027-01-04", span(rows[8], "Måndag 4 januari har vi öppet ", "."));
  const editions = [december, spring, summer];
  if (revised) {
    editions.push(season("2027-08-30", "2027-09-23", [
      ...Array(4).fill(span(rows[16], "Måndag till torsdag ")), ...Array(3).fill(span(rows[17], "Fredag till söndag ")),
    ]));
    const fallMidweek = span(rows[20], "Tisdag till torsdag ");
    editions.push(season("2027-09-24", "2027-12-31", [
      span(rows[19], "Måndag ", " (ingen lunchservering)"), fallMidweek, fallMidweek, fallMidweek,
      span(rows[21], "Fredag "), span(rows[22], "Lördag "), span(rows[23], "Söndag "),
    ]));
  }
  return { hours: editions.filter(group => group.validTo >= today), datedOnly: true,
    exceptions: exceptions.filter(item => item.to >= today),
    reservationOnly: !rows.some(line => line.includes("erbjuder vi alltid drop-in samma dag, i mån av plats")) };
}

// VIDA's new site separates the booking slots from the building hours.
// Check both and keep the three bookable periods apart. Its holiday card
// publishes opening hours only, so never invent extra start times there.
function vida($, venue, source, today) {
  if (!$("main section").length && !$("link[rel=canonical]").length) return;
  const panel = visible($, 'main section:has(h2:contains("Våra slottider på spa"))');
  const timetable = visible($, 'main h2:contains("Öppettider") + div');
  const offer = lines($, panel);
  const title = "Våra slottider på spa";
  const days = offer.slice(offer.indexOf(title) + 1);
  const summary = lines($, timetable.find("span"));
  if (!current($, source.url) || !one($, "title", "VIDA Spa & Relax | Hotell Södra Berget Sundsvall") ||
      !visible($, 'main a[href="' + venue.booking[0].url + '"]').toArray().some(node => normal($(node).text()).startsWith("Boka VIDA Spa")) ||
      panel.length !== 1 || offer[0] !== "Dagspa" || offer[1] !== "Entrépriser" || !offer.includes(title) ||
      days.length !== 9 || days[0] !== "Måndag – lördag" || days[5] !== "Söndag" ||
      !days[8].startsWith("Spaentré ingår ej i hotellbokning där du endast bokar logi.") ||
      summary[0] !== "Måndag – Torsdag" || summary[2] !== "Fredag – Lördag" || summary[4] !== "Söndag") {
    throw Error("Incomplete VIDA Spa booking programme");
  }
  const later = /^Fredag & lördag till (\d\d\.\d\d)\. På måndagar är barn välkomna under tiderna /u.exec(days[4]);
  const slots = indices => indices.flatMap(i => pass(days[i], ""));
  const weekdays = slots([1, 2, 3]);
  const weekend = slots([1, 2, 3]);
  const sunday = slots([6, 7]);
  const extended = later && span("00.00–" + later[1], "")[0].end;
  if (!extended || extended <= weekend[2].end) throw Error("Missing VIDA Spa weekend slot");
  weekend[2].end = extended;
  for (const [i, parts] of [weekdays, weekend, sunday].entries()) {
    const [opening] = span(summary[i * 2 + 1], "");
    if (parts[0].start !== opening.start || parts.at(-1).end !== opening.end ||
        parts.some((slot, j) => j && slot.start !== parts[j - 1].end)) throw Error("Conflicting VIDA Spa slots");
  }
  const week = [weekdays, weekdays, weekdays, weekdays, weekend, weekend, sunday];
  const group = { ...makeGroup(venue.groups[0], week, source), weeklyBookingSlots: true, facilityOnly: true };
  const exceptions = [];
  if (today >= "2026-12-28" && today <= "2027-01-03") {
    const card = lines($, visible($, 'main section:has(h2:contains("Öppettider jul & nyår"))'));
    const full=summary.slice(6).join("|")==="Nyårsafton 31 december|11.00 – 01.00|Söndag 3 januari|11.00 – 22.00" &&
      card.length===5&&card[2]===summary[6]+summary[7]&&card[3]===summary[8]+summary[9]&&card[4]==="Övriga dagar gäller ordinarie öppettider.";
    // The live owner removes the elapsed NYE entry from both views.
    // Accept only the exact independently visible Sunday override once
    // January 1 has passed; never infer or restamp the omitted NYE event.
    const remaining=today>="2027-01-02"&&summary.slice(6).join("|")==="Söndag 3 januari|11.00 – 22.00" &&
      card.length===4&&card[2]===summary[6]+summary[7]&&card[3]==="Övriga dagar gäller ordinarie öppettider.";
    if(!full&&!remaining)throw Error("Missing VIDA Spa holiday hours");
    const note = "Avvikande öppettider. Kontrollera lediga spapass i bokningen.";
    if(full){
      addOverride(exceptions, group, "2026-12-31", [{ start: 660, end: 1440, restricted: true, publicBookable: true, note }]);
      // The operator's extension does not establish a new 00:00 admission.
      addOverride(exceptions, group, "2027-01-01", [{ start: 0, end: 60, restricted: true, note: "Fortsättning från nyårsafton." }, ...weekend]);
    }
    addOverride(exceptions, group, "2027-01-03", [{ start: 660, end: 1320, restricted: true, publicBookable: true, note }]);
  } else if (summary.length !== 6) {
    throw Error("Unreviewed VIDA Spa special hours");
  }
  return { hours: [group], exceptions, bookingSource: source };
}

// https://jorn.se/wp-json/wp/v2/pages/50 dates this exact board to
// 21 December 2026. Its three holiday overrides are beside the public swim
// programme. The gym on the same page has a separate, year-round timetable.
function jornWinter($, venue, source, today) {
  const page = "https://jorn.se/idrott/";
  if (source.url !== page || !current($, page) || today < "2026-12-21" || today > "2027-01-05") return;
  const section = "main article#post-50 .entry-content .wp-block-column";
  const board = $(section + " > p").filter((_, node) => normal($(node).text()).includes("25/12"));
  if (!board.length) return;
  const intro = board.prev().prev();
  const programme = lines($, board.prev().find("p"));
  const closures = lines($, board);
  if (board.length !== 1 || board.closest(hidden).length || board.prev().closest(hidden).length ||
      board.find(hidden).length || board.prev().find(hidden).length || intro.closest(hidden).length ||
      !normal(intro.text()).startsWith("Jörns bad & sport – en friskvårdsanläggning") ||
      closures.join("|") !== "25/12 stängt|1/1 stängt|5/1 stängt" ||
      programme.join("|") !== "Måndag:|Allmäntbad, kl. 15-19|Vattengympa kl. 18:30|Tisdag:|Vattengympa kl. 9:30|" +
        "Allmäntbad kl. 15-19|Core träning kl. 18.30|Fredag:|Vattengympa kl. 14.00|Allmäntbad kl. 15-19") {
    throw Error("Incomplete Jörn holiday board");
  }
  // The announcement confirms two dates in January, without establishing
  // any new annual opening times. Keep all other January dates unknown.
  const january = today >= "2027-01-01";
  const regular = span(programme[1], "Allmäntbad, kl. ");
  const week = january ? Array(7).fill(null) : [regular, regular, [], [], regular, [], []];
  const group = { ...makeGroup(venue.groups[0], week, source),
    validFrom: january ? "2027-01-01" : "2026-01-01", validTo: january ? "2027-01-05" : "2026-12-31" };
  const exceptions = [];
  for (const date of ["2026-12-25", "2027-01-01", "2027-01-05"]) addOverride(exceptions, group, date, []);
  return { hours: [group], exceptions };
}

export function spaEdition($, venue, source, today, accessPage) {
  if (venue.id === "jorns-badhus") return jornWinter($, venue, source, today);
  if (venue.id === "sodra-berget-vida-spa") return vida($, venue, source, today);
  if (venue.id === "hotel-strana-ocean-spa") return strana($, venue, source, today, accessPage);
  if (venue.id === "orbaden-spa") return orbaden($, venue, source);
  if (venue.id === "vadstena-klosterspa") return kloster($, venue, source, today);
}
