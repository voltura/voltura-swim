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
        guard url.scheme == "https", url.host == "swim.voltura.se", url.port == nil,
              url.user == nil, url.password == nil, let components = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return nil }
        let path = components.path.split(separator: "/")
        let isSwedish = path.first == "sv"
        let route = isSwedish ? path.dropFirst() : path[...]
        guard route.count == 2, route.first == "bad", let id = route.last, isFacilityID(String(id)) else { return nil }
        let items = components.queryItems ?? []
        func field(_ key: String) -> String? { items.first(where: { $0.name == key })?.value }
        func number(_ key: String) -> Double? {
            guard let value = field(key).flatMap(Double.init), value.isFinite, value > 0 else { return nil }
            return value
        }
        var plan: SwimPlan?
        if let when = field("when"), when.wholeMatch(of: #/[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}/#) != nil {
            let date = String(when.prefix(10))
            let times = when.suffix(5).split(separator: ":").compactMap { Int($0) }
            if times.count == 2, times[0] < 24, times[1] < 60, SwimTime.isValidDate(date) {
                let duration = field("duration").flatMap(Int.init).flatMap { SwimTime.durations.contains($0) ? $0 : nil }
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
