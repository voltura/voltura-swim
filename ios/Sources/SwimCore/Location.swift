import Foundation

/// A one-shot location used for distances and map centering.
public struct LocationRequest: Sendable {
    public private(set) var point: Point?
    public private(set) var loading = false
    public private(set) var failed = false

    public init() {}

    public mutating func begin() -> Bool {
        guard !loading else { return false }
        loading = true
        failed = false
        return true
    }

    public mutating func revoke() {
        // An initial denial notification before the visitor asks to locate
        // themselves is not a failed lookup.
        guard loading || point != nil else { return }
        point = nil
        loading = false
        failed = true
    }

    public mutating func fail() {
        if loading { revoke() }
    }

    public mutating func receive(_ value: Point, accuracy: Double, recordedAt: Date, now: Date, authorized: Bool) {
        guard authorized else { revoke(); return }
        guard loading else { return }
        // Match the web client's 15-second fix age with one second of
        // tolerance and up to five seconds of clock skew.
        guard (-5...16).contains(now.timeIntervalSince(recordedAt)),
              accuracy.isFinite, accuracy >= 0,
              (-90...90).contains(value.latitude), (-180...180).contains(value.longitude) else {
            fail()
            return
        }
        point = value
        loading = false
        failed = false
    }
}
