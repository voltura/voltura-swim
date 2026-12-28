/// Selection and framing use the latest section data, even when MapKit groups
/// several pools in the same building into a single, inseparable marker.
public struct SwimMapPin: Identifiable, Hashable, Sendable {
    public let id: String
    public let title: String
    public let point: Point
    public let open: Bool
    public let route: FacilityRoute

    public init(id: String, title: String, point: Point, open: Bool, route: FacilityRoute) {
        self.id = id
        self.title = title
        self.point = point
        self.open = open
        self.route = route
    }

    public static func choices(id: String?, in pins: [Self]) -> [Self] {
        guard let id, let current = pins.first(where: { $0.id == id }) else { return [] }
        return pins.filter { $0.point == current.point }
    }

    public static func sharedPoint(_ pins: [Self]) -> Point? {
        guard let point = pins.first?.point, pins.allSatisfy({ $0.point == point }) else { return nil }
        return point
    }

    public enum Framing: Equatable, Sendable {
        case keep
        case center(Point, meters: Double)
        case fitPins
    }

    public static func framing(previous: [String: Self], current: [String: Self],
                               previousUser: Point?, user: Point?) -> Framing {
        guard !current.isEmpty else { return .keep }
        if user != previousUser, let user {
            let span = 35_000.0
            if current.values.contains(where: { user.distance(to: $0.point) <= span / 2_000 }) {
                return .center(user, meters: span)
            }
        }
        // Keep a manual pan or zoom through title, time and availability updates.
        guard user != previousUser || previous.count != current.count ||
                current.contains(where: { previous[$0.key]?.point != $0.value.point }) else { return .keep }
        if let point = sharedPoint(Array(current.values)) {
            return .center(point, meters: 3_000)
        }
        return .fitPins
    }
}
