import Foundation

public struct FacilityRoute: Hashable, Sendable {
    public let id: String
    public let area: String?
    public let plan: SwimPlan?
    public let swedish: Bool

    public init(id: String, area: String? = nil, plan: SwimPlan? = nil, swedish: Bool = false) {
        self.id = id
        self.area = area
        self.plan = plan
        self.swedish = swedish
    }

    public init?(url: URL) {
        guard url.scheme?.lowercased() == "https", url.host?.lowercased() == "swim.voltura.se", url.port == nil,
              url.user == nil, url.password == nil, var components = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return nil }
        let path = components.path.split(separator: "/")
        let isSwedish = path.first == "sv"
        let route = isSwedish ? path.dropFirst() : path[...]
        guard route.count == 2, route.first == "bad", let id = route.last, isFacilityID(String(id)) else { return nil }
        // Web links use application/x-www-form-urlencoded. Decode a raw +
        // as a space while leaving the encoded literal %2B intact.
        components.percentEncodedQuery = components.percentEncodedQuery?.replacingOccurrences(of: "+", with: "%20")
        let items = components.queryItems ?? []
        func field(_ key: String) -> String? {
            guard let text = items.first(where: { $0.name == key })?.value, !text.isEmpty else { return nil }
            return text
        }
        func number(_ key: String) -> Double? {
            guard let value = field(key).flatMap(Double.init), value.isFinite, value > 0 else { return nil }
            return value
        }
        var plan: SwimPlan?
        if let when = field("when"), when.wholeMatch(of: #/[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}/#) != nil {
            let date = String(when.prefix(10))
            let times = when.suffix(5).split(separator: ":").compactMap { Int($0) }
            if times.count == 2, times[0] < 24, times[1] < 60, SwimTime.isValidDate(date), times[0] != SwimTime.skippedHour(date) {
                let duration = SwimTime.durations.first { String($0) == field("duration") }
                plan = SwimPlan(time: SwimTime(date: date, minute: times[0] * 60 + times[1]), duration: duration,
                                length: number("length"), temperature: number("temperature"), programme: field("programme"))
            }
        }
        self.init(id: String(id), area: field("area"), plan: plan, swedish: isSwedish)
    }

    public var url: URL? {
        guard isFacilityID(id) else { return nil }
        var components = URLComponents()
        components.scheme = "https"
        components.host = "swim.voltura.se"
        components.path = (swedish ? "/sv" : "") + "/bad/\(id)/"
        var query = [URLQueryItem]()
        if let area { query.append(.init(name: "area", value: area)) }
        if let plan {
            query.append(.init(name: "when", value: "\(plan.time.date)T\(SwimTime.timeString(plan.time.minute))"))
            if let duration = plan.duration { query.append(.init(name: "duration", value: String(duration))) }
            if let length = plan.length { query.append(.init(name: "length", value: length.formatted(.number.locale(Locale(identifier: "en_US_POSIX")).grouping(.never)))) }
            if let temperature = plan.temperature { query.append(.init(name: "temperature", value: temperature.formatted(.number.locale(Locale(identifier: "en_US_POSIX")).grouping(.never)))) }
            if let programme = plan.programme { query.append(.init(name: "programme", value: programme)) }
        }
        components.queryItems = query.isEmpty ? nil : query
        // URLSearchParams treats '+' as a space.
        components.percentEncodedQuery = components.percentEncodedQuery?.replacingOccurrences(of: "+", with: "%2B")
        return components.url
    }
}

public extension DirectoryResult {
    func route(area: String? = nil, swedish: Bool = false) -> FacilityRoute {
        let candidates = planned == nil ? sections.filter { sectionStatuses[$0.id]?.matchesOpening(status) == true } : sections
        let section = area ?? nearestSection ?? candidates.first(where: { $0.address != nil })?.id ?? candidates.first?.id
        let match = section.flatMap { planMatches[$0] }
        let plan = planned.map {
            SwimPlan(time: $0.time, duration: $0.duration, length: $0.length, temperature: $0.temperature,
                     programme: match?.hours.programmeKey ?? $0.programme)
        }
        return FacilityRoute(id: id, area: section, plan: plan, swedish: swedish)
    }
}
