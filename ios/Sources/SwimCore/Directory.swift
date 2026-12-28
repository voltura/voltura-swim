import Foundation

public enum DirectorySort: String, Codable, Hashable, CaseIterable, Sendable {
    case availability, name, nearest, nearestOpen, popular
}

public struct DirectoryFilters: Hashable, Sendable {
    public enum Access: String, Hashable, CaseIterable, Sendable { case any, withoutMembership, memberSwimming }
    public enum Booking: String, Hashable, CaseIterable, Sendable { case any, hideBookingOnly, bookingRequired }
    public enum Opening: Int, Hashable, CaseIterable, Sendable {
        case any = -1, now = 0, withinHour = 60, within90Minutes = 90, withinTwoHours = 120
    }

    public var query = ""
    public var opening: Opening = .any
    public var spa = false
    public var environment: PoolEnvironment?
    public var access: Access = .any
    public var booking: Booking = .any
    public var length: Double?
    public var temperature: Double?
    public var amenities: Set<AmenityKey> = []
    public var operatorName = ""
    public var county = ""
    public var municipality = ""
    public var radius: Double?
    public var plan: SwimPlan?
    public var exclude: String?

    public init() {}
}

public struct PoolRating: Codable, Hashable, Sendable {
    public let average: Double
    public let count: Int

    public var valid: Bool {
        guard count > 0 else { return count == 0 && average == 0 }
        let points = average * Double(count)
        return (1...5).contains(average) && abs(points - points.rounded()) <= 8 * Double.ulpOfOne * Double(count)
    }

    func canInclude(_ stars: Int) -> Bool {
        guard count > 0 else { return false }
        let remainder = (average * Double(count)).rounded() - Double(stars)
        return (Double(count - 1)...(5 * Double(count - 1))).contains(remainder)
    }
}

extension Availability {
    func matchesOpening(_ summary: Availability) -> Bool {
        guard kind == summary.kind, entryUnknown == summary.entryUnknown else { return false }
        switch kind {
        case .open: return end == summary.end && lastEntry == summary.lastEntry
        case .opens, .booking: return date == summary.date && start == summary.start
        default: return true
        }
    }
}

public struct DirectoryResult: Identifiable, Sendable {
    public struct Match: Sendable {
        public let hours: Hours
        public let window: SwimWindow
        public fileprivate(set) var lanes: [LaneInfo] = []
    }
    public struct LaneInfo: Sendable {
        public let length: Double?
        public let count: Int
    }

    public var id: String { facility.id }
    public let facility: Facility
    public let sections: [PoolSection]
    public let sectionStatuses: [String: Availability]
    public let status: Availability
    public let distance: Double?
    public let nearestSection: String?
    public let planned: SwimPlan?
    public let planMatches: [String: Match]
    public let laneInfo: [LaneInfo]
}

/// Expanded favorites take the place of their normal search rows. They
/// must carry the same status, matching entrance and distance. Planned
/// visits have a dedicated results section, even for saved facilities.
public struct DirectoryRows: Sendable {
    public private(set) var pinned: [String: DirectoryResult] = [:]
    public private(set) var results: [DirectoryResult] = []

    public init(_ matches: [DirectoryResult], favorites: Set<String>, collapsed: Bool, planning: Bool) {
        guard !collapsed, !planning, !favorites.isEmpty else { results = matches; return }
        for match in matches {
            if favorites.contains(match.id), match.planned == nil { pinned[match.id] = match }
            else { results.append(match) }
        }
    }
}

public enum SwimDirectory {
    public static let radii: [Double] = [10, 25, 50, 100]

    public static func search(_ facilities: [Facility], geography: Geography, filters: DirectoryFilters,
                              sort: DirectorySort, location: Point?, now: Date, online: Bool,
                              ratings: [String: PoolRating] = [:], includeOutsideHours: Bool = false,
                              includeSection: (PoolSection) -> Bool = { _ in true }) -> [DirectoryResult] {
        guard filters.radius == nil || location != nil else { return [] }
        let visit = filters.plan?.time ?? SwimTime(now)
        let clock = ScheduleClock(now: now, online: online, for: visit.date)
        let testsAvailability = filters.opening == .now || filters.plan != nil
        let openingWithin = filters.plan == nil ? max(0, filters.opening.rawValue) : 0
        let terms = searchText(filters.query).split(whereSeparator: \.isWhitespace)
        let municipality = terms.last == "kommun" ? terms.dropLast().joined(separator: " ") : ""
        let length = filters.plan?.length ?? filters.length
        let temperature = filters.plan?.temperature ?? filters.temperature

        func eligiblePool(_ pool: Pool) -> Bool {
            pool.restricted != true && (length == nil || pool.swimmingLength == length)
                && (temperature.map { (pool.temperature?.low ?? pool.temperatureMinimum ?? -.infinity) >= $0 } ?? true)
        }

        func pools(_ section: PoolSection) -> [Pool] {
            section.pools.filter(eligiblePool)
        }

        func datedWindows(_ section: PoolSection, on day: String) -> [(length: Double?, window: LaneWindow)] {
            return section.schedules.flatMap { schedule -> [(length: Double?, window: LaneWindow)] in
                guard let checkedAt = schedule.checkedAt, let from = schedule.from, let to = schedule.to,
                      Source(url: schedule.url, checkedAt: checkedAt).isFresh(at: now),
                      dateInRange(day, from: from, to: to) else { return [] }
                return (schedule.windows ?? []).filter { $0.date == day && $0.publicLanes != nil }.map { (schedule.length, $0) }
            }
        }

        func poolCount(_ section: PoolSection, length: Double?) -> Int {
            section.pools.filter { $0.restricted != true && $0.swimmingLength == length }.reduce(0) { $0 + ($1.quantity ?? 1) }
        }

        func matchesProgramme(_ group: Hours, in section: PoolSection, pool: Pool) -> Bool {
            func basin(_ candidate: Pool) -> Bool {
                (group.poolName == nil || group.poolName == candidate.name)
                    && (group.poolLength == nil || group.poolLength == candidate.swimmingLength)
            }
            guard basin(pool) else { return false }
            guard let kind = group.poolKind, pool.kind != kind else { return true }
            // Some venues describe the activity rather than the physical
            // basin. Use kind to disambiguate only when such a basin exists.
            return (group.poolName != nil || group.poolLength != nil)
                && !section.pools.contains { basin($0) && $0.kind == kind }
        }

        func includeHours(_ section: PoolSection, _ group: Hours) -> Bool {
            if let programme = filters.plan?.programme, !programme.isEmpty, programme != group.programmeKey { return false }
            if length == nil && temperature == nil { return true }
            guard group.facilityOnly != true else { return false }
            let matching = pools(section)
            func specific(_ hours: Hours) -> Bool {
                hours.poolName != nil || hours.poolLength != nil || hours.poolKind != nil
            }
            if specific(group) { return matching.contains { matchesProgramme(group, in: section, pool: $0) } }
            return !section.hours.contains { hours in
                hours.kind == .swim && specific(hours) && matching.contains { matchesProgramme(hours, in: section, pool: $0) }
            }
        }

        func swimMatches(_ section: PoolSection, _ arrival: SwimPlan) -> [DirectoryResult.Match] {
            let day = arrival.time.date
            let closures = datedWindows(section, on: day).filter { $0.window.publicLanes == 0 }
            return section.hours.filter { $0.kind == .swim && includeHours(section, $0) }.flatMap { hours in
                let programmePools = pools(section).filter { matchesProgramme(hours, in: section, pool: $0) }
                let lengths: [Double?] = hours.facilityOnly == true ? [] : (hours.poolLength ?? length).map { [$0] }
                    ?? Array(Set(programmePools.map(\.swimmingLength)))
                return clock.plannedWindows(hours, section: section, plan: arrival).compactMap { window -> DirectoryResult.Match? in
                    // Admission can end before swimming begins. Even an
                    // untimed plan needs an available first minute.
                    if !lengths.isEmpty, !lengths.contains(where: { length in
                        length == nil || (hours.poolName == nil && poolCount(section, length: length) > 1)
                            || !closures.contains { item in
                                item.length == length && window.swimFrom < item.window.end
                                    && SwimTime.swimmingMinutes(day, from: window.swimFrom, to: item.window.start) < (arrival.duration ?? 1)
                                    && SwimTime.swimmingMinutes(day, from: item.window.start, to: item.window.end) > 0
                            }
                    }) { return nil }
                    return DirectoryResult.Match(hours: hours, window: window)
                }
            }
        }

        let results = facilities.compactMap { facility -> DirectoryResult? in
            guard !Task.isCancelled else { return nil }
            guard facility.id != filters.exclude, filters.operatorName.isEmpty || facility.operatorName == filters.operatorName else { return nil }
            let code = geography.municipalityCode(for: facility)
            guard filters.county.isEmpty || code.hasPrefix(filters.county),
                  filters.municipality.isEmpty || filters.municipality == code else { return nil }
            let candidateSections = filters.spa ? facility.sections.filter { $0.spaSource != nil } : facility.sections
            guard !candidateSections.isEmpty, filters.amenities.allSatisfy({
                facility.hasAmenity($0, on: visit.date, sections: candidateSections)
            }) else { return nil }
            let sections = candidateSections.filter { section in
                guard includeSection(section),
                      filters.environment == nil || filters.environment == section.environment || section.environment == .mixed,
                      filters.access == .any || (section.memberSwimming == true) == (filters.access == .memberSwimming),
                      filters.booking == .any || (section.reservationOnly == true) == (filters.booking == .bookingRequired) else { return false }
                if let radius = filters.radius, let location,
                   section.location.map({ location.distance(to: $0) <= radius }) != true { return false }
                return length == nil && temperature == nil || !pools(section).isEmpty
            }
            guard !sections.isEmpty else { return nil }
            if !terms.isEmpty {
                let area = geography.municipalityName(code)
                let place = [facility.name, facility.municipality, area, geography.countyName(String(code.prefix(2))),
                             facility.operatorName, facility.hotel ?? ""] + (facility.aliases ?? [])
                let fields = place + sections.flatMap { [$0.name, $0.spaName ?? "", $0.address ?? "", $0.district ?? ""] }
                let searchable = searchText(fields.joined(separator: " "))
                if (municipality.isEmpty || searchText(area) != municipality)
                    && !terms.allSatisfy({ searchable.contains($0) }) { return nil }
            }
            let status = Dictionary(uniqueKeysWithValues: sections.map { section in
                (section.id, clock.availability([section], at: visit, upcoming: facility.upcoming == true, include: includeHours))
            })
            var matches = [String: DirectoryResult.Match]()
            if let plan = filters.plan, !includeOutsideHours {
                for section in sections where status[section.id]?.kind == .open {
                    matches[section.id] = swimMatches(section, plan).min {
                        let a = $0.window, b = $1.window
                        if a.swimFrom != b.swimFrom { return a.swimFrom < b.swimFrom }
                        if a.end != b.end { return a.end > b.end }
                        return (a.lastEntry ?? a.end) > (b.lastEntry ?? b.end)
                    }
                }
            }
            let included = sections.filter { section in
                if includeOutsideHours || (filters.opening == .any && filters.plan == nil) { return true }
                if filters.plan != nil { return matches[section.id] != nil }
                guard let availability = status[section.id] else { return false }
                let checkLanes = (length != nil || temperature != nil) && !section.schedules.isEmpty
                if availability.kind == .open { return !checkLanes || !swimMatches(section, SwimPlan(time: visit)).isEmpty }
                guard openingWithin > 0, availability.kind == .opens, !availability.entryUnknown,
                      let date = availability.date, let start = availability.start,
                      let until = SwimTime.minutesUntil(now, date: date, minute: start, includeTomorrow: true),
                      until <= openingWithin else { return false }
                return !checkLanes || !swimMatches(section, SwimPlan(time: SwimTime(date: date, minute: start))).isEmpty
            }
            guard !included.isEmpty else { return nil }
            let combined = included.count == 1
                ? status[included[0].id]! : clock.availability(included, at: visit, upcoming: facility.upcoming == true, include: includeHours)
            if !includeOutsideHours && testsAvailability && combined.kind != .open { return nil }
            let entrances = included.compactMap { section -> (id: String, km: Double, preferred: Bool)? in
                guard let area = status[section.id], area.kind == combined.kind,
                      area.entryUnknown == combined.entryUnknown, let point = section.location, let location else { return nil }
                return (section.id, location.distance(to: point), filters.plan == nil && area.matchesOpening(combined))
            }
            let nearest = entrances.min { a, b in
                a.km == b.km ? a.preferred && !b.preferred : a.km < b.km
            }
            let target = nearest.flatMap { best in included.first { $0.id == best.id } }
                ?? included.first { $0.address != nil } ?? included[0]
            func lanes(for target: PoolSection, match chosen: DirectoryResult.Match) -> [DirectoryResult.LaneInfo] {
                guard let plan = filters.plan, chosen.hours.facilityOnly != true, !target.schedules.isEmpty else { return [] }
                var laneInfo = [DirectoryResult.LaneInfo]()
                let laneLength = length ?? chosen.hours.poolLength
                let start = chosen.window.swimFrom
                // A length alone cannot assign lanes to a different or ambiguous basin.
                let scoped = chosen.hours.poolKind != nil || chosen.hours.poolName != nil || temperature != nil
                func canAssign(_ length: Double?) -> Bool {
                    guard scoped else { return true }
                    guard let length else { return false }
                    let possible = target.pools.filter { $0.restricted != true && $0.swimmingLength == length }
                    return !possible.isEmpty && possible.allSatisfy {
                        eligiblePool($0) && matchesProgramme(chosen.hours, in: target, pool: $0)
                    }
                }
                var conflicts = Set<Double?>()
                for item in datedWindows(target, on: plan.time.date) {
                    guard item.window.start <= start, start < item.window.end, laneLength == nil || laneLength == item.length,
                          let count = item.window.publicLanes, !conflicts.contains(item.length) else { continue }
                    if !canAssign(item.length) { continue }
                    if let existing = laneInfo.firstIndex(where: { $0.length == item.length }) {
                        if laneInfo[existing].count != count {
                            conflicts.insert(item.length)
                            laneInfo.remove(at: existing)
                        }
                    } else {
                        laneInfo.append(.init(length: item.length, count: count))
                    }
                }
                return laneInfo
            }
            if !matches.isEmpty {
                for area in included {
                    guard let chosen = matches[area.id] else { continue }
                    matches[area.id]?.lanes = lanes(for: area, match: chosen)
                }
            }
            let laneInfo = matches[target.id]?.lanes ?? []
            let planned = filters.plan.map {
                SwimPlan(time: $0.time, duration: $0.duration, length: length, temperature: temperature, programme: $0.programme)
            }
            let shown = planned == nil ? nearest.flatMap { status[$0.id] } ?? combined : combined
            return DirectoryResult(facility: facility, sections: included, sectionStatuses: status, status: shown,
                                   distance: nearest?.km, nearestSection: nearest?.id, planned: planned,
                                   planMatches: matches, laneInfo: laneInfo)
        }

        let order = sort == .nearestOpen && location == nil ? .availability : sort
        return results.sorted { first, second in
            let a = first.status
            let b = second.status
            if order == .availability {
                if a.kind != b.kind { return a.kind.rawValue < b.kind.rawValue }
                if a.kind == .opens {
                    if a.date != b.date { return (a.date ?? "") < (b.date ?? "") }
                    if a.start != b.start { return (a.start ?? 0) < (b.start ?? 0) }
                }
            }
            if order == .nearestOpen && (a.kind == .open) != (b.kind == .open) { return a.kind == .open }
            if order == .nearest || order == .nearestOpen {
                let near = first.distance ?? .infinity
                let far = second.distance ?? .infinity
                if near != far { return near < far }
            }
            if order == .popular {
                let left = ratings[first.id], right = ratings[second.id]
                if left?.average ?? 0 != right?.average ?? 0 { return (left?.average ?? 0) > (right?.average ?? 0) }
                if left?.count ?? 0 != right?.count ?? 0 { return (left?.count ?? 0) > (right?.count ?? 0) }
            }
            return first.facility.name.compare(second.facility.name, locale: Locale(identifier: "sv")) == .orderedAscending
        }
    }

    public static func searchText(_ value: String) -> String {
        value.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "sv"))
            .replacingOccurrences(of: "\u{ad}", with: "")
            .replacingOccurrences(of: "ø", with: "o").replacingOccurrences(of: "æ", with: "ae")
            .replacingOccurrences(of: "þ", with: "th").replacingOccurrences(of: "ð", with: "d")
    }
}

public extension Facility {
    func hasAmenity(_ key: AmenityKey, on date: String, sections: [PoolSection]) -> Bool {
        if sections.count == self.sections.count && !sections.allSatisfy({ $0.hasAmenityOutage(key, on: date) }) {
            if key == .babysim, let babysim, babysim.validTo.map({ date <= $0 }) ?? true { return true }
            if key == .classes, let classes, classes.date == date, !classes.sessions.isEmpty { return true }
        }
        return sections.contains { $0.amenityAvailable(key, on: date) == true }
    }
}
