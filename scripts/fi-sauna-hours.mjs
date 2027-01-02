import { createHash } from "node:crypto";
import { load } from "cheerio";
import { dateIn, parseInterval, weekdayOf } from "./finnish-pool-hours-shared.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { winterDocument } from "./nordic-winter-document.mjs";
import { kisakallioHoursDocument } from "./fi-kisakallio-hours-proof.mjs";
import { saunaReviews } from "./fi-reviewed-sauna-hours.mjs";

const from = "2026-12-30";
const holidays = ["2026-12-31", "2027-01-01", "2027-01-06", "2027-03-26",
  "2027-03-27", "2027-03-28", "2027-03-29", "2027-04-30", "2027-05-01", "2027-05-06", "2027-05-16",
  "2027-06-25", "2027-06-26"];

// Observe the entire reviewed document, including notices, headings, linked
// timetables and semantic line breaks. A struck-out old session is not proof.
export function saunaDocument(html, review, source) {
  const $ = load(html);
  // WooCommerce includes an empty strike element for the cart's previous
  // price. A nonempty withdrawal anywhere still requires a new review.
  $("del.wc-block-components-product-price__regular[data-wp-text='state.priceWithoutDiscount']:empty").remove();
  if ($("del,s,strike").length || $("[style]").toArray().some(node =>
    /text-decoration(?:-line)?\s*:[^;]*\bline-through/iu.test(node.attribs.style))
    || $("meta[http-equiv]").toArray().some(node => node.attribs["http-equiv"].trim().toLowerCase() === "refresh")) {
    throw Error("Sauna page contains an ambiguous or withdrawn timetable");
  }
  // The sauna's own updates can contain exceptional hours. Preserve each
  // caption and its dates, omitting only the numeric social counters.
  if (review?.id === "fi-pereensaaren-sauna-pirkkala") {
    const counters = $("#sb_instagram .sbi_item .sbi_meta > span:is(.sbi_likes,.sbi_comments)");
    if (counters.length !== 16 || counters.toArray().some(el => !/^\d{1,9}$/u.test($(el).text().trim()))) {
      throw Error("Unexpected Pereensaari post counters");
    }
    counters.remove();
    html = $.html();
  }
  // Tahmela's own Facebook captions may announce restricted or changed
  // public shifts. Preserve the post identity, absolute publication timestamp
  // and all captions, but normalize the renderer's changing relative age and
  // numeric engagement counters for exactly the named operator feed.
  if (review?.id === "fi-tahmelan-huvilan-sauna-tampere") {
    const posts = $(".cff-posts-wrap > .cff-item");
    if (posts.length !== 5) throw Error("Changed Tahmela sauna post inventory");
    posts.each((_, el) => {
      const post = $(el);
      const id = post.attr("id") ?? "";
      const stamp = post.attr("data-cff-timestamp") ?? "";
      const date = post.children(".cff-date");
      const counts = post.find("span.cff-count");
      const hidden = "[hidden],[inert],[aria-hidden=true i]";
      if (!post.hasClass("author-tahmelan-huvilan-sauna") ||
          post.attr("data-page-id") !== "100680352254729" || post.attr("data-cff-from") !== "100680352254729" ||
          !/^cff_(?:100680352254729_)?[0-9]{10,20}$/u.test(id) || !/^[1-9]\d{9}$/u.test(stamp) ||
          date.length !== 1 || date.children().length || !/^\d+ (?:minute|hour|day|week|month)s? ago$/u.test(date.text().trim()) ||
          post.closest(hidden).length || date.closest(hidden).length ||
          counts.length !== 3 || ![".cff-likes", ".cff-shares", ".cff-comments"].every(kind =>
            post.find(kind + " > span.cff-count").length === 1) ||
          counts.toArray().some(count => !/^\d{1,9}$/u.test($(count).text().trim()))) {
        throw Error("Unexpected Tahmela sauna post metadata");
      }
      date.text(id + " " + stamp);
      counts.text("0");
    });
    html = $.html();
  }
  // The identical Lappajärvi page can be delivered with or without the
  // consent dialog. Do not ignore a notice whose wording has changed.
  if (review?.id === "fi-tarvolan-talviuintipaikka" && $("#cookie-notice").length) {
    const dialog = $("#cookie-notice[role=dialog]");
    const text = dialog.text().replace(/\s+/gu, " ").trim();
    if (dialog.length !== 1 || createHash("sha256").update(text).digest("hex") !==
      "fef08472d1e594ea8e2917bcd42b7caac20abee1751a6e552ae235ab7100ba8b") throw Error("Unexpected Tarvola notice");
    dialog.remove();
    html = $.html();
  }
  // The number of faces under an event is unrelated to ticket status.
  // Keep the action (RSVP or information only), event ID, date and venue.
  if (review?.id === "fi-nakkilan-verstaan-avantosauna") {
    const selector = "li[data-hook=event-list-item]";
    const cards = $("#wix-events-widget " + selector).filter((_, el) =>
      $(el).find("[data-hook=ev-list-item-title]").text().trim() === "Avanto ja savusauna");
    if (cards.length !== 9) throw Error("Changed Nakkila winter sauna events");
    cards.each((i, el) => {
      const action = $(el).find("a[data-hook=ev-rsvp-button]");
      if (action.length !== 1 || action.attr("href") !== "https://www.nakkilanverstas.fi/event-details/avanto-ja-savusauna-" + (23 + i) ||
          action.text().trim() !== (i === 1 ? "Tiedot" : "RSVP")) throw Error("Changed Nakkila sauna booking");
    });
    $(selector + " [data-hook=ev-list-item-members]").each((_, el) => {
      if (!/^(?:\+\d+ lisää|Näytä kaikki)$/u.test($(el).text().trim())) throw Error("Unexpected Nakkila event notice");
      $(el).remove();
    });
    html = $.html();
  }
  // Olosauna publishes its week only in the homepage footer. Keep it
  // inside the normal visibility and digest checks, including ancestors.
  if (review?.id === "fi-olosauna") {
    const footer = $("footer");
    if (footer.length !== 1) throw Error("Missing Olosauna footer");
    footer[0].name = "section";
    html = $.html();
  }
  // Kaarna publishes sauna hours only in the common footer, separately
  // from restaurant hours. Keep the entire visible footer in its proof.
  if (review?.id === "fi-saunaravintola-kaarna-kaarina" &&
      $("link[rel=canonical]").attr("href") === review.url) {
    const footer = $("footer"), rows = footer.find(".elementor-icon-list-text").filter((_,el)=>
      $(el).text().trim().startsWith("SAUNAAukioloajat:"));
    if (footer.length !== 1 || rows.length !== 1 || rows.parents().add(rows).toArray().some(el =>
      $(el).is("[hidden],[inert],[aria-hidden=true i]") ||
      /display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(el).attr("style")??""))) {
      throw Error("Kaarna public sauna footer changed");
    }
    footer[0].name = "section";
    html = $.html();
  }
  if (review?.heading) {
    // Vihti publishes a single canonical H1 but no HTML title.
    const article = nordicPageFingerprint(html, review.url, { allowEmptyTitle: true });
    if (article.title || article.canonical !== review.url || article.headings.length !== 1 ||
        article.headings[0] !== review.heading || $("[role=alert]").text().trim()) {
      throw Error("Unexpected municipal sauna page");
    }
    $("script,style,noscript,svg,template,nav,footer").remove();
    const notices = $("body").text().replace(/\s+/gu, " ").trim();
    const digest = createHash("sha256").update(JSON.stringify([article.digest, notices])).digest("hex");
    return { ...article, digest };
  }
  // Rääkkylä repeats the exact title in the page head. Preserve the
  // canonical path and reject differing editions or headings.
  if (review?.id === "fi-paksuniemen-maauimala-raakkyla") {
    const titles = $("head title");
    if (titles.length !== 2 || !titles.toArray().every(t => $(t).text().trim() === "Uimarannat - Rääkkylä") ||
        $("h1").length !== 1 || $("h1").text().trim() !== "Uimarannat" ||
        $("link[rel=canonical]").attr("href") !== review.url) throw Error("Unexpected Rääkkylä beach page");
    titles.last().remove();
    html = $.html();
  }
  // Forssa splits its winter timetable across expandable controls. Only
  // reveal the associated panels of the three named, visible links.
  if (review?.id === "fi-lamminrannan-sauna-forssa") {
    const labels = ["Sauna sessions", "Use of the changing rooms", "Exceptional opening hours"];
    const links = $("a.foxy-accordion-link");
    if (links.length !== labels.length) throw Error("Unexpected Forssa sauna controls");
    links.each((i, link) => {
      const match = /^foxy-accordionlink_(\d+)_\d+$/u.exec(link.attribs.id);
      const panel = $(link).next(".foxy-accordion");
      if (!match || $(link).text().trim() !== labels[i] || link.attribs.href !== review.url + "?accordionid=" + match[1] ||
          panel.attr("id") !== link.attribs.id.replace("link_", "_") || panel.attr("style") !== "display:none;" ||
          $(link).is("[hidden],[aria-hidden=true i],[inert],[style]")) throw Error("Changed Forssa sauna control");
      panel.removeAttr("style");
    });
    html = $.html();
  }
  // Lampila's date exceptions are rendered from a data attribute. Reading
  // only the text nodes here would mistakenly re-confirm a changed holiday.
  if (review?.id === "fi-lampila-jyvaskyla") {
    const exceptions = $("li[data-exception-line]");
    if (!$("main li[data-exception-line]").length || exceptions.length !== $("[data-exception-line]").length ||
        !$("script").text().includes("item.getAttribute('data-exception-line')")) {
      throw Error("Missing Lampila sauna exceptions");
    }
    const notices = exceptions.toArray().map(item => {
      const line = item.attribs["data-exception-line"].replaceAll("\u200b", "").trim();
      if (!line || $(item).children("span[data-formatted-text]").length !== 1 ||
          $(item).text().trim() || $(item).is("[hidden],[aria-hidden=true i],[inert],[style]")) {
        throw Error("Unexpected Lampila sauna exception");
      }
      return line;
    });
    const doc = winterDocument(html);
    if (!doc.title || !doc.text) throw Error("Missing Lampila document identity");
    const digest = createHash("sha256").update(JSON.stringify([doc.digest, notices])).digest("hex");
    return { ...doc, digest, text: [doc.text, ...notices].join(" ") };
  }
  // Löyly's public sauna page displays a single current-day schedule
  // banner. The full weekly/dated timetable is independently pinned on the
  // info page. Normalize only the visible banner when it agrees exactly
  // with that reviewed day; retain every other notice and admission term.
  if (review?.id === "fi-loyly-helsinki" && source &&
      $("head title").text().trim() === "Yleinen Sauna Helsinki | Löyly") {
    const day = dateIn(source);
    if (day >= "2027-01-02" && review.january2TemplateProof) {
      const templates = $(".opening-hours_lines > .opening-hours_item.is-pink.is-hidden > .opening-hours_text");
      if (templates.length === 7 && templates.toArray().every(el=>$(el).is("div") && !$(el).children().length &&
        $(el).text().trim()==="SAUNA AVOINNA TÄNÄÄN")) {
        const doc = winterDocument(html);
        if (doc.digest === review.january2TemplateProof) return doc;
        throw Error("Löyly full January template needs review");
      }
    }
    const banner = $(".opening-hours_item.is-pink.w-dyn-item[role=listitem] > .opening-hours_text");
    const expected = (review.changes?.[day] ?? review.sessions[0].times.split(" ")[weekdayOf(day)]).replaceAll("+"," & ");
    if (banner.length !== 1 || !banner.is("div") || banner.children().length ||
        banner.parents().add(banner).toArray().some(el => $(el).is("[hidden],[inert],[aria-hidden=true i]") ||
          /display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(el).attr("style")??"")) ||
        banner.text().trim().replace(/\s*&\s*/gu," & ") !== "Sauna avoinna " + expected) {
      throw Error("Löyly daily banner disagrees with the verified programme");
    }
    banner.text("Sauna avoinna [verified daily hours]");
    html = $.html();
  }
  const doc = winterDocument(html);
  if (!doc.title || !doc.text) throw Error("Missing sauna document identity");
  return doc;
}

const day = value => value === "?" ? null : value === "-" ? [] :
  value.split("+").map(part => {
    const [range, qualification] = part.split("/");
    const note = { women: "Naisten vuoro", men: "Miesten vuoro", residents: "Kuntalaisille", localWork: "Rovaniemellä tai lähikunnissa asuville tai työskenteleville",
      withMember: "Vain jäsenen seurassa", seasonPass:"Kausikortilla", privateBookingsConditional:"Yleisövuoro vain, jos yksityisiä varauksia ei ole", reserved: "Varaus vaaditaan", womenReserved: "Varaus vaaditaan; naisten vuoro", menReserved: "Varaus vaaditaan; miesten vuoro", reserved14: "Varaus vaaditaan; vähintään 14 v.", reservedOver6: "Varaus vaaditaan; yli 6-v. alaikäiset huoltajan seurassa", reservedAdults: "Varaus vaaditaan; vain aikuisille", adults: "Vain aikuisille" }[qualification];
    if (qualification && !note) throw Error("Unknown sauna shift");
    return { ...parseInterval(range), ...(note && { restricted: true, note }) };
  });

function week(ranges) {
  const days = ranges.split(" ");
  if (days.length !== 7) throw Error("Expected seven weekdays for a Finnish sauna");
  return days.map(day);
}

// The imported catalogue may have an earlier entry-only programme. Only
// replace the precise reviewed edition or an identical previous parse. Avoid
// weakening another source's closures, gender restrictions or entry gates.
export function saunaTimetableKey({ hours, exceptions }) {
  const rules = { hours, exceptions };
  return createHash("sha256").update(JSON.stringify(rules,
    (key, value) => key === "checkedAt" ? undefined : value)).digest("hex");
}

export function saunaHours(review) {
  const { id, url, through, supplement } = review;
  const previous = review.before ?? url;
  return {
    id, url, through, ...(supplement && { extraUrl: supplement.url }),
    matches(facility, section) {
      return facility.id === id && facility.municipalityCode === review.code &&
        facility.sections.length === 1 && section.id === id && section.name === review.name &&
        section.website === (review.website ?? url) && section.environment === review.environment &&
        (Boolean(section.reservationOnly) === Boolean(review.booking) ||
          review.allowBookingMigration === true && !section.reservationOnly && section.sources.hours?.url === previous &&
          [review.prior, ...(review.additionalPrior ?? [])].includes(saunaTimetableKey(section))) &&
        !section.nonPublicAccess && !section.memberSwimming && !section.closure &&
        [previous, url].includes(section.sources.hours?.url) &&
        (!section.sources.hoursSupplement || section.sources.hoursSupplement.url === supplement?.url);
    },
    parse(html, source, key, extraHtml) {
      const today = dateIn(source);
      const currentLoyly = id === "fi-loyly-helsinki" && today >= "2027-01-02";
      const currentObserved = ["fi-nummilammen-sauna-rusko","fi-sahanlammen-talviuintipaikka"].includes(id) &&
        Date.parse(source.checkedAt) >= Date.parse(review.january2Observed);
      const primaryProofs = [review.proof,...((currentLoyly || currentObserved) && review.january2Proof ? [review.january2Proof] : [])];
      const extraProofs = [supplement?.proof,...(currentLoyly && review.january2TemplateProof ? [review.january2TemplateProof] : [])];
      if (key !== id || source.url !== url || today < from || today > through ||
          !primaryProofs.includes(saunaDocument(html, review).digest) ||
          supplement && (!extraHtml || !extraProofs.includes(saunaDocument(extraHtml, id === "fi-loyly-helsinki" ? review : undefined, source).digest))) {
        throw Error(id + " public sauna programme needs review");
      }
      const bookable=intervals=>{
        if(review.bookablePublic)for(const interval of intervals??[]) {
          if(interval.restricted&&["Varaus vaaditaan","Varaus vaaditaan; naisten vuoro","Varaus vaaditaan; miesten vuoro","Varaus vaaditaan; vähintään 14 v.","Varaus vaaditaan; yli 6-v. alaikäiset huoltajan seurassa","Varaus vaaditaan; vain aikuisille"].includes(interval.note))interval.publicBookable=true;
        }
        return intervals;
      };
      const programme = (kind, label, rows, notes = []) =>
        ({ kind, label, ...(kind === "swim" && { facilityOnly: true }),
          week: rows, validFrom: from, validTo: through, notes, source });
      // These windows describe the named public session, never a promise
      // of lap swimming, private hire availability or unrestricted entry.
      const sessions = review.sessions.map(({ label, times, notes, useSupplement, waterOpen, start = from, end = through }) => {
        if (start < from || end > through || end < start) throw Error("Invalid Finnish sauna season");
        const rows=week(times).map(bookable);
        const group={ ...programme("swim", label, rows, notes), validFrom: start, validTo: end };
        if(waterOpen)delete group.facilityOnly;
        if(useSupplement){
          if(!supplement)throw Error("Missing named sauna programme proof");
          group.source={url:supplement.url,checkedAt:source.checkedAt};
        }
        return group;
      });
      const entry = review.entry ? week(review.entry) : Array(7).fill(null);
      const hours = [...sessions, programme("entry", review.entryLabel ??
        (review.entry ? "Lipunmyynti" : "Viimeistä sisäänpääsyä ei ole vahvistettu"), entry)];
      const exceptions = [];
      const changes = review.changes ?? {};
      for (const [date, times] of Object.entries(changes)) {
        if (date < from || date > through) throw Error("Sauna exception outside the reviewed period");
        const bounds = { from: date, to: date };
        if (times === "?") exceptions.push({ ...bounds, unconfirmed: true });
        else if (times === "-") exceptions.push({ ...bounds, intervals: [] });
        else {
          const [open, last] = times.split(" ");
          exceptions.push({ ...bounds, kind: "swim", intervals: bookable(day(open)) });
          if (last) exceptions.push({ ...bounds, kind: "entry", intervals: day(last) });
          else if (review.entry) exceptions.push({ ...bounds, kind: "entry", unconfirmed: true });
        }
      }
      // Two independently named public sauna programmes can differ on a
      // holiday. Do not apply a shared replacement to both inadvertently.
      if(review.changesUseSupplement){
        if(!supplement)throw Error("Missing dated sauna programme proof");
        for(const row of exceptions)row.source={url:supplement.url,checkedAt:source.checkedAt};
      }
      for (const [date, byLabel] of Object.entries(review.sessionChanges ?? {})) {
        if (changes[date] || !review.normal?.includes(date)) throw Error("Conflicting named sauna exception");
        for (const [label, times] of Object.entries(byLabel)) {
          if (sessions.filter(s => s.label === label && s.validFrom <= date && date <= s.validTo).length !== 1)
            throw Error("Unknown or expired sauna programme");
          exceptions.push({from: date, to: date, kind: "swim", label,
            ...(times === "?" ? {unconfirmed: true} : {intervals: bookable(day(times))})});
        }
      }
      for (const date of holidays) {
        if (date <= through && !changes[date] && !review.normal?.includes(date) &&
          sessions.some(s => s.validFrom <= date && date <= s.validTo && s.week[weekdayOf(date)]?.length)) {
          exceptions.push({ from: date, to: date, unconfirmed: true });
        }
      }
      return { hours, exceptions, ...(supplement &&
        { hoursSupplement: { url: supplement.url, checkedAt: source.checkedAt } }) };
    },
    ...(review.allowBookingMigration && {applyDetails(_facility,section) { section.reservationOnly=true; }}),
    ownsPrevious(section, replacement, now) {
      const stamps = [section.sources.hours, section.sources.hoursSupplement, ...section.hours.map(h => h.source)];
      if (stamps.some(source => source?.checkedAt && !(Date.parse(source.checkedAt) <= +new Date(now)))) return false;
      const key = saunaTimetableKey(section);
      if ([review.prior, ...(review.additionalPrior ?? [])].includes(key) && section.sources.hours.url === previous ||
          section.sources.hours.url === url && [saunaTimetableKey(replacement), ...(review.currentPrior ?? [])].includes(key)) return true;
      // Publication can expand a general unknown holiday into an additional
      // identical entry-only unknown. It supplies no new admission evidence.
      // Accept only this exact normalized shape, not independent/changed gates.
      if (section.sources.hours.url !== url || review.entry || !replacement.hours.some(h =>
        h.kind === "entry" && h.week.every(day => day === null))) return false;
      const entryUnknown = replacement.exceptions.filter(e => e.unconfirmed === true &&
        !e.kind && !e.label && Object.keys(e).length === 3)
        .map(({from, to}) => ({from, to, kind: "entry", unconfirmed: true}));
      return entryUnknown.length > 0 && key === saunaTimetableKey({ ...replacement,
        exceptions: [...replacement.exceptions, ...entryUnknown] });
    },
  };
}

export function kisakallioScopedRoute(review) {
  const base=saunaHours(review);
  return {...base,parse(html,source,key,extraHtml) {
    return base.parse(kisakallioHoursDocument(html,review),source,key,extraHtml);
  }};
}

export const publicSaunaHours = saunaReviews.map(review =>
  review.id==="fi-rantasauna-lohja" ? kisakallioScopedRoute(review) : saunaHours(review));
