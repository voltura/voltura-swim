import Foundation
import CoreFoundation

/// Local view of a ratings fetch. A missing row is evidence of no votes
/// only after a successful response and only for a readable entry.
public struct RatingSnapshot: Equatable, Sendable {
    public enum Summary: Equatable, Sendable {
        case loading
        case unavailable
        case noVotes
        case rated(PoolRating)
    }

    public private(set) var values = [String: PoolRating]()
    private var unreadable = Set<String>()
    private var received = false

    public init() {}

    // A restored preferences file can outlive the device-only voter identity.
    public static func personalVotes(_ stored: [String: Any], hasVoter: Bool) -> [String: Int] {
        guard hasVoter else { return [:] }
        var votes = [String: Int]()
        for (id, value) in stored where isFacilityID(id) {
            guard let number = value as? NSNumber, CFGetTypeID(number) != CFBooleanGetTypeID(),
                  let stars = value as? Int, (1...5).contains(stars) else { continue }
            votes[id] = stars
        }
        return votes
    }

    init(entries: [String: PoolRating?]) {
        received = true
        for (id, value) in entries where isFacilityID(id) {
            if let value, value.valid { values[id] = value }
            else { unreadable.insert(id) }
        }
    }

    public func summary(for id: String, loading: Bool) -> Summary {
        if let value = values[id] { return value.count > 0 ? .rated(value) : .noVotes }
        if unreadable.contains(id) { return .unavailable }
        if received { return .noVotes }
        return loading ? .loading : .unavailable
    }

    public mutating func record(_ value: PoolRating, for id: String) {
        guard isFacilityID(id), value.valid else { return }
        values[id] = value
        unreadable.remove(id)
    }
}
