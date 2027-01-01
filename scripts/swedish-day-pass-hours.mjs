import { createHash } from "node:crypto";
import { normal } from "./stockholm.mjs";
import { addDays, weekday } from "../src/availability.ts";
import { bookingHidden, clockRanges, lines } from "./swedish-timetable.mjs";

// A reservation-only venue can advertise a public programme even when its
// remaining inventory is known only to the operator. Qualify the programme
// from the actual day-pass terms. Keep fixed slots separate only where listed.
const hidden = bookingHidden + ",[inert],style,svg,template,footer,nav";
const visible = ($, selector) => $(selector).filter((_, node) => !$(node).closest(hidden).length)
  .clone().find(hidden).remove().end();
const published = ($, selector) => lines($, visible($, selector));
export { visible, published, canonical, only, productRows as bookVisitProductRows };
const only = (nodes, text) => nodes.length === 1 && normal(nodes.text()) === text;
const canonical = ($, url) => $ && $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === url;
const oneLink = (scope, url, title) => only(scope.find('a[href="' + url + '"]'), title);
const has = (rows, ...patterns) => patterns.every(pattern => rows.some(row => pattern.test(row)));
const asBooking = item => item.restricted || item.ticketSalesClosed ? item : { ...item, restricted: true, publicBookable: true };

// BookVisit streams the published list in a React segment. Accept an identified segment only if the page
// contains its matching template and the exact reveal instruction. No JavaScript is executed.
// BookVisit also sends the first reveal immediately after the React
// function's definition. Only these two exact bootstraps have been
// reviewed. Matching arbitrary JavaScript suffixes would also accept a
// commented-out or inactive reveal, so compare the entire prefix.
const revealBootstraps = {
  $RC: "7a3c441a297b4368e7168f53d44323873b11a160d3567f2d4695187785c22646",
  $RS: "ae43f2863da498ae6e297e928af4b7bb581afa935a8f2f3105606210f5e134c0",
};
function revealScript(channel, instruction) {
  return channel("script:not([src])").toArray().some(node => {
    const script = channel(node);
    if (script.attr("type") && script.attr("type") !== "text/javascript") return false;
    const value = script.text().trim();
    if (value === instruction) return true;
    if (value.length > 1024 || !value.endsWith(";" + instruction)) return false;
    return createHash("sha256").update(value.slice(0, -instruction.length)).digest("hex") ===
      revealBootstraps[instruction.slice(0, 3)];
  });
}

export function shownBookVisitNode(channel, link, allowNested = false, depth = 0) {
  if (depth > 5 || link.length !== 1) return false;
  if (link.closest("[aria-hidden=true i],script,template,noscript,[style*='display:none' i],[style*='display: none' i]").length) return false;
  const hidden = link.closest("[hidden]");
  if (!hidden.length) return true;
  const id = hidden.attr("id");
  const segment = id?.match(/^S:(\d+)$/u)?.[1];
  if (!segment || hidden.parents("[hidden]").length || channel('[id="S:' + segment + '"]').length !== 1) return false;
  const boundary = channel('template[id="B:' + segment + '"]');
  if (boundary.length === 1 && revealScript(channel, '$RC("B:' + segment + '","S:' + segment + '")')) {
    return shownBookVisitNode(channel, boundary.parent(), allowNested, depth + 1);
  }
  // Individual offers can arrive through several insertion segments. Verify
  // each insertion and its enclosing reveal, up to five observed levels.
  const placeholder = channel('template[id="P:' + segment + '"]');
  return allowNested && placeholder.length === 1 && placeholder.parents("[hidden]").length === 1 &&
    revealScript(channel, '$RS("S:' + segment + '","P:' + segment + '")') &&
    shownBookVisitNode(channel, placeholder.parent(), allowNested, depth + 1);
}

// Elite renders the purchasable items inside initially collapsed accordions.
// Require the visible control and its matching ARIA region. A detached,
// hidden or hotel-only offer does not prove that the pool has a day pass.
function vanaPass({ $, venue }, action, title = "Spaentré") {
  const button = $("main .spa-page__info-cta button").filter((_, node) => !$(node).closest(hidden).length);
  if (!only(button, action) || venue.booking?.[0]?.url !== venue.url + "#" + button.attr("id") ||
      !only(visible($, "main h1"), venue.requiredSourceHeading)) return false;
  const toggle = $("main h3.accordion-item__heading > button[data-accordion-button]").filter((_, node) =>
    !$(node).closest(hidden).length && normal($(node).text()) === title);
  const target = toggle.attr("aria-controls");
  if (toggle.length !== 1 || !toggle.attr("id") || !/^content-[a-z\d-]+$/iu.test(target ?? "")) return false;
  const panel = $('main [role="region"][id="' + target + '"]');
  if (panel.length !== 1 || panel.attr("aria-labelledby") !== toggle.attr("id") ||
      panel.parent().closest(hidden).length || panel.is("[hidden],[inert],[style*='display:none' i],[style*='display: none' i]") ||
      panel.attr("aria-hidden") === "true" && toggle.attr("aria-expanded") !== "false") return false;
  const cards = panel.clone().find(hidden).remove().end().find(".spa-service-block__inner")
    .filter((_, node) => only($(node).find("h3"), title));
  return cards.length === 1 && only(cards.find("button:not([disabled])"), "Boka") &&
    /^\d+\|Min\|fr\.\|[1-9]\d*\|SEK\|Boka$/u.test(lines($, cards).slice(-6).join("|"));
}

function snackvikenPass(context) {
  const { $, group } = context;
  if (!vanaPass(context, "Boka dagsspa")) return false;
  // Summer prices and child sessions for hotel guests appear on the same
  // page. Use only the regular slot list with explicit external access.
  const region = visible($, "main #spaSectionFour");
  const title = region.find("h4").filter((_, node) => normal($(node).text()) === "Slottider");
  if (title.length !== 1 || !lines($, region).some(row =>
    row === "Ungdomar från 16 år är välkomna under alla våra öppettider i målsmans sällskap. Detta gäller både hotellgäster och externa gäster.")) return false;
  const pieces = normal(title.next("p").text()).split(/,\s*/u);
  if (pieces.pop() !== "22.00-01.00" || pieces.length !== 4 ||
      pieces.some(piece => !/^\d\d\.\d\d[-–]\d\d\.\d\d$/u.test(piece))) return false;
  const choices = pieces.map(piece => clockRanges(piece)[0]);
  if (choices.some((item, i) => item.end - item.start !== 165 || item.end > 1320 ||
      i > 0 && item.start < choices[i - 1].end)) return false;
  const week = group.week.map(day => {
    const windows = choices.filter(slot => day.some(bound => slot.start >= bound.start && slot.end <= bound.end));
    const night = { note: "Kvällspasset gäller 22.00–01.00." };
    if (day.some(slot => slot.start === 0 && slot.end === 60)) windows.unshift({ start: 0, end: 60, ...night });
    if (day.some(slot => slot.start <= 1320 && slot.end === 1440)) windows.push({ start: 1320, end: 1440, ...night });
    return windows;
  });
  if (week.some((windows, i) => windows.length !== [3, 3, 3, 3, 4, 6, 4][i])) return false;
  group.week = week;
  return true;
}

function andrumPass({ $, group }) {
  const block = visible($, 'main .elementor-widget-wrap:has(> [data-id="544791ad"])');
  const times = lines($, block);
  const channel = "https://online.bookvisit.com/extras?channelid=dbde46fd-837d-49a2-b199-4a4816ccdd4e&category=82ac4649-1c8b-49e6-bd0d-a72978d5345c";
  if (block.length !== 1 || !only(visible($, 'main a[href="' + channel + '"]:contains("BOKA DAGSPA")'), "BOKA DAGSPA") ||
      times.slice(0, 5).join("|") !== "SLOTTIDER|09-13|12-16|15-19 (ej söndag, då stänger vi 16)|18-22 endast fredagar och lördagar dock inte under sommaren" ||
      !times[5]?.includes("prioriteras till konferensgäster, lediga platser släpps i mån av plats.") ||
      !times[6]?.startsWith("4h spa ingår alltid,")) return false;
  const slots = [{ start: 540, end: 780 }, { start: 720, end: 960 },
    { start: 900, end: 1140, note: "Konferensgäster har förtur. Övriga i mån av plats." },
    // The operator does not date its summer exclusion, so do not mark
    // this particular evening product generally bookable all year.
    { start: 1080, end: 1320, restricted: true, note: "Kan bokas fredag och lördag utom under sommaren." }];
  const week = group.week.map((day, i) => slots.filter(slot =>
    (slot.start !== 1080 || i === 4 || i === 5) && (slot.start !== 900 || i !== 6) &&
    day?.some(window => slot.start >= window.start && slot.end <= window.end)));
  if (week.some((day, i) => day.length !== [2, 3, 3, 3, 4, 4, 2][i])) return false;
  group.week = week;
  return true;
}

function hogboPass({ $, group, table, today }) {
  const access = published($, "main #faq-panel-5 .questions-text");
  const hours = published($, "main #faq-panel-1 .questions-text");
  const holiday = hours.indexOf("Höstlov (v. 44), sportlov (v 9), jullov (28/12–10/1) öppnar vi Måndag–Lördag klockan 9.00");
  if (!has(access, /^Ja, även när du inte bor på hotellet kan du njuta av vårt spa och våra behandlingar\. Boka spaentré från \d+ kr,/u) ||
      !only(visible($, 'main a[href="https://boka.hogbobrukshotell.se/extras?channelid=f2da866e-b245-47e3-a1b3-720f8e236d84&category=692335b2-2a70-43fb-91b1-e441337e48fd"]:contains("Boka dagspa")'), "Boka dagspa") ||
      hours[0] !== "Spaets öppettider:" || group.week.some(day => day?.length !== 1)) return false;
  if (today <= "2027-01-10") {
    if (holiday !== 4 || hours.indexOf("Spabarens öppettider:") <= holiday) return false;
    for (let date = "2026-12-28"; date <= "2027-01-10"; date = addDays(date, 1)) {
      const index = weekday(date);
      if (index === 6 || date < today) continue;
      const [ordinary] = group.week[index];
      (table.exceptions ??= []).push({ from: date, to: date, label: group.label, kind: group.kind,
        intervals: [{ ...ordinary, start: 540 }] });
    }
  }
  return true;
}

const kivik = "https://kivikshotell.se/dagspa-upplevelser/";
const morningSwim = {
  url: kivik, label: "Morgonsim", slots: true,
  check({ $, group }) {
    const block = visible($, 'main .e-con-inner:has(> [data-id="1246088"])');
    return block.length === 1 && has(lines($, block), /^Morgon-sim$/u, /^Morgon-sim alla dagar 7\.00-9\.00$/u,
      /^Pris \d+ kr\/person\. Köp 10-kort/u, /^Tillgång till pool och jacuzzi\.$/u) &&
      group.week.every(day => day?.length === 1 && day[0].start === 420 && day[0].end === 540);
  },
};

const viitalize = "https://www.viitalize.se/";
const baraVara = "https://varbergsstadshotell.com/erbjudanden/bara-vara-dagspa/";
const baraVaraBooking = "https://boka.varbergsstadshotell.com/extras/f31ade60-d1d3-4d08-9423-725d56a8f811";
const rydeback = "https://book.hotel1622.se/en/extras/21a6925c-fc91-48d1-b0cb-60254ab494a0";

function rydebackExternalGuests($) {
  return has(published($, "body"), /I mån av plats kan man boka dag\/kväll-spapaket\./u,
    /För daggäster finns omklädningsrum med dusch och toalett\./u);
}

function rydebackProduct(calendar) {
  const name = "DAY SPA // LATE SPA";
  if (!canonical(calendar, rydeback) || !only(calendar("title"), name + " – Hotel 1622")) return;
  const heading = calendar("h1").filter((_, node) => normal(calendar(node).text()) === name);
  if (heading.length !== 1) return;
  const data = calendar('script[type="application/ld+json"]').toArray().flatMap(node => {
    try { return [JSON.parse(calendar(node).text())]; } catch { return []; }
  });
  const property = data.filter(item => item?.["@type"] === "LodgingBusiness");
  const offers = data.filter(item => item?.["@type"] === "Product");
  if (property.length !== 1 || property[0].name !== "Hotel 1622" || property[0].url !== rydeback ||
      offers.length !== 1 || offers[0].name !== name || typeof offers[0].description !== "string") return;
  const rows = offers[0].description.split("\n").map(normal).filter(Boolean);
  const title = rows.lastIndexOf(name);
  if (title < 1 || rows[title - 1] !== "Vänligen observera att endast tillgängliga tider är valbara för bokning." ||
      !rows.some(row => row.includes("i vårt spa men inte vill spendera natten."))) return;
  const times = rows.slice(title + 1);
  if (times.length !== 4 || !times.every(value => /^\d\d\.\d\d - \d\d\.\d\d$/u.test(value))) return;
  let slots;
  try { slots = times.map(clock => clockRanges(clock)[0]); } catch { return; }
  if (slots.some((slot, i) => slot.end - slot.start !== 180 || i > 0 && slot.start <= slots[i - 1].start)) return;
  const live = lines(calendar, heading.parent().clone().find(hidden).remove().end());
  const position = live.lastIndexOf(name);
  // A contradictory rendered slot list is not a transient reveal failure.
  if (position >= 0 && !times.every((value, i) => live[position + i + 1] === value)) return;
  return { slots, shown: position >= 0 && shownBookVisitNode(calendar, heading) };
}

function rydebackPass({ $, calendar, group }) {
  const product = rydebackProduct(calendar);
  if (!rydebackExternalGuests($) || !product?.shown ||
      product.slots.some(slot => group.week.some(day => !day?.some(window => slot.start >= window.start && slot.end <= window.end)))) return false;
  group.week = group.week.map(() => product.slots);
  return true;
}

// The booking page can fail temporarily or arrive as an incomplete React
// reveal. If the current operator page still confirms external access and
// the same overall opening window, preserve only an exact previously
// verified programme. Never refresh its timestamp or infer public access
// from the hotel's generic hours; a changed product overrides our fallback.
function retainRydebackPass(venue, $, calendar, source, table, previous) {
  if (table.bookingSource || table.closure || source.url !== rules[venue.id].url ||
      !(table.reservationOnly ?? venue.reservationOnly) || venue.nonPublicAccess || venue.hoursCalendarUrl !== rydeback ||
      !only($("title"), rules[venue.id].title) || $("link[rel=canonical]").length && !canonical($, source.url) ||
      !rydebackExternalGuests($) || previous?.id !== venue.id || previous.website !== venue.url ||
      !previous.reservationOnly || previous.closure || !previous.booking?.some(item => item.url === rydeback) ||
      previous.sources?.booking?.url !== rydeback || previous.sources.hours?.url !== source.url) return;
  const groups = table.hours?.filter(row => row.kind === "swim" && row.label === "Spa");
  const prior = previous.hours?.filter(row => row.kind === "swim" && row.label === "Spa");
  if (groups?.length !== 1 || prior?.length !== 1) return;
  const [group] = groups, [stored] = prior;
  const checkedAt = stored.source?.checkedAt;
  if (group.source?.url !== source.url || stored.source?.url !== source.url || !stored.facilityOnly ||
      stored.validFrom || stored.validTo || !Number.isFinite(Date.parse(checkedAt)) ||
      Date.parse(checkedAt) > Date.parse(source.checkedAt) ||
      previous.sources.booking.checkedAt !== checkedAt || previous.sources.hours.checkedAt !== checkedAt) return;
  const week = stored.week;
  const first = week?.[0];
  const exactSlot = slot => slot.restricted === true && slot.publicBookable === true && !slot.ticketSalesClosed &&
    Number.isInteger(slot.start) && Number.isInteger(slot.end) && slot.start >= 0 && slot.end <= 1440 &&
    slot.end - slot.start === 180;
  if (week?.length !== 7 || first?.length !== 4 || !first.every((slot, index) =>
      exactSlot(slot) && (!index || slot.start > first[index - 1].start)) ||
      !week.every(day => day?.length === 4 && day.every((slot, index) => exactSlot(slot) &&
        slot.start === first[index].start && slot.end === first[index].end)) ||
      group.week?.length !== 7 || !group.week.every(day => day?.length === 1 && !day[0].restricted &&
        !day[0].ticketSalesClosed && day[0].start === first[0].start && day[0].end === first.at(-1).end)) return;
  // A response which identifies a different product, changes its listed
  // times, or contradicts the structured list is not an outage. With the
  // same exact structured offer but a missing reveal, keep old evidence.
  if (calendar) {
    const product = rydebackProduct(calendar);
    if (!product || product.shown || !product.slots.every((slot, index) =>
      slot.start === first[index].start && slot.end === first[index].end)) return;
  }
  table.hours = table.hours.map(item => item === group ? structuredClone(stored) : item);
  table.hoursSource = { ...previous.sources.hours };
  table.bookingSource = { ...previous.sources.booking };
}

function bookVisitLines($, node) {
  if (node.length !== 1 || !shownBookVisitNode($, node, true)) return [];
  return lines($, node.clone().find(hidden).remove().end());
}

function productRows($, url, title) {
  if (!$) return [];
  const name = $("h1");
  if (!canonical($, url) || !only(name, title) || !shownBookVisitNode($, name, true)) return [];
  return lines($, name.parent().clone().find(hidden).remove().end());
}

function carliaPass({ $, calendar, group }) {
  if (!canonical(calendar, "https://booking.carlia.com/sv/extras") ||
      !only(visible($, "main h1"), "Escape, Explore, Enjoy") ||
      !group.week.every(day => day?.length === 1 && day[0].start === 900 && day[0].end === 1260)) return false;
  const card = visible($, 'div.cms-text-content:has(>h3:contains("Spa Club Lagoon Entré"))');
  const timetable = published($, 'div.cms-text-content:has(>p:contains("Alla dagar"))');
  const weekend = "/extras/2cab25c4-7f83-4bea-a1e9-88517ce76903";
  const weekday = "/extras/976ece7c-2232-4fe0-85b3-c35d212218c7";
  return card.length === 1 && lines($, card)[2]?.includes("smit iväg till Carlia över dagen") &&
    oneLink(card, "https://booking.carlia.com" + weekend, "BOKA") &&
    timetable.join("|") === "Öppettider|Alla dagar|Kl. 15.00–21.00|BOKA SPA CLUB" &&
    [[weekday, "Weekday"], [weekend, "Weekend"]].every(([link, day]) =>
      bookVisitLines(calendar, calendar('a[href="' + link + '"]'))[0] === "Entré Spa Club Lagoon Daypass " + day);
}

function starbyPass({ $, facts, calendar, group }) {
  if (!canonical(calendar, "https://boka.starbyhotell.se/sv/extras") || !canonical(facts, "https://starbyhotell.se/spa/") ||
      !published(facts, "p").some(row => row.startsWith("Dagspa ger dig tillgång till hela spaanläggningen under en dag."))) return false;
  const offer = bookVisitLines(calendar, calendar('a[href="/se/extras/a5b09fbe-6042-4934-b04c-9d813d8c6daa?category=6f034d12-bb50-450e-9c0b-c628736bab24"]'));
  if (offer[0] !== "Spaentré - Alla tider" ||
      !offer[1]?.startsWith("Välj vilken tid ni vill börja spa. Från vald starttid har ni tillgång till Starby Spa i tre timmar.")) return false;
  const button = $("button.starby-faq__question").filter((_, node) => !$(node).closest(hidden).length &&
    normal($(node).text()) === "Vad har ni för öppettider?");
  const answer = button.next(".starby-faq__answer");
  if (button.length !== 1 || !button.attr("id") || answer.attr("aria-labelledby") !== button.attr("id") ||
      !answer.attr("id") || answer.attr("id") !== button.attr("aria-controls") ||
      answer.is("[hidden]") && button.attr("aria-expanded") !== "false") return false;
  const rows = lines($, answer.clone().find(hidden).remove().end().find("p"));
  const at = rows.indexOf("Spa");
  if (at < 0 || rows.slice(at + 1, at + 4).join("|") !==
      "Söndag – måndag: 09.00-19.00|Tisdag – torsdag: 12.00-19.00|Fredag – lördag: 09.00-21.00" ||
      !group.week.every((day, i) => day?.length === 1 && day[0].start === (i > 0 && i < 4 ? 720 : 540) &&
        day[0].end === (i === 4 || i === 5 ? 1260 : 1140))) return false;
  group.notes.push("Spaentré gäller i tre timmar från en ledig starttid som du väljer i bokningen.");
  return true;
}

function lokaPass({ $, calendar, group }) {
  if (!canonical(calendar, "https://boka.lokabrunn.se/sv/extras")) return false;
  const rows = published($, 'article p:contains("Möjliga entréperioder")');
  if (rows[0] !== "Om spa inte ingår i din vistelse kan du, i mån av plats, lösa spaentré i receptionen." ||
      !rows[1]?.startsWith("Möjliga entréperioder är; 8.00–12.00, 12.30–16.00 och 16.30–19.00.")) return false;
  // Match the exact standalone tickets. The evening package includes
  // dinner and has a different start time to the hotel reception offer.
  const cards = [["f2f9e931-7ed3-4bae-8f5d-f263f1a6024c", "Entré till spa 8-12.00"],
    ["d120b6d4-9f33-48f7-b17f-6e60d68eeb32", "Entré till spa 12.30-16.00"]];
  for (const [id, title] of cards) {
    const offer = bookVisitLines(calendar, calendar('a[href="/sv/extras/' + id + '"]'));
    if (offer[0] !== title || !offer[1]?.includes("varma pooler") || offer[2] !== "Ingen måltid ingår.") return false;
  }
  const slots = [{ start: 480, end: 720 }, { start: 750, end: 960 }];
  const sessions = group.week.map(day => slots.filter(slot =>
    day?.some(window => slot.start >= window.start && slot.end <= window.end)));
  if (!sessions.every((day, i) => day.length === (i === 0 ? 1 : 2))) return false;
  group.week = sessions;
  group.notes.push("Separat spaentré utan måltid. Välj en ledig period i bokningen.");
  return true;
}

function smogenPass({ $, calendar, facts, group }) {
  if (!canonical(calendar, "https://www.smogenshafvsbad.se/spa/dagspa/") ||
      !canonical(facts, "https://www.smogenshafvsbad.se/faq/") ||
      !only(visible(calendar, "h1"), "Dagspa") || !group.week.every(day => day?.length === 1) ||
      published($, 'p:contains("spaavdelning har öppet")').length < 1) return false;
  const terms = published(calendar, 'p:contains("Det går även att boka enbart entré")');
  const faq = published(facts, 'p:contains("Kan man besöka Erat spa om man inte bor på hotellet?")');
  if (!/^Det går även att boka enbart entré till spa måndag-torsdag \d+:-,$/u.test(terms[0]) ||
      !/^fredag-söndag \(samt röd dag \+ dag innan helgdag\) \d+:-$/u.test(terms[1]) ||
      !terms.includes("Bokningsbart i mån av plats. Helger bokas endast med kort varsel.") ||
      !faq[1]?.startsWith("Det går jättebra att besöka vårt spa som dagspa-gäst, i mån av plats.")) return false;
  group.notes.push("Enbart badentré bokas i mån av plats. Helger bokas med kort varsel.");
  return true;
}

function falkenbergPass({ $, calendar, group, venue }) {
  const product = "https://booking.strandbaden.se/se/extras/ce28ff6e-b410-44d5-8947-f49caae5c38e";
  if (venue.hoursCalendarUrl !== product ||
      !visible($, 'main a[href="' + product + '"]').toArray().some(node => normal($(node).text()) === "Boka Dagspa") ||
      !group.week.every(day => day?.length === 1 && day[0].start === 540 && day[0].end === 1440)) return false;
  const rows = productRows(calendar, product.replace("/se/", "/sv/"), "ENTRÉ TILL RETREAT CLUB");
  if (!rows[0]?.includes("Vill du besöka oss utan att övernatta så är det något utav våra Day pass du ska ha!") ||
      !rows.includes("*Retreat Club har 16 års åldersgräns, men:")) return false;
  const products = [
    ["MORNING RETREAT HELG", "lördag, söndag & lovdagar", [5, 6]],
    ["DAY RETREAT", "måndag - fredag", [0, 1, 2, 3, 4]],
    ["DAY RETREAT HELG", "lördag, söndag & lovdagar", [5, 6]],
    ["AFTERNOON RETREAT", "måndag - torsdag", [0, 1, 2, 3]],
    ["EVENING RETREAT", "måndag - söndag", [0, 1, 2, 3, 4, 5, 6]],
  ];
  const week = group.week.map(() => []);
  for (const [title, days, indexes] of products) {
    const i = rows.indexOf(title);
    if (i < 0 || i !== rows.lastIndexOf(title) || rows[i + 1] !== "• Bokningsbart " + days ||
        !/^• Pool Club access kl\. ?\d{1,2}:\d\d - \d{1,2}:\d\d$/u.test(rows[i + 2])) return false;
    const [range] = clockRanges(rows[i + 2]);
    for (const index of indexes) {
      if (range.start < 540 || (week[index].at(-1)?.end ?? 0) > range.start) return false;
      week[index].push({ ...range, note: title });
    }
  }
  group.week = week;
  group.notes.push("Helgpass erbjuds också på lovdagar. Kontrollera pass och åldersgräns i bokningen.");
  return true;
}

function pachangaPass({ $, calendar, venue, group, table }) {
  if (!group.week.every(day => day?.length === 1 && day[0].start === 525 && day[0].end === 1350)) return false;
  const panel = visible($, 'main .fusion-panel:has(h3:contains("Måste jag boka en övernattning"))');
  if (panel.length !== 1 || !lines($, panel).includes("Nej, det behöver du inte. Självklart är du välkommen även utan hotellövernattning!") ||
      !oneLink(panel, "https://booking.jacyzhotel.com/se/extras", "Boka spaentré")) return false;
  const rows = productRows(calendar, venue.hoursCalendarUrl, "ENTRÉ POOL CLUB & SPA – från 195kr");
  if (!rows[0]?.includes("Välkommen till Pachanga Pool Club & Spa.") || !rows.includes("18 års åldersgräns")) return false;
  const choices = [
    ["ENTRÉ LUNCH", "• Pool Club & Spa kl. 11:30 - 14:45 eller 11:45 - 15:00 - lunch inkluderat*"],
    ["ENTRÉ DAY", "• Pool Club & Spa kl. 15:30 - 18:30 eller 15:45 - 18:45"],
    ["ENTRÉ EVENING", "• Pool Club & Spa kl. 19:00 - 22:15 eller 19:15 - 22:30"],
  ];
  if (!choices.every(([title, times]) => rows.indexOf(title) > 0 && rows[rows.indexOf(title) + 1] === times)) return false;
  // The two morning starts precede the published opening. Brunch also
  // includes dining away from the pool. Leave both products unconfirmed.
  const ranges = choices.map(([title, times]) => clockRanges(times).map(slot => ({ ...slot, note: title })));
  const week = choice => group.week.map(() => ranges.map(row => row[choice]));
  group.week = week(0);
  group.notes.push("Välj ett pass och en starttid. Kontrollera morgonpass separat i bokningen.");
  table.hours.push({ ...group, label: "Alternativa starttider", facilityOnly: true, weeklyBookingSlots: true,
    week: week(1).map(day => day.map(asBooking)) });
  return true;
}

const rules = {
  "carlia-spa-club-lagoon": {
    url: "https://www.carlia.com/sv/lagoon", proof: "https://booking.carlia.com/extras", check: carliaPass,
  },
  "starby-spa": {
    url: "https://starbyhotell.se/kontakt/",
    proof: "https://boka.starbyhotell.se/se/extras?category=6f034d12-bb50-450e-9c0b-c628736bab24",
    check: starbyPass,
  },
  "loka-brunn-vattensalongen": {
    url: "https://lokabrunn.se/allman-gastinformation/", label: "Vattensalongen",
    proof: "https://boka.lokabrunn.se/sv/extras", check: lokaPass, slots: true,
  },
  "smogens-hafvsbad": {
    url: "https://www.smogenshafvsbad.se/spa/oppettider/", label: "Bokningsbart bad",
    proof: "https://www.smogenshafvsbad.se/spa/dagspa/", check: smogenPass, includeExceptions: true, prebooked: true,
  },
  "falkenberg-strandbad": {
    url: "https://www.strandbaden.se/pool-club-spa/", label: "Retreat Club",
    proof: "https://booking.strandbaden.se/se/extras/ce28ff6e-b410-44d5-8947-f49caae5c38e",
    check: falkenbergPass, slots: true,
  },
  "jacyz-pachanga-pool-club": {
    url: "https://jacyzhotel.com/pachanga/",
    proof: "https://booking.jacyzhotel.com/sv/extras/6284b530-e785-4dab-a132-881302f71faa",
    check: pachangaPass, slots: true,
  },
  "hotel-1622-spa": {
    url: "https://www.hotel1622.se/sv/spa", title: "Hotel 1622 | Spa", proof: rydeback, check: rydebackPass,
  },
  "the-lamp-spa": {
    url: "https://www.thelamphotel.se/spa", proof: "https://www.thelamphotel.se/spa/daylight",
    check({ calendar, group, venue }) {
      return canonical(calendar, venue.hoursCalendarUrl) &&
        published(calendar, "main h3").join(" ") === "DAY LIGHT 08:00 — 16:00" &&
        has(published(calendar, "main"), /^Entré till relaxavdelning & gym$/u,
          /^Söndag till fredag [\d ]+ SEK\/person$/u, /Boka ditt spapaket via telefon.*spa@thelamphotel\.se$/u) &&
        group.week.every(day => day?.length === 1 && day[0].start === 480 && day[0].end === 1200);
    },
    // The Day Light package ends before the general relax area closes.
    book(day, index) {
      return index === 5 ? day : [asBooking({ start: 480, end: 960 }), { start: 960, end: 1200 }];
    },
  },
  "upper-house-spa": {
    url: "https://upperhouse.se/spa/oppettider/", proof: "https://upperhouse.se/erbjudanden/spaentre/",
    includeExceptions: true,
    check({ calendar, venue }) {
      return canonical(calendar, venue.hoursCalendarUrl) && has(published(calendar, "main"),
        /^Spaentré$/u, /^Entré till vårt spa under tre timmar\.$/u, /^Söndag-torsdag \d+:-\/person$/u,
        /^Fredag-lördag \d+:-\/person$/u, /^Boka spaentré$/u);
    },
  },
  "akerblads-spa": {
    url: "https://akerblads.se/spa/", title: "Fantastiskt spahotell i Tällberg på Åkerblads",
    proof: "https://akerblads.se/spa/spa-paket-utan-logi/",
    check({ calendar }) {
      if (!only(calendar("title"), "Spa-paket utan logi - Åkerblads") ||
          !only(visible(calendar, "main h1"), "Spa-paket utan logi")) return false;
      const title = calendar("main h3").filter((_, node) => !calendar(node).closest(hidden).length &&
        normal(calendar(node).text()) === "Entré till Spa");
      const entries = title.nextUntil("h3").filter((_, node) => !calendar(node).closest(hidden).length)
        .clone().find(hidden).remove().end();
      const rows = lines(calendar, entries);
      return title.length === 1 && rows[0]?.includes("utan att övernatta hos oss gäller följande entrépriser") &&
        rows.slice(1, 5).join("|") === "Bokningsbart alla dagar|måndag-fredag 295-/person|lördag & söndag 495:-/person|röda dagar 495:-/person";
    },
  },
  "kiviks-hotell-spa": {
    url: kivik, slots: true,
    check({ $, group }) {
      const block = visible($, 'main .e-con-inner:has(> [data-id="00f0a3a"])');
      const rows = lines($, block);
      const channel = "https://boka.kivikshotell.se/extras?channelid=4e10b6c5-f596-403d-a125-c289ebb4e435&category=0b59b643-dad9-4f75-88d5-1bfa12933bbc";
      return block.length === 1 && oneLink(block, channel, "Boka") && rows[0] === "Dag Spa" &&
        rows[1]?.startsWith("Inträde i Spa med tillgång till pool, jacuzzi") &&
        rows.slice(3, 7).join("|") === "Måndag – Torsdag, 395 kr/person.|9.00-12.00 eller 12.00-15.00|Fredag – Söndag, 495 kr/person|9.00-12.00 eller 12.00-15.00" &&
        group.week.every(day => day?.length === 2 && day[0].start === 540 && day[0].end === 720 &&
          day[1].start === 720 && day[1].end === 900);
    },
  },
  "warmbadhuset-vastervik": {
    url: "https://slottsholmen.com/spa/",
    // This weekly table is undated. The January–December envelope belongs
    // to the seasonal reader, not to the public spa entrance terms.
    continuous({ $, group }) {
      const area = visible($, 'main .o-gutter-bottom-md:has(h2:contains("Öppettider & parkering"))');
      const table = area.find(".o-wysiwyg-content table.c-table");
      if (area.length !== 1 || table.length !== 1 || !only(area.find("h2"), "Öppettider & parkering") ||
          !normal(table.prev("p").text()).startsWith("Receptionen är bemannad tisdag-söndag ") ||
          normal(table.next("p").text()) !== "*Observera att ändringar kan förekomma. Se avvikande öppettider.") return false;
      const labels = ["Tisdag till torsdag", "Fredag till Lördag", "Söndag"];
      const rows = table.find("tr").toArray();
      return rows.length === 3 && rows.every((row, i) => {
        const [label, time, extra] = lines($, $(row).children("td"));
        if (extra || label !== labels[i] || !/^\d{2}:\d{2}\s*[-–]\s*\d{2}:\d{2}\*$/u.test(time)) return false;
        const [interval] = clockRanges(time);
        const [from, to] = [[1, 4], [4, 6], [6, 7]][i];
        return group.week.slice(from, to).every(([day]) => day.start === interval.start && day.end === interval.end);
      });
    },
    check({ $, group }) {
      const rows = published($, "main .o-wysiwyg-content");
      return group.week[0]?.length === 0 && group.week.slice(1).every(day => day?.length === 1) &&
        has(rows, /^Från \d+ kr per person$/u, /^Spaentré kan bokas tisdag – söndag, begränsat antal platser per dag\.$/u,
          /Epassi gäller endast för Spaentré ordinarie öppettider\./u);
    },
  },
  "akersberg-andrum-spa": {
    url: "https://akersberg.se/andrum/", label: "Andrum", check: andrumPass,
  },
  "hogbo-brukshotell-spa": {
    url: "https://www.hogbobrukshotell.se/spa", includeExceptions: true, check: hogboPass,
  },
  "paloma-pool-club-spa": {
    url: "https://www.thedockhotel.se/spa",
    title: "Spa i Södertälje | Paloma Pool Club & Spa på The Dock öppnar 3 juli 2026",
    check({ $ }) {
      const faq = published($, ".accordion-content .body-text");
      return has(faq, /^Spaentrén ger tillgång till hela spaområdet under den bokade tiden, inklusive pooler,/u,
        /^Nej, spaet är öppet både för hotellgäster och externa gäster\.$/u,
        /^Nej\. Alla besökare till Paloma Pool Club & Spa behöver förköpa spaentré eller boka i receptionen\./u);
    },
  },
  "selma-city-spa-stockholm": {
    url: "https://stockholm.selmacityspa.se/dagspa", includeExceptions: true,
    check({ $, venue }) {
      const bands = visible($, "main .product-menu__group");
      return only(visible($, "main h1"), "Dagspa") && bands.length === 2 &&
        ["Måndag - Torsdag", "Fredag - Söndag"].every((name, i) => {
          const [period, price, admission] = lines($, bands.eq(i));
          return period === name && /^\d+ sek$/u.test(price) && admission === "Extern gäst";
        }) && published($, "main li").includes("Entré med utomhus pool, bastu, gym & relax") &&
        visible($, 'main a[href="' + venue.booking?.[0]?.url + '"]').toArray().some(node => normal($(node).text()) === "Boka dagspa");
    },
  },
  "stromstad-flow-spa": {
    url: "https://stromstadspa.se/sveriges-basta-spa/dagspa",
    check({ $ }) {
      const offer = visible($, 'main [id^="column-943--loop-"]:has(a[href="https://stromstadspa.se/paket/dagspa"])');
      return only(visible($, "main h1"), "Dagspa") && offer.length === 1 &&
        oneLink(offer, "https://stromstadspa.se/paket/dagspa", "Läs mer och boka") &&
        has(lines($, offer), /^Dagspa$/u, /^\d+ kr \/person$/u, /behagliga bassänger/u);
    },
  },
  "vana-spa-eskilstuna": {
    url: "https://www.elite.se/vana-spa/eskilstuna/vana-spa-eskilstuna/",
    includeExceptions: true,
    check: context => vanaPass(context, "Boka dagsspa"),
  },
  "vana-spa-karlstad": {
    url: "https://www.elite.se/vana-spa/karlstad/vana-spa-karlstad/",
    check: context => vanaPass(context, "Boka Dagspa"),
  },
  "vana-spa-saltsjoqvarn": {
    url: "https://www.elite.se/vana-spa/stockholm/vana-spa-saltsjoqvarn/",
    check: context => vanaPass(context, "Boka spaentré", "Spa- & gymentré") &&
      has(published(context.$, "main #spaSectionOne"), /^Spaentré – 2,5 timmars avkoppling med tillgång till$/u,
        /^Pool och traditionellt hamam med ångbastu och upplevelsedusch$/u),
  },
  "vana-spa-snackviken": {
    url: "https://www.elite.se/vana-spa/sodertalje/vana-spa-snackviken/",
    check: snackvikenPass,
  },
  "vimmerby-stadshotell-spa": {
    url: "https://www.vimmerbystadshotell.se/spa/dagspa",
    title: "Dagspa i Vimmerby, Småland – avkoppling på Vimmerby Stadshotell Spa",
    slots: true,
    check({ $, group }) {
      const offer = visible($, ".contentSection:has(.article-dynamic-template-content strong:contains('MÅNDAG - ONSDAG'))");
      const prices = normal(offer.text()).match(/Pris:\s*\d+ kr/gu);
      return offer.length === 1 && prices?.length === 4 &&
        normal(offer.text()).includes("Om du bokar dagspa finns det tre olika alternativ") &&
        oneLink(offer, "https://booking.caspeco.net/se_vimvim/14", "BOKA DAGSPA HÄR") &&
        group.week.every(day => day?.length === 1 && day[0].end - day[0].start === 180);
    },
  },
  "johannesbergs-slott-spa": {
    url: "https://www.johannesbergsslott.se/dagspa.html",
    title: "Dagspa - JOHANNESBERGS SLOTT",
    check({ $ }) {
      const block = visible($, '.paragraph:contains("Öppettider:")');
      return only(visible($, "h2.wsite-content-title"), "DAGSPA PÅ JOHANNESBERGS SLOTT") &&
        block.length === 1 && has(lines($, block), /uppvärmda pooler inne och ute/u, /^Pris dagspa$/u,
          /^\d+ kr\/pers$/u, /^Förbokning för dagsentré sker via mail/u);
    },
  },
  "soderkopings-brunn-spa": {
    url: "https://sbrunn.se/spa/",
    check({ $ }) {
      const offer = visible($, 'main #paket .fusion-column-wrapper:has(.fusion-text:contains("Ej boende"))');
      return offer.length === 1 && only(offer.find("h2"), "Entré") &&
        oneLink(offer, "https://sbrunn.se/kontakt/", "Boka") &&
        has(lines($, offer.find(".fusion-text")), /^Ej boende$/u, /Måndag[–-]Torsdag:.+Övrig tid \d+ kr\/person/u,
          /^Fredag[–-]Söndag: \d+ kr\/person/u);
    },
  },
  "sense-spa-lulea": {
    url: "https://www.strawberry.se/spa/sverige/lulea/sense-spa/",
    check({ $ }) {
      return only(visible($, "main h1"), "Välkommen in i värmen på Clarion Hotel® Sense Spa") &&
        has(published($, "main p"), /^Sense Spa erbjuder spadagspaket för externa gäster,/u,
          /^Kom ihåg att boka tid innan ditt besök! Kontakta oss direkt/u);
    },
  },
  "elements-spa-karlatornet": {
    url: "https://elementsspa.co/goteborg/besok/",
    label: "Spaentré",
    includeExceptions: true,
    check({ $, group }) {
      const tariff = visible($, 'main #priser p:contains("När du inte bor på hotellet eller i Karlatornet")');
      return tariff.length === 1 && !group.week[0]?.length &&
        has(lines($, tariff), /^Tisdag [–-] torsdag: \d+ kr$/u, /^Fredag [–-] söndag: \d+ kr$/u) &&
        has(published($, "main p"), /Spabesöket pågår under din bokade slottid om 2 timmar[.]/u,
          /Här kan du unna dig en stund i vårt spa på egen hand/u);
    },
  },
  "villa-lovik-spa": {
    url: "https://www.lovik.se/spa/",
    check({ $, group }) {
      const block = visible($, '.wpb_wrapper:has(>h3:contains("Poolens öppettider"))');
      return block.length === 1 && group.week[4]?.length === 1 && group.week[4][0].start >= 780 &&
        has(lines($, block), /Observera att slottiden är 1,5h[.]/u,
          /gäster utan boende också köpa tillgång till pool, relax och bastu på fredagar efter 13:00[.]$/u);
    },
    // The separately sold pool access only names Friday afternoons.
    weekday: 4,
  },
  "skonviks-varmbad": {
    url: "https://sater.se/gora-uppleva/idrott-motion-bad-och-fritid/sim-och-sporthall-skonvikshallen/vattentraning/",
    label: "Egen vattenträning",
    check({ $ }) {
      const heading = $("main button").filter((_, el) => normal($(el).text()) === "Egen vattenträning i varmbadet");
      const panel = heading.siblings(".c-accordion__content");
      if (heading.length !== 1 || panel.length !== 1 || heading.closest(hidden).length) return false;
      // The public accordion starts collapsed. Only its linked button can
      // account for aria-hidden on the panel itself.
      if (panel.closest(hidden).length && !(panel.attr("id") && panel.attr("id") === heading.attr("aria-controls") &&
          heading.attr("aria-expanded") === "false" && panel.attr("aria-hidden") === "true" &&
          !panel.clone().removeAttr("aria-hidden").is(hidden))) return false;
      const body = panel.clone().find(hidden).remove().end();
      return has(lines($, body), /Du kan boka tid för egen vattenträning i varmbadet under den allmänna öppettiden[.]/u,
        /^Pris: \d+ kronor per bokad timme$/u, /^Boka egen vattenträning$/u) &&
        oneLink(body, "https://fri.sater.se/passbokning/", "fri.sater.se/passbokning");
    },
  },
  "jarvsobaden-spa": {
    url: "https://www.jarvsobaden.se/spa/",
    label: "Inomhusspa",
    check({ $ }) {
      const packageTitle = visible($, 'h4.elementor-heading-title:contains("Spapaket för icke boende")');
      const terms = visible($, 'div.elementor-heading-title:contains("Vänligen ring eller mejla oss för att boka vårt spa.")');
      return packageTitle.length === 1 && /^Spapaket för icke boende: \d+:-$/u.test(normal(packageTitle.text())) &&
        terms.length === 1 && /I paketet ingår tillträde till gym och relaxavdelning, .+jacuzzi, kallbadet/u.test(normal(terms.text()));
    },
  },
  "viitalize-spa-ulriksdal": {
    url: "https://www.viitalize.se/contact/",
    proof: viitalize,
    check({ $, facts, venue }) {
      if ((venue.factsUrl ?? venue.url) !== viitalize || !canonical(facts, viitalize)) return false;
      const offer = visible(facts, '.uvc-heading:has(h2:contains("Opening Hours and Prices")) .uvc-sub-heading');
      const terms = lines(facts, offer);
      return offer.length === 1 && has(published($, "p"), /Bokning av spa-entré samt behandling sker via hemsidan/u) &&
        has(terms, /^Priser för Spa & Gym Entré$/u, /^Måndag – Torsdag \d+ sek$/u, /^Fredag-Söndag \d+ sek$/u,
          /Du har tillgång till Spa & Gym i upp till 3 timmar/u, /^Bokning av Spa-entré sker via vårt bokningssystem/u);
    },
  },
  "varbergs-stadshotell-asia-spa": {
    url: "https://varbergsstadshotell.com/erbjudanden/dagspa/",
    proof: baraVara,
    check({ $, calendar, venue }) {
      if (venue.hoursCalendarUrl !== baraVara || !canonical(calendar, baraVara) ||
          !only(visible(calendar, "main h1"), "Bara Vara") || !only(visible($, "main h1"), "Dagspa i Varberg")) return false;
      const offer = visible($, 'main #alla-dagspa .content-wrapper:has(>a>h3:contains("Bara Vara"))');
      const terms = published(calendar, 'main .wp-block-group:has(>ul>li:contains("Fyra timmar på Asia Spa")) >p');
      return offer.length === 1 && oneLink(offer, baraVaraBooking, "Boka") &&
        only(visible(calendar, 'main a[href="' + baraVaraBooking + '"]'), "BOKA NU") &&
        has(terms, /^Måndag[–-]torsdag: \d+[–-]\d+:-$/u, /^Fredag[–-]söndag samt lov- och helgdagar: \d+[–-]\d+:-$/u);
    },
  },
};

export function applySwedishDayPass(venue, $, facts, calendar, source, table, today, previous) {
  if (venue.id === "kiviks-hotell-spa") applyOffer(morningSwim, venue, $, facts, calendar, source, table, today);
  applyOffer(rules[venue.id], venue, $, facts, calendar, source, table, today);
  if (venue.id === "hotel-1622-spa") retainRydebackPass(venue, $, calendar, source, table, previous);
}

function applyOffer(rule, venue, $, facts, calendar, source, table, today) {
  if (!rule || !(table.reservationOnly ?? venue.reservationOnly) || venue.nonPublicAccess || source.url !== rule.url ||
      !table.hours?.length || table.closure) return;
  if (rule.proof && rule.proof !== viitalize && (!calendar || venue.hoursCalendarUrl !== rule.proof)) return;
  if (rule.title) {
    if (!only($("title"), rule.title) || $("link[rel=canonical]").length && !canonical($, rule.url)) return;
  } else if (!canonical($, rule.url)) return;
  const groups = table.hours.filter(row => row.kind === "swim" && row.label === (rule.label ?? "Spa"));
  if (groups.length !== 1) return;
  const [group] = groups;
  const prebooked = slot => rule.prebooked && slot.restricted && slot.note === "Förbokning krävs";
  const qualify = slot => prebooked(slot) && !slot.ticketSalesClosed ? { ...slot, publicBookable: true } : asBooking(slot);
  if (group.source.url !== rule.url || group.week.some(day => day?.some(slot =>
    slot.restricted && !prebooked(slot) || slot.ticketSalesClosed)) ||
      !rule.check({ $, facts, calendar, venue, group, table, today })) return;
  group.week = group.week.map(rule.book ?? ((day, i) => rule.weekday !== undefined && i !== rule.weekday ? day : day?.map(qualify) ?? null));
  if (rule.prebooked) delete group.poolKind;
  group.facilityOnly = true;
  if (rule.continuous?.({ $, group })) {
    delete group.validFrom;
    delete group.validTo;
  }
  if (rule.slots) group.weeklyBookingSlots = true;
  if (rule.proof) table.bookingSource = { url: rule.proof, checkedAt: source.checkedAt };
  if (rule.includeExceptions) {
    for (const item of table.exceptions ?? []) {
      if (item.label === group.label && item.kind === group.kind && item.intervals) item.intervals = item.intervals.map(qualify);
    }
  }
}
