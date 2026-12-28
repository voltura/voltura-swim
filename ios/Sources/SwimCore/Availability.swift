import Foundation

public struct SwimTime: Hashable, Sendable {
    public static let stockholmZone = TimeZone(identifier: "Europe/Stockholm")!
    public static let durations = [30, 45, 60]
    public static let planningDays = 32

    public let date: String
    public let minute: Int

    public init(date: String, minute: Int) {
        self.date = date
        self.minute = minute
    }

    public init(_ instant: Date) {
        let parts = Self.stockholm.dateComponents([.year, .month, .day, .hour, .minute], from: instant)
        date = Self.dateString(parts)
        minute = parts.hour! * 60 + parts.minute!
    }

    public static var stockholm: Calendar {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = stockholmZone
        return calendar
    }

    private static let utc: Calendar = {
        var calendar = Calendar(identifier: .iso8601)
        calendar.timeZone = TimeZone(secondsFromGMT: 0)!
        return calendar
    }()

    private static func dateString(_ parts: DateComponents) -> String {
        String(format: "%04d-%02d-%02d", parts.year!, parts.month!, parts.day!)
    }

    static func dateValue(_ date: String) -> Date? {
        let parts = date.split(separator: "-", omittingEmptySubsequences: false)
        guard parts.count == 3, parts[0].count == 4, parts[1].count == 2, parts[2].count == 2,
              let year = Int(parts[0]), let month = Int(parts[1]), let day = Int(parts[2]),
              (1...9999).contains(year), (1...12).contains(month), (1...31).contains(day),
              let instant = utc.date(from: DateComponents(year: year, month: month, day: day)),
              dateString(utc.dateComponents([.year, .month, .day], from: instant)) == date else { return nil }
        return instant
    }

    public static func isValidDate(_ date: String) -> Bool { dateValue(date) != nil }

    public static func addDays(_ days: Int, to date: String) -> String {
        guard let value = dateValue(date), let adjusted = utc.date(byAdding: .day, value: days, to: value) else { return date }
        return dateString(utc.dateComponents([.year, .month, .day], from: adjusted))
    }

    static func weekday(_ date: String) -> Int? {
        dateValue(date).map { (utc.component(.weekday, from: $0) + 5) % 7 }
    }

    static func isoWeek(_ date: String) -> Int? {
        dateValue(date).map { utc.component(.weekOfYear, from: $0) }
    }

    public static func timeString(_ minute: Int) -> String {
        String(format: "%02d:%02d", minute / 60, minute % 60)
    }

    public static func minutesUntil(_ now: Date, date: String, minute: Int, includeTomorrow: Bool = false) -> Int? {
        let clock = SwimTime(now)
        let sameDay = date == clock.date
        guard sameDay ? minute > clock.minute : includeTomorrow && date == addDays(1, to: clock.date) else { return nil }
        let estimate = floor(now.timeIntervalSince1970 / 60) + Double(minute - clock.minute + (sameDay ? 0 : 1_440))
        for adjustment in [-60.0, 0, 60] {
            let candidate = Date(timeIntervalSince1970: (estimate + adjustment) * 60)
            if candidate > now && SwimTime(candidate) == SwimTime(date: date, minute: minute) {
                return Int(ceil(candidate.timeIntervalSince(now) / 60))
            }
        }
        return nil
    }

    // Sweden advances the clock by one hour in spring. Count only minutes a
    // visitor can spend in the water and reject arrivals in the missing hour.
    static func skippedHour(_ date: String) -> Int? {
        guard let day = dateValue(date) else { return nil }
        let before = stockholmZone.secondsFromGMT(for: day)
        let after = stockholmZone.secondsFromGMT(for: day.addingTimeInterval(4 * 3_600))
        return after > before ? before / 3_600 + 1 : nil
    }

    static func swimmingMinutes(_ date: String, from start: Int, to end: Int) -> Int {
        guard let hour = skippedHour(date) else { return end - start }
        return end - start - max(0, min(end, hour * 60 + 60) - max(start, hour * 60))
    }

    static func holidayDates(_ year: Int) -> [String: String] {
        let cycle = year % 19
        let century = year / 100
        let rest = year % 100
        let correction = (5 * century + 8) / 25
        let moon = (19 * cycle + century - century / 4 - (century - correction + 1) / 3 + 15) % 30
        let sunday = (32 + 2 * (century % 4) + 2 * (rest / 4) - moon - rest % 4) % 7
        let day = moon + sunday - 7 * ((cycle + 11 * moon + 22 * sunday) / 451) + 114
        let spring = String(format: "%04d-%02d-%02d", year, day / 31, day % 31 + 1)
        let june = "\(year)-06-19"
        let october = "\(year)-10-31"
        let midsummer = addDays((4 - (weekday(june) ?? 0) + 7) % 7, to: june)
        let allSaints = addDays((5 - (weekday(october) ?? 0) + 7) % 7, to: october)
        return [
            "nyårsdagen": "\(year)-01-01", "trettondagsafton": "\(year)-01-05",
            "trettondagen": "\(year)-01-06", "skärtorsdag": addDays(-3, to: spring),
            "långfredagen": addDays(-2, to: spring), "påskafton": addDays(-1, to: spring),
            "påskdagen": spring, "annandag påsk": addDays(1, to: spring),
            "valborgsmässoafton": "\(year)-04-30", "första maj": "\(year)-05-01",
            "dag före kristi himmelsfärd": addDays(38, to: spring), "kristi himmelsfärd": addDays(39, to: spring),
            "pingstafton": addDays(48, to: spring), "pingstdagen": addDays(49, to: spring),
            "nationaldagen": "\(year)-06-06", "midsommarafton": midsummer,
            "midsommardagen": addDays(1, to: midsummer), "dag före alla helgons dag": addDays(-1, to: allSaints),
            "alla helgons dag": allSaints, "dag före julafton": "\(year)-12-23",
            "julafton": "\(year)-12-24", "juldagen": "\(year)-12-25",
            "annandag jul": "\(year)-12-26", "dag före nyårsafton": "\(year)-12-30", "nyårsafton": "\(year)-12-31"
        ]
    }
}

public struct SwimPlan: Hashable, Sendable {
    public let time: SwimTime
    public let duration: Int?
    public let length: Double?
    public let temperature: Double?
    public let programme: String?

    public init(time: SwimTime, duration: Int? = nil, length: Double? = nil, temperature: Double? = nil, programme: String? = nil) {
        self.time = time
        self.duration = duration
        self.length = length
        self.temperature = temperature
        self.programme = programme
    }
}

public struct Availability: Hashable, Sendable {
    public enum Kind: Int, Hashable, Sendable { case open, opens, booking, closed, unconfirmed }
    public let kind: Kind
    public var start: Int?
    public var end: Int?
    public var date: String?
    public var lastEntry = false
    public var today: [Interval]
    public var entryUnknown = false
    public var bookingWindows: [Interval]?
}

public struct SwimWindow: Hashable, Sendable {
    public let start: Int
    public let end: Int
    public let swimFrom: Int
    public let lastEntry: Int?
}

public struct ScheduleClock: Sendable {
    private struct PublicWindow {
        var interval: Interval
        var swimStart: Int? = nil
        var gateEnd: Int? = nil
        var lastEntry = false
    }

    public let now: Date
    public let online: Bool
    public let today: SwimTime
    private let holidays: [Int: [String: String]]

    public init(now: Date, online: Bool, for date: String? = nil) {
        self.now = now
        self.online = online
        today = SwimTime(now)
        let year = Int((date ?? today.date).prefix(4)) ?? 2026
        holidays = [year: SwimTime.holidayDates(year), year + 1: SwimTime.holidayDates(year + 1)]
    }

    public func holidayDate(_ name: String, in year: Int) -> String? {
        let key = name.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        let canonical = key == "kristi himmelsfärdsdag" ? "kristi himmelsfärd" : key
        return (holidays[year] ?? SwimTime.holidayDates(year))[canonical]
    }

    public func hours(_ group: Hours, section: PoolSection, on date: String) -> [Interval]? {
        if section.closure?.applies(on: date) == true { return [] }
        guard group.validFrom != nil, group.validTo != nil else {
            return editionHours(group, section: section, on: date)
        }
        let current = section.hours.filter { $0.applies(on: date) && sameProgramme(group, $0) }
        // Outside a season an explicit exception can still apply, but its
        // evidence belongs to the current edition whenever one exists.
        if !group.applies(on: date) && !current.isEmpty { return nil }
        guard let result = editionHours(group, section: section, on: date) else { return nil }
        for other in current where other != group {
            guard let alternative = editionHours(other, section: section, on: date),
                  result.elementsEqual(alternative, by: { a, b in
                      a.start == b.start && a.end == b.end && (a.restricted == true) == (b.restricted == true)
                          && a.publicBookable == b.publicBookable && a.ticketSalesClosed == b.ticketSalesClosed
                          && a.note == b.note
                  }) else { return nil }
        }
        return result
    }

    private func editionHours(_ group: Hours, section: PoolSection, on date: String) -> [Interval]? {
        guard let weekday = SwimTime.weekday(date), group.week.indices.contains(weekday) else { return nil }
        let overrides = section.exceptions.filter {
            ($0.kind == nil || $0.kind == group.kind) && ($0.label == nil || $0.label == group.label)
                && dateInRange(date, from: $0.from, to: $0.to)
        }
        if overrides.contains(where: { $0.unconfirmed == true }) { return nil }
        let exact = overrides.compactMap(\.intervals).last
        if exact == nil, group.closedOnEvenWeekday == weekday, SwimTime.isoWeek(date)?.isMultiple(of: 2) == true { return [] }
        let regular = exact ?? (group.applies(on: date) ? group.week[weekday] : nil)
        let year = Int(date.prefix(4)) ?? 2026
        let rules = exact == nil ? section.holidays.filter { holidayDate($0.name, in: year) == date } : []
        if rules.contains(where: { $0.kind == .closed }) { return [] }
        let limits = rules.filter { $0.kind == .cap }
        let earliest = max(0, limits.compactMap(\.start).max() ?? 0, overrides.compactMap(\.floor).max() ?? 0)
        let latest = min(1440, limits.compactMap(\.end).min() ?? 1440, overrides.compactMap(\.cap).min() ?? 1440)
        return regular?.compactMap { interval in
            var clipped = interval
            clipped.start = max(interval.start, earliest)
            clipped.end = min(interval.end, latest)
            return clipped.start < clipped.end ? clipped : nil
        }
    }

    public func publicHours(_ group: Hours, section: PoolSection, on date: String) -> [Interval]? {
        publicWindows(group, section: section, on: date, checked: false)?.map(\.interval)
    }

    private func admissionGroups(_ section: PoolSection, on date: String) -> [Hours] {
        let groups = section.hours.filter { $0.kind == .entry }
        return groups.filter { group in
            group.applies(on: date) || !groups.contains { other in
                other.applies(on: date) && sameProgramme(group, other)
            }
        }
    }

    private func publicWindows(_ group: Hours, section: PoolSection, on date: String, checked: Bool) -> [PublicWindow]? {
        guard let swimming = hours(group, section: section, on: date) else { return nil }
        if group.kind == .swim && section.nonPublicAccess != nil { return [] }
        let entry = admissionGroups(section, on: date)
        guard group.kind == .swim, !swimming.isEmpty, !entry.isEmpty else {
            return swimming.map { PublicWindow(interval: $0) }
        }
        let availability = entry.map { (group: $0, intervals: hours($0, section: section, on: date)) }
        if checked && availability.contains(where: { $0.intervals != nil && !$0.group.source.isFresh(at: now) }) { return nil }
        let gates = availability.flatMap { item in (item.intervals ?? []).map { ($0, item.group) } }
        if gates.isEmpty && availability.contains(where: { $0.intervals == nil }) { return nil }
        return swimming.flatMap { interval in
            gates.compactMap { gate, entry in
                let start = entry.entryBeforeSwim == true && gate.end == interval.start
                    ? gate.start : max(interval.start, gate.start)
                let end = min(interval.end, gate.end)
                guard start < end else { return nil }
                let fresh = checked && entry.source.isFresh(at: now)
                let access = Interval(start: start, end: end, restricted: interval.restricted == true || gate.restricted == true,
                                      note: interval.note ?? gate.note)
                return PublicWindow(interval: access, swimStart: checked ? interval.start : nil,
                                    gateEnd: fresh ? gate.end : nil, lastEntry: fresh && gate.end < interval.end)
            }
        }
    }

    // A published end to ticket sales can be followed by water time for
    // swimmers already admitted. Require an unmodified, adjacent pair.
    private func swimEnd(_ session: Interval, group: Hours, section: PoolSection,
                         on day: String, swimming: [Interval]) -> Int {
        guard swimming.contains(where: { $0.ticketSalesClosed == true }),
              !section.hours.contains(where: { $0.kind == .entry }),
              !section.exceptions.contains(where: {
                  ($0.kind == nil || $0.kind == .swim) && ($0.label == nil || $0.label == group.label)
                      && dateInRange(day, from: $0.from, to: $0.to)
              }), let weekday = SwimTime.weekday(day), group.week.indices.contains(weekday),
              let regular = group.week[weekday],
              let index = regular.firstIndex(where: { $0.start == session.start && $0.end == session.end && $0.restricted != true }),
              regular.indices.contains(index + 1) else { return session.end }
        let tail = regular[index + 1]
        guard tail.ticketSalesClosed == true, tail.restricted == true,
              tail.note?.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty == false,
              tail.start == session.end, tail.end > tail.start, tail.end < 1440,
              swimming.contains(regular[index]), swimming.contains(tail),
              !regular.enumerated().contains(where: { i, other in
                  i != index && i != index + 1 && other.start < tail.end && other.end > session.start
              }) else { return session.end }
        return tail.end
    }

    public func plannedWindows(_ group: Hours, section: PoolSection, plan: SwimPlan) -> [SwimWindow] {
        guard online, group.kind == .swim, group.source.isFresh(at: now), section.reservationOnly != true,
              plan.time.minute / 60 != SwimTime.skippedHour(plan.time.date) else { return [] }
        let swimming = hours(group, section: section, on: plan.time.date) ?? []
        let sessions = merge(swimming.filter { $0.restricted != true }
            .map { PublicWindow(interval: $0) })
        return (publicWindows(group, section: section, on: plan.time.date, checked: true) ?? []).compactMap { window in
            let minute = plan.time.minute
            guard window.interval.restricted != true, minute >= window.interval.start, minute < window.interval.end else { return nil }
            let starts = window.swimStart ?? window.interval.start
            guard let session = sessions.first(where: { $0.interval.start <= starts && starts < $0.interval.end })?.interval else { return nil }
            let swimFrom = max(starts, minute)
            let end = swimEnd(session, group: group, section: section, on: plan.time.date, swimming: swimming)
            guard SwimTime.swimmingMinutes(plan.time.date, from: swimFrom, to: end) >= (plan.duration ?? 0) else { return nil }
            let lastEntry = window.gateEnd.flatMap { $0 < session.end ? $0 : nil }
            return SwimWindow(start: session.start, end: end, swimFrom: swimFrom, lastEntry: lastEntry)
        }
    }

    private func timetable(_ groups: [(PoolSection, Hours)], on date: String) -> [Interval] {
        var ordinary = [PublicWindow]()
        var separate = Set<Interval>()
        for (section, group) in groups {
            for interval in hours(group, section: section, on: date) ?? [] {
                guard section.reservationOnly == true ? interval.generallyBookable : interval.restricted != true else { continue }
                if group.bookingSlots == true || group.weeklyBookingSlots == true {
                    separate.insert(Interval(start: interval.start, end: interval.end))
                } else {
                    ordinary.append(PublicWindow(interval: interval))
                }
            }
        }
        let windows = merge(ordinary).map(\.interval)
        if separate.isEmpty { return windows }
        return separate.union(windows).sorted { ($0.start, $0.end) < ($1.start, $1.end) }
    }

    private func closureVerified(_ section: PoolSection, on date: String) -> Bool {
        guard let closure = section.closure, closure.applies(on: date) else { return false }
        if ["hours", "status", "directory", "details"].contains(where: { key in
            section.sources[key].map { $0.url == closure.url && $0.isFresh(at: now) } ?? false
        }) { return true }
        let dated = section.hours.filter {
            $0.kind == .swim && $0.validFrom != nil && $0.validTo != nil && $0.applies(on: date)
        }
        return section.sources["hours"]?.isFresh(at: now) == true && !dated.isEmpty && dated.allSatisfy {
            $0.source.isFresh(at: now) && $0.week.allSatisfy { $0?.isEmpty == true }
        }
    }

    public func availability(_ sections: [PoolSection], at requested: SwimTime? = nil, upcoming: Bool = false,
                             include: (PoolSection, Hours) -> Bool = { _, _ in true }) -> Availability {
        let time = requested ?? today
        func programmes(_ section: PoolSection) -> [(PoolSection, Hours)] {
            section.hours.filter { $0.kind == .swim && include(section, $0) }.map { (section, $0) }
        }
        func publiclyAvailable(_ section: PoolSection) -> Bool {
            section.nonPublicAccess == nil || (section.nonPublicAccess == "bookingRequired" && section.reservationOnly == true)
        }
        // Display the published water times even when the reception closes earlier.
        let published = timetable(sections.filter(publiclyAvailable).flatMap(programmes), on: time.date)
        let unknown = Availability(kind: .unconfirmed, today: published)
        guard online, !upcoming, !sections.isEmpty else { return unknown }
        let eligible = sections.filter { section in
            let needsStatus = section.statusRequired == true || section.outdoorStatusRequired == true
            return publiclyAvailable(section)
                && section.sources["hours"]?.isFresh(at: now) == true
                && (!needsStatus || section.sources["status"]?.isFresh(at: now) == true)
                && (!(section.outdoorStatusRequired == true && section.statusRequired != true)
                    || section.sources["directory"]?.isFresh(at: now) == true)
        }
        let fresh = eligible.flatMap(programmes).filter { $0.1.source.isFresh(at: now) }
        let publicGroups = fresh.filter { $0.0.reservationOnly != true }
        let reservations = fresh.filter { $0.0.reservationOnly == true }
        func newSeason(_ group: Hours, on date: String) -> Bool {
            guard let from = group.validFrom else { return false }
            return from > time.date && group.applies(on: date)
        }
        func walkIn(_ day: String, dated: Bool = false) -> [PublicWindow] {
            merge(publicGroups.flatMap { section, group -> [PublicWindow] in
                if dated && !newSeason(group, on: day) { return [] }
                return (publicWindows(group, section: section, on: day, checked: true) ?? []).filter { $0.interval.restricted != true }
            })
        }
        func booking(_ day: String, dated: Bool = false) -> Availability? {
            guard !reservations.isEmpty else { return nil }
            let groups = dated ? reservations.filter { newSeason($0.1, on: day) } : reservations
            let windows = timetable(groups, on: day)
            guard let next = windows.first(where: { day != time.date || $0.end > time.minute }) else { return nil }
            return Availability(kind: .booking, start: next.start, end: next.end, date: day,
                                today: published, bookingWindows: windows)
        }
        let verified = walkIn(time.date)
        if let current = verified.first(where: { $0.interval.start <= time.minute && time.minute < $0.interval.end }) {
            return Availability(kind: .open, start: current.interval.start, end: current.interval.end,
                                lastEntry: current.lastEntry, today: published)
        }
        if let next = verified.first(where: { $0.interval.start > time.minute }) {
            return Availability(kind: .opens, start: next.interval.start, date: time.date, today: published)
        }
        // An unknown gate may still have a published swim programme today.
        // Never use this as a verified arrival time for a future plan.
        if time.date == today.date {
            let unchecked = publicGroups.filter { section, _ in
                admissionGroups(section, on: time.date).contains {
                    !$0.source.isFresh(at: now) || hours($0, section: section, on: time.date) == nil
                }
            }
            if let next = timetable(unchecked, on: time.date).first(where: { $0.start > time.minute }) {
                return Availability(kind: .opens, start: next.start, date: time.date, today: published, entryUnknown: true)
            }
        }
        let presentBooking = booking(time.date)
        let eligibleIDs = Set(eligible.map(\.id))
        // An explicitly private area is not a missing public timetable.
        let hasPublic = sections.contains(where: publiclyAvailable)
        let missing = sections.contains { section in
            if hasPublic && (section.nonPublicAccess == "privateHire" || section.nonPublicAccess == "schoolClubOnly") { return false }
            return !eligibleIDs.contains(section.id) && !closureVerified(section, on: time.date)
        }
        let unknownSchedules = eligible.contains { section in
            if section.closure?.applies(on: time.date) == true { return false }
            let groups = programmes(section).map { $0.1 }
            if groups.isEmpty || groups.contains(where: { $0.applies(on: time.date) && !$0.source.isFresh(at: now) }) { return true }
            if section.reservationOnly != true && admissionGroups(section, on: time.date).contains(where: {
                !$0.source.isFresh(at: now) && hours($0, section: section, on: time.date) != nil
            }) { return true }
            return groups.contains { group in
                guard publicHours(group, section: section, on: time.date) == nil else { return false }
                let intervals = group.week.compactMap { $0 }.joined()
                let potentiallyPublic = group.week.contains(where: { $0 == nil })
                    || intervals.isEmpty || intervals.contains {
                        $0.restricted != true || (section.reservationOnly == true && $0.generallyBookable)
                    }
                return potentiallyPublic && (group.applies(on: time.date) || !groups.contains { other in
                    other.applies(on: time.date) && sameProgramme(group, other)
                })
            }
        }
        // An unresolved day may only be superseded by a separate dated season.
        let dated = presentBooking == nil && (missing || unknownSchedules)
        for offset in 1...7 {
            let date = SwimTime.addDays(offset, to: time.date)
            if let next = walkIn(date, dated: dated).first {
                return Availability(kind: .opens, start: next.interval.start, date: date, today: published)
            }
            if dated, let next = booking(date, dated: true) { return next }
        }
        if dated { return unknown }
        if let presentBooking { return presentBooking }
        if !reservations.isEmpty {
            for offset in 1...7 {
                if let next = booking(SwimTime.addDays(offset, to: time.date)) { return next }
            }
            if reservations.contains(where: { section, group in
                (hours(group, section: section, on: time.date) ?? []).contains { !$0.generallyBookable }
            }) { return unknown }
        }
        return Availability(kind: .closed, today: published)
    }

    private func sameProgramme(_ left: Hours, _ right: Hours) -> Bool {
        left.validFrom != nil && left.validTo != nil && right.validFrom != nil && right.validTo != nil
            && left.label == right.label && left.kind == right.kind && left.source.url == right.source.url
            && left.facilityOnly == right.facilityOnly && left.bookingSlots == right.bookingSlots
            && left.weeklyBookingSlots == right.weeklyBookingSlots
            && left.poolKind == right.poolKind && left.poolLength == right.poolLength && left.poolName == right.poolName
    }

    private func merge(_ windows: [PublicWindow]) -> [PublicWindow] {
        var merged = [PublicWindow]()
        for window in windows.sorted(by: { $0.interval.start < $1.interval.start }) {
            guard let last = merged.last, last.interval.end >= window.interval.start else {
                merged.append(PublicWindow(interval: Interval(start: window.interval.start, end: window.interval.end),
                                           lastEntry: window.lastEntry))
                continue
            }
            if window.interval.end > last.interval.end {
                merged[merged.count - 1].interval.end = window.interval.end
                merged[merged.count - 1].lastEntry = window.lastEntry
            } else if window.interval.end == last.interval.end && !window.lastEntry {
                merged[merged.count - 1].lastEntry = false
            }
        }
        return merged
    }
}
