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
            let projected = candidates.filter { $0.facility.upcoming != true }.flatMap { candidate in
                candidate.sectionStatuses.values.flatMap { status -> [(Facility, SwimTime)] in
                    if status.kind == .opens, let date = status.date, let start = status.start {
                        return [(candidate.facility, SwimTime(date: date, minute: start))]
                    }
                    if filters.plan?.duration != nil && status.kind == .open {
                        return status.today.filter { reference.minute < $0.start }.map {
                            (candidate.facility, SwimTime(date: reference.date, minute: $0.start))
                        }
                    }
                    return []
                }
            }
            let openings = projected.filter { _, time in
                time.date <= limit && (time.date > today.date || time.date == today.date && time.minute > today.minute)
            }.sorted { first, second in
                first.1.date == second.1.date ? first.1.minute < second.1.minute : first.1.date < second.1.date
            }
            for (facility, time) in openings {
                let plan = SwimPlan(time: time, duration: filters.plan?.duration, length: filters.length, temperature: filters.temperature)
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
                let sections = result.sections.filter { $0.reservationOnly != true && result.sectionStatuses[$0.id]?.kind == .unconfirmed }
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
            option.plan = option.plan.map { SwimPlan(time: $0.time, duration: $0.duration, temperature: $0.temperature) }
            alternatives.append(("length", option))
        }
        if filters.temperature != nil {
            var option = filters
            option.temperature = nil
            option.plan = option.plan.map { SwimPlan(time: $0.time, duration: $0.duration, length: $0.length) }
            alternatives.append(("temperature", option))
        }
        if filters.spa { var option = filters; option.spa = false; alternatives.append(("spa", option)) }
        for key in filters.amenities.sorted(by: { $0.rawValue < $1.rawValue }) where key != .accessible {
            var option = filters
            option.amenities.remove(key)
            alternatives.append((key.rawValue, option))
        }
        for (label, option) in alternatives where !search(option).isEmpty { return .remove(label, option) }
        return .filters
    }
}
