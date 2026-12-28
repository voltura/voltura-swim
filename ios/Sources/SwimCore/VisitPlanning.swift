import Foundation

public extension SwimPlan {
    static func dateRange(at now: Date) -> ClosedRange<Date> {
        let calendar = SwimTime.stockholm
        let start = calendar.startOfDay(for: now)
        let next = calendar.date(byAdding: .day, value: SwimTime.planningDays, to: start)!
        return start...next.addingTimeInterval(-1)
    }

    /// Keep a link's wall time only if that minute exists in Stockholm.
    func arrival(at now: Date) -> Date? {
        guard SwimTime.isValidDate(time.date), (0..<1_440).contains(time.minute) else { return nil }
        let parts = time.date.split(separator: "-").compactMap { Int($0) }
        let date = DateComponents(year: parts[0], month: parts[1], day: parts[2],
                                  hour: time.minute / 60, minute: time.minute % 60)
        guard let value = SwimTime.stockholm.date(from: date),
              SwimTime(value) == time, Self.dateRange(at: now).contains(value) else { return nil }
        return value
    }

    func active(at now: Date) -> Self? { arrival(at: now) == nil ? nil : self }

    func rescheduled(to date: Date, duration: Int?) -> Self {
        .init(time: SwimTime(date), duration: duration, length: length, temperature: temperature, programme: programme)
    }
}

public extension DirectoryFilters {
    mutating func applyPoolFilters(at now: Date) {
        guard let current = plan?.active(at: now) else { plan = nil; return }
        plan = SwimPlan(time: current.time, duration: current.duration, length: length,
                        temperature: temperature, programme: current.programme)
    }
}

/// Keep today's status separate from the date used for the detailed timetable.
/// A visit next year can even need a different set of holiday overrides.
public struct FacilityVisit: Sendable {
    public let plan: SwimPlan?
    public let activeDate: String
    public let clock: ScheduleClock
    public let status: Availability

    /// Resolve against the current edition. Shared links can outlive an entrance.
    public static func selectedArea(_ id: String?, at facility: Facility) -> PoolSection? {
        guard let id else { return nil }
        return facility.sections.first { $0.id == id }
    }

    public init(facility: Facility, sections: [PoolSection], plan: SwimPlan?, now: Date, online: Bool) {
        let today = ScheduleClock(now: now, online: online)
        self.plan = plan?.active(at: now)
        activeDate = self.plan?.time.date ?? today.today.date
        clock = activeDate == today.today.date ? today : ScheduleClock(now: now, online: online, for: activeDate)
        status = today.availability(sections, upcoming: facility.upcoming == true)
    }
}

public enum PlanAssessment: Sendable {
    case matches(DirectoryResult)
    case booking
    case unconfirmed
    case unavailable
    case noMatchingPool

    public static func assess(_ plan: SwimPlan, at facility: Facility, sections: [PoolSection],
                              geography: Geography, now: Date, online: Bool) -> Self {
        guard online, facility.upcoming != true, plan.active(at: now) != nil else { return .unconfirmed }
        let ids = Set(sections.map(\.id))
        var filters = DirectoryFilters()
        filters.plan = plan
        func search(_ outsideHours: Bool) -> DirectoryResult? {
            SwimDirectory.search([facility], geography: geography, filters: filters, sort: .availability,
                                 location: nil, now: now, online: online, includeOutsideHours: outsideHours,
                                 includeSection: { ids.contains($0.id) }).first
        }
        if let result = search(false) { return .matches(result) }
        guard let candidate = search(true) else {
            return plan.length != nil || plan.temperature != nil ? .noMatchingPool : .unconfirmed
        }
        switch candidate.status.kind {
        case .unconfirmed: return .unconfirmed
        case .booking: return .booking
        default: return .unavailable
        }
    }
}
