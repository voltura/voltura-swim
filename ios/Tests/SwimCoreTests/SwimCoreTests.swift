import Foundation
import XCTest
@testable import SwimCore

final class SwimCoreTests: XCTestCase {
    func testPhotoLicenseIsOptionalInCataloguePayload() throws {
        let legacy = #"{"url":"https://example.com/pool.jpg","source":"https://example.com/pool","caption":"Pool"}"#
        let licensed = #"{"url":"https://example.com/archive.jpg","source":"https://example.com/record","caption":"Pool (2006)","publisher":"Photographer","cover":false,"license":{"name":"CC BY-SA 3.0","url":"https://creativecommons.org/licenses/by-sa/3.0/"}}"#
        let decoder = JSONDecoder()
        XCTAssertNil(try decoder.decode(Photo.self, from: Data(legacy.utf8)).license)
        let photo = try decoder.decode(Photo.self, from: Data(licensed.utf8))
        XCTAssertEqual(photo.license?.name, "CC BY-SA 3.0")
        XCTAssertEqual(photo.license?.url, "https://creativecommons.org/licenses/by-sa/3.0/")
        XCTAssertEqual(photo.cover, false)
    }

    private let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent()
        .deletingLastPathComponent().deletingLastPathComponent()

    func testCheckedInSnapshotAndGeography() throws {
        let catalogue = try Catalogue.validated(Data(contentsOf: root.appendingPathComponent("public/data/catalog.v1.json")))
        let geography = try JSONDecoder().decode(Geography.self, from: Data(contentsOf: root.appendingPathComponent("data/sweden-geography.json")))
        XCTAssertEqual(geography.counties.count, 21)
        var filters = DirectoryFilters()
        filters.query = "balsta"
        let offline = SwimDirectory.search(catalogue.facilities, geography: geography, filters: filters, sort: .availability,
                                           location: nil, now: Date(), online: false)
        XCTAssertTrue(offline.contains { $0.id == "medley-balsta-simhall" })
        XCTAssertTrue(offline.allSatisfy { $0.status.kind == .unconfirmed })
        filters.opening = .now
        XCTAssertTrue(SwimDirectory.search(catalogue.facilities, geography: geography, filters: filters, sort: .availability,
                                          location: nil, now: Date(), online: false).isEmpty)
    }

    func testStockholmClockHolidaysAndDST() throws {
        XCTAssertEqual(SwimTime.holidayDates(2026)["midsommarafton"], "2026-06-19")
        XCTAssertEqual(SwimTime.holidayDates(2026)["påskdagen"], "2026-04-05")
        XCTAssertEqual(SwimTime.holidayDates(2026)["alla helgons dag"], "2026-10-31")
        let time = try XCTUnwrap(catalogueTimestamp("2026-03-29T00:55:00.000Z"))
        XCTAssertEqual(SwimTime(time), SwimTime(date: "2026-03-29", minute: 115))
        XCTAssertNil(SwimTime.minutesUntil(time, date: "2026-03-29", minute: 150))
        XCTAssertEqual(SwimTime.minutesUntil(time, date: "2026-03-29", minute: 185), 10)
        XCTAssertFalse(SwimTime.isValidDate("2026-02-29"))
    }

    func testExistingSwedishPlanLinkRoundTrip() throws {
        let plan = SwimPlan(time: .init(date: "2026-12-07", minute: 735), duration: 45, length: 50, temperature: 27,
                            programme: "[\"Bana + långbana\",\"50-metersbassängen\",50,\"lap\"]")
        let route = FacilityRoute(id: "medley-balsta-simhall", area: "balsta", plan: plan, swedish: true)
        let url = try XCTUnwrap(route.url)
        XCTAssertEqual(FacilityRoute(url: url), route)
        XCTAssertTrue(url.absoluteString.contains("%2B"))
        XCTAssertNil(FacilityRoute(url: try XCTUnwrap(URL(string: "https://example.com/bad/pool/"))))
        let invalid = try XCTUnwrap(URL(string: "https://swim.voltura.se/bad/pool/?when=2026-02-31T12:00"))
        XCTAssertNil(FacilityRoute(url: invalid)?.plan)
    }

    func testBookingOnlyDoesNotBecomeNativeWalkIn() throws {
        struct Case: Decodable {
            let now: String
            let native: String
            let section: PoolSection
        }
        let file = root.appendingPathComponent("tests/fixtures/booking-parity.json")
        let fixture = try JSONDecoder().decode(Case.self, from: Data(contentsOf: file))
        let clock = ScheduleClock(now: try XCTUnwrap(catalogueTimestamp(fixture.now)), online: true)
        XCTAssertEqual(String(describing: clock.availability([fixture.section]).kind), fixture.native)
    }

    func testDirectoryMatchesWebFixture() throws {
        let custom = ProcessInfo.processInfo.environment["SWIM_PARITY_CATALOGUE"].flatMap { $0.isEmpty ? nil : $0 }
        let name = custom == nil ? "parity.json" : "parity-local.json"
        let file = root.appendingPathComponent("ios/App/Generated").appendingPathComponent(name)
        guard FileManager.default.fileExists(atPath: file.path) else {
            throw XCTSkip("Generate the current web fixture with node ios/prepare-parity-fixture.mjs.")
        }
        let fixture = try JSONDecoder().decode(ParityFixture.self, from: Data(contentsOf: file))
        let source = custom.map { URL(fileURLWithPath: $0) } ?? root.appendingPathComponent("public/data/catalog.v1.json")
        let catalogue = try Catalogue.validated(Data(contentsOf: source), generatedAt: fixture.generatedAt)
        let geography = try JSONDecoder().decode(Geography.self, from: Data(contentsOf: root.appendingPathComponent("data/sweden-geography.json")))
        let now = try XCTUnwrap(catalogueTimestamp(fixture.generatedAt))
        for test in fixture.cases {
            let results = SwimDirectory.search(catalogue.facilities, geography: geography, filters: test.filters.native,
                                               sort: .name, location: test.location, now: now, online: test.online ?? true)
            let actualIDs = Set(results.map(\.id))
            let expectedIDs = Set(test.expected.keys)
            XCTAssertTrue(actualIDs == expectedIDs, "\(test.label), missing \(expectedIDs.subtracting(actualIDs).sorted()), extra \(actualIDs.subtracting(expectedIDs).sorted())")
            for result in results {
                let expected = try XCTUnwrap(test.expected[result.id])
                XCTAssertEqual(String(describing: result.status.kind), expected.kind, "\(test.label), \(result.id)")
                XCTAssertEqual(result.status.start, expected.start, "\(test.label), \(result.id)")
                XCTAssertEqual(result.status.end, expected.end, "\(test.label), \(result.id)")
                XCTAssertEqual(result.status.date, expected.date, "\(test.label), \(result.id)")
                XCTAssertEqual(result.sections.map(\.id), expected.sections, "\(test.label), \(result.id)")
                XCTAssertEqual(result.status.today.map { [$0.start, $0.end] }, expected.today, "\(test.label), \(result.id)")
                XCTAssertEqual(result.status.lastEntry, expected.lastEntry, "\(test.label), \(result.id)")
                XCTAssertEqual(result.status.entryUnknown, expected.entryUnknown, "\(test.label), \(result.id)")
                XCTAssertEqual((result.status.bookingWindows ?? []).map { [$0.start, $0.end] }, expected.bookingWindows,
                               "\(test.label), \(result.id)")
            }
        }
    }

    func testNewReleaseUpdatesSameRepositoryAndMalformedReleaseKeepsSnapshot() async throws {
        let fixture = URL(fileURLWithPath: NSTemporaryDirectory()).appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: fixture) }
        let server = TestPublisher()
        let transport = SwimTransport { request in await server.respond(request.url!) }
        let repository = CatalogueRepository(storage: fixture, transport: transport)
        let initialValue = try await repository.refresh(after: nil)
        let initial = try XCTUnwrap(initialValue)
        XCTAssertEqual(initial.catalogue.facilities.map(\.id), ["pool"])

        await server.publish(phase: 2)
        let updatedValue = try await repository.refresh(after: initial.release)
        let updated = try XCTUnwrap(updatedValue)
        XCTAssertEqual(updated.catalogue.facilities.map(\.id), ["pool", "new-pool"])

        await server.publish(phase: 3)
        do {
            _ = try await repository.refresh(after: updated.release)
            XCTFail("The mismatched timestamp must reject the release.")
        } catch { }
        let saved = await repository.saved()
        XCTAssertEqual(saved?.release, updated.release)
        XCTAssertEqual(saved?.catalogue.facilities.map(\.id), ["pool", "new-pool"])

        await server.publish(phase: 4)
        let rollback = try await repository.refresh(after: updated.release)
        XCTAssertEqual(rollback?.catalogue.facilities.map(\.id), ["pool"])
        XCTAssertEqual(rollback?.catalogue.facilities.first?.sections.first?.sources["hours"]?.checkedAt,
                       initial.catalogue.facilities.first?.sections.first?.sources["hours"]?.checkedAt)
    }

    func testLiveReadOnlyCatalogues() async throws {
        guard ProcessInfo.processInfo.environment["SWIM_VERIFY_LIVE"] == "1" else {
            throw XCTSkip("Set SWIM_VERIFY_LIVE=1 to check the actual production and staging feeds.")
        }
        let host = CatalogueRepository.production
        let staging = host.appendingPathComponent("staging", isDirectory: true)
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: folder) }
        for root in [host, staging] {
            let repository = CatalogueRepository(root: root, storage: folder.appendingPathComponent(root.lastPathComponent))
            let value = try await repository.refresh(after: nil)
            let release = try XCTUnwrap(value)
            XCTAssertNotNil(release.release)
            XCTAssertTrue(release.catalogue.facilities.contains { $0.id == "medley-balsta-simhall" })
            let cached = await repository.saved()
            XCTAssertEqual(cached?.release, release.release)
        }
    }
}

private actor TestPublisher {
    private var phase = 1

    func publish(phase: Int) { self.phase = phase }

    func respond(_ url: URL) -> (Data, Int) {
        let stamp = "2026-12-07T10:0\(phase):00.000Z"
        let release = "20261207T100\(phase)00000Z"
        let generatedAt = phase == 4 ? "2026-12-07T10:01:00.000Z" : stamp
        if url.lastPathComponent == "current.v1.json" {
            let pointer = """
            {"version":1,"release":"\(release)","generatedAt":"\(generatedAt)","publishedAt":"\(stamp)"}
            """
            return (Data(pointer.utf8), 200)
        }
        guard url.path.contains(release), url.lastPathComponent == "catalog.v1.json" else { return (Data(), 404) }
        let source = #"{"url":"https://example.com/pool","checkedAt":"2026-12-07T10:01:00.000Z"}"#
        func pool(_ id: String) -> String {
            """
            {"id":"\(id)","name":"Pool","operator":"Operator","municipality":"Location","directory":"https://example.com/",
             "sections":[{"id":"\(id)-section","name":"Main pool","environment":"indoor","hours":[],"holidays":[],
             "exceptions":[],"notices":[],"pools":[],"amenities":{},"schedules":[],"booking":[],
             "sources":{"hours":\(source),"facts":\(source)}}]}
            """
        }
        let facilities = phase == 1 || phase == 4 ? pool("pool") : [pool("pool"), pool("new-pool")].joined(separator: ",")
        let catalogueStamp = phase == 3 ? "2026-12-06T10:00:00.000Z" : generatedAt
        let body = """
        {"version":1,"generatedAt":"\(catalogueStamp)","directories":[],"facilities":[\(facilities)]}
        """
        return (Data(body.utf8), 200)
    }
}

private struct ParityFixture: Decodable {
    struct Case: Decodable {
        let label: String
        let filters: Filters
        let location: Point?
        let online: Bool?
        let expected: [String: Status]
    }

    struct Status: Decodable {
        let kind: String
        let start: Int?
        let end: Int?
        let date: String?
        let sections: [String]
        let today: [[Int]]
        let lastEntry: Bool
        let entryUnknown: Bool
        let bookingWindows: [[Int]]

        init(from decoder: Decoder) throws {
            var parts = try decoder.unkeyedContainer()
            kind = try parts.decode(String.self)
            start = try parts.decodeIfPresent(Int.self)
            end = try parts.decodeIfPresent(Int.self)
            date = try parts.decodeIfPresent(String.self)
            sections = try parts.decode([String].self)
            today = try parts.decode([[Int]].self)
            lastEntry = try parts.decode(Bool.self)
            entryUnknown = try parts.decode(Bool.self)
            bookingWindows = try parts.decode([[Int]].self)
        }
    }

    struct Filters: Decodable {
        struct Plan: Decodable {
            let date: String
            let minute: Int
            let duration: Int
            let length: Double?
        }
        let query: String?
        let open: Int?
        let county: String?
        let spa: Bool?
        let environment: PoolEnvironment?
        let access: String?
        let amenities: [AmenityKey]?
        let length: Double?
        let radius: Double?
        let temperature: Double?
        let plan: Plan?

        init(from decoder: Decoder) throws {
            enum Key: CodingKey { case query, open, county, spa, environment, access, amenities, length, radius, temperature, plan }
            let container = try decoder.container(keyedBy: Key.self)
            query = try container.decodeIfPresent(String.self, forKey: .query)
            if (try? container.decode(Bool.self, forKey: .open)) == true { open = 0 }
            else { open = try container.decodeIfPresent(Int.self, forKey: .open) }
            county = try container.decodeIfPresent(String.self, forKey: .county)
            spa = try container.decodeIfPresent(Bool.self, forKey: .spa)
            environment = try container.decodeIfPresent(PoolEnvironment.self, forKey: .environment)
            access = try container.decodeIfPresent(String.self, forKey: .access)
            amenities = try container.decodeIfPresent([AmenityKey].self, forKey: .amenities)
            length = try container.decodeIfPresent(Double.self, forKey: .length)
            radius = try container.decodeIfPresent(Double.self, forKey: .radius)
            temperature = try container.decodeIfPresent(Double.self, forKey: .temperature)
            plan = try container.decodeIfPresent(Plan.self, forKey: .plan)
        }

        var native: DirectoryFilters {
            var value = DirectoryFilters()
            value.query = query ?? ""
            value.opening = open.flatMap(DirectoryFilters.Opening.init(rawValue:)) ?? .any
            value.county = county ?? ""
            value.spa = spa ?? false
            value.environment = environment
            value.access = access.flatMap(DirectoryFilters.Access.init(rawValue:)) ?? .any
            value.amenities = Set(amenities ?? [])
            value.length = length
            value.radius = radius
            value.temperature = temperature
            value.plan = plan.map { SwimPlan(time: .init(date: $0.date, minute: $0.minute), duration: $0.duration, length: $0.length) }
            return value
        }
    }
    let generatedAt: String
    let cases: [Case]
}
