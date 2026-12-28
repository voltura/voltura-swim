import Foundation

public enum TravelMode: String, Codable, Hashable, CaseIterable, Sendable {
    case routeDefault, driving, transit, walking, cycling
}

/// One set of directions per actual destination. Different coordinates on
/// the same street can be separate entrances. Keep those routes distinct.
public struct SwimDestination: Identifiable, Sendable {
    public let target: String
    public private(set) var names: [String]
    public var id: String { target }

    public static func routes(for sections: [PoolSection], municipality: String) -> [Self] {
        let town = municipality.trimmingCharacters(in: .whitespacesAndNewlines)
        var routes: [Self] = []
        for section in sections {
            let target: String
            if let point = section.location {
                target = "\(point.latitude),\(point.longitude)"
            } else if let address = section.address?.trimmingCharacters(in: .whitespacesAndNewlines), !address.isEmpty {
                let street = address.lowercased()
                let includeTown = !town.isEmpty && street != town.lowercased()
                    && ![" ", "\n", ","].contains { street.hasSuffix($0 + town.lowercased()) }
                target = includeTown ? address + ", " + town : address
            } else {
                continue
            }
            if let index = routes.firstIndex(where: { $0.target.caseInsensitiveCompare(target) == .orderedSame }) {
                if !routes[index].names.contains(section.displayName) { routes[index].names.append(section.displayName) }
            } else {
                routes.append(Self(target: target, names: [section.displayName]))
            }
        }
        return routes
    }

    public func url(apple: Bool, mode: TravelMode) -> URL? {
        var result = URLComponents()
        result.scheme = "https"
        result.host = apple ? "maps.apple.com" : "www.google.com"
        result.path = apple ? "/" : "/maps/dir/"
        let flags: [TravelMode: String] = [.driving: "d", .walking: "w", .transit: "r", .cycling: "c"]
        var items = apple ? [URLQueryItem(name: "daddr", value: target)]
            : [URLQueryItem(name: "api", value: "1"), URLQueryItem(name: "destination", value: target)]
        if let flag = flags[mode] {
            items.append(.init(name: apple ? "dirflg" : "travelmode", value: apple ? flag : (mode == .cycling ? "bicycling" : mode.rawValue)))
        }
        result.queryItems = items
        result.percentEncodedQuery = result.percentEncodedQuery?.replacingOccurrences(of: "+", with: "%2B")
        return result.url
    }
}
