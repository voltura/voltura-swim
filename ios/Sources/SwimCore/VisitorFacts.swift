import Foundation

public struct PhoneLink: Sendable {
    public let label: String
    public let url: URL
}

public extension Contact {
    // The native directory uses the Swedish catalogue. Preserve each desk's
    // wording, but dial its international number even when calling from abroad.
    var phoneLinks: [PhoneLink] {
        (phone ?? "").split(whereSeparator: { ",;/".contains($0) }).compactMap { part in
            let label = part.trimmingCharacters(in: .whitespacesAndNewlines)
            var dial = label.filter { $0.isASCII && ($0.isNumber || "+()".contains($0)) }
            if dial.hasPrefix("00") { dial = "+" + dial.dropFirst(2) }
            for prefix in ["+46(0)", "46(0)"] where dial.hasPrefix(prefix) {
                dial = "+46" + dial.dropFirst(prefix.count)
                break
            }
            dial.removeAll { $0 == "(" || $0 == ")" }
            guard dial.wholeMatch(of: #/\+?[0-9]{5,15}/#) != nil else { return nil }
            if !dial.hasPrefix("+") {
                dial = "+46" + (dial.hasPrefix("0") ? String(dial.dropFirst()) : dial)
            }
            guard dial.count <= 16, let url = URL(string: "tel:" + dial) else { return nil }
            return PhoneLink(label: label, url: url)
        }
    }
}

public extension Source {
    var displayAddress: String {
        guard url.lowercased().hasPrefix("https://") else { return url }
        return String(url.dropFirst("https://".count))
    }
}

public extension PoolSection {
    var accessLabel: String? {
        nonPublicAccess ?? (reservationOnly == true ? "bookingRequired" : nil)
    }

    func restrictionLabel(_ interval: Interval) -> String? {
        guard interval.restricted == true else { return nil }
        return interval.generallyBookable && nonPublicAccess != "schoolClubOnly" && nonPublicAccess != "privateHire"
            ? "bookingRequired" : "limited"
    }

    var orderedSources: [Source] {
        var order = [String]()
        var evidence = [String: Source]()
        func register(_ item: Source?) {
            guard let item else { return }
            if let previous = evidence[item.url] {
                guard let next = catalogueTimestamp(item.checkedAt),
                      next > (catalogueTimestamp(previous.checkedAt) ?? .distantPast) else { return }
            } else {
                order.append(item.url)
            }
            evidence[item.url] = item
        }
        // Never borrow a check timestamp from a different page.
        func reference(_ url: String?, _ checkedAt: String? = nil) {
            if let url { register(Source(url: url, checkedAt: checkedAt ?? "")) }
        }
        for key in sources.keys.sorted() { register(sources[key]) }
        for group in hours { register(group.source) }
        for item in admission ?? [] { reference(item.url, item.checkedAt) }
        for schedule in schedules { reference(schedule.url, schedule.checkedAt) }
        for pool in pools {
            register(pool.lanesSource)
            register(pool.temperatureSource)
            register(pool.temperatureMinimumSource)
        }
        for key in amenities.keys.sorted() { register(amenities[key]?.source) }
        for notice in notices { reference(notice.url) }
        reference(closure?.url)
        reference(contact?.source)
        reference(contact?.phoneSource)
        reference(contact?.emailSource)
        reference(spaSource)
        return order.compactMap { evidence[$0] }
    }
}

private func periodLabel(_ start: String?, _ end: String?) -> String? {
    guard start != end else { return start }
    return (start ?? "…") + " – " + (end ?? "…")
}

public extension Hours {
    var period: String? { periodLabel(validFrom, validTo) }
}

public extension Notice {
    var period: String? { periodLabel(from, to) }
}

public extension Schedule {
    func visitorWindows(on date: String, clock: ScheduleClock) -> [LaneWindow] {
        guard clock.online, let checkedAt, let to, dateInRange(date, from: from, to: to),
              Source(url: url, checkedAt: checkedAt).isFresh(at: clock.now) else { return [] }
        return (windows ?? []).filter { $0.date == date }
    }
}

public extension PoolSection {
    func visitorSchedules(from date: String) -> [Schedule] {
        schedules.filter { $0.to.map { $0 >= date } ?? true }
    }

    func visitorNotices(from date: String) -> [Notice] {
        var seen = Set<Notice>()
        return ((closure.map { [$0] } ?? []) + notices).filter { row in
            (row.to.map { $0 >= date } ?? true) && seen.insert(row).inserted
        }
    }

    func amenityCount(_ key: AmenityKey, on day: String) -> Int? {
        guard amenityAvailable(key, on: day) == true else { return nil }
        return amenities[key.rawValue]?.count
    }
}

public extension Pool {
    func displayQuantity(label: String) -> Int? {
        guard let quantity, quantity > 1, !label.contains(#/×\s*\d+|^\d+\s*×/#) else { return nil }
        return quantity
    }
}

public enum PublishedHours: Sendable, Equatable {
    case regular, closed, startsAt(Int), closesBy(Int), range(Int, Int)

    fileprivate static func limits(start: Int?, end: Int?) -> Self {
        if (start ?? 0) >= (end ?? 1440) { return .closed }
        if let start, let end { return .range(start, end) }
        if let start { return .startsAt(start) }
        if let end { return .closesBy(end) }
        return .regular
    }
}

public extension DateOverride {
    var limits: PublishedHours { .limits(start: floor, end: cap) }
}

public struct PublishedHoliday: Sendable {
    public let name: String
    public let date: String
    public let hours: PublishedHours
}

public extension ScheduleClock {
    func visitorHolidays(in section: PoolSection, from date: String) -> [PublishedHoliday] {
        guard let year = Int(date.prefix(4)) else { return [] }
        var dates = [String: [HolidayRule]]()
        for value in [year, year + 1] {
            for rule in section.holidays {
                guard let day = holidayDate(rule.name, in: value), day >= date else { continue }
                dates[day, default: []].append(rule)
            }
        }
        // Dated swimming instructions take precedence over a recurring rule.
        // Match the timetable's intersection when two rules share a day.
        return dates.keys.sorted().compactMap { day in
            guard let rules = dates[day], let name = rules.first?.name else { return nil }
            let replaced = section.exceptions.contains { exception in
                (exception.intervals != nil || exception.unconfirmed == true)
                    && (exception.kind == nil || exception.kind == .swim)
                    && dateInRange(day, from: exception.from, to: exception.to)
                    && section.hours.contains { $0.kind == .swim && (exception.label == nil || $0.label == exception.label) }
            }
            if replaced { return nil }
            let caps = rules.filter { $0.kind == .cap }
            let hours: PublishedHours = rules.contains { $0.kind == .closed } ? .closed
                : .limits(start: caps.compactMap(\.start).max(), end: caps.compactMap(\.end).min())
            return PublishedHoliday(name: name, date: day, hours: hours)
        }
    }
}


public extension Admission {
    // Match the catalogue website. Keep the official page available when
    // the tariff is older than one day or dated in the future.
    func pricesAreCurrent(at now: Date) -> Bool {
        let stamp = SwimTime.isValidDate(checkedAt) ? checkedAt + "T00:00:00Z" : checkedAt
        guard let check = catalogueTimestamp(stamp) else { return false }
        return (0...86_400).contains(now.timeIntervalSince(check))
    }
}

public extension Facility {
    func babySwimming(on date: String) -> BabySwim? {
        guard let babysim, babysim.validTo.map({ $0 >= date }) ?? true,
              sections.contains(where: { !$0.hasAmenityOutage(.babysim, on: date) }) else { return nil }
        return babysim
    }

    /// An empty published schedule and a schedule that cannot be confirmed
    /// are distinct. Keep the official timetable link available for both.
    func remainingClasses(_ clock: ScheduleClock) -> [SwimClasses.Session]? {
        guard let classes, classes.date == clock.today.date, clock.online,
              classes.source.isFresh(at: clock.now),
              sections.contains(where: { !$0.hasAmenityOutage(.classes, on: clock.today.date) }) else { return nil }
        return classes.sessions.filter { $0.end > clock.today.minute }.sorted {
            if $0.start != $1.start { return $0.start < $1.start }
            return $0.end < $1.end
        }
    }
}
