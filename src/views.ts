import { activeMarket, marketInfo, publishedMarkets } from "./markets";
import { addDays, availability, fresh, generallyBookable, hoursFor, hoursInPeriod, localClock, minutesUntilLocalTime, noticeApplies, planDateCount, publicHoursFor, sameHoursProgramme, swimProgrammeKey, time, upcomingHolidays, visitDisruption, weekday, zone, type SharedSwimPlan } from "./availability";
import { findFacilities, initialFilters, matchesOpening, type DirectoryResult } from "./directory";
import { areaPath, escape as e, facilityPath, href, pagePath, sectionWebsite } from "./html";
import { icon } from "./icons";
import type { Language, Message } from "./i18n";
import { admissionVisible, amenityKeys, visitorAmenityKeys, confirmedAmenitySetting, facilityAmenity, sectionAmenity, poolDepth, stockholmOperator, swimmingLength, type AmenityKey, type Facility, type Hours, type Interval, type Section, type Source } from "./model";
import { facilityOperatorLogo } from "./operator-branding";
import { phoneContacts } from "./phone";
import { formatDistance, formatLengths, type DistanceUnits } from "./preferences";
import type { PoolRating } from "./ratings";
import { localizedPoolLabel, localizedSource } from "./catalogue-localization";
import { sourceTextIsOriginal } from "./source-text";
import { accessWording, hoursLabelNeedsReview } from "./source-policy";
import { gallery, galleryIdentity, photoAttribution, type Photo } from "./photos";
import { detailedTimetable, poolAccessSummary, statusTimetables, type PoolAccessSummary, type StatusTimetable } from "./status-timetable";

export type Translate = (key: Message, values?: Record<string, string | number>) => string;
export function backToTopButton(label: string, placement: "floating" | "inline" | "conditional") {
  const attributes = placement === "floating" ? ' id="floating-back-to-top"' : placement === "conditional" ? " data-when-scrolled" : "";
  return `<button type="button" class="button"${attributes} data-action="back-to-top">${icon("up", 16)}${e(label)}</button>`;
}

export function coverageLocationButton(label: string, hidden: boolean, pending = false) {
  return `<button class="button" type="button" data-action="coverage-location" aria-disabled="${pending}"${hidden ? " hidden" : ""}>${icon("nearby", 17)}${e(label)}</button>`;
}

export type ViewContext = { t: Translate; locale: Language; now: Date; online: boolean; units: DistanceUnits };
export type DetailTab = "hours" | "pools" | "photos" | "classes" | "map";
type RatingState = { summary?: PoolRating; vote: number | null; pending: boolean; unavailable: boolean };

function ratingLabel(rating: PoolRating, { t, locale }: ViewContext) {
  const average = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(rating.average);
  return t("ratingSummary", { average, count: new Intl.NumberFormat(locale).format(rating.count) });
}

function poolRating(state: RatingState, ctx: ViewContext) {
  if (activeMarket !== "se" && (import.meta.env?.DEV || !publishedMarkets.includes(activeMarket))) return "";
  const { t, online } = ctx;
  const disabled = !online || state.pending ? ' aria-disabled="true"' : "";
  const label = t("ratePool");
  const rated = state.summary?.count ? ratingLabel(state.summary, ctx) : "";
  const canPopover = typeof globalThis.HTMLElement?.prototype.showPopover === "function";
  const stars = Array.from({ length: 5 }, (_, i) => {
    const value = i + 1;
    return `<button type="button" class="rating-star${value <= (state.vote ?? 0) ? " filled" : ""}" data-rating="${value}"
      aria-pressed="${value === state.vote}" aria-label="${e(t("rateStars", { stars: value }))}"${disabled}${canPopover && value === (state.vote ?? 1) ? " autofocus" : ""}>${icon("star", 23)}</button>`;
  }).join("");
  const triggerClass = `text-button rating-trigger${rated ? " rated" : ""}`;
  const triggerLabel = rated ? ` aria-label="${e(`${label} · ${rated}`)}"` : "";
  const triggerContent = `${icon("star", 17)}<span>${e(rated || label)}</span>${icon("down", 14)}`;
  const controls = `<div class="rating-stars" role="group" aria-label="${e(label)}">${stars}</div>
      <span class="rating-summary" role="status">${e(rated || (state.summary ? t("ratingNone") : state.unavailable || !online ? t("ratingsUnavailable") : ""))}</span>
      <button class="text-button rating-remove" type="button" data-rating="remove"${disabled}${state.vote === null ? " hidden" : ""}>
        ${e(t("ratingRemove"))}</button>`;
  if (!canPopover) return `<details class="rating-disclosure">
    <summary class="${triggerClass}"${triggerLabel}>${triggerContent}</summary>${controls}</details>`;
  return `<button type="button" class="${triggerClass}" popovertarget="pool-rating" aria-haspopup="dialog"${triggerLabel}>${triggerContent}</button>
    <div id="pool-rating" class="rating-popover" popover role="dialog" aria-labelledby="pool-rating-title">
      <div class="rating-heading"><h2 id="pool-rating-title">${e(label)}</h2>
        <button type="button" class="icon-button" popovertarget="pool-rating" popovertargetaction="hide" aria-label="${e(t("close"))}">${icon("close", 18)}</button></div>
      ${controls}
    </div>`;
}

export function formattedDate(date: string, locale: Language, options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) {
  return new Intl.DateTimeFormat(locale, { timeZone: zone, ...options }).format(new Date(date.length === 10 ? date + "T12:00:00Z" : date));
}

function sourceSpan(text: string, locale: Language, reviewedOnly = false) {
  const copy = localizedSource(text, locale, reviewedOnly);
  return `<span lang="${copy.lang}">${e(copy.text)}</span>`;
}

function poolSpan(text: string, locale: Language, reviewedOnly = false) {
  const copy = localizedPoolLabel(text, locale, reviewedOnly);
  return `<span lang="${copy.lang}">${e(copy.text)}</span>`;
}

function intervals(entries: Interval[] | null, t: Translate, noteLocale?: Language, allowBookings = false) {
  if (!entries) return e(t("unconfirmed"));
  if (!entries.length) return e(t("closed"));
  return entries.map(entry => `<span class="interval">${time(entry.start)}–${time(entry.end)}
    ${noteLocale && (entry.restricted || entry.note) ? `<small>${[
      allowBookings && generallyBookable(entry) ? e(t("bookingRequired")) : !entry.note && e(t("limited")),
      entry.note && sourceSpan(entry.note, noteLocale, true),
    ].filter(Boolean).join(" · ")}</small>` : ""}</span>`).join("");
}

type StatusLabelOptions = { access?: PoolAccessSummary; planned?: boolean; upcoming?: boolean; timetables?: StatusTimetable[]; detailed?: ReturnType<typeof detailedTimetable>; filtered?: boolean; card?: boolean };

function needsTimetable(status: DirectoryResult["status"]) {
  return status.kind === "unconfirmed" || (status.kind === "opens" && status.entryUnknown);
}

function timetableOptions(facility: Facility, sections: Section[], status: DirectoryResult["status"], ctx: ViewContext, filtered = false) {
  if (!needsTimetable(status)) return {};
  const candidate = status.kind === "unconfirmed" ? poolAccessSummary(facility, sections, ctx.now, ctx.online) : undefined;
  const access = candidate?.kind === "bookingRequired" && !sections.every(section => section.nonPublicAccess === "bookingRequired")
    ? undefined : candidate;
  if (access && access.kind !== "publishedFutureSwim" && access.kind !== "bookingRequired") return { access };
  if (filtered) return { filtered, detailed: detailedTimetable(facility, sections, ctx.now, ctx.online, status.date) };
  const timetables = statusTimetables(facility, sections, ctx.now, ctx.online, undefined,
    name => localizedPoolLabel(name, ctx.locale, true).text);
  return timetables.length ? { access, timetables } : { access, detailed: detailedTimetable(facility, sections, ctx.now, ctx.online) };
}

function checkedDate(checkedAt: string, { t, locale, now }: ViewContext) {
  const sameYear = localClock(new Date(checkedAt)).date.slice(0, 4) === localClock(now).date.slice(0, 4);
  return t("checked", { date: formattedDate(checkedAt, locale, sameYear ? { month: "short", day: "numeric" } : undefined) });
}

export function statusText(status: DirectoryResult["status"], ctx: ViewContext,
  { access, planned = false, upcoming = false, timetables, detailed, filtered, card = false }: StatusLabelOptions = {}) {
  const { t, locale, now } = ctx;
  if (upcoming) return t("comingSoon");
  if (!planned && status.kind === "unconfirmed" && access && access.kind !== "publishedFutureSwim" && access.kind !== "bookingRequired") return t(access.kind);
  if (!planned && needsTimetable(status) && timetables?.length) {
    if (card && timetables.length > 1) return t("timetableDetails");
    const groups = new Map<string, string[]>();
    for (const { scope, needsScope, windows, access, checkedAt, stale } of timetables) {
      const hours = windows.map(window => `${time(window.start)}–${time(window.end)}`).join(", ");
      const label = scope && (!card || needsScope) ? `${scope} ${hours}` : hours;
      const showCheck = card ? localClock(new Date(checkedAt)).date !== localClock(now).date : stale;
      const check = showCheck ? checkedDate(checkedAt, ctx) : "";
      const labels = groups.get(check) ?? [];
      labels.push(!card && !stale && access === "booking" ? `${label} · ${t("bookingRequired")}` : label);
      groups.set(check, labels);
    }
    return [...groups].map(([check, labels]) => {
      const text = labels.join(" / ");
      return check ? `${text} · ${check}` : text;
    }).join(" | ");
  }
  if (filtered && status.kind === "unconfirmed" && detailed) return t("timetableNoMatch");
  if (!planned && needsTimetable(status) && detailed) {
    const label = t("timetableDetails");
    return detailed.stale ? `${label} · ${checkedDate(detailed.checkedAt, ctx)}` : label;
  }
  if (!planned && status.kind === "unconfirmed" && access?.kind === "bookingRequired") return t("bookingRequired");
  if (!planned && !filtered && status.kind === "unconfirmed" && access?.kind === "publishedFutureSwim") {
    return t("publishedFutureSwim", { day: formattedDate(access.date, locale, { weekday: "short", day: "numeric", month: "short" }), time: time(access.start) });
  }
  if (status.kind === "booking") {
    const today = localClock(now).date;
    const future = status.date && status.date !== today ? status.date : undefined;
    const selected = status.start !== undefined && status.end !== undefined
      ? [{ start: status.start, end: status.end }] : [];
    const windows = status.bookingSlots ?? status.bookingWindows ?? selected;
    const hours = windows.map(({ start, end }) => `${time(start)}–${time(end)}`).join(", ");
    const day = future ? formattedDate(future, locale, { weekday: "short", day: "numeric", month: "short" }) : "";
    const timetable = [day, hours].filter(Boolean).join(" ");
    if (card) return timetable || t("unconfirmed");
    const label = t("bookingRequired");
    if (status.bookingSlots) return `${timetable} · ${label}`;
    if (status.date && status.date !== localClock(now).date && status.start !== undefined && status.end !== undefined) {
      return `${label} · ${timetable}`;
    }
    return label;
  }
  if (status.kind === "open") {
    if (planned) return t("plannedEntry");
    return status.end === undefined ? t("openNow") : t(status.lastEntry ? "lastEntryAt" : "openUntil", { time: time(status.end) });
  }
  if (status.kind === "opens" && status.date && status.start !== undefined) {
    const today = localClock(now).date;
    const openingTime = time(status.start);
    // Known swim hours with an unverified arrival gate must not read as
    // an ordinary opening: the water time is known, entry at that time is
    // not. availability() only emits entryUnknown for the queried date.
    if (status.entryUnknown) return t("swimFrom", { time: openingTime });
    if (status.date === today) return t("opensToday", { time: openingTime });
    if (status.date === addDays(today, 1)) return t("opensTomorrow", { time: openingTime });
    return t("opensAt", { day: formattedDate(status.date, locale, { weekday: "long", day: "numeric", month: "short" }), time: openingTime });
  }
  return t(status.kind === "unconfirmed" ? "unconfirmed" : "closed");
}

function groupByLabel<T>(items: T[], key: (item: T) => string) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const label = key(item);
    const entries = groups.get(label) ?? [];
    entries.push(item);
    groups.set(label, entries);
  }
  return [...groups];
}

function programmeSummary(rows: StatusTimetable[], ctx: ViewContext) {
  const { t, locale } = ctx;
  const groups = new Map<string, { hours: string; note: string; accessNote: string; sections: Map<string, Set<string>> }>();
  for (const row of rows) {
    const hours = row.windows.map(w => `${time(w.start)}–${time(w.end)}`).join(", ");
    const access = row.access === "booking" ? t("bookingRequired") : "";
    const note = row.stale ? checkedDate(row.checkedAt, ctx) : access;
    const key = JSON.stringify([hours, row.access, row.stale, note]);
    const group = groups.get(key) ?? { hours, note, accessNote: row.stale ? access : "", sections: new Map<string, Set<string>>() };
    const labels = group.sections.get(row.sectionLabel) ?? new Set<string>();
    if (row.programmeLabel) labels.add(row.programmeLabel);
    group.sections.set(row.sectionLabel, labels);
    groups.set(key, group);
  }
  const entries = [...groups.values()];
  const shared = entries.length === 1;
  const byNote = groupByLabel(entries, group => group.note);
  const commonNote = byNote.length === 1;
  const commonAccess = entries.every(group => group.accessNote === entries[0].accessNote);
  const list = new Intl.ListFormat(locale, { style: "short", type: "unit" });
  const note = (text: string) => text ? `<span class="programme-note">${e(text)}</span>` : "";
  return `<details class="programme-summary">
    <summary>${icon("clock", 17)}<span class="programme-line">${e(t("today"))}
      ${shared ? `<strong>${e(entries[0].hours)}</strong>` : ""}${commonNote ? note(entries[0].note) : ""}
      <span class="programme-link">${e(t("timetableDetails"))}</span></span>${icon("down", 15)}</summary>
    ${byNote.map(([label, items]) => `<div>
    ${!commonNote && items.length > 1 ? `<div class="programme-footnote">${note(label)}</div>` : ""}
    ${items.map(group => `<div class="programme-group">
      ${shared ? "" : `<div class="programme-line"><strong>${e(group.hours)}</strong>${commonNote || items.length > 1 ? "" : note(group.note)}</div>`}
      ${[...group.sections].map(([section, labels]) => `<div>${section ? `<b>${e(section)}</b> ` : ""}${e(list.format(labels))}</div>`).join("")}
      ${commonAccess ? "" : note(group.accessNote)}
    </div>`).join("")}</div>`).join("")}
    ${commonAccess && entries[0].accessNote ? `<div class="programme-footnote">${note(entries[0].accessNote)}</div>` : ""}
  </details>`;
}

function statusBadge(status: DirectoryResult["status"], ctx: ViewContext,
  { access, planned = false, upcoming = false, summarizeWindow = false, timetables, detailed, filtered, card }: StatusLabelOptions & { summarizeWindow?: boolean } = {}) {
  const kind = upcoming ? "opens" : status.kind;
  if (!card && !planned && !upcoming && needsTimetable(status) && timetables && timetables.length > 1) {
    const markup = programmeSummary(timetables, ctx);
    return { badge: markup, markup };
  }
  const mark = { open: "check", opens: "clock", closed: "minus", unconfirmed: "info", booking: "calendar" } as const;
  const exact = statusText(status, ctx, { access, planned, upcoming, timetables, detailed, filtered, card });
  const glyph = status.entryUnknown && kind === "opens" ? "info" : mark[kind];
  // An unverified arrival gate gets no opening countdown: "Opens in …"
  // would promise entry at a time entry is not verified for.
  const target = status.entryUnknown && kind === "opens" ? undefined
    : kind === "opens" ? status.start : kind === "open" && status.lastEntry ? status.end : undefined;
  const minutes = !planned && !upcoming && target !== undefined
    ? minutesUntilLocalTime(ctx.now, status.date ?? localClock(ctx.now).date, target) : undefined;
  const showCountdown = minutes !== undefined && (kind === "opens" || minutes <= 180);
  let label = exact;
  if (showCountdown) {
    const units: string[] = [];
    if (minutes >= 60) units.push(new Intl.NumberFormat(ctx.locale, { style: "unit", unit: "hour" }).format(Math.floor(minutes / 60)));
    if (minutes % 60) units.push(new Intl.NumberFormat(ctx.locale, { style: "unit", unit: "minute" }).format(minutes % 60));
    label = ctx.t(kind === "opens" ? "opensIn" : "lastEntryIn", { duration: new Intl.ListFormat(ctx.locale, { type: "unit", style: "short" }).format(units) });
  }
  const hours = summarizeWindow && showCountdown && kind === "open" && status.start !== undefined && status.end !== undefined
    ? `${time(status.start)}–${time(status.end)}` : undefined;
  const secondary = hours ? ctx.t("openWindow", { hours }) : exact;
  const badge = `<span class="badge ${kind}"${showCountdown ? ` title="${e(exact)}"` : ""}>${icon(glyph, 15)}${e(label)}</span>`;
  return { badge, markup: badge + (showCountdown ? `<span class="status-clock">${e(secondary)}</span>` : "") };
}

export function mapAvailabilitySummary(result: DirectoryResult, section: Section, ctx: ViewContext) {
  const status = result.sectionStatuses.get(section.id) ?? result.status, match = result.planMatches.get(section.id);
  const label = statusText(status, ctx, { planned: Boolean(result.planned), upcoming: result.facility.upcoming,
    ...timetableOptions(result.facility, [section], status, ctx, result.showStatusTimetables === false) });
  let hours = "";
  if (match && result.planned) {
    const day = formattedDate(result.planned.date, ctx.locale, { day: "numeric", month: "short" });
    const programme = localizedPoolLabel(match.hours.label, ctx.locale, hoursLabelNeedsReview(match.hours.label)).text;
    hours = [ctx.t("plannedHours", { day }), programme, time(match.start) + "-" + time(match.end)].filter(Boolean).join(" · ");
  } else if (!needsTimetable(status) && status.today.length) {
    // The label may give a later day's opening or already list today's exact booking slots.
    const future = status.date && status.date !== localClock(ctx.now).date;
    if (future || !status.bookingSlots) {
      const windows = status.today.map(window => time(window.start) + "-" + time(window.end)).join(" · ");
      hours = future ? `${ctx.t("todayHours")} · ${windows}` : windows;
    }
  }
  return { kind: status.kind, label, hours };
}

function directionsButton(facility: Facility, t: Translate, area?: string) {
  const offered = facility.sections.some(section => (!area || section.id === area) && (section.location || section.address?.trim()));
  return `<button class="button directions" ${offered ? `data-directions="${e(facility.id)}"${area ? ` data-area="${e(area)}"` : ""}` : "disabled"}>${icon("directions", 17)}${e(t(offered ? "directions" : "noLocation"))}</button>`;
}

export function facilityCardRoute(result: DirectoryResult, section?: Section) {
  const { facility, sections, planned, planMatches, plannedLength, plannedTemperature, nearestSection } = result;
  const target = section ?? (planned ? nearestSection ?? sections.find(area => area.address) ?? sections[0]
    : sections.length === 1 ? sections[0] : undefined);
  const area = facility.sections.length > 1 ? target?.id : undefined;
  const match = target && planMatches.get(target.id);
  const visit = planned && { ...planned, length: plannedLength, temperature: plannedTemperature,
    programme: match ? swimProgrammeKey(match.hours) : planned.programme };
  return { area, link: areaPath(facility.id, area, visit) };
}

export function cardThumbnail(photo: Photo | undefined, hostedUrls: Readonly<Record<string, string>> | undefined,
  failed: ReadonlyMap<string, number>, now: Date) {
  const hosted = photo && hostedUrls?.[photo.url];
  const url = hosted ? hosted + "-400.webp" : import.meta.env?.DEV ? photo?.preview : undefined;
  const key = hosted ?? url;
  return url && key && (failed.get(key) ?? 0) <= now.getTime() ? { url, key } : undefined;
}

export function facilityCard(result: DirectoryResult, ctx: ViewContext, thumbnails: Map<string, Photo>, selectedAmenities: ReadonlySet<AmenityKey>,
  { compact, expanded, favorite, reorderable, index, cardThumbnails, failedThumbnails, rating, matchesFilters, sources, nearby }: { nearby?: boolean; compact: boolean; expanded: boolean; favorite: boolean;
    reorderable: boolean; index: number; cardThumbnails?: Readonly<Record<string, string>>; failedThumbnails: ReadonlyMap<string, number>; rating?: PoolRating; matchesFilters?: boolean;
    sources?: { url: string; label: string }[] }) {
  const { facility, status, sections, km, nearestSection: nearest, planned, laneInfo, poolSetting } = result;
  const { t, locale, now, units } = ctx;
  const visitDate = result.visitDate ?? planned?.date ?? localClock(now).date;
  const candidates = nearest || planned ? sections
    : sections.filter(section => matchesOpening(result.sectionStatuses.get(section.id), status));
  const found = nearest ?? candidates.find(section => section.address) ?? candidates[0] ?? sections[0];
  const entry = nearest ? result.sectionStatuses.get(nearest.id) ?? status : status;
  const measuredPools = sections.flatMap(section => section.pools.flatMap(pool => {
    const length = swimmingLength(pool);
    return !pool.restricted && length && length > 0 ? [{ length, kind: pool.kind }] : [];
  }));
  const primaryLengths = measuredPools.filter(pool => pool.kind === "lap" || pool.length === 25 || pool.length === 50);
  const lengths = primaryLengths.length ? [...new Set(primaryLengths.map(pool => pool.length))].sort((a, b) => a - b)
    : measuredPools.length ? [Math.max(...measuredPools.map(pool => pool.length))] : [];
  const settings = [...new Set(sections.map(section => section.environment))];
  const disruption = sections.some(section => [section.closure, ...section.notices]
    .some(notice => notice && visitDisruption(section, notice, visitDate)));
  const distance = nearest ? formatDistance(km, locale, units) : "";
  const distancePill = distance ? `<span class="distance">${e(distance)}</span>` : "";
  const { area, link } = facilityCardRoute(result);
  const spa = sections.every(section => section.spaSource);
  const name = area && spa ? found.name : facility.name;
  const title = `<h2><a href="${link}" data-nav="detail">${e(name)}${icon("chevron", 17)}</a></h2>`;
  const spaFeature = spa ? `<span class="feature">${icon("relaxArea", 16)}${e(t("spa"))}</span>` : "";
  const favoriteButton = `<button type="button" class="favorite-button" data-action="favorite" aria-pressed="${favorite}"
    aria-label="${e(t("favoritePool", { name: facility.name }))}" title="${e(t(favorite ? "favoriteRemove" : "favoriteAdd"))}">${icon("heart", 20)}</button>`;
  const grab = reorderable ? `<button type="button" class="favorite-grip icon-button" aria-label="${e(t("reorderFavorite", { name: facility.name }))}"
    title="${e(t("favoriteReorderHint"))}" aria-description="${e(t("favoriteReorderHint"))}" aria-keyshortcuts="ArrowUp ArrowDown">${icon("grip", 19)}</button>` : "";
  const operatorFilterLabel = e(t("filterByOperator", { operator: facility.operator }));
  const operatorFilter = facility.operator ? `<button type="button" class="operator-filter" data-filter-operator="${e(facility.operator)}"
    aria-label="${operatorFilterLabel}" title="${operatorFilterLabel}">${facilityOperatorLogo(facility, true)}</button>` : "";
  const match = result.planMatches.get(found.id);
  const cardStatus = match && !facility.upcoming ? undefined : statusBadge(entry, ctx, {
    planned: Boolean(planned), upcoming: facility.upcoming,
    summarizeWindow: !compact, card: true,
    ...timetableOptions(facility, nearest ? [nearest] : sections, entry, ctx, result.showStatusTimetables === false),
  });
  const plannedWindow = match ? `<div class="today-line">${poolSpan(match.hours.label, locale, hoursLabelNeedsReview(match.hours.label))}
      <span class="interval">${time(match.start)}–${time(match.end)}</span></div>` : "";
  const memberAccess = sections.some(section => section.memberSwimming)
    ? `<span class="feature member-access">${e(t("memberSwimming"))}</span>` : "";
  const rated = rating?.count ? `<span class="feature card-rating">${icon("star", 15)}${e(ratingLabel(rating, ctx))}</span>` : "";
  const matchBadge = matchesFilters ? `<span class="feature filter-match">${icon("check", 14)}${e(t("matchesFilters"))}</span>` : "";
  const amenitySections = spa ? facility.sections.filter(section => section.spaSource) : facility.sections;
  const availableAmenities = amenityKeys.filter(key => facilityAmenity(facility, key, visitDate, amenitySections).available === true);
  const compactAmenities = availableAmenities.filter(key =>
    visitorAmenityKeys.some(visitorKey => visitorKey === key) || poolSetting && selectedAmenities.has(key));
  const orderedAmenities = (keys: AmenityKey[]) =>
    [...keys.filter(key => selectedAmenities.has(key)), ...keys.filter(key => !selectedAmenities.has(key))];
  const amenityLabel = (key: AmenityKey) => {
    if (!poolSetting || !selectedAmenities.has(key)) return t(key);
    const setting = confirmedAmenitySetting(facility, key, visitDate, amenitySections);
    return setting && setting !== poolSetting ? `${t(key)} · ${t(setting)}` : t(key);
  };
  const sourceLinks = sources?.length ? `<div class="card-source-links">${sources.map(({ url, label }) =>
    `<a href="${href(url)}">${e(label)}</a>`).join("")}</div>` : "";
  if (compact) return `<article class="card compact-card" data-facility="${e(facility.id)}">
    <div class="compact-title identity">${title}
      ${disruption ? `<a class="compact-warning" href="${link}#notices" data-nav="detail" aria-label="${e(t("notices"))}" title="${e(t("notices"))}">${icon("warning", 19)}</a>` : ""}
      ${grab}${favoriteButton}
      ${distancePill}
    </div>
    <div class="compact-facts">${cardStatus?.badge ?? ""}${memberAccess}${matchBadge}${spaFeature}
      ${lengths.length ? `<span class="feature length">${icon("length", 14)}${e(formatLengths(lengths, locale, units))}</span>` : ""}
      ${settings.map(kind => `<span class="compact-setting" role="img" title="${e(t(kind))}" aria-label="${e(t(kind))}">${icon(kind, 15)}<span aria-hidden="true">${e(t(kind))}</span></span>`).join("")}
      ${nearby ? "" : operatorFilter}${rated}
      ${nearby ? "" : (poolSetting ? orderedAmenities(compactAmenities) : compactAmenities)
        .map(key => `<span class="feature">${icon(key, 14)}${e(amenityLabel(key))}</span>`).join("")}
    </div>${plannedWindow}${sourceLinks}
  </article>`;
  const place = found.district || facility.municipality;
  const featureTag = (key: AmenityKey) => `<span class="feature" data-pill>${icon(key, 16)}${e(amenityLabel(key))}</span>`;
  const hoursLabel = planned ? t("plannedHours", { day: formattedDate(planned.date, locale, { day: "numeric", month: "short" }) }) : t("todayHours");
  const photo = thumbnails.get(found.id) ?? sections.map(section => thumbnails.get(section.id)).find(Boolean);
  const cover = cardThumbnail(photo, cardThumbnails, failedThumbnails, now);
  const thumb = cover
    ? `<img ${index < 3 ? "src" : "data-src"}="${href(cover.url)}" alt="" decoding="async" referrerpolicy="no-referrer" data-thumbnail="${href(cover.key)}">`
    : "";
  // A countdown describes admission. Water time can continue after that gate closes.
  const remainingHours = needsTimetable(entry) || entry.kind === "booking" ? [] : entry.today;
  return `<article class="card" data-facility="${e(facility.id)}">
    <div class="card-overview">
    <div class="lane-art" aria-hidden="true"><span class="thumb-fallback">${icon("swim", 30)}</span>${thumb}</div>
    <div class="card-info"><div class="identity">
      <div class="card-title">${title}${grab}${favoriteButton}</div>
      ${found.address || distance ? `<p class="address-line">${icon("map", 17)}${found.address ? `<span>${e(found.address)}</span>` : ""}${distancePill}</p>` : ""}
      <p class="card-operator">${icon("district", 17)}${place ? `<span>${e(place)}</span>` : ""}${operatorFilter}${rated}${matchBadge}${spaFeature}</p>
    </div>
    <div class="tags card-features"${expanded ? " data-expanded" : ""}>
      ${lengths.map(length => `<span class="feature length" data-pill>${icon("length", 17)}${e(formatLengths([length], locale, units))}</span>`).join("")}
      ${settings.map(kind => `<span class="feature kind" data-pill>${icon(kind, 16)}${e(t(kind))}</span>`).join("")}
      ${orderedAmenities(availableAmenities).map(featureTag).join("")}
      <button class="more-features" data-action="more-features" hidden></button>
    </div></div>
    </div>
    <div class="card-status">${cardStatus?.markup ?? ""}${memberAccess}
      ${plannedWindow || (remainingHours.length ? `<div class="today-line"><span>${e(hoursLabel)}</span>${intervals(remainingHours, t)}</div>` : "")}
      ${laneInfo.length ? `<div class="today-line">${laneInfo.map(item => `<span>${item.length ? e(formatLengths([item.length], locale, units)) + " · " : ""}${e(t("publicLanes", { count: item.count }))}</span>`).join("")}</div>` : ""}
      ${disruption ? `<a class="notice-link" href="${link}#notices" data-nav="detail">${icon("warning", 16)}${e(t("notices"))}</a>` : ""}
      ${directionsButton(facility, t, area ?? nearest?.id)}
      ${sourceLinks}
    </div>
  </article>`;
}

function groupProgrammes(groups: Hours[]) {
  const programmes: Hours[][] = [];
  for (const group of groups) {
    const programme = programmes.find(([first]) => sameHoursProgramme(first, group));
    if (programme) programme.push(group);
    else programmes.push([group]);
  }
  return programmes;
}

function programmeHours(programme: Hours[], date: string) {
  return programme.find(hours => hoursInPeriod(hours, date)) ?? programme[0];
}

function weekly(section: Section, programme: Hours[], ctx: ViewContext, visitDate: string, heading = true) {
  const { t, locale, now } = ctx;
  const { date } = localClock(now);
  const first = addDays(visitDate, -weekday(visitDate));
  const hours = programmeHours(programme, visitDate);
  const week = hours.week.map((_, index) => addDays(first, index));
  const days = new Intl.DateTimeFormat(locale, week.includes(date) ? { weekday: "long", timeZone: "UTC" }
    : { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const notes = [...new Set(programme.filter(group => week.some(day => hoursInPeriod(group, day))).flatMap(group => group.notes))];
  const allowBookings = section.nonPublicAccess !== "privateHire" && section.nonPublicAccess !== "schoolClubOnly";
  const daily = week.map(day => hoursFor(section, programmeHours(programme, day), day));
  if (hours.kind === "entry" && !notes.length && daily.every(day => !day)) return "";
  return `<div class="hours-group">
    ${heading ? `<h3>${hours.label ? poolSpan(hours.label, locale, hoursLabelNeedsReview(hours.label)) : e(t(hours.kind === "swim" ? "hours" : "publicHours"))}</h3>` : ""}
    <dl class="hours-grid">${week.map((day, index) => {
      const dayLabel = days.format(new Date(day));
      return `<div class="${day === date ? "is-today" : ""}"><dt>${e(dayLabel)}</dt>
        <dd>${intervals(daily[index], t, locale, allowBookings)}</dd></div>`;
    }).join("")}</dl>
    ${notes.length ? `<ul class="plain-notes">${notes.map(note => `<li>${sourceSpan(note, locale, true)}</li>`).join("")}</ul>` : ""}
  </div>`;
}

function uniqueIntervals(entries: Interval[]) {
  const unique = new Map(entries.map(entry => [JSON.stringify([entry.start, entry.end, entry.note]), entry]));
  return [...unique.values()].sort((a, b) => a.start - b.start || a.end - b.end);
}

function exceptionSummary(section: Section, programmes: Hours[][], day: string, { t, locale }: ViewContext) {
  const readHours = section.reservationOnly ? hoursFor : publicHoursFor;
  const groups = programmes.map(programme => programmeHours(programme, day));
  const windows = groups.map(group => readHours(section, group, day));
  const rows = windows.flatMap(window => window ?? []);
  const allowBookings = section.nonPublicAccess !== "privateHire" && section.nonPublicAccess !== "schoolClubOnly";
  const published = uniqueIntervals(rows.filter(entry => section.reservationOnly ? allowBookings && generallyBookable(entry) : !entry.restricted));
  if (!published.length) return rows.length ? e(t("limited")) : intervals(windows.includes(null) ? null : [], t);
  if (!section.reservationOnly && section.hours.some(group => group.kind === "entry")) {
    // Preserve the published water time for sessions with public admission.
    // A gate can close before the water does, even just as the swim starts.
    const early = section.hours.filter(group => group.kind === "entry" && group.entryBeforeSwim)
      .flatMap(group => hoursFor(section, group, day) ?? []).filter(entry => !entry.restricted);
    const swimming = uniqueIntervals(groups.flatMap((group, index) => {
      const arrivals = windows[index]?.filter(entry => !entry.restricted);
      if (!arrivals?.length) return [];
      return (hoursFor(section, group, day) ?? []).filter(swim => !swim.restricted &&
        arrivals.some(entry => entry.start < swim.end && (entry.end > swim.start ||
          entry.end === swim.start && early.some(gate => gate.start === entry.start && gate.end === entry.end))));
    }));
    const ranges = (entries: Interval[]) => [...new Set(entries.map(entry => `${time(entry.start)}–${time(entry.end)}`))].join(", ");
    if (swimming.length && ranges(swimming) !== ranges(published)) {
      const conditions = [...new Set(published.flatMap(item => item.note && !swimming.some(swim => swim.note === item.note) ? [item.note] : []))];
      const entry = [e(t("openWindow", { hours: ranges(published) })), ...conditions.map(note => sourceSpan(note, locale, true))];
      return `${intervals(swimming, t, locale)} <small>${entry.join(" · ")}</small>`;
    }
  }
  return intervals(published, t, locale, allowBookings);
}

function holidayRows(section: Section, ctx: ViewContext, programmes: Hours[][], visitDate: string) {
  const { t, locale, now } = ctx;
  const { date } = localClock(now);
  const changes = section.exceptions.filter(item => item.to >= date && item.kind !== "gym" &&
    section.hours.some(group => group.kind !== "gym" && (!item.kind || item.kind === group.kind) && (!item.label || group.label === item.label)));
  const dated = [...new Set(changes.flatMap(item => {
    const first = item.from < date ? date : item.from;
    const days = [first];
    while (days.length < 7 && days[days.length - 1] < item.to) days.push(addDays(first, days.length));
    return days;
  }))].sort().slice(0, 7);
  if (!dated.includes(visitDate) && changes.some(rule => noticeApplies(rule, visitDate))) dated.push(visitDate);
  const rows = new Map<string, { name?: string; hours: string }>();
  if (programmes.length) for (const day of dated) rows.set(day, { hours: exceptionSummary(section, programmes, day, ctx) });
  const upcoming = upcomingHolidays(section.holidays, date).filter(day => !rows.has(day.date) && !changes.some(rule =>
    rule.intervals && rule.kind !== "entry" && noticeApplies(rule, day.date))).slice(0, 7);
  for (const day of upcoming) {
    const hours = section.closure && noticeApplies(section.closure, day.date) ? t("closed") : day.kind === "cap"
      ? day.start === undefined ? t("cap", { time: time(day.end ?? 0) }) : `${time(day.start)}–${time(day.end ?? 0)}`
      : t(day.kind === "closed" ? "closed" : "regular");
    rows.set(day.date, { name: day.name, hours: e(hours) });
  }
  if (!rows.size) return "";
  return `<details class="holiday" data-disclosure="rules"><summary>${e(t("holiday"))}</summary><dl class="hours-grid">
    ${[...rows].sort(([a], [b]) => a.localeCompare(b)).map(([day, { name, hours }]) =>
      `<div><dt>${e(formattedDate(day, locale))}${name ? ` <small>${sourceSpan(name, locale)}</small>` : ""}</dt><dd>${hours}</dd></div>`).join("")}
  </dl></details>`;
}

function facilityNotices(facility: Facility, ctx: ViewContext, expanded: boolean, date: string) {
  const today = localClock(ctx.now).date;
  const notices = facility.sections.flatMap(section => [section.closure, ...section.notices]
    .filter(notice => notice && (!notice.to || notice.to >= today)).map(notice => ({ section, notice: notice! })));
  const areaName = (area: Section) => facility.sections.some(other => other !== area && other.environment === area.environment)
    ? poolSpan(area.name, ctx.locale) : e(ctx.t(area.environment));
  const noticeKey = ({ section, notice }: (typeof notices)[number]) => JSON.stringify([section.id, notice.text, notice.url]);
  const active = notices.filter(({ section, notice }) => visitDisruption(section, notice, date));
  const other = notices.filter(({ section, notice }) => !visitDisruption(section, notice, date));
  const stamp = (value?: string) => value ? `<time datetime="${e(value)}">${e(formattedDate(value, ctx.locale))}</time>` : "";
  const periods = (items: typeof notices) => {
    const ranges = items.map(({ notice: { from, to } }) => from === to ? stamp(from) : `${stamp(from)}–${stamp(to)}`);
    const dates = [...new Set(ranges.filter(Boolean))].sort();
    return dates.length ? `<small>${dates.join(" · ")}</small> · ` : "";
  };
  const panel = (items: typeof notices, alert: boolean, id: string, open: boolean) => {
    const unique = groupByLabel(items, noticeKey).map(([, group]) => ({ ...group[0], group }));
    if (!unique.length) return "";
    const priority = ({ section, notice }: typeof unique[number]) =>
      notice === section.closure && facility.sections.length === 1 ? 4 :
        notice.unavailableAmenities?.length || notice.from || notice.to ? 3 : notice === section.closure ? 2 : 1;
    if (alert) unique.sort((a, b) => priority(b) - priority(a));
    const first = unique[0];
    const preview = alert && (first.notice !== first.section.closure ||
      date !== today || availability(facility, ctx.now, ctx.online, [first.section]).kind === "closed") ? `<span class="notice-preview">${facility.sections.length > 1 ? areaName(first.section) + " · " : ""}${sourceSpan(first.notice.text, ctx.locale, true)}</span>` : "";
    const areas = [...new Set(unique.map(({ section }) => section))];
    return `<details class="panel notices${alert ? " notices-active" : ""}" id="${id}"${open ? " open" : ""}>
      <summary>${icon(alert ? "warning" : "info", 18)} ${e(ctx.t(alert ? "notices" : "otherNotices"))} · ${unique.length}${preview}</summary>
      ${areas.map(area => `<div class="notice-group">
        ${facility.sections.length > 1 ? `<h2>${areaName(area)}</h2>` : ""}
        <ul>${unique.filter(({ section }) => section === area).map(({ notice, group }) =>
          `<li>${periods(group)}${sourceSpan(notice.text, ctx.locale, true)} <a href="${href(notice.url)}" target="_blank" rel="noopener">${e(ctx.t("sourceNotice", { operator: facility.operator || facility.name }))}${icon("external", 13)}</a></li>`).join("")}</ul>
      </div>`).join("")}</details>`;
  };
  return { active: panel(active, true, "notices", expanded),
    other: panel(other, false, active.length ? "other-notices" : "notices", expanded && !active.length) };
}

function linkTitle(link: { title?: string; label?: string; url: string }) {
  return link.title ?? link.label ?? link.url;
}

function scheduleRows(section: Section, ctx: ViewContext, visitDate: string) {
  const { t, now, locale, online } = ctx;
  const today = localClock(now).date;
  const rows = section.schedules.map((schedule, index) => {
    if (schedule.to && schedule.to < today) return "";
    const active = online && schedule.to && schedule.checkedAt && fresh({ url: schedule.url, checkedAt: schedule.checkedAt }, now)
      ? schedule.windows?.filter(window => window.date >= today && (!schedule.from || window.date >= schedule.from) && window.date <= schedule.to!) ?? [] : [];
    const dates = [...new Set(active.map(window => window.date))].sort();
    const selected = dates.includes(visitDate) ? visitDate : dates[0];
    const datedTitle = !sourceTextIsOriginal() && locale === "en" && schedule.from && schedule.to && /\.pdf(?:[?#]|$)/iu.test(schedule.url)
      && (schedule.length || /simhoppsbassäng/iu.test(linkTitle(schedule)))
      ? `${schedule.length ? `${formatLengths([schedule.length], locale, ctx.units)} pool schedule` : "Diving pool schedule"} · ${formattedDate(schedule.from, locale)}${schedule.to === schedule.from ? "" : "–" + formattedDate(schedule.to, locale)} (PDF)` : "";
    const title = datedTitle || localizedSource(linkTitle(schedule), locale).text;
    return `<div class="schedule-source"><a href="${href(schedule.url)}" target="_blank" rel="noopener">${datedTitle ? e(datedTitle) : sourceSpan(linkTitle(schedule), locale)}</a>
      ${dates.length ? `<details class="schedule" data-disclosure="${e(JSON.stringify([schedule.url, schedule.length, linkTitle(schedule), schedule.from, schedule.to]))}"><summary aria-label="${e(t("viewTimes"))} · ${e(title)}">${e(t("viewTimes"))}</summary>
        <label>${e(t("date"))} <select aria-label="${e(t("date"))} · ${e(title)}" data-schedule="${e(section.id)}:${index}">
        ${dates.map(date => `<option value="${date}"${date === selected ? " selected" : ""}>${e(formattedDate(date, locale, { weekday: "short", day: "numeric", month: "short" }))}</option>`).join("")}
        </select></label>
        <dl class="hours-grid lane-grid" data-windows="${e(section.id)}:${index}">${laneRows(selected, active, ctx)}</dl>
      </details>` : ""}</div>`;
  }).join("");
  return rows ? `<h3>${e(t("schedule"))}</h3>${rows}` : "";
}

export function laneRows(date: string, windows: NonNullable<Section["schedules"][number]["windows"]>, { t, locale }: ViewContext) {
  return windows.filter(window => window.date === date).sort((a, b) => a.start - b.start || a.end - b.end).map(window => `<div><dt>${time(window.start)}–${time(window.end)}</dt><dd>
    ${window.publicLanes === null ? "" : `<strong>${e(t("publicLanes", { count: window.publicLanes }))}</strong>`}
    ${window.activities.length ? `<small>${window.activities.map(activity => sourceSpan(activity, locale, true)).join(" · ")}</small>` : ""}</dd></div>`).join("");
}

function sectionHeading(section: Section, facility: Facility, { t, locale }: ViewContext) {
  const byName = facility.sections.some(other => other !== section && other.environment === section.environment);
  const title = byName ? poolSpan(section.name, locale) : e(t(section.environment));
  const heading = `<h2>${icon(section.environment)}${title}</h2>`;
  if (byName || section.name === facility.name || localizedPoolLabel(section.name, locale).text === t(section.environment)) return heading;
  return `<div>${heading}<small class="muted">${poolSpan(section.name, locale)}</small></div>`;
}

function bookingLinks(facility: Facility, section: Section) {
  return (section.booking ?? []).filter(link => href(link.url) !== "#" &&
    (facility.operator !== "Medley" || link.url === section.sources.booking?.url));
}

function reservationLinks(facility: Facility, section: Section) {
  return section.reservationOnly ? bookingLinks(facility, section) : [];
}

function sectionHours(section: Section, facility: Facility, ctx: ViewContext,
  { showHoursNote, summaryStatus, summarizedSections, main, visitDate, spaLinks }: {
    showHoursNote: boolean; summaryStatus?: string; summarizedSections?: Set<string>; main: Section; visitDate: string; spaLinks: ReadonlyMap<string, string>;
  }) {
  const { t, locale, now, online } = ctx;
  const status = availability(facility, now, online, [section]);
  const booking = reservationLinks(facility, section);
  const publicToday = needsTimetable(status) ? null : status.today;
  const date = localClock(now).date;
  const weekStart = addDays(visitDate, -weekday(visitDate));
  const closedThisWeek = section.closure && noticeApplies(section.closure, weekStart) && noticeApplies(section.closure, addDays(weekStart, 6));
  const futureClosure = closedThisWeek && date < weekStart && online && fresh(section.sources.hours, now);
  const swimHours = section.hours.filter(group => group.kind === "swim");
  const swimProgrammes = groupProgrammes(swimHours);
  const gates = section.hours.filter(group => group.kind === "entry" && (!closedThisWeek || !swimHours.length || group.notes.length));
  const entryHours = groupProgrammes(gates).map(programme => weekly(section, programme, ctx, visitDate)).join("");
  const showToday = !closedThisWeek || status.kind !== "closed";
  const { url, referenceDate } = section.sources.hours;
  const sourceUrl = href(url);
  const checked = referenceDate ? e(t("checked", { date: formattedDate(referenceDate, locale) })) : "";
  const officialHours = sourceUrl === "#" ? "" : `<a href="${sourceUrl}" target="_blank" rel="noopener">${e(t("officialHours"))}</a>`;
  const showHours = showHoursNote || checked || (closedThisWeek && status.kind === "unconfirmed");
  const website = sectionWebsite(section);
  const areaLink = section !== main && website !== sectionWebsite(main) && website !== url && website !== section.spaSource && href(website) !== "#"
    ? `<a href="${href(website)}" target="_blank" rel="noopener">${e(t("website"))}</a>` : "";
  const spaLink = section.spaSource && section.spaSource !== sectionWebsite(main) && section.spaSource !== url && !spaLinks.has(section.spaSource)
    ? `<a href="${href(section.spaSource)}" target="_blank" rel="noopener">${e(section.spaName ?? t("spa"))}</a>` : "";
  const sourceDetails = [checked, showHours && officialHours, areaLink, spaLink].filter(Boolean).join(" · ");
  const options = timetableOptions(facility, [section], status, ctx);
  const useBookingLink = status.kind === "unconfirmed" && booking.length && !options.access && !options.timetables && !options.detailed;
  const badge = useBookingLink || (needsTimetable(status) && summarizedSections?.has(section.id)) ? ""
    : statusBadge(status, ctx, options).markup;
  const sectionStatus = (badge === summaryStatus ? "" : badge) +
    (section.memberSwimming ? `<span class="feature member-access">${e(t("memberSwimming"))}</span>` : "");
  return `<section class="panel" data-detail-section="${e(section.id)}"><div class="panel-title">${sectionHeading(section, facility, ctx)}
    ${sectionStatus ? `<div class="status-stack">${sectionStatus}</div>` : ""}</div>
    ${section.address && section.address !== main.address ? `<p class="muted">${e(section.address)}</p>` : ""}
    ${booking.length ? `<ul class="links">${booking.map(link =>
      `<li><a href="${href(link.url)}" target="_blank" rel="noopener">${sourceSpan(linkTitle(link), locale)}</a></li>`).join("")}</ul>` : ""}
    ${!section.reservationOnly && showToday && publicToday ? `<div class="section-today"><strong>${e(t("todayHours"))}</strong>${intervals(publicToday, t)}</div>` : ""}
    ${sourceDetails ? `<p class="muted hours-source">${sourceDetails}</p>` : ""}
    ${entryHours.length ? `<details class="entry"><summary>${e(t("publicHours"))}</summary>${entryHours}</details>` : ""}
    ${closedThisWeek && swimProgrammes.length && !swimHours.some(group => group.notes.length)
      ? status.kind !== "closed" && !futureClosure ? "" : `<p class="week-closed">${e(t("closed"))} · ${e(formattedDate(weekStart, locale))} – ${e(formattedDate(addDays(weekStart, 6), locale))}</p>`
      : swimProgrammes.map(programme => weekly(section, programme, ctx, visitDate)).join("")}
    ${holidayRows(section, ctx, swimProgrammes, visitDate)}${scheduleRows(section, ctx, visitDate)}
  </section>`;
}

function poolDetails(section: Section, facility: Facility, ctx: ViewContext, summaryStatus?: string) {
  const { t, locale, now, online, units } = ctx;
  const status = availability(facility, now, online, [section]);
  const sectionStatus = status.kind === "unconfirmed" ? "" : statusBadge(status, ctx).markup;
  const badge = sectionStatus && sectionStatus !== summaryStatus ? `<div class="status-stack">${sectionStatus}</div>` : "";
  const count = section.poolCount === undefined ? "" : `<span class="feature length">${e(t("poolCount", { count: section.poolCount }))}</span>`;
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  // Small depths such as 0.17 m must not round to zero in imperial units.
  const measurement = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const dimensions = (...values: number[]) => [...new Set(values)]
    .map(value => measurement.format(units === "imperial" ? value / 0.3048 : value)).join("–") + (units === "imperial" ? " ft" : " m");
  return `<section class="panel" data-detail-section="${e(section.id)}"><div class="panel-title">${sectionHeading(section, facility, ctx)}
    ${badge || count ? `<div class="tags">${count}${badge}</div>` : ""}</div>
    ${section.pools.length ? `<ul class="pool-list">${section.pools.map(pool => {
      const metres = swimmingLength(pool);
      const temperature = pool.temperature ?? pool.temperatureRangeApproximate;
      const temperatureText = temperature && [...new Set(temperature)].map(value => format.format(value)).join("–");
      const { depth, depthMaximum, depthApproximate } = poolDepth(section, pool);
      const waterDepth = depth ? dimensions(...depth)
        : depthMaximum ? "≤ " + dimensions(depthMaximum)
          : depthApproximate ? "≈ " + dimensions(depthApproximate) : "";
      // In an unusually wide basin the shorter side may be the swimming direction.
      // Keep the measurements together without inferring which side is the length.
      const sides = pool.width && pool.length && pool.width > pool.length && !pool.swimLength
        ? dimensions(pool.length) + " × " + dimensions(pool.width) : "";
      const length = sides || (metres ? formatLengths([metres], locale, units) : "");
      const name = localizedPoolLabel(pool.name, locale, accessWording(pool.name)).text;
      const repeatsLength = length && name.split(" · ").some(part => part.replaceAll("\u00a0", " ") === length.replaceAll("\u00a0", " "));
      return `<li><strong>${poolSpan(pool.name, locale, accessWording(pool.name))}</strong>
      <div class="tags">${pool.quantity && pool.quantity > 1 && !/(?:×\s*\d+|^\d+\s*×)/u.test(name) ? `<span class="feature">×${format.format(pool.quantity)}</span>` : ""}
      ${pool.restricted ? `<span class="feature">${e(t("limited"))}</span>` : ""}
      ${length && !repeatsLength ? `<span class="feature length">${icon("length", 16)}${e(length)}</span>` : ""}
      ${pool.width && !sides ? `<span class="feature">${e(t("poolWidth"))} ${e(dimensions(pool.width))}</span>` : ""}
      ${waterDepth ? `<span class="feature">${e(t("poolDepth"))} ${e(waterDepth)}</span>` : ""}
      ${temperatureText ? `<span class="feature">${pool.temperatureRangeApproximate ? "≈ " : ""}${e(temperatureText)} °C</span>`
        : pool.temperatureMinimum === undefined ? "" : `<span class="feature">≥ ${e(format.format(pool.temperatureMinimum))} °C</span>`}
      ${pool.temperatureApproximate === undefined ? "" : `<span class="feature">≈ ${e(format.format(pool.temperatureApproximate))} °C</span>`}
      ${pool.lanes ? `<span class="feature">${e(t("lanes", { count: pool.lanes }))}</span>` : ""}</div></li>`; }).join("")}</ul>`
      : `<p class="muted">${e(t("unpublished"))}</p>`}</section>`;
}

function amenitiesDetails(facility: Facility, ctx: ViewContext, date: string) {
  const { t, locale } = ctx;
  const format = new Intl.NumberFormat(locale);
  return `<section class="panel"><h2>${e(t("amenity"))}</h2>
    <dl class="hours-grid amenities">${amenityKeys.map(key => [key, facilityAmenity(facility, key, date)] as const)
      .filter(([key, amenity]) => key !== "babysim" && !visitorAmenityKeys.some(item => item === key) || amenity.available !== null)
      .map(([key, amenity]) => {
      return `<div><dt>${icon(key, 18)} ${e(t(key))}</dt><dd>${key === "babysim" && amenity.source && amenity.available ?
        `<a href="${href(amenity.source.url)}" target="_blank" rel="noopener">${e(t("babysim"))} ${icon("external", 13)}</a>` :
        amenity.available ? `<span class="available-mark" role="img" aria-label="${e(t("present"))}">${icon("check", 18)}</span>` :
        e(t(amenity.available === null ? "unpublished" : "absent"))}
        ${amenity.count !== undefined ? ` · ${format.format(amenity.count)}` : ""}</dd></div>`;
    }).join("")}</dl>
  </section>`;
}

function gymDetails(facility: Facility, ctx: ViewContext, visitDate: string) {
  const groups = facility.sections.flatMap(section => groupProgrammes(section.hours.filter(group => group.kind === "gym"))
    .map(groups => weekly(section, groups, ctx, visitDate, !!groups[0].label && !/^gym(?:met)?$/iu.test(groups[0].label.trim()))));
  return groups.length ? `<section class="panel"><h2>${icon("gym")} ${e(ctx.t("gym"))}</h2>${groups.join("")}</section>` : "";
}

function classLinkKind(address: string) {
  if (!URL.canParse(address)) return;
  const { hostname, pathname } = new URL(address);
  if (hostname === "aktivitetsbokningen.stockholm.se" || /\/boka-pass(?:\/|$)/iu.test(pathname)) return "booking";
  if (/\/(?:simskola|kurser-inom-traning)(?:\/|$)/iu.test(pathname)) return "lessons";
}

function classLinks(facility: Facility) {
  const links = facility.sections.flatMap(section => section.booking).filter(link => classLinkKind(link.url));
  return [...new Map(links.map(link => [link.url, link])).values()];
}

function courseSources(facility: Facility, visitDate: string) {
  return facility.sections.flatMap(section => (["classes", "babysim"] as const).flatMap(key => {
    const { available, source, guidance } = sectionAmenity(section, key, visitDate);
    if (!available || !source) return [];
    return [{ section, key, url: source.url, guidance: key === "classes" ? guidance : undefined }];
  }));
}

function classesDetails(facility: Facility, links: ReturnType<typeof classLinks>, courses: ReturnType<typeof courseSources>,
  { t, locale, now, online }: ViewContext) {
  const { date, minute } = localClock(now);
  const schedule = facility.classes;
  const published = schedule && schedule.date === date && online && fresh(schedule.source, now) &&
    (!schedule.sessions.length || facilityAmenity(facility, "classes", date).available === true);
  const sessions = schedule?.sessions.filter(session => session.end > minute).sort((a, b) => a.start - b.start || a.end - b.end) ?? [];
  const bookingLink = links.find(link => classLinkKind(link.url) === "booking");
  const official = schedule?.source.url ?? (bookingLink && facility.operator === stockholmOperator
    ? "https://etjanster.stockholm.se/Aktivitetsbokningen/exercise" : bookingLink?.url);
  const otherLinks = links.filter(link => link.url !== official &&
    !(link === bookingLink && facility.operator === stockholmOperator && official === "https://etjanster.stockholm.se/Aktivitetsbokningen/exercise"));
  // An article about a term or an on-demand class is useful to visitors.
  // It does not establish a session on today's timetable.
  const providers = groupByLabel(courses, course => course.url).map(([url, items]) => {
    const names = [...new Set(items.map(item => t(item.key)))];
    const scopes = [...new Set(items.map(item => item.section))];
    const where = scopes.length === facility.sections.length ? "" : scopes.map(section => poolSpan(section.name, locale)).join(" · ") + " · ";
    const listed = url === official || otherLinks.some(link => link.url === url);
    const link = listed ? "" : `<a href="${href(url)}" target="_blank" rel="noopener">${e(names.join(" · "))}</a>`;
    const notes = [...new Set(items.map(item => item.guidance).filter((note): note is string => !!note))];
    const details = [link, ...notes.map(note => sourceSpan(note, locale, true))].filter(Boolean).join(" · ");
    return details ? `<li>${where}${details}</li>` : "";
  }).join("");
  return `<section class="panel classes-panel"><h2>${icon("classes")} ${e(t("todayClasses"))}</h2>
    ${official ? `<a class="button subtle class-booking" href="${href(official)}" target="_blank" rel="noopener">
      ${icon("external", 16)}${e(t("viewClassSchedule"))}</a>` : ""}
    ${published ? sessions.length ? `<ul class="class-sessions">${sessions.map(session =>
       `<li><span><time datetime="${time(session.start)}">${time(session.start)}</time>–<time datetime="${time(session.end)}">${time(session.end)}</time></span>
        <strong>${sourceSpan(session.name, locale, accessWording(session.name))}</strong></li>`).join("")}</ul>`
      : `<p>${e(t("noClassesToday"))}</p>`
      : `<p class="muted">${e(t("classesUnconfirmed"))}</p>`}
    ${otherLinks.length || providers ? `<ul class="links">${providers}${otherLinks.map(link =>
      `<li><a href="${href(link.url)}" target="_blank" rel="noopener">${sourceSpan(linkTitle(link), locale)}</a></li>`).join("")}</ul>` : ""}
  </section>`;
}

function photosView(facility: Facility, ctx: ViewContext) {
  const photos = gallery(facility);
  const { t, locale } = ctx;
  const captions = photos.map(photo => localizedSource(photo.caption || facility.name, locale));
  const counts = new Map<string, number>();
  for (const { text } of captions) counts.set(text, (counts.get(text) ?? 0) + 1);
  return `<section class="panel"><h2>${icon("photo")}${e(t("photos"))}</h2><div class="photo-grid">
    ${photos.map((photo, index) => {
      const { text, lang } = captions[index];
      const label = counts.get(text) === 1 ? text : `${text} · ${index + 1} / ${photos.length}`;
      return `<figure><button class="photo" data-photo="${index}" data-photo-key="${e(galleryIdentity(photo))}" lang="${lang}" aria-label="${e(label)}">
      <img src="${href(photo.url)}" data-preview="${photo.preview ? href(photo.preview) : ""}" loading="lazy" decoding="async" alt="${e(label)}" referrerpolicy="no-referrer">
      <span class="photo-error" hidden>${icon("photo")}${e(t("photoError"))}</span></button>
      <figcaption>${photo.caption ? sourceSpan(photo.caption, locale) : ""}
        <a href="${href(photo.source)}" target="_blank" rel="noopener">${e(t("photoBy"))} · ${e(photoAttribution(photo, facility.operator))}</a>
        ${photo.license ? `<a href="${href(photo.license.url)}" target="_blank" rel="license noopener">${e(photo.license.name)}</a>` : ""}</figcaption></figure>`; }).join("")}
    </div></section>`;
}

// Keep each source's time, but print a shared calendar date only once per list.
function checkedLinks<T>(items: T[], sourceOf: (item: T) => Source, render: (item: T, stamp: string) => string,
  t: Translate, locale: Language) {
  const groups = groupByLabel(items, item => {
    const { checkedAt } = sourceOf(item);
    return checkedAt ? localClock(new Date(checkedAt)).date : "";
  });
  return groups.map(([date, entries]) => {
    const shared = date && entries.length > 1;
    const heading = shared ? `<small>${e(t("checked", { date: formattedDate(date, locale) }))}</small>` : "";
    const links = entries.map(item => {
      const { checkedAt } = sourceOf(item);
      const stamp = !checkedAt ? "" : checkedAt.length === 10
        ? shared ? "" : t("checked", { date: formattedDate(checkedAt, locale) })
        : shared ? formattedDate(checkedAt, locale, { timeStyle: "short" })
        : t("checked", { date: formattedDate(checkedAt, locale, { dateStyle: "medium", timeStyle: "short" }) });
      return render(item, stamp ? `<small>${e(stamp)}</small>` : "");
    }).join("");
    return `${heading}<ul class="links">${links}</ul>`;
  }).join("");
}

function sources(facility: Facility, ctx: ViewContext) {
  const { t, locale } = ctx;
  const found = new Map<string, Source>();
  const register = (source?: Source) => {
    if (!source) return;
    const previous = found.get(source.url);
    if (!previous?.checkedAt || Date.parse(source.checkedAt) > Date.parse(previous.checkedAt)) found.set(source.url, source);
  };
  register(facility.classes?.source);
  register(facility.babysim);
  for (const section of facility.sections) for (const source of [
    ...Object.values(section.sources), ...section.admission ?? [],
    ...section.hours.map(group => group.source),
    ...section.schedules.map(({ url, checkedAt = "" }) => ({ url, checkedAt })),
    ...[section.closure?.url, ...section.notices.map(notice => notice.url),
      section.contact?.source, section.contact?.phoneSource, section.contact?.emailSource]
      .map(url => url ? { url, checkedAt: "" } : undefined),
    ...section.pools.flatMap(pool => [pool.lanesSource, pool.temperatureSource, pool.temperatureMinimumSource]),
    ...Object.values(section.amenities).map(amenity => amenity?.source),
    section.spaSource ? { url: section.spaSource, checkedAt: "" } : undefined,
  ]) register(source);
  const addresses = [...found.keys()].map(url => new URL(url));
  const labels = new Map<string, string>();
  for (const [prefix, variants] of groupByLabel(addresses, url => url.host + url.pathname)) {
    for (const url of variants) labels.set(url.href, prefix + (variants.length > 1 ? url.search + url.hash : ""));
  }
  return `<details class="panel sources"><summary class="detail-section-toggle">${e(t("sources"))}</summary>
    ${locale === marketInfo.language ? "" : `<p class="muted">${e(t("sourceTranslation"))}</p>
      <button class="button subtle" data-action="source-original" aria-pressed="${sourceTextIsOriginal()}">${e(t("sourceOriginal"))}</button>`}
    ${checkedLinks([...found.values()], source => source, (source, stamp) =>
      `<li><a href="${href(source.url)}" target="_blank" rel="noopener">${e(labels.get(new URL(source.url).href) ?? source.url)}</a> ${stamp}</li>`, t, locale)}</details>`;
}

function visitInformation(facility: Facility, sections: Section[], { t, locale, now }: ViewContext, visitDate: string) {
  const scope = (areas: Section[]) => areas.length === sections.length ? "" : `<strong>${areas.map(area =>
    poolSpan(area.name, locale)).join(" · ")}</strong> · `;
  const notes = groupByLabel(sections.flatMap(section => {
    const advice = new Set(section.visit?.notes);
    for (const key of amenityKeys) {
      // Class instructions accompany the course link. Visitor restrictions
      // belong here, including explicit age limits and booking conditions.
      if (key === "classes") continue;
      const { available, source, guidance } = sectionAmenity(section, key, visitDate);
      if (typeof available === "boolean" && guidance && source?.url && Number.isFinite(Date.parse(source.checkedAt))) {
        advice.add(guidance);
      }
    }
    return [...advice].map(note => ({ section, note }));
  }), item => item.note);
  const destinations = groupByLabel(sections.flatMap(section => {
    // Drop-in pools may still offer advance tickets or optional day passes.
    const extra = section.reservationOnly ? [] : bookingLinks(facility, section).filter(link => !classLinkKind(link.url));
    return [...section.visit?.links ?? [], ...extra].map(link => ({ section, link }));
  }), item => item.link.url);
  // A single page can document admission fees, accessibility and visitor rules.
  // Keep the descriptions together without repeating the destination.
  const linkTitles = (items: (typeof destinations)[number][1], title?: string) => {
    const captions = groupByLabel(items, item => linkTitle(item.link))
      .filter(([label]) => !title?.toLocaleLowerCase(locale).includes(label.toLocaleLowerCase(locale)))
      .map(([label, entries]) => scope([...new Set(entries.map(({ section }) => section))]) + sourceSpan(label, locale));
    return [title && sourceSpan(title, locale, true), ...captions].filter(Boolean).join(" · ");
  };
  const shared = new Map<string, (typeof destinations)[number][1]>();
  const links = destinations.flatMap(([url, items]) => {
    const priced = items.filter(({ section }) => section.admission?.some(item => item.url === url));
    if (priced.length) shared.set(url, priced);
    const other = items.filter(item => !priced.includes(item));
    return other.length ? [[url, other] as const] : [];
  });
  const admission = new Map<string, { source: NonNullable<Section["admission"]>[number]; areas: Set<string>; values: string[] }>();
  for (const section of sections) for (const source of section.admission ?? []) {
    const values = admissionVisible(source, now) ? [...source.prices, ...source.terms] : [];
    const key = JSON.stringify([source.url, source.title, source.scope, values]);
    const rule = admission.get(key);
    if (rule) {
      rule.areas.add(section.name);
      if (Date.parse(rule.source.checkedAt) < Date.parse(source.checkedAt)) rule.source = source;
    } else admission.set(key, { source, areas: new Set([section.name]), values });
  }
  if (!notes.length && !links.length && !admission.size) return "";
  return `<details class="panel" data-disclosure="visit"><summary class="detail-section-toggle">${e(t("beforeYouGo"))}</summary>
    ${notes.length ? `<ul class="plain-notes">${notes.map(([note, items]) =>
      `<li>${scope(items.map(({ section }) => section))}${sourceSpan(note, locale, true)}</li>`).join("")}</ul>` : ""}
    ${checkedLinks([...admission.values()], item => item.source, ({ source, areas, values }, stamp) => `<li>
      <a href="${href(source.url)}" target="_blank" rel="noopener">${linkTitles(shared.get(source.url)?.filter(item => areas.has(item.section.name)) ?? [], source.title)}</a>
      ${sections.length > 1 ? `<small> · ${e(new Intl.ListFormat(locale).format([...areas].map(name => localizedPoolLabel(name, locale).text)))}</small>` : ""}
      ${stamp}
      ${values.length ? `${source.scope ? `<div class="muted">${poolSpan(source.scope, locale, true)}</div>` : ""}
        <ul class="plain-notes">${values.map(value => `<li>${sourceSpan(value, locale, true)}</li>`).join("")}</ul>` : ""}</li>`, t, locale)}
    ${links.length ? `<ul class="links">${links.map(([url, items]) =>
      `<li><a href="${href(url)}" target="_blank" rel="noopener">${linkTitles(items)}</a></li>`).join("")}</ul>` : ""}
    </details>`;
}

function contactInformation(sections: Section[], t: Translate) {
  if (!sections.some(section => section.contact)) return "";
  const details = new Map<string, { areas: Section[]; row: string }>();
  for (const section of sections) {
    const { contact } = section;
    const add = (key: string, row: string) => {
      const existing = details.get(key);
      if (existing) {
        if (!existing.areas.includes(section)) existing.areas.push(section);
      } else details.set(key, { areas: [section], row });
    };
    const address = section.address?.trim();
    const email = contact?.email?.trim();
    const facebook = contact?.facebook?.trim();
    if (address) add(`address:${address.normalize("NFC").replace(/\s+/gu, " ").toLocaleLowerCase("sv")}`,
      `<li>${icon("map", 17)}<span>${e(address)}</span></li>`);
    for (const { number, label } of phoneContacts(contact?.phone, activeMarket)) add(`phone:${number}`,
      `<li>${icon("phone", 17)}<span><a href="tel:${e(number)}" data-tooltip="${e(t("phone"))}">${e(label)}</a></span></li>`);
    if (email) add(`email:${email}`,
      `<li>${icon("envelope", 17)}<span><a href="mailto:${e(email)}" data-tooltip="${e(t("email"))}">${e(email)}</a></span></li>`);
    if (facebook) add(`facebook:${facebook}`,
      `<li>${icon("external", 17)}<a href="${href(facebook)}" target="_blank" rel="noopener">Facebook</a></li>`);
  }
  if (!details.size) return "";
  const groups = new Map<string, { areas: Section[]; rows: string[] }>();
  for (const { areas, row } of details.values()) {
    const key = areas.map(area => area.id).join(",");
    const group = groups.get(key);
    if (group) group.rows.push(row);
    else groups.set(key, { areas, rows: [row] });
  }
  const label = (area: Section) => sections.some(other => other !== area && other.environment === area.environment)
    ? area.name : t(area.environment);
  return `<details class="panel" data-disclosure="contact"><summary class="detail-section-toggle">${e(t("contact"))}</summary>
    ${[...groups.values()].sort((a, b) => b.areas.length - a.areas.length).map(({ areas, rows }) =>
      `<div class="contact-section">
        ${areas.length < sections.length ? `<h3>${e(areas.map(label).join(" · "))}</h3>` : ""}
        <ul class="contact-list">${rows.join("")}</ul>
      </div>`).join("")}</details>`;
}

function plannedSummary(facility: Facility, areaId: string | undefined, plan: SharedSwimPlan, { t, now, online, locale, units }: ViewContext) {
  const today = localClock(now).date;
  if (plan.date < today || plan.date >= addDays(today, planDateCount)) return "";
  const filters = { ...initialFilters(), length: plan.length ?? 0, temperature: plan.temperature ?? 0, plan };
  const includeSection = (section: Section) => !areaId || section.id === areaId;
  const [result] = findFacilities([facility], filters, "name", undefined, now, online, undefined, { includeSection });
  const section = result?.sections.find(area => area.address) ?? result?.sections[0];
  const match = section && result.planMatches.get(section.id);
  const unavailable = !match && findFacilities([facility], filters, "name", undefined, now, online, undefined,
    { includeSection, includeOutsideHours: true })[0];
  const programmes = facility.sections.filter(includeSection);
  const selected = section ?? (areaId ? programmes[0] : undefined);
  const detailed = !match && detailedTimetable(facility, programmes, now, online, plan.date);
  const status = match ? "plannedEntry" : unavailable && unavailable.status.kind !== "unconfirmed" && unavailable.status.kind !== "booking" ? "swimPlanUnavailable"
    : unavailable && unavailable.status.kind === "booking" ? "bookingRequired"
      : detailed && (plan.length || plan.temperature) ? "timetableNoMatch"
        : detailed ? "timetableDetails" : "unconfirmed";
  const badge = match ? "open" : status === "swimPlanUnavailable" ? "closed" : "unconfirmed";
  return `<section class="planned-summary" aria-labelledby="swim-plan-heading">
    <div class="planned-heading"><h2 id="swim-plan-heading">${icon("calendar", 19)}${e(t("swimPlan"))}</h2>
      <span class="badge ${badge}">${icon(match ? "check" : "info", 15)}${e(t(status))}</span></div>
    <dl>
      <div><dt>${e(t("arrival"))}</dt><dd>${e(formattedDate(plan.date, locale))} · ${time(plan.minute)}</dd></div>
      ${selected && facility.sections.length > 1 ? `<div><dt>${e(t("section"))}</dt><dd>${poolSpan(selected.name, locale)}</dd></div>` : ""}
      ${plan.length ? `<div><dt>${e(t("length"))}</dt><dd>${e(formatLengths([plan.length], locale, units))}</dd></div>` : ""}
      ${plan.temperature ? `<div><dt>${e(t("temperature"))}</dt><dd>≥ ${e(new Intl.NumberFormat(locale).format(plan.temperature))} °C</dd></div>` : ""}
      ${match ? `<div><dt>${e(t("swimmingSession"))}</dt><dd>${poolSpan(match.hours.label, locale, hoursLabelNeedsReview(match.hours.label))} · <span class="interval">${time(match.start)}–${time(match.end)}</span></dd>
        ${match.lastEntry === undefined ? "" : `<dd class="muted">${e(t("lastEntryAt", { time: time(match.lastEntry) }))}</dd>`}
        ${result.laneInfo.map(item => `<dd class="muted">${item.length ? e(formatLengths([item.length], locale, units)) + " · " : ""}${e(t("publicLanes", { count: item.count }))}</dd>`).join("")}</div>` : ""}
      ${plan.duration ? `<div><dt>${e(t("timeToSwim"))}</dt><dd>${e(new Intl.NumberFormat(locale, { style: "unit", unit: "minute" }).format(plan.duration))}</dd></div>` : ""}
    </dl></section>`;
}

export function facilityDetail(facility: Facility, catalog: Facility[], requestedTab: DetailTab, ctx: ViewContext, areaId?: string,
  noticeOpen = false, planned?: SharedSwimPlan, rating?: RatingState, back = pagePath()) {
  const { t, now, online } = ctx;
  const area = facility.sections.find(section => section.id === areaId);
  const main = area ?? facility.sections[0];
  const shown = area ? [area, ...facility.sections.filter(section => section !== area)] : facility.sections;
  const alternate = catalog.find(entry => entry.id === facility.alternative);
  const status = availability(facility, now, online, area ? [area] : facility.sections);
  const today = localClock(now).date;
  const tabs: DetailTab[] = gallery(facility).length ? ["hours", "pools", "photos"] : ["hours", "pools"];
  const visitDate = planned && planned.date >= today && planned.date < addDays(today, planDateCount) ? planned.date : today;
  const booking = classLinks(facility);
  const courses = courseSources(facility, visitDate);
  const babysim = facilityAmenity(facility, "babysim", visitDate);
  const babyUrl = babysim.available && babysim.source?.url;
  if (babyUrl && !booking.some(link => link.url === babyUrl)) booking.unshift({ title: t("babysim"), url: babyUrl });
  if (booking.length || courses.length || facility.classes || facilityAmenity(facility, "classes", visitDate).available === true) tabs.splice(2, 0, "classes");
  if (facility.sections.some(section => section.location)) tabs.push("map");
  const tab = tabs.includes(requestedTab) ? requestedTab : "hours";
  const hoursSources = new Set<string>();
  const showSource = ({ sources }: Section) => {
    const url = sources.hours.url;
    if (hoursSources.has(url)) return false;
    hoursSources.add(url);
    return true;
  };
  const notices = facilityNotices(facility, ctx, noticeOpen, visitDate);
  const website = sectionWebsite(main);
  const hotel = facility.hotel && !facility.name.includes(facility.hotel) && !facility.operator.includes(facility.hotel) ? facility.hotel : undefined;
  const scope = area ? [area] : facility.sections;
  const spaLinks = new Map(scope.flatMap(section =>
    section.spaSource && section.spaSource !== website ? [[section.spaSource, section.spaName ?? t("spa")]] : []));
  const sharedSpaNames = [...new Set(scope.flatMap(section => section.spaSource === website && section.spaName &&
    section.spaName !== facility.name ? [section.spaName] : []))];
  const summaryTimetable = timetableOptions(facility, scope, status, ctx);
  const useBookingLinks = !facility.upcoming && status.kind === "unconfirmed" &&
    !summaryTimetable.access && !summaryTimetable.timetables && !summaryTimetable.detailed && scope.every(section => reservationLinks(facility, section).length);
  const summaryStatus = useBookingLinks ? "" : statusBadge(status, ctx, { upcoming: facility.upcoming, ...summaryTimetable }).markup;
  const summarizedSections = summaryTimetable.timetables?.length && (summaryTimetable.timetables.length > 1 || summaryTimetable.timetables[0].access !== "booking")
    ? new Set(summaryTimetable.timetables.map(row => row.sectionId)) : undefined;
  // Only a single section necessarily has the same scope as the venue summary.
  const comparableSummary = facility.sections.length === 1 ? summaryStatus : undefined;
  return `<div class="detail">
    <div class="detail-tools"><a href="${e(back)}" data-nav="home" class="back">${icon("back", 18)}${e(t("back"))}</a>
      <button class="button subtle" data-action="share">${icon("share", 17)}${e(t("share"))}</button></div>
    <div class="detail-identity"><h1>${e(facility.name)}</h1>
      ${main.address ? `<p>${icon("map", 17)} ${e(main.address)}</p>` : ""}
      <p class="detail-operator">${icon("district", 17)} <span>${e([...new Set([hotel, main.district, facility.municipality].filter(Boolean))].join(" · "))}</span>${facilityOperatorLogo(facility)}</p>

    </div>
    <div class="detail-action">${summaryStatus ? `<div class="status-stack">${summaryStatus}</div>` : ""}
      <div class="detail-links"><a class="button subtle" href="${href(website)}" target="_blank" rel="noopener">${icon("external", 16)}${e([t("website"), ...sharedSpaNames].join(" · "))}</a>
        ${directionsButton(facility, t, area?.id)}
        ${[...spaLinks].map(([url, name]) => `<a class="button subtle spa-link" href="${href(url)}" target="_blank" rel="noopener">${icon("relaxArea", 16)}${e(name)}</a>`).join("")}</div></div>
    ${planned ? plannedSummary(facility, area?.id, planned, ctx) : ""}
    <nav class="tabs detail-tabs" aria-label="${e(t("section"))}">${tabs.map(value =>
      `<button data-tab="${value}" aria-label="${e(t(value))}" aria-pressed="${tab === value}">${value === "photos" ? icon("photo", 17) : value === "map" ? icon("map", 17) : ""}<span>${e(t(value))}</span></button>`).join("")}</nav>
    ${tab === "hours" ? `${notices.active}${shown.map(section => sectionHours(section, facility, ctx, {
      showHoursNote: showSource(section), summaryStatus: scope.includes(section) ? comparableSummary : undefined,
      summarizedSections, main, visitDate, spaLinks,
    })).join("")}${notices.other}
      ${facility.operator === stockholmOperator && (area ? area.environment === "indoor" : shown.some(section => section.environment === "indoor"))
        ? `<aside class="panel crowd"><h2>${e(t("peak"))}</h2><p>${e(t("peakText", { operator: stockholmOperator }))}</p>
        <a href="https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/idrottsnamnden/mote-2024-06-18/agenda/godkand-r-1-svar-pa-skrivelse-om-belaggningen-pa-stadens-simhallarpdf-16711?downloadMode=open#page=3" target="_blank" rel="noopener">${e(t("sourceNotice", { operator: stockholmOperator }))}</a></aside>` : ""}`
      : tab === "pools" ? shown.map(section => poolDetails(section, facility, ctx, scope.includes(section) ? comparableSummary : undefined)).join("") + amenitiesDetails(facility, ctx, visitDate) + gymDetails(facility, ctx, visitDate)
      : tab === "classes" ? classesDetails(facility, booking, courses, ctx)
      : tab === "map" ? '<div id="detail-map"></div>' : photosView(facility, ctx)}
      ${rating ? poolRating(rating, ctx) : ""}
    ${alternate ? `<p class="alternative">${e(t("alternative"))} <a href="${facilityPath(alternate.id)}" data-nav="detail">${e(alternate.name)} ${icon("chevron", 16)}</a></p>` : ""}
    ${!alternate && online && status.kind !== "open" ? `<button class="text-button fallback" data-action="alternative">${e(t("findAlternative"))} ${icon("chevron", 16)}</button>` : ""}
    ${visitInformation(facility, shown, ctx, visitDate)}${contactInformation(shown, t)}${sources(facility, ctx)}
    <button type="button" class="text-button correction-trigger" data-action="suggest-correction">${icon("pencil", 16)}<span>${e(t("reportCorrection"))}</span></button>
  </div>`;
}
