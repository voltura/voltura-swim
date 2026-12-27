import Foundation

public enum DirectoryRecovery: Sendable {
    case time(SwimPlan)
    case radius(Double)
    case unconfirmed([DirectoryResult])
    case coverage(county: String, municipality: String)
    case remove(String, DirectoryFilters)
    case filters

    public static func suggest(facilities: [Facility], geography: Geography, filters: DirectoryFilters, point: Point?,
                               now: Date, online: Bool, includeSection: (PoolSection) -> Bool = { _ in true }) -> Self {
        func search(_ candidate: DirectoryFilters, in list: [Facility]? = nil, includeOutsideHours: Bool = false) -> [DirectoryResult] {
            SwimDirectory.search(list ?? facilities, geography: geography, filters: candidate, sort: .name,
                                 location: point, now: now, online: online, includeOutsideHours: includeOutsideHours,
                                 includeSection: includeSection)
        }
        let timeFiltered = filters.opening != .any || filters.plan != nil
        let candidates = timeFiltered ? search(filters, includeOutsideHours: true) : []
        if online && timeFiltered {
            let today = SwimTime(now)
            let reference = filters.plan?.time ?? today
            let limit = SwimTime.addDays(SwimTime.planningDays - 1, to: today.date)
            let clock = ScheduleClock(now: now, online: online, for: reference.date)
            var openings = [(Facility, SwimTime)]()
            for candidate in candidates where candidate.facility.upcoming != true {
                for section in candidate.sections {
                    guard let status = candidate.sectionStatuses[section.id],
                          status.kind == .open || status.kind == .opens else { continue }
                    let day = status.date ?? reference.date
                    guard day <= limit, day >= today.date, day >= reference.date else { continue }
                    // Merged summaries can hide a second entry window or the
                    // time the lanes reopen. The planner verifies each option.
                    var times = Set<Int>()
                    if let start = status.start { times.insert(start) }
                    for group in section.hours where group.kind == .swim && group.source.isFresh(at: now) {
                        for interval in clock.publicHours(group, section: section, on: day) ?? [] where interval.restricted != true {
                            times.insert(interval.start)
                        }
                    }
                    for schedule in section.schedules {
                        guard let stamp = schedule.checkedAt, let from = schedule.from, let to = schedule.to,
                              dateInRange(day, from: from, to: to), Source(url: schedule.url, checkedAt: stamp).isFresh(at: now) else { continue }
                        for window in schedule.windows ?? [] where window.date == day && window.publicLanes == 0 {
                            times.insert(window.end)
                        }
                    }
                    for minute in times where minute < 1440 && (day > today.date || minute > today.minute)
                        && (day > reference.date || minute > reference.minute) {
                        openings.append((candidate.facility, SwimTime(date: day, minute: minute)))
                    }
                }
            }
            openings.sort { first, second in
                first.1.date == second.1.date ? first.1.minute < second.1.minute : first.1.date < second.1.date
            }
            for (facility, time) in openings {
                let plan = SwimPlan(time: time, duration: filters.plan?.duration, length: filters.plan?.length ?? filters.length,
                                    temperature: filters.plan?.temperature ?? filters.temperature, programme: filters.plan?.programme)
                var suggestion = filters
                suggestion.opening = .any
                suggestion.plan = plan
                if !search(suggestion, in: [facility]).isEmpty { return .time(plan) }
            }
        }
        if let radius = filters.radius, point != nil {
            for wider in SwimDirectory.radii where wider > radius {
                var suggestion = filters
                suggestion.radius = wider
                if !search(suggestion).isEmpty { return .radius(wider) }
            }
        }
        if timeFiltered {
            let unconfirmed = candidates.compactMap { result -> DirectoryResult? in
                let sections = result.sections.filter {
                    $0.reservationOnly != true && $0.memberSwimming != true && $0.nonPublicAccess == nil
                        && result.sectionStatuses[$0.id]?.kind == .unconfirmed
                }
                guard result.facility.upcoming != true, !sections.isEmpty else { return nil }
                return DirectoryResult(facility: result.facility, sections: sections, sectionStatuses: result.sectionStatuses,
                                       status: Availability(kind: .unconfirmed, today: []), distance: result.distance,
                                       nearestSection: nil, planned: nil, planMatches: [:], laneInfo: [])
            }
            if !unconfirmed.isEmpty { return .unconfirmed(unconfirmed) }
        }
        let query = SwimDirectory.searchText(filters.query.trimmingCharacters(in: .whitespacesAndNewlines))
        if !query.isEmpty || !filters.municipality.isEmpty || !filters.county.isEmpty {
            let named = geography.municipalities.first { area in
                let name = SwimDirectory.searchText(area.name)
                return area.code.hasPrefix(filters.county) && (query == name || query == name + " kommun")
            }
            let municipality = filters.municipality.isEmpty ? named?.code ?? "" : filters.municipality
            let county = filters.county.isEmpty ? String(municipality.prefix(2)) : filters.county
            var scope = DirectoryFilters()
            scope.query = filters.query
            scope.county = county
            scope.municipality = filters.municipality
            let hasPools = !municipality.isEmpty && (query.isEmpty || named?.code == municipality)
                ? facilities.contains { geography.municipalityCode(for: $0) == municipality } : !search(scope).isEmpty
            if !hasPools { return .coverage(county: county, municipality: municipality) }
        }
        var alternatives = [(String, DirectoryFilters)]()
        if !filters.operatorName.isEmpty { var option = filters; option.operatorName = ""; alternatives.append(("operator", option)) }
        if filters.environment != nil { var option = filters; option.environment = nil; alternatives.append(("environment", option)) }
        if filters.length != nil {
            var option = filters
            option.length = nil
            option.plan = option.plan.map { SwimPlan(time: $0.time, duration: $0.duration, temperature: $0.temperature, programme: $0.programme) }
            alternatives.append(("length", option))
        }
        if filters.temperature != nil {
            var option = filters
            option.temperature = nil
            option.plan = option.plan.map { SwimPlan(time: $0.time, duration: $0.duration, length: $0.length, programme: $0.programme) }
            alternatives.append(("temperature", option))
        }
        if filters.spa { var option = filters; option.spa = false; alternatives.append(("spa", option)) }
        if filters.access != .any { var option = filters; option.access = .any; alternatives.append(("swimAccess", option)) }
        if filters.booking != .any { var option = filters; option.booking = .any; alternatives.append(("swimBooking", option)) }
        for key in filters.amenities.sorted(by: { $0.rawValue < $1.rawValue }) where key != .accessible {
            var option = filters
            option.amenities.remove(key)
            alternatives.append((key.rawValue, option))
        }
        for (label, option) in alternatives where !search(option).isEmpty { return .remove(label, option) }
        return .filters
    }
}
