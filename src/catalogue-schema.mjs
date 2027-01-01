// Keep validation self-contained so the publisher and offline app can use the same schema.
function calendarDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/u.test(value) && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
}

export function validInstant(value) {
  // Date.parse alone accepts e.g. February 30 and interprets local times differently on each device.
  return typeof value === "string" && calendarDate(value.slice(0, 10)) &&
    /^.{10}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)$/u.test(value) &&
    Number.isFinite(Date.parse(value));
}

export function isCatalogue(data, minimumFacilities = 1) {
  const object = value => Boolean(value && typeof value === "object" && !Array.isArray(value));
  const text = value => typeof value === "string";
  const flag = value => typeof value === "boolean";
  const length = value => Number.isFinite(value) && value > 0;
  const depth = value => Array.isArray(value) && value.length === 2 && Number.isFinite(value[0]) &&
    value[0] >= 0 && length(value[1]) && value[0] <= value[1];
  const count = value => Number.isSafeInteger(value) && value >= 0;
  const list = (value, check) => Array.isArray(value) && value.every(check);
  const optional = (value, check) => value === undefined || check(value);
  const id = value => text(value) && /^[a-z0-9-]+$/u.test(value);
  // Thousands of timetable entries share calendar days. Keep this release's
  // validated dates separate from timestamps, which may also contain a time.
  const dates = new Set();
  const date = value => {
    if (dates.has(value)) return true;
    if (!calendarDate(value)) return false;
    dates.add(value);
    return true;
  };
  const timestamps = new Map();
  const timestamp = value => {
    if (!text(value)) return false;
    if (!timestamps.has(value)) timestamps.set(value, date(value) || validInstant(value));
    return timestamps.get(value);
  };
  const protocols = new Map();
  const url = (value, allowHttp = false) => {
    if (!text(value)) return false;
    if (!protocols.has(value)) {
      try { protocols.set(value, new URL(value).protocol); }
      catch { protocols.set(value, ""); }
    }
    const protocol = protocols.get(value);
    return protocol === "https:" || allowHttp && protocol === "http:";
  };
  const source = value => url(value?.url) && (value.checkedAt === "" || timestamp(value.checkedAt)) && optional(value.referenceDate, date);
  const bounds = value => Number.isInteger(value?.start) && Number.isInteger(value.end)
    && value.start >= 0 && value.start < value.end && value.end <= 1440;
  const interval = value => bounds(value) && optional(value.note, text) && optional(value.restricted, flag);
  const publicBookingProof = (value, isSwim) => optional(value.publicBookable, flag =>
    flag === true && isSwim && value.restricted === true && value.ticketSalesClosed === undefined);
  const ordinaryIntervals = (entries, isSwim) => list(entries, interval) && entries.every((item, index) => {
    if (!publicBookingProof(item, isSwim)) return false;
    if (item.ticketSalesClosed === undefined) return true;
    const before = entries[index - 1];
    return isSwim && item.ticketSalesClosed === true && item.restricted === true && item.end < 1440
      && Boolean(item.note?.trim()) && before && !before.restricted && before.end === item.start
      && !entries.some((other, i) => i !== index && i !== index - 1 && other.start < item.end && other.end > before.start);
  });
  const link = value => url(value?.url) && text(value.title ?? value.label);
  const validDates = value => optional(value.from, date) && optional(value.to, date) && (!value.from || !value.to || value.from <= value.to);
  const amenityKeys = ["sauna", "hotTub", "gym", "classes", "babysim", "divingTower", "cafe", "accessible", "relaxArea"];
  const notice = value => url(value?.url) && text(value.text) && validDates(value) && optional(value.ongoing, flag)
    && optional(value.unavailableAmenities, keys => list(keys, key => amenityKeys.includes(key)) && keys.length > 0);
  const kind = value => ["swim", "gym", "entry"].includes(value);
  const point = value => Array.isArray(value) && value.length === 2 && value.every(Number.isFinite)
    && Math.abs(value[0]) <= 90 && Math.abs(value[1]) <= 180;
  const waterTemperature = value => Number.isFinite(value) && value > 0 && value <= 45;
  // The Helsinki sea pool includes freezing water in its published 0–22 °C range.
  const measuredTemperature = value => value === 0 || waterTemperature(value);
  const temperature = value => measuredTemperature(value) || Array.isArray(value) && value.length === 2 && value.every(measuredTemperature) && value[0] <= value[1];
  const minute = value => Number.isInteger(value) && value >= 0 && value <= 1440;
  const holiday = value => text(value) || text(value?.name) &&
    (["closed", "regular"].includes(value.kind) || value.kind === "cap" && minute(value.end)
      && optional(value.start, start => minute(start) && start < value.end));
  const schedule = value => link(value) && validDates(value) && optional(value.length, length) && optional(value.checkedAt, stamp => stamp === "" || timestamp(stamp))
    && optional(value.windows, windows => list(windows, window => bounds(window) && date(window.date)
      && (window.publicLanes === null || Number.isInteger(window.publicLanes) && window.publicLanes >= 0) && list(window.activities, text)));
  const amenity = (value, key) => (flag(value?.available) || value?.available === null)
    && optional(value.count, count) && optional(value.source, source) && optional(value.validTo, date)
    && optional(value.guidance, note => text(note) && note.trim().length > 0 && note.length <= 500
      && amenityKeys.includes(key) && flag(value.available) && (key !== "classes" || value.available)
      && timestamp(value.source?.checkedAt));
  const sectionIds = new Set();

  function isSection(section) {
    if (!id(section?.id) || sectionIds.has(section.id)) return false;
    sectionIds.add(section.id);
    return text(section.name) && ["indoor", "outdoor", "mixed"].includes(section.environment)
      && optional(section.spaSource, url) && optional(section.website, address => url(address, true))
      && optional(section.reservationOnly, value => value === null || flag(value))
      && optional(section.statusRequired, flag) && optional(section.outdoorStatusRequired, flag)
      && optional(section.poolCount, count)
      && optional(section.spaName, name => text(name) && Boolean(section.spaSource))
      && optional(section.address, text) && optional(section.district, text) && optional(section.location, point)
      && object(section.sources) && source(section.sources.hours) && source(section.sources.facts)
      && Object.values(section.sources).every(source)
      && list(section.hours, group => text(group?.label) && kind(group.kind) && source(group.source) && list(group.notes, text)
        && validDates({ from: group.validFrom, to: group.validTo })
        && optional(group.poolName, text) && optional(group.poolKind, text) && optional(group.poolLength, length)
        && optional(group.closedOnEvenWeekday, day => Number.isInteger(day) && day >= 0 && day < 7)
        && optional(group.facilityOnly, flag => flag === true && group.kind === "swim"
          && group.poolKind === undefined && group.poolLength === undefined && group.poolName === undefined)
        && optional(group.bookingSlots, flag => flag === true && group.kind === "swim" && section.reservationOnly === true
          && date(group.validFrom) && group.validFrom === group.validTo && Array.isArray(group.week)
          && group.week.every(day => day === null || Array.isArray(day) && day.every(slot => slot?.publicBookable === true)))
        && optional(group.weeklyBookingSlots, flag => flag === true && group.kind === "swim" &&
          section.reservationOnly === true && group.bookingSlots === undefined &&
          group.validFrom === undefined && group.validTo === undefined && Array.isArray(group.week) &&
          group.week.every(day => Array.isArray(day) && day.length > 0 &&
            day.every((slot, i) => slot?.publicBookable === true && (!i || day[i - 1].end <= slot.start))))
        && optional(group.entryBeforeSwim, flag => group.kind === "entry" && flag === true)
        && list(group.week, day => day === null || ordinaryIntervals(day, group.kind === "swim")) && group.week.length === 7)
      && list(section.holidays, holiday)
      && list(section.exceptions, value => date(value?.from) && date(value.to) && validDates(value)
        && optional(value.label, text) && optional(value.kind, kind) && optional(value.floor, minute) && optional(value.cap, minute)
        && (value.floor === undefined || value.cap === undefined || value.floor <= value.cap)
        && optional(value.unconfirmed, flag => flag === true)
        && optional(value.intervals, entries => list(entries, entry => interval(entry) && entry.ticketSalesClosed === undefined
          && publicBookingProof(entry, value.kind === "swim"))))
      && optional(section.closure, notice) && list(section.notices, notice)
      && list(section.pools, pool => text(pool?.name) && optional(pool.temperature, temperature)
        && optional(pool.length, length) && optional(pool.swimLength, length) && optional(pool.kind, text)
        && optional(pool.width, length) && optional(pool.depth, depth)
        && optional(pool.depthMaximum, value => length(value) && pool.depth === undefined && pool.depthApproximate === undefined)
        && optional(pool.depthApproximate, value => length(value) && pool.depth === undefined)
        && optional(pool.quantity, value => count(value) && value > 0) && optional(pool.lanes, count)
        // An explicitly near-freezing cold plunge may be approximately 0°C.
        && optional(pool.temperatureApproximate, measuredTemperature)
        && optional(pool.temperatureRangeApproximate, range => Array.isArray(range) && range.length === 2
          && waterTemperature(range[0]) && waterTemperature(range[1]) && range[0] < range[1]
          && pool.temperature === undefined && pool.temperatureApproximate === undefined && pool.temperatureMinimum === undefined)
        && optional(pool.temperatureMinimum, waterTemperature)
        && optional(pool.temperatureMinimumSource, source)
        && optional(pool.lanesSource, source) && optional(pool.temperatureSource, source) && optional(pool.restricted, flag => flag === true))
      && list(section.schedules, schedule) && list(section.booking, link)
      && optional(section.memberSwimming, flag => flag === true)
      && optional(section.nonPublicAccess, value => value === "privateHire" || value === "schoolClubOnly" || value === "bookingRequired")
      && optional(section.visit, visit => object(visit) && list(visit.notes ?? [], text) && list(visit.links ?? [], link))
      && optional(section.admission, entries => list(entries, entry => source(entry) && timestamp(entry.checkedAt)
        && text(entry.title) && optional(entry.scope, text) && list(entry.prices, text) && list(entry.terms, text)))
      && optional(section.photos, photos => list(photos, photo => url(photo?.url) && url(photo.source) && text(photo.caption)
        && optional(photo.publisher, text) && optional(photo.credit, text) && optional(photo.cover, flag)
        && optional(photo.preview, url) && optional(photo.license, license =>
          text(license?.name) && Boolean(license.name.trim()) && url(license.url) &&
          text(photo.publisher) && Boolean(photo.publisher.trim()) && Boolean(photo.caption.trim()))))
      && optional(section.contact, contact => object(contact) && optional(contact.phone, text)
        && optional(contact.source, url) && optional(contact.facebook, url) && optional(contact.email, text) && optional(contact.phoneSource, url) && optional(contact.emailSource, url))
      && object(section.amenities) && ["sauna", "hotTub", "gym", "classes"].every(key => key in section.amenities)
      && Object.entries(section.amenities).every(([key, value]) => amenity(value, key));
  }

  return data?.version === 1 && validInstant(data.generatedAt) && list(data.directories, source)
    && optional(data.cardThumbnails, thumbnails => object(thumbnails) && Object.entries(thumbnails).every(([original, stem]) => {
      if (!url(original) || !text(stem)) return false;
      const match = /^https:\/\/voltura\.se\/swim\/(?:staging\/)?data\/(?:(ax|dk|fi|is|no)\/)?thumbs\/[a-f0-9]{64}$/u.exec(stem);
      return !!match && (match[1] ?? "se") === (data.market ?? "se");
    }))
    && optional(data.coverage, coverage => list(coverage, entry => text(entry?.municipalityCode)
      && ["in review", "coverage verified", "reviewed with no eligible pool"].includes(entry.status)
      && list(entry.sources, address => url(address, true))))
    && Array.isArray(data.facilities) && data.facilities.length >= minimumFacilities
    && new Set(data.facilities.map(facility => facility?.id)).size === data.facilities.length
    && data.facilities.every(facility => id(facility?.id) && /^[a-z0-9][a-z0-9-]{0,99}$/u.test(facility.id)
      && text(facility.name) && text(facility.municipality)
      && text(facility.operator) && optional(facility.aliases, aliases => list(aliases, text)) && optional(facility.hotel, text) && optional(facility.municipalityCode, text)
      && optional(facility.upcoming, flag)
      && optional(facility.babysim, value => source(value) && optional(value.validTo, date))
      && Array.isArray(facility.sections) && facility.sections.length > 0 && facility.sections.every(isSection)
      && optional(facility.classes, classes => source(classes?.source) && date(classes.date)
        && list(classes.sessions, value => text(value?.name) && bounds(value))));
}
