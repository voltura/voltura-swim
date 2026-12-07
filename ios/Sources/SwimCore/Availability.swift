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
    public enum Kind: Int, Hashable, Sendable { case open, opens, closed, unconfirmed }
    public let kind: Kind
    public var start: Int?
    public var end: Int?
    public var date: String?
    public var lastEntry = false
    public var today: [Interval]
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
        (holidays[year] ?? SwimTime.holidayDates(year))[name.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()]
    }

    public func hours(_ group: Hours, section: PoolSection, on date: String) -> [Interval]? {
        if section.closure?.applies(on: date) == true { return [] }
        guard let weekday = SwimTime.weekday(date), group.week.indices.contains(weekday) else { return nil }
        if group.closedOnEvenWeekday == weekday, SwimTime.isoWeek(date)?.isMultiple(of: 2) == true { return [] }
        let overrides = section.exceptions.filter {
            ($0.kind == nil || $0.kind == group.kind) && ($0.label == nil || $0.label == group.label)
                && dateInRange(date, from: $0.from, to: $0.to)
        }
        if overrides.contains(where: { $0.unconfirmed == true }) { return nil }
        let exact = overrides.compactMap(\.intervals).last
        let regular = exact ?? (group.applies(on: date) ? group.week[weekday] : nil)
        let year = Int(date.prefix(4)) ?? 2026
        let rules = exact == nil ? section.holidays.filter { holidayDate($0.name, in: year) == date } : []
        if rules.contains(where: { $0.kind == .closed }) { return [] }
        let limits = rules.filter { $0.kind == .cap }
        let earliest = max(0, limits.compactMap(\.start).max() ?? 0, overrides.compactMap(\.floor).max() ?? 0)
        let latest = min(1440, limits.compactMap(\.end).min() ?? 1440, overrides.compactMap(\.cap).min() ?? 1440)
        return regular?.compactMap { interval in
            let start = max(interval.start, earliest)
            let end = min(interval.end, latest)
            return start < end ? Interval(start: start, end: end, restricted: interval.restricted, note: interval.note) : nil
        }
    }

    public func publicHours(_ group: Hours, section: PoolSection, on date: String) -> [Interval]? {
        publicWindows(group, section: section, on: date, checked: false)?.map(\.interval)
    }

    private func publicWindows(_ group: Hours, section: PoolSection, on date: String, checked: Bool) -> [PublicWindow]? {
        guard let swimming = hours(group, section: section, on: date) else { return nil }
        let entry = section.hours.filter { $0.kind == .entry }
        guard group.kind == .swim, !swimming.isEmpty, !entry.isEmpty else {
            return swimming.map { PublicWindow(interval: $0) }
        }
        let availability = entry.map { (group: $0, intervals: hours($0, section: section, on: date)) }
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

    public func plannedWindows(_ group: Hours, section: PoolSection, plan: SwimPlan) -> [SwimWindow] {
        let sessions = merge((hours(group, section: section, on: plan.time.date) ?? []).filter { $0.restricted != true }
            .map { PublicWindow(interval: $0) })
        return (publicWindows(group, section: section, on: plan.time.date, checked: true) ?? []).compactMap { window in
            let minute = plan.time.minute
            guard window.interval.restricted != true, minute >= window.interval.start, minute < window.interval.end else { return nil }
            let starts = window.swimStart ?? window.interval.start
            guard let session = sessions.first(where: { $0.interval.start <= starts && starts < $0.interval.end })?.interval else { return nil }
            let swimFrom = max(starts, minute)
            guard swimFrom + (plan.duration ?? 0) <= session.end else { return nil }
            let lastEntry = window.gateEnd.flatMap { $0 < session.end ? $0 : nil }
            return SwimWindow(start: session.start, end: session.end, swimFrom: swimFrom, lastEntry: lastEntry)
        }
    }

    public func availability(_ sections: [PoolSection], at requested: SwimTime? = nil,
                             include: (PoolSection, Hours) -> Bool = { _, _ in true }) -> Availability {
        let time = requested ?? today
        let eligible = sections.filter { section in
            let needsStatus = section.statusRequired == true || section.outdoorStatusRequired == true
            return (section.reservationOnly != true || section.closure?.applies(on: time.date) == true)
                && section.sources["hours"]?.isFresh(at: now) == true
                && (!needsStatus || section.sources["status"]?.isFresh(at: now) == true)
                && (!(section.outdoorStatusRequired == true && section.statusRequired != true)
                    || section.sources["directory"]?.isFresh(at: now) == true)
        }
        func at(_ date: String, in sections: [PoolSection], checked: Bool = false) -> [PublicWindow] {
            merge(sections.flatMap { section in
                guard section.reservationOnly != true else { return [PublicWindow]() }
                return section.hours.filter { $0.kind == .swim && include(section, $0) }.flatMap { group in
                    (publicWindows(group, section: section, on: date, checked: checked) ?? []).filter { $0.interval.restricted != true }
                }
            })
        }
        let tonight = at(time.date, in: sections).map(\.interval)
        guard online, !sections.isEmpty else { return Availability(kind: .unconfirmed, today: tonight) }
        let verified = at(time.date, in: eligible, checked: true)
        if let current = verified.first(where: { $0.interval.start <= time.minute && time.minute < $0.interval.end }) {
            return Availability(kind: .open, start: current.interval.start, end: current.interval.end,
                                lastEntry: current.lastEntry, today: verified.map(\.interval))
        }
        let eligibleIDs = Set(eligible.map(\.id))
        let missing = sections.contains { section in
            guard !eligibleIDs.contains(section.id) else { return false }
            guard let closure = section.closure, closure.applies(on: time.date) else { return true }
            return !["hours", "status", "directory", "details"].contains { key in
                section.sources[key].map { $0.url == closure.url && $0.isFresh(at: now) } ?? false
            }
        }
        let unknownSchedules = eligible.contains { section in
            if section.closure?.applies(on: time.date) == true { return false }
            let groups = section.hours.filter { $0.kind == .swim && include(section, $0) }
            return groups.isEmpty || groups.contains { group in
                guard publicHours(group, section: section, on: time.date) == nil else { return false }
                let intervals = group.week.compactMap { $0 }.joined()
                let potentiallyPublic = group.week.contains(where: { $0 == nil })
                    || intervals.isEmpty || intervals.contains { $0.restricted != true }
                return potentiallyPublic && (group.applies(on: time.date) || !groups.contains { other in
                    other.applies(on: time.date) && sameProgramme(group, other)
                })
            }
        }
        if missing || unknownSchedules { return Availability(kind: .unconfirmed, today: tonight) }
        for offset in 0...7 {
            let date = SwimTime.addDays(offset, to: time.date)
            if let next = at(date, in: eligible).first(where: { offset > 0 || $0.interval.start > time.minute }) {
                return Availability(kind: .opens, start: next.interval.start, date: date, today: tonight)
            }
        }
        return Availability(kind: .closed, today: tonight)
    }

    private func sameProgramme(_ left: Hours, _ right: Hours) -> Bool {
        left.validFrom != nil && left.validTo != nil && right.validFrom != nil && right.validTo != nil
            && left.label == right.label && left.kind == right.kind && left.source.url == right.source.url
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
