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
        count >= 0 && (count == 0 ? average == 0 : (1...5).contains(average))
    }
}

public struct DirectoryResult: Identifiable, Sendable {
    public struct Match: Sendable {
        public let hours: Hours
        public let window: SwimWindow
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
        let length = filters.plan?.length ?? filters.length
        let temperature = filters.plan?.temperature ?? filters.temperature

        func pools(_ section: PoolSection) -> [Pool] {
            section.pools.filter { pool in
                pool.restricted != true && (length == nil || pool.swimmingLength == length)
                    && (temperature.map { (pool.temperature?.low ?? pool.temperatureMinimum ?? -.infinity) >= $0 } ?? true)
            }
        }

        func datedWindows(_ section: PoolSection) -> [(length: Double?, window: LaneWindow)] {
            guard testsAvailability else { return [] }
            return section.schedules.flatMap { schedule -> [(length: Double?, window: LaneWindow)] in
                guard let checkedAt = schedule.checkedAt, let from = schedule.from, let to = schedule.to,
                      Source(url: schedule.url, checkedAt: checkedAt).isFresh(at: now),
                      dateInRange(visit.date, from: from, to: to) else { return [] }
                return (schedule.windows ?? []).filter { $0.date == visit.date && $0.publicLanes != nil }.map { (schedule.length, $0) }
            }
        }

        func currentWindows(_ section: PoolSection) -> [(length: Double?, window: LaneWindow)] {
            datedWindows(section).filter { $0.window.start <= visit.minute && visit.minute < $0.window.end }
        }

        func poolCount(_ section: PoolSection, length: Double?) -> Int {
            section.pools.filter { $0.restricted != true && $0.swimmingLength == length }.reduce(0) { $0 + ($1.quantity ?? 1) }
        }

        func includeHours(_ section: PoolSection, _ group: Hours) -> Bool {
            if let programme = filters.plan?.programme, programme != group.programmeKey { return false }
            if length == nil && temperature == nil { return true }
            let matching = pools(section)
            if let name = group.poolName { return matching.contains { $0.name == name } }
            if let length = group.poolLength { return matching.contains { $0.swimmingLength == length } }
            if let kind = group.poolKind { return matching.contains { $0.kind == kind } }
            return !section.hours.contains { hours in
                hours.kind == .swim && matching.contains { pool in
                    hours.poolName == pool.name || (hours.poolLength != nil && hours.poolLength == pool.swimmingLength)
                        || (pool.kind != nil && hours.poolKind == pool.kind)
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
                guard length != nil || temperature != nil else { return true }
                let blocked = filters.plan?.duration != nil && !includeOutsideHours ? [] : currentWindows(section)
                    .filter { $0.window.publicLanes == 0 }.compactMap(\.length)
                return pools(section).contains { pool in
                    !blocked.contains(pool.swimmingLength ?? 0) || poolCount(section, length: pool.swimmingLength) > 1
                }
            }
            guard !sections.isEmpty else { return nil }
            if !terms.isEmpty {
                let fields = [facility.name, facility.municipality, geography.countyName(String(code.prefix(2))),
                              facility.operatorName, facility.hotel ?? ""] + sections.flatMap {
                    [$0.name, $0.spaName ?? "", $0.address ?? "", $0.district ?? ""]
                }
                let searchable = searchText(fields.joined(separator: " "))
                if !terms.allSatisfy({ searchable.contains($0) }) { return nil }
            }
            let status = Dictionary(uniqueKeysWithValues: sections.map { section in
                (section.id, clock.availability([section], at: visit, include: includeHours))
            })
            var matches = [String: DirectoryResult.Match]()
            if let plan = filters.plan, !includeOutsideHours {
                for section in sections where status[section.id]?.kind == .open {
                    let closures = plan.duration == nil ? [] : datedWindows(section).filter { $0.window.publicLanes == 0 }
                    let options = section.hours.filter { $0.kind == .swim && includeHours(section, $0) }.flatMap { hours in
                        let programmePools = pools(section).filter {
                            (hours.poolName == nil || $0.name == hours.poolName)
                                && (hours.poolLength == nil || $0.swimmingLength == hours.poolLength)
                                && (hours.poolKind == nil || $0.kind == hours.poolKind)
                        }
                        let lengths = (hours.poolLength ?? length).map { [Optional($0)] }
                            ?? Array(Set(programmePools.map(\.swimmingLength)))
                        return clock.plannedWindows(hours, section: section, plan: plan).compactMap { window -> DirectoryResult.Match? in
                            if let duration = plan.duration, !lengths.isEmpty, !lengths.contains(where: { length in
                                length == nil || (hours.poolName == nil && poolCount(section, length: length) > 1)
                                    || !closures.contains { $0.length == length && $0.window.start < window.swimFrom + duration
                                        && window.swimFrom < $0.window.end }
                            }) { return nil }
                            return DirectoryResult.Match(hours: hours, window: window)
                        }
                    }
                    matches[section.id] = options.min {
                        $0.window.swimFrom == $1.window.swimFrom ? $0.window.end > $1.window.end : $0.window.swimFrom < $1.window.swimFrom
                    }
                }
            }
            let included = sections.filter { section in
                if includeOutsideHours || (filters.opening == .any && filters.plan == nil) { return true }
                if filters.plan != nil { return matches[section.id] != nil }
                guard let availability = status[section.id] else { return false }
                if availability.kind == .open { return true }
                guard openingWithin > 0, availability.kind == .opens, let date = availability.date, let start = availability.start else { return false }
                return SwimTime.minutesUntil(now, date: date, minute: start, includeTomorrow: true).map { $0 <= openingWithin } ?? false
            }
            guard !included.isEmpty else { return nil }
            let statusSections = !includeOutsideHours && (openingWithin > 0 || filters.plan != nil) ? included : sections
            let combined = statusSections.count == 1
                ? status[statusSections[0].id]! : clock.availability(statusSections, at: visit, include: includeHours)
            if !includeOutsideHours && testsAvailability && combined.kind != .open { return nil }
            let entrances = included.compactMap { section -> (id: String, km: Double)? in
                guard status[section.id]?.kind == combined.kind, let point = section.location, let location else { return nil }
                return (section.id, location.distance(to: point))
            }
            let nearest = entrances.min { $0.km < $1.km }
            let laneInfo = filters.plan == nil ? [] : included.flatMap { section in
                currentWindows(section).compactMap { item -> DirectoryResult.LaneInfo? in
                    guard length == nil || length == item.length, let count = item.window.publicLanes else { return nil }
                    return .init(length: item.length, count: count)
                }
            }
            return DirectoryResult(facility: facility, sections: included, sectionStatuses: status, status: combined,
                                   distance: nearest?.km, nearestSection: nearest?.id, planned: filters.plan,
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
