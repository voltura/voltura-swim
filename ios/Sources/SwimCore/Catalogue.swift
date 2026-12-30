import Foundation

public enum CatalogueError: Error, Equatable {
    case invalidData
    case httpStatus(Int)
}

public func catalogueTimestamp(_ value: String) -> Date? {
    // Foundation accepts trailing text and normalizes some invalid dates.
    guard value.wholeMatch(of: #/[0-9]{4}-[0-9]{2}-[0-9]{2}T(?:[01][0-9]|2[0-3]):[0-5][0-9](?::[0-5][0-9](?:\.[0-9]+)?)?(?:Z|[+-](?:[01][0-9]|2[0-3]):[0-5][0-9])/#) != nil,
          SwimTime.isValidDate(String(value.prefix(10))) else { return nil }
    let timestamp = value.dropFirst(16).first == ":" ? value : String(value.prefix(16)) + ":00" + value.dropFirst(16)
    return (try? Date.ISO8601FormatStyle(includingFractionalSeconds: true).parse(String(timestamp)))
        ?? (try? Date.ISO8601FormatStyle().parse(String(timestamp)))
}

public func isFacilityID(_ value: String) -> Bool {
    value.wholeMatch(of: #/[a-z0-9][a-z0-9-]{0,99}/#) != nil
}

public func operatorURL(_ value: String) -> URL? {
    guard let url = URL(string: value), url.scheme?.lowercased() == "https",
          url.host?.isEmpty == false, url.user == nil, url.password == nil else { return nil }
    return url
}

public struct Source: Codable, Hashable, Sendable {
    public let url: String
    public let checkedAt: String
    public let referenceDate: String?

    public init(url: String, checkedAt: String, referenceDate: String? = nil) {
        self.url = url
        self.checkedAt = checkedAt
        self.referenceDate = referenceDate
    }

    public func isFresh(at now: Date) -> Bool {
        guard let checked = catalogueTimestamp(checkedAt) else { return false }
        return (-300...10_800).contains(now.timeIntervalSince(checked))
    }
}

public struct Point: Codable, Hashable, Sendable {
    public let latitude: Double
    public let longitude: Double

    public init(latitude: Double, longitude: Double) {
        self.latitude = latitude
        self.longitude = longitude
    }

    public init(from decoder: Decoder) throws {
        let pair = try decoder.singleValueContainer().decode([Double].self)
        guard pair.count == 2, (-90...90).contains(pair[0]), (-180...180).contains(pair[1]) else {
            throw CatalogueError.invalidData
        }
        self.init(latitude: pair[0], longitude: pair[1])
    }

    public func encode(to encoder: Encoder) throws {
        var value = encoder.singleValueContainer()
        try value.encode([latitude, longitude])
    }

    public func distance(to other: Point) -> Double {
        let degrees = Double.pi / 180
        let latitudeChange = (other.latitude - latitude) * degrees
        let longitudeChange = (other.longitude - longitude) * degrees
        let a = pow(sin(latitudeChange / 2), 2)
            + cos(latitude * degrees) * cos(other.latitude * degrees) * pow(sin(longitudeChange / 2), 2)
        return 6_371 * 2 * asin(sqrt(min(1, a)))
    }
}

public struct Interval: Codable, Hashable, Sendable {
    public var start: Int
    public var end: Int
    public let restricted: Bool?
    public let note: String?
    public let publicBookable: Bool?
    public let ticketSalesClosed: Bool?

    public var generallyBookable: Bool {
        restricted == true && publicBookable == true && ticketSalesClosed != true
    }

    public init(start: Int, end: Int, restricted: Bool? = nil, note: String? = nil,
                publicBookable: Bool? = nil, ticketSalesClosed: Bool? = nil) {
        self.start = start
        self.end = end
        self.restricted = restricted
        self.note = note
        self.publicBookable = publicBookable
        self.ticketSalesClosed = ticketSalesClosed
    }

    var valid: Bool { start >= 0 && start < end && end <= 1440 }

    func validBookingProof(swimming: Bool) -> Bool {
        publicBookable == nil || (swimming && generallyBookable && ticketSalesClosed == nil)
    }
}

public enum HoursKind: String, Codable, Hashable, Sendable { case swim, gym, entry }
public enum PoolKind: String, Codable, Hashable, Sendable { case lap, teaching, diving, leisure }
public enum PoolEnvironment: String, Codable, Hashable, CaseIterable, Sendable { case indoor, outdoor, mixed }

public struct Hours: Codable, Hashable, Sendable {
    public let label: String
    public let kind: HoursKind
    public let poolKind: PoolKind?
    public let poolLength: Double?
    public let poolName: String?
    public let entryBeforeSwim: Bool?
    public let bookingSlots: Bool?
    public let weeklyBookingSlots: Bool?
    public let facilityOnly: Bool?
    public let closedOnEvenWeekday: Int?
    public let week: [[Interval]?]
    public let validFrom: String?
    public let validTo: String?
    public let notes: [String]
    public let source: Source

    public func applies(on date: String) -> Bool { dateInRange(date, from: validFrom, to: validTo) }

    fileprivate func valid(reservationOnly: Bool) -> Bool {
        guard week.count == 7, validRange(validFrom, validTo), source.valid,
              poolLength.map({ $0 > 0 }) ?? true, closedOnEvenWeekday.map({ (0..<7).contains($0) }) ?? true,
              entryBeforeSwim == nil || (entryBeforeSwim == true && kind == .entry),
              facilityOnly == nil || (facilityOnly == true && kind == .swim && poolLength == nil && poolName == nil && poolKind == nil)
        else { return false }
        if bookingSlots != nil {
            guard bookingSlots == true, reservationOnly, kind == .swim, validFrom != nil, validFrom == validTo,
                  week.compactMap({ $0 }).joined().allSatisfy(\.generallyBookable) else { return false }
        }
        if weeklyBookingSlots != nil {
            guard weeklyBookingSlots == true, bookingSlots == nil, reservationOnly, kind == .swim,
                  validFrom == nil, validTo == nil, week.allSatisfy({ day in
                      guard let day, !day.isEmpty, day.allSatisfy(\.generallyBookable) else { return false }
                      return zip(day, day.dropFirst()).allSatisfy { $0.end <= $1.start }
                  }) else { return false }
        }
        for day in week.compactMap({ $0 }) {
            for (index, interval) in day.enumerated() {
                guard interval.valid, interval.validBookingProof(swimming: kind == .swim) else { return false }
                if interval.ticketSalesClosed != nil {
                    guard interval.ticketSalesClosed == true, kind == .swim, interval.restricted == true,
                          interval.note?.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty == false,
                          interval.end < 1440, index > 0, day[index - 1].restricted != true,
                          day[index - 1].end == interval.start, !day.enumerated().contains(where: { i, other in
                              i != index && i != index - 1 && other.start < interval.end && other.end > day[index - 1].start
                          }) else { return false }
                }
            }
        }
        return true
    }

    public var programmeKey: String {
        let values: [Any] = [label, poolName ?? "", poolLength ?? 0, poolKind?.rawValue ?? ""]
        guard let data = try? JSONSerialization.data(withJSONObject: values, options: [.withoutEscapingSlashes]) else { return "" }
        return String(decoding: data, as: UTF8.self)
    }
}

public struct HolidayRule: Codable, Sendable {
    public enum Kind: String, Codable, Sendable { case regular, closed, cap }
    public let name: String
    public let kind: Kind
    public let start: Int?
    public let end: Int?

    public init(from decoder: Decoder) throws {
        if let legacy = try? decoder.singleValueContainer().decode(String.self) {
            name = legacy
            kind = .closed
            start = nil
            end = nil
            return
        }
        let fields = try decoder.container(keyedBy: CodingKeys.self)
        name = try fields.decode(String.self, forKey: .name)
        kind = try fields.decode(Kind.self, forKey: .kind)
        start = try fields.decodeIfPresent(Int.self, forKey: .start)
        end = try fields.decodeIfPresent(Int.self, forKey: .end)
    }
}

public struct DateOverride: Codable, Sendable {
    public let from: String
    public let to: String
    public let label: String?
    public let kind: HoursKind?
    public let intervals: [Interval]?
    public let floor: Int?
    public let cap: Int?
    public let unconfirmed: Bool?
}

public struct Notice: Codable, Hashable, Sendable {
    public let text: String
    public let url: String
    public let from: String?
    public let to: String?
    public let ongoing: Bool?
    public let unavailableAmenities: [AmenityKey]?

    public func applies(on date: String) -> Bool { dateInRange(date, from: from, to: to) }
}

public struct Temperature: Codable, Sendable {
    public let low: Double
    public let high: Double

    public init(from decoder: Decoder) throws {
        let value = try decoder.singleValueContainer()
        if let degrees = try? value.decode(Double.self), degrees.isFinite {
            low = degrees
            high = degrees
            return
        }
        let range = try value.decode([Double].self)
        guard range.count == 2, range.allSatisfy(\.isFinite), range[0] <= range[1] else {
            throw CatalogueError.invalidData
        }
        low = range[0]
        high = range[1]
    }

    public func encode(to encoder: Encoder) throws {
        var value = encoder.singleValueContainer()
        try value.encode([low, high])
    }
}

public struct Pool: Codable, Sendable {
    public let name: String
    public let quantity: Int?
    public let length: Double?
    public let swimLength: Double?
    public let temperature: Temperature?
    public let temperatureApproximate: Double?
    public let temperatureRangeApproximate: Temperature?
    public let temperatureSource: Source?
    public let temperatureMinimum: Double?
    public let temperatureMinimumSource: Source?
    public let lanes: Int?
    public let lanesSource: Source?
    public let kind: PoolKind?
    public let restricted: Bool?

    public var swimmingLength: Double? { swimLength ?? length }
}

public enum AmenityKey: String, Codable, Hashable, CaseIterable, Sendable {
    case sauna, hotTub, gym, classes, babysim, divingTower, cafe, accessible, relaxArea
}

public struct Amenity: Codable, Sendable {
    public let available: Bool?
    public let count: Int?
    public let source: Source?
    public let validTo: String?
    public let guidance: String?

    var valid: Bool {
        guard (count ?? 0) >= 0, source?.valid != false, validTo.map(SwimTime.isValidDate) ?? true else { return false }
        if let guidance {
            return available != nil && source != nil && guidance.utf16.count <= 500 &&
                !guidance.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        }
        return true
    }
}

public struct Link: Codable, Hashable, Sendable {
    public let title: String?
    public let label: String?
    public let url: String
    public var name: String { title ?? label ?? url }
}

public struct Contact: Codable, Sendable {
    public let phone: String?
    public let email: String?
    public let facebook: String?
    public let source: String?
    public let phoneSource: String?
    public let emailSource: String?
}

public struct Photo: Codable, Hashable, Sendable {
    public struct License: Codable, Hashable, Sendable {
        public let name: String
        public let url: String
    }

    public let url: String
    public let preview: String?
    public let source: String
    public let caption: String
    public let publisher: String?
    public let credit: String?
    public let cover: Bool?
    public let license: License?
}

public struct Visit: Codable, Sendable {
    public let notes: [String]
    public let links: [Link]

    public init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        notes = try values.decodeIfPresent([String].self, forKey: .notes) ?? []
        links = try values.decodeIfPresent([Link].self, forKey: .links) ?? []
    }
}

public struct Admission: Codable, Sendable {
    public let url: String
    public let checkedAt: String
    public let title: String
    public let scope: String?
    public let prices: [String]
    public let terms: [String]
}

public struct LaneWindow: Codable, Hashable, Sendable {
    public let date: String
    public let start: Int
    public let end: Int
    public let publicLanes: Int?
    public let activities: [String]
}

public struct Schedule: Codable, Sendable {
    public let title: String?
    public let label: String?
    public let url: String
    public let from: String?
    public let to: String?
    public let length: Double?
    public let windows: [LaneWindow]?
    public let checkedAt: String?
    public var name: String { title ?? label ?? url }
}

public struct PoolSection: Codable, Identifiable, Sendable {
    public let id: String
    public let name: String
    public var spaSource: String?
    public var spaName: String?
    public let environment: PoolEnvironment
    public let address: String?
    public let district: String?
    public let website: String?
    public let contact: Contact?
    public let location: Point?
    public let hours: [Hours]
    public let holidays: [HolidayRule]
    public let exceptions: [DateOverride]
    public let closure: Notice?
    public let notices: [Notice]
    public let pools: [Pool]
    public let poolCount: Int?
    public let amenities: [String: Amenity]
    public let schedules: [Schedule]
    public let booking: [Link]
    public let photos: [Photo]?
    public let visit: Visit?
    public let admission: [Admission]?
    public let sources: [String: Source]
    public let outdoorStatusRequired: Bool?
    public let statusRequired: Bool?
    public let reservationOnly: Bool?
    public let nonPublicAccess: String?
    public let memberSwimming: Bool?

    public var displayName: String { spaName ?? name }

    fileprivate var valid: Bool {
        guard sources["hours"] != nil, sources["facts"] != nil, sources.values.allSatisfy(\.valid),
              hours.allSatisfy({ $0.valid(reservationOnly: reservationOnly == true) }),
              nonPublicAccess.map({ ["schoolClubOnly", "privateHire", "bookingRequired"].contains($0) }) ?? true,
              poolCount.map({ $0 >= 0 }) ?? true,
              closure?.valid != false, notices.allSatisfy(\.valid) else { return false }
        guard spaSource.map({ operatorURL($0) != nil }) ?? (spaName == nil),
              (booking + (visit?.links ?? [])).allSatisfy({ ($0.title ?? $0.label) != nil && operatorURL($0.url) != nil }),
              (admission ?? []).allSatisfy({ !$0.checkedAt.isEmpty && Source(url: $0.url, checkedAt: $0.checkedAt).valid }),
              (photos ?? []).allSatisfy(\.valid) else { return false }
        if let contact {
            let links = [contact.source, contact.phoneSource, contact.emailSource, contact.facebook]
            if links.compactMap({ $0 }).contains(where: { operatorURL($0) == nil }) { return false }
        }
        for rule in holidays where rule.kind == .cap {
            guard let end = rule.end, (0...1440).contains(end) else { return false }
            if let start = rule.start, start < 0 || start >= end { return false }
        }
        for override in exceptions {
            let from = override.floor ?? 0, to = override.cap ?? 1440
            guard validRange(override.from, override.to), from >= 0, from <= to, to <= 1440,
                  (override.intervals ?? []).allSatisfy({
                      $0.valid && $0.ticketSalesClosed == nil && $0.validBookingProof(swimming: override.kind == .swim)
                  }) else { return false }
        }
        for pool in pools {
            if (pool.quantity ?? 1) <= 0 || (pool.lanes ?? 0) < 0 || (pool.length ?? 1) <= 0 || (pool.swimLength ?? 1) <= 0 { return false }
            if let water = pool.temperature, water.low < 0 || water.high > 45 { return false }
            if let range = pool.temperatureRangeApproximate {
                guard range.low > 0, range.low < range.high, range.high <= 45,
                      pool.temperature == nil, pool.temperatureApproximate == nil, pool.temperatureMinimum == nil else { return false }
            }
            for value in [pool.temperatureMinimum, pool.temperatureApproximate].compactMap({ $0 }) where value <= 0 || value > 45 {
                return false
            }
            if pool.temperatureSource?.valid == false || pool.temperatureMinimumSource?.valid == false || pool.lanesSource?.valid == false { return false }
        }
        for schedule in schedules {
            guard operatorURL(schedule.url) != nil, validRange(schedule.from, schedule.to), (schedule.length ?? 1) > 0 else { return false }
            if let stamp = schedule.checkedAt, !Source(url: schedule.url, checkedAt: stamp).valid { return false }
            for window in schedule.windows ?? [] {
                guard SwimTime.isValidDate(window.date), Interval(start: window.start, end: window.end).valid,
                      (window.publicLanes ?? 0) >= 0 else { return false }
            }
        }
        return amenities.values.allSatisfy { $0.valid }
    }

    public func hasAmenityOutage(_ key: AmenityKey, on date: String) -> Bool {
        ((closure.map { [$0] } ?? []) + notices).contains { $0.applies(on: date) && $0.unavailableAmenities?.contains(key) == true }
    }

    public func visitorAdvice(on date: String) -> [String] {
        var seen = Set<String>()
        var notes = (visit?.notes ?? []).filter { seen.insert($0).inserted }
        for key in AmenityKey.allCases where key != .classes {
            guard let item = amenities[key.rawValue], item.valid,
                  let guidance = item.guidance, !hasAmenityOutage(key, on: date),
                  amenityAvailable(key, on: date) != nil, seen.insert(guidance).inserted else { continue }
            notes.append(guidance)
        }
        return notes
    }

    public func amenityAvailable(_ key: AmenityKey, on date: String) -> Bool? {
        if hasAmenityOutage(key, on: date) { return false }
        if let amenity = amenities[key.rawValue] {
            if let lastDay = amenity.validTo, date > lastDay { return nil }
            return amenity.available
        }
        if key == .divingTower, pools.contains(where: {
            $0.name.range(of: #"\bhopptorn(?:et|s\p{L}+)?\b"#, options: [.regularExpression, .caseInsensitive]) != nil
        }) {
            return true
        }
        return nil
    }
}

public struct SwimClasses: Codable, Sendable {
    public struct Session: Codable, Hashable, Sendable {
        public let name: String
        public let start: Int
        public let end: Int
    }

    public let source: Source
    public let date: String
    public let sessions: [Session]
}

public struct BabySwim: Codable, Sendable {
    public let url: String
    public let checkedAt: String
    public let validTo: String?
}

public struct Facility: Codable, Identifiable, Sendable {
    public let id: String
    public let name: String
    public let municipality: String
    public let municipalityCode: String?
    public let operatorName: String
    public let aliases: [String]?
    public let hotel: String?
    public let directory: String
    public var sections: [PoolSection]
    public let alternative: String?
    public let upcoming: Bool?
    public let babysim: BabySwim?
    public let classes: SwimClasses?

    private enum CodingKeys: String, CodingKey {
        case id, name, aliases, municipality, municipalityCode, hotel, directory, sections, alternative, upcoming, babysim, classes
        case operatorName = "operator"
    }
}

public struct Coverage: Codable, Sendable {
    public let municipalityCode: String
    public let status: String
    public let sources: [String]
    public let reviewedAt: String?
}

public struct ReviewedSpa: Codable, Sendable {
    public let url: String
    public let name: String?
}

public struct Catalogue: Codable, Sendable {
    public let market: String?
    public let version: Int
    public let generatedAt: String
    public let directories: [Source]
    public var facilities: [Facility]
    public let cardThumbnails: [String: String]?
    public let coverage: [Coverage]?

    public mutating func backfillSpas(_ reviewed: [String: ReviewedSpa]) {
        for facility in facilities.indices {
            for section in facilities[facility].sections.indices {
                let id = facilities[facility].sections[section].id
                facilities[facility].sections[section].spaSource = reviewed[id]?.url
                facilities[facility].sections[section].spaName = reviewed[id]?.name
            }
        }
    }

    public static func validated(_ bytes: Data, generatedAt: String? = nil) throws -> Self {
        let value = try JSONDecoder().decode(Self.self, from: bytes)
        guard value.version == 1, (value.market ?? "se") == "se", catalogueTimestamp(value.generatedAt) != nil,
              generatedAt == nil || value.generatedAt == generatedAt, !value.facilities.isEmpty else {
            throw CatalogueError.invalidData
        }
        guard value.directories.allSatisfy(\.valid) else { throw CatalogueError.invalidData }
        var facilityIDs = Set<String>()
        var sectionIDs = Set<String>()
        for facility in value.facilities {
            guard isFacilityID(facility.id), facility.id.firstMatch(of: #/^(?:ax|dk|fi|is|no)-/#) == nil,
                  facilityIDs.insert(facility.id).inserted, !facility.sections.isEmpty else {
                throw CatalogueError.invalidData
            }
            if let course = facility.babysim {
                guard Source(url: course.url, checkedAt: course.checkedAt).valid,
                      course.validTo.map(SwimTime.isValidDate) ?? true else { throw CatalogueError.invalidData }
            }
            if let classes = facility.classes {
                guard classes.source.valid, SwimTime.isValidDate(classes.date),
                      classes.sessions.allSatisfy({ Interval(start: $0.start, end: $0.end).valid }) else {
                    throw CatalogueError.invalidData
                }
            }
            for section in facility.sections {
                guard section.id.wholeMatch(of: #/[a-z0-9-]+/#) != nil, sectionIDs.insert(section.id).inserted, section.valid else {
                    throw CatalogueError.invalidData
                }
            }
        }
        return value
    }
}

public struct Geography: Decodable, Sendable {
    public struct Area: Decodable, Identifiable, Hashable, Sendable {
        public let code: String
        public let name: String
        public var id: String { code }

        public init(from decoder: Decoder) throws {
            let pair = try decoder.singleValueContainer().decode([String].self)
            guard pair.count == 2 else { throw CatalogueError.invalidData }
            code = pair[0]
            name = pair[1]
        }
    }

    public let counties: [Area]
    public let municipalities: [Area]
    private let municipalityCodes: [String: String]
    private let municipalityNames: [String: String]
    private let countyNames: [String: String]

    public init(from decoder: Decoder) throws {
        enum Keys: CodingKey { case counties, municipalities }
        let fields = try decoder.container(keyedBy: Keys.self)
        counties = try fields.decode([Area].self, forKey: .counties)
        municipalities = try fields.decode([Area].self, forKey: .municipalities)
        municipalityCodes = Dictionary(municipalities.map { ($0.name, $0.code) }, uniquingKeysWith: { first, _ in first })
        municipalityNames = Dictionary(municipalities.map { ($0.code, $0.name) }, uniquingKeysWith: { first, _ in first })
        countyNames = Dictionary(counties.map { ($0.code, $0.name) }, uniquingKeysWith: { first, _ in first })
    }

    public func municipalityCode(for facility: Facility) -> String {
        facility.municipalityCode ?? municipalityCodes[facility.municipality] ?? ""
    }

    public func municipalityName(_ code: String) -> String { municipalityNames[code] ?? "" }

    public func countyName(_ code: String) -> String { countyNames[code] ?? "" }
}

func dateInRange(_ date: String, from: String?, to: String?) -> Bool {
    (from.map { $0 <= date } ?? true) && (to.map { $0 >= date } ?? true)
}

private func validRange(_ from: String?, _ to: String?) -> Bool {
    if let from, !SwimTime.isValidDate(from) { return false }
    if let to, !SwimTime.isValidDate(to) { return false }
    if let from, let to { return from <= to }
    return true
}

private extension Source {
    var valid: Bool {
        // Reviewed facility facts can cite a calendar date without a time.
        // isFresh still requires a timestamp before confirming live hours.
        operatorURL(url) != nil && (checkedAt.isEmpty || catalogueTimestamp(checkedAt) != nil || SwimTime.isValidDate(checkedAt))
            && (referenceDate.map(SwimTime.isValidDate) ?? true)
    }
}

private extension Photo {
    var valid: Bool {
        guard operatorURL(url) != nil, operatorURL(source) != nil,
              preview.map({ operatorURL($0) != nil }) ?? true else { return false }
        guard let license else { return true }
        return operatorURL(license.url) != nil && [license.name, publisher ?? "", caption].allSatisfy {
            !$0.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        }
    }
}

private extension Notice {
    var valid: Bool { operatorURL(url) != nil && validRange(from, to) }
}
