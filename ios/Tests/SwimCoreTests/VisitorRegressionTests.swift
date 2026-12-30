import Foundation
import XCTest
@testable import SwimCore

final class VisitorRegressionTests: XCTestCase {
    let date = "2026-12-28"
    let stamp = "2026-12-28T09:00:00.000Z" // Monday at 10.00 in Stockholm
    let stale = "2026-12-27T09:00:00.000Z"
    var now: Date { catalogueTimestamp(stamp)! }
    var clock: ScheduleClock { ScheduleClock(now: now, online: true) }

    typealias Fields = [String: Any]
    func source(_ checked: String? = nil) -> Fields {
        ["url": "https://example.org/hours", "checkedAt": checked ?? stamp]
    }

    func slot(_ start: Int, _ end: Int, _ extra: Fields = [:]) -> Fields {
        extra.merging(["start": start, "end": end], uniquingKeysWith: { first, _ in first })
    }

    func programme(_ slots: [Fields], _ extra: Fields = [:]) -> Fields {
        let row: Fields = ["kind": "swim", "label": "Lap", "week": Array(repeating: slots, count: 7), "notes": [], "source": source()]
        return row.merging(extra) { _, value in value }
    }

    func entry(_ slots: [Fields], _ extra: Fields = [:]) -> Fields {
        programme(slots, extra.merging(["kind": "entry", "label": "Tickets"]) { first, _ in first })
    }

    func section(_ extra: Fields = [:]) -> Fields {
        let row: Fields = ["id": "main", "name": "Main", "environment": "indoor", "hours": [programme([slot(480, 900)])],
          "sources": ["hours": source(), "facts": source()], "holidays": [], "notices": [], "exceptions": [], "booking": [],
          "pools": [["name": "Lap", "length": 25, "kind": "lap"]], "amenities": [:], "schedules": []]
        return row.merging(extra) { _, value in value }
    }

    func venue(_ sections: [Fields], _ extra: Fields = [:]) -> Fields {
        let value: Fields = ["id": "pool", "name": "Pool", "operator": "Operator", "municipality": "Stockholm",
                             "directory": "https://example.org/", "sections": sections]
        return value.merging(extra) { _, next in next }
    }

    func decode<T: Decodable>(_ row: Fields) throws -> T {
        try JSONDecoder().decode(T.self, from: JSONSerialization.data(withJSONObject: row))
    }

    func status(_ extra: Fields) throws -> Availability {
        clock.availability([try decode(section(extra))])
    }

    func testExpiredSwimmingEvidenceDoesNotConfirmWalkIn() throws {
        let old = programme([slot(480, 900)], ["source": source(stale)])
        let one: PoolSection = try decode(section(["hours": [old]]))
        XCTAssertEqual(clock.availability([one]).kind, .unconfirmed)
        XCTAssertTrue(clock.plannedWindows(one.hours[0], section: one, plan: .init(time: clock.today)).isEmpty)
    }

    func testStaleReceptionCannotConfirmArrival() throws {
        let old = entry([slot(510, 840)], ["source": source(stale)])
        let s: PoolSection = try decode(section(["hours": [programme([slot(480, 900)]), old]]))
        XCTAssertEqual(clock.availability([s]).kind, .unconfirmed)
        XCTAssertTrue(clock.plannedWindows(s.hours[0], section: s, plan: .init(time: clock.today)).isEmpty)
    }

    func testCurrentWaterTimetableSurvivesEarlierLastEntry() throws {
        let value = try status(["hours": [programme([slot(480, 900)]), entry([slot(525, 780)])]])
        XCTAssertTrue(value.lastEntry)
        XCTAssertEqual(value.end, 780)
        XCTAssertEqual(value.today.map(\.end), [900])
        XCTAssertEqual(value.today.map(\.start), [480])
    }

    func testUnknownGateStillShowsPublishedFutureWaterTime() throws {
        let unknown = entry([], ["week": Array(repeating: NSNull(), count: 7)])
        let value = try status(["hours": [programme([slot(660, 840)]), unknown]])
        XCTAssertEqual(value.kind, .opens)
        XCTAssertEqual(value.start, 660)
        XCTAssertEqual(value.today.map(\.start), [660])
    }

    func testPrivateSessionCannotOpenToWalkInSwimmers() throws {
        XCTAssertNotEqual(try status(["nonPublicAccess": "privateHire"]).kind, .open)
    }

    func testGuaranteedLaterOpeningSurvivesAnUnverifiedNeighbour() throws {
        let valid: PoolSection = try decode(section(["hours": [programme([slot(690, 810)])]]))
        let missing: PoolSection = try decode(section(["id": "other", "sources": ["hours": source(stale)]]))
        let value = clock.availability([valid, missing])
        XCTAssertEqual(value.kind, .opens)
        XCTAssertEqual(value.start, 690)
    }

    func testAnExplicitNewSeasonCanStartAfterAnUnknownDay() throws {
        let next = programme([slot(690, 810)], ["validFrom": "2026-12-30", "validTo": "2027-01-03"])
        let value = try status(["hours": [next]])
        XCTAssertEqual(value.kind, .opens)
        XCTAssertEqual(value.date, "2026-12-30")
    }

    func testExplicitAlternatingWeekExceptionWins() throws {
        let day = "2027-01-11"
        let exact: Fields = ["from": day, "to": day, "intervals": [slot(670, 750)]]
        let hours = programme([slot(480, 900)], ["closedOnEvenWeekday": 0])
        let s: PoolSection = try decode(section(["hours": [hours], "exceptions": [exact]]))
        XCTAssertEqual(clock.hours(s.hours[0], section: s, on: day)?.first?.start, 670)
        XCTAssertEqual(clock.hours(s.hours[0], section: s, on: "2027-01-25"), [])
    }

    func testUnrelatedReceptionSeasonDoesNotInvalidateClosedDesk() throws {
        let active = entry([], ["validFrom": date, "validTo": date])
        let later = entry([slot(480, 900)], ["validFrom": "2027-03-01", "validTo": "2027-05-01"])
        let row: PoolSection = try decode(section(["hours": [programme([slot(480, 900)]), active, later]]))
        XCTAssertEqual(clock.publicHours(row.hours[0], section: row, on: date), [])
    }

    func testVerifiedBookingHasTimesAndCannotBecomeWalkIn() throws {
        let bookable: Fields = ["restricted": true, "publicBookable": true]
        let row = programme([slot(540, 660, bookable)])
        let value = try status(["reservationOnly": true, "hours": [row]])
        XCTAssertEqual(String(describing: value.kind), "booking")
        XCTAssertEqual(value.start, 540)
        XCTAssertEqual(value.end, 660)
        XCTAssertEqual(value.date, date)
        XCTAssertEqual(try status(["reservationOnly": true]).kind, .unconfirmed)
    }

    func testBookingOnlyDayWithNoPublishedSessionsIsClosed() throws {
        let value = try status(["reservationOnly": true, "hours": [programme([])]])
        XCTAssertEqual(value.kind, .closed)
    }

    func testSeparateBookingSlotsStaySeparateAndSkipPastSlots() throws {
        let booked: Fields = ["restricted": true, "publicBookable": true]
        let slots = programme([slot(480, 600, booked), slot(600, 720, booked), slot(720, 840, booked)], ["weeklyBookingSlots": true])
        let value = try status(["reservationOnly": true, "hours": [slots]])
        XCTAssertEqual(value.start, 600)
        XCTAssertEqual(value.end, 720)
        XCTAssertEqual(value.today.map(\.start), [480, 600, 720])
    }

    func testDSTArrivalAndDurationUseStockholmTime() throws {
        let row: PoolSection = try decode(section(["hours": [programme([slot(60, 195)])]]))
        let day = "2027-03-28"
        func windows(_ minute: Int, _ duration: Int) -> [SwimWindow] {
            clock.plannedWindows(row.hours[0], section: row, plan: .init(time: .init(date: day, minute: minute), duration: duration))
        }
        XCTAssertEqual(windows(105, 30).count, 1)
        XCTAssertTrue(windows(105, 45).isEmpty)
        XCTAssertTrue(windows(130, 30).isEmpty)
    }

    func search(_ facility: Fields, at instant: Date? = nil, _ configure: (inout DirectoryFilters) -> Void) throws -> [DirectoryResult] {
        let areas: Geography = try decode(["municipalities": [["0180", "Stockholm"]], "counties": [["01", "Stockholms län"]]])
        var filters = DirectoryFilters()
        configure(&filters)
        return SwimDirectory.search([try decode(facility)], geography: areas, filters: filters, sort: .availability,
                                    location: nil, now: instant ?? now, online: true)
    }

    func lanes(_ count: Int, _ start: Int, _ end: Int, length: Double = 25, on day: String? = nil) -> Fields {
        let day = day ?? date
        return ["url": "https://example.org/lanes", "checkedAt": stamp, "from": day, "to": day, "length": length,
                "windows": [slot(start, end, ["date": day, "publicLanes": count, "activities": []])]]
    }

    func testDirectoryUpcomingCannotConfirmSwimming() throws {
        let upcoming = venue([section()], ["upcoming": true])
        XCTAssertEqual(try search(upcoming) { _ in }.first?.status.kind, .unconfirmed)
        XCTAssertTrue(try search(upcoming) { $0.opening = .now }.isEmpty)
    }

    func testDirectoryOfficialMunicipalitySearch() throws {
        let place = venue([section()], ["municipality": "Bromma", "municipalityCode": "0180"])
        XCTAssertEqual(try search(place) { $0.query = "Stockholm   kommun" }.count, 1)
        XCTAssertTrue(try search(place) { $0.query = "Holm kommun" }.isEmpty)
    }

    func testDirectoryFormerNameSearch() throws {
        let place = venue([section()], ["aliases": ["Gamla Simhallen"]])
        XCTAssertEqual(try search(place) { $0.query = "gamla" }.count, 1)
    }

    func testDirectoryNordicSearch() throws {
        XCTAssertEqual(SwimDirectory.searchText("Sønder\u{ad}jylland Þór Eldhæð"), "sonderjylland thor eldhaed")
    }

    func testDirectoryUnverifiedEntryCannotPassWithinHour() throws {
        let unknown = entry([], ["week": Array(repeating: NSNull(), count: 7)])
        let place = venue([section(["hours": [programme([slot(630, 690)]), unknown]])])
        XCTAssertTrue(try search(place) { $0.opening = .withinHour }.isEmpty)
        XCTAssertTrue(try search(place) { _ in }.first?.status.entryUnknown == true)
    }

    func testDirectoryBuildingHoursCannotVerifyPoolLength() throws {
        let hours = programme([slot(480, 900)], ["facilityOnly": true])
        let place = venue([section(["hours": [hours]])])
        XCTAssertTrue(try search(place) { $0.length = 25; $0.opening = .now }.isEmpty)
        XCTAssertEqual(try search(place) { $0.opening = .now }.count, 1)
    }

    func testDirectoryPoolNameAndLengthMustMatchTogether() throws {
        let hours = programme([slot(480, 900)], ["poolName": "Lap", "poolLength": 50])
        let place = venue([section(["hours": [hours]])])
        XCTAssertTrue(try search(place) { $0.length = 25; $0.opening = .now }.isEmpty)
    }

    func testDirectoryWarmPoolCannotBorrowOtherKindHours() throws {
        let pools: [Fields] = [["name": "Lap", "length": 25, "kind": "lap", "temperature": [26, 28]],
                               ["name": "Family", "length": 25, "kind": "leisure", "temperature": [32, 34]]]
        let hours = programme([slot(480, 900)], ["poolKind": "lap", "poolLength": 25])
        let place = venue([section(["pools": pools, "hours": [hours]])])
        XCTAssertTrue(try search(place) { $0.temperature = 30; $0.opening = .now }.isEmpty)
    }

    func testDirectoryUnrelatedKindDoesNotSuppressGeneralHours() throws {
        let wrongLength = programme([], ["poolLength": 50, "poolKind": "lap"])
        let place = venue([section(["hours": [wrongLength, programme([slot(500, 780)])]])])
        XCTAssertEqual(try search(place) { $0.length = 25; $0.opening = .now }.count, 1)
    }

    func testDirectoryLaneClosureAtNextOpening() throws {
        let place = venue([section(["hours": [programme([slot(640, 740)])], "schedules": [lanes(0, 630, 690)]])])
        XCTAssertTrue(try search(place) { $0.length = 25; $0.opening = .withinHour }.isEmpty)
    }

    func testDirectoryUntimedPlanStillNeedsAFirstMinute() throws {
        let place = venue([section(["schedules": [lanes(0, 600, 660)]])])
        XCTAssertTrue(try search(place) { $0.plan = .init(time: clock.today) }.isEmpty)
    }

    func testDirectoryEarlyAdmissionUsesWaterTime() throws {
        let early = entry([slot(590, 615)], ["entryBeforeSwim": true])
        let place = venue([section(["hours": [programme([slot(615, 730)]), early], "schedules": [lanes(0, 560, 615), lanes(3, 615, 730)]])])
        let results = try search(place) { $0.length = 25; $0.plan = .init(time: clock.today) }
        XCTAssertEqual(results.first?.laneInfo.map(\.count), [3])
    }

    func testDirectoryLanesReferToSelectedEntrance() throws {
        let other = section(["id": "second", "address": "Street 1", "schedules": [lanes(3, 590, 660)]])
        let place = venue([section(["schedules": [lanes(1, 590, 660)]]), other])
        let results = try search(place) { $0.plan = .init(time: clock.today, duration: 30) }
        XCTAssertEqual(results.first?.laneInfo.map(\.count), [3])
    }

    func testDirectoryLanesReferToChosenProgramme() throws {
        let selected = programme([slot(480, 850)], ["poolLength": 25])
        let place = venue([section(["hours": [selected], "schedules": [lanes(3, 590, 660), lanes(5, 590, 660, length: 50)]])])
        let results = try search(place) { $0.plan = .init(time: clock.today, duration: 30) }
        XCTAssertEqual(results.first?.laneInfo.map(\.count), [3])
    }

    func testDirectoryClosedLanesDoNotRemoveBuildingHours() throws {
        let place = venue([section(["hours": [programme([slot(480, 850)], ["facilityOnly": true])],
                                    "schedules": [lanes(0, 590, 660)]])])
        let results = try search(place) { $0.plan = .init(time: clock.today, duration: 30) }
        XCTAssertEqual(results.count, 1)
        XCTAssertTrue(results.first?.laneInfo.isEmpty == true)
    }

    func testDirectorySpringLaneClosureUsesRealDuration() throws {
        let day = "2027-03-28"
        let place = venue([section(["hours": [programme([slot(60, 300)])], "schedules": [lanes(0, 190, 235, on: day)]])])
        XCTAssertTrue(try search(place) { $0.plan = .init(time: .init(date: day, minute: 105), duration: 45) }.isEmpty)
    }

    func testDirectoryAfterTicketSalesStopSwimmersCanFinish() throws {
        let tail = slot(615, 660, ["ticketSalesClosed": true, "restricted": true, "note": "Kassan stängd"])
        let place = venue([section(["hours": [programme([slot(480, 615), tail])]])])
        let results = try search(place) { $0.plan = .init(time: clock.today, duration: 45) }
        XCTAssertEqual(results.first?.planMatches["main"]?.window.end, 660)
        XCTAssertTrue(try search(place) { $0.plan = .init(time: .init(date: date, minute: 620)) }.isEmpty)
    }

    func testSharedFormEncodedProgramme() throws {
        let url = try XCTUnwrap(URL(string: "https://swim.voltura.se/bad/pool/?area=main&when=2026-12-28T10%3A30&programme=Family+%2B+Swim"))
        XCTAssertEqual(FacilityRoute(url: url)?.plan?.programme, "Family + Swim")
    }

    func testSharedSwedishLinkOrigin() throws {
        let valid = try XCTUnwrap(URL(string: "HTTPS://SWIM.VOLTURA.SE/sv/bad/pool/"))
        XCTAssertEqual(FacilityRoute(url: valid), FacilityRoute(id: "pool", swedish: true))
        let invalid = try XCTUnwrap(URL(string: "https://guest@swim.voltura.se/sv/bad/pool/"))
        XCTAssertNil(FacilityRoute(url: invalid))
    }

    func testSharedMissingHourCannotBecomePlan() throws {
        let skipped = try XCTUnwrap(URL(string: "https://swim.voltura.se/bad/pool/?when=2027-03-28T02:25"))
        XCTAssertNil(FacilityRoute(url: skipped)?.plan)
        XCTAssertEqual(FacilityRoute(url: skipped)?.id, "pool")
    }

    func testSharedDurationMatchesWebChoices() throws {
        let url = try XCTUnwrap(URL(string: "https://swim.voltura.se/bad/pool/?when=2026-12-28T10:30&duration=030"))
        XCTAssertNil(FacilityRoute(url: url)?.plan?.duration)
    }

    func testSharedEmptyFieldsAreAbsent() throws {
        let url = try XCTUnwrap(URL(string: "https://swim.voltura.se/bad/pool/?area=&when=2026-12-28T10:30&programme="))
        let route = try XCTUnwrap(FacilityRoute(url: url))
        XCTAssertNil(route.area)
        XCTAssertNil(route.plan?.programme)
    }

    func recovery(_ sections: [Fields], _ configure: (inout DirectoryFilters) -> Void) throws -> DirectoryRecovery {
        let areas: Geography = try decode(["municipalities": [["0180", "Stockholm"]], "counties": [["01", "Stockholms län"]]])
        var filters = DirectoryFilters()
        configure(&filters)
        let facility: Facility = try decode(venue(sections))
        return DirectoryRecovery.suggest(facilities: [facility], geography: areas, filters: filters, point: nil, now: now, online: true)
    }

    func testSharedRecoveryFindsLaneReopening() throws {
        let place = section(["schedules": [lanes(0, 550, 630)]])
        let result = try recovery([place]) { $0.plan = .init(time: clock.today, duration: 45, length: 25) }
        guard case .time(let plan) = result else { return XCTFail("No suggestion after lane closure") }
        XCTAssertEqual(plan.time.minute, 630)
        XCTAssertEqual(plan.length, 25)
        XCTAssertEqual(plan.duration, 45)
    }

    func testSharedRecoveryFindsSecondAdmission() throws {
        let place = section(["hours": [programme([slot(620, 640), slot(660, 840)]), entry([slot(620, 630), slot(680, 790)])]])
        let result = try recovery([place]) { $0.plan = .init(time: clock.today, duration: 45) }
        guard case .time(let plan) = result else { return XCTFail("Second admission was missed") }
        XCTAssertEqual(plan.time.minute, 680)
    }

    func testSharedRecoveryKeepsDurationAndPoolConstraints() throws {
        let place = section(["hours": [programme([slot(620, 840)])], "pools": [["name": "Lap", "length": 25, "temperature": [30, 31]]]])
        let result = try recovery([place]) { $0.plan = .init(time: clock.today, duration: 30, length: 25, temperature: 29) }
        guard case .time(let plan) = result else { return XCTFail("Missing later option") }
        XCTAssertEqual(plan.length, 25)
        XCTAssertEqual(plan.temperature, 29)
    }

    func testSharedRecoveryRespectsProgramme() throws {
        let other = programme([slot(625, 690)], ["label": "Family"])
        let wanted = programme([slot(660, 810)], ["label": "Lap"])
        let group: Hours = try decode(wanted)
        let result = try recovery([section(["hours": [other, wanted]])]) { $0.plan = .init(time: clock.today, duration: 60, programme: group.programmeKey) }
        guard case .time(let plan) = result else { return XCTFail("Missing Lap programme") }
        XCTAssertEqual(plan.programme, group.programmeKey)
        XCTAssertEqual(plan.time.minute, 660)
    }

    func testSharedRecoverySkipsMembersAndPrivateSessions() throws {
        for extra in [["memberSwimming": true] as Fields, ["nonPublicAccess": "schoolClubOnly"]] {
            let item = section(extra.merging(["sources": ["hours": source(stale)]]) { first, _ in first })
            if case .unconfirmed = try recovery([item], { $0.opening = .now }) {
                XCTFail("Restricted sessions must not be suggested for public walk-in")
            }
        }
    }

    func testSharedRecoveryCanRemoveAccessFilter() throws {
        let result = try recovery([section()]) { $0.access = .memberSwimming }
        guard case .remove(let title, let revised) = result else { return XCTFail("No membership filter alternative") }
        XCTAssertEqual(title, "swimAccess")
        XCTAssertEqual(revised.access, .any)
    }

    func testSharedRecoveryCanRemoveBookingFilter() throws {
        let result = try recovery([section()]) { $0.booking = .bookingRequired }
        guard case .remove(let title, let revised) = result else { return XCTFail("No booking filter alternative") }
        XCTAssertEqual(title, "swimBooking")
        XCTAssertEqual(revised.booking, .any)
    }

    func testFeedSummaryAndLinkChooseSameEntrance() throws {
        let other = section(["id": "second", "address": "Street 1", "schedules": [lanes(3, 590, 660)]])
        let place = venue([section(["schedules": [lanes(1, 590, 660)]]), other])
        let result = try XCTUnwrap(search(place) { $0.plan = .init(time: clock.today, duration: 30) }.first)
        XCTAssertEqual(result.route().area, "second")
        XCTAssertEqual(result.route(area: "main").area, "main")
    }

    func testFeedPlanSharesActivePoolFilters() throws {
        let place = venue([section(["pools": [["name": "Lap", "length": 25, "temperature": [30, 31]]]])])
        let result = try XCTUnwrap(search(place) {
            $0.length = 25
            $0.temperature = 29
            $0.plan = .init(time: clock.today, duration: 30)
        }.first)
        XCTAssertEqual(result.route().plan?.length, 25)
        XCTAssertEqual(result.route().plan?.temperature, 29)
    }

    func testFeedReportRejectsUnusableWebsite() throws {
        var report = PoolReport(type: .missing, name: "Pool", municipality: "Stockholm")
        XCTAssertTrue(report.valid)
        for website in ["text", "https:///pool", "https://name@example.org/", "ftp://example.org/", "https://example.org/" + String(repeating: "a", count: 490)] {
            report.website = website
            XCTAssertFalse(report.valid, website)
        }
        report.website = "https://example.org/badhus/Örebro"
        XCTAssertTrue(report.valid)
        let json = try JSONSerialization.jsonObject(with: JSONEncoder().encode(report)) as? Fields
        XCTAssertEqual(json?["website"] as? String, "https://example.org/badhus/%C3%96rebro")
    }

    func testFeedReportUsesHandlerTextLimits() throws {
        var report = PoolReport(type: .correction, name: "Pool\nInvalid", municipality: "Stockholm", details: "Hours")
        XCTAssertFalse(report.valid)
        report.name = "Pool"
        report.details = String(repeating: "x\r\n", count: 500)
        XCTAssertTrue(report.valid)
        report.details += "x"
        XCTAssertFalse(report.valid)
    }

    func testFeedRejectsEmptyOperatorHost() {
        XCTAssertNil(operatorURL("https:///entry"))
        XCTAssertNotNil(operatorURL("https://example.org/entry"))
    }

    func testFeedStampCannotNormalizeOrIgnoreText() {
        XCTAssertNil(catalogueTimestamp(stamp + " extra"))
        XCTAssertNil(catalogueTimestamp("2026-02-31T12:00:00Z"))
        XCTAssertNotNil(catalogueTimestamp("2026-12-28T10:00:00+01:00"))
    }

    func readFeed(_ extra: Fields = [:], facility: Fields = [:]) throws -> Catalogue {
        let object: Fields = ["version": 1, "generatedAt": stamp, "directories": [], "facilities": [venue([section(extra)], facility)]]
        return try Catalogue.validated(JSONSerialization.data(withJSONObject: object))
    }

    func testFeedRejectsSeasonEndingBeforeItStarts() throws {
        let invalid = programme([], ["validFrom": "2027-01-05", "validTo": date])
        XCTAssertThrowsError(try readFeed(["hours": [invalid]]))
        XCTAssertNoThrow(try readFeed())
    }

    func testFeedRejectsBrokenHolidayRules() {
        XCTAssertThrowsError(try readFeed(["holidays": [["name": "Julafton", "kind": "cap", "start": 900, "end": 480]]]))
        XCTAssertThrowsError(try readFeed(["exceptions": [["from": date, "to": date, "floor": 900, "cap": 480]]]))
    }

    func testFeedRejectsImpossibleClosureDates() {
        let notice: Fields = ["url": "https://example.org/", "text": "Closed", "from": "2027-02-29", "to": "2027-03-05"]
        XCTAssertThrowsError(try readFeed(["closure": notice]))
    }

    func testFeedRejectsBrokenLaneWindows() {
        var schedule = lanes(-3, 550, 630)
        schedule["title"] = "Lanes"
        XCTAssertThrowsError(try readFeed(["schedules": [schedule]]))
        schedule["windows"] = [slot(620, 590, ["date": date, "publicLanes": 3, "activities": []])]
        XCTAssertThrowsError(try readFeed(["schedules": [schedule]]))
        schedule["windows"] = [slot(590, 620, ["date": date, "publicLanes": 3, "activities": []])]
        XCTAssertNoThrow(try readFeed(["schedules": [schedule]]))
    }

    func testFeedRejectsInvalidPoolValues() {
        XCTAssertThrowsError(try readFeed(["pools": [["name": "Lap", "length": -25]]]))
        XCTAssertThrowsError(try readFeed(["pools": [["name": "Lap", "quantity": 0]]]))
        XCTAssertThrowsError(try readFeed(["pools": [["name": "Lap", "temperature": [31, 310]]]]))
        XCTAssertNoThrow(try readFeed(["pools": [["name": "Sea", "temperature": [0, 22]]]]))
    }

    func testTypicalTemperatureRangesAreValidatedButDoNotGuaranteeWarmWater() throws {
        let pool: Fields = ["name": "Outdoor", "temperatureRangeApproximate": [27.5, 29]]
        let feed = try readFeed(["pools": [pool]])
        let range = feed.facilities[0].sections[0].pools[0].temperatureRangeApproximate
        XCTAssertEqual(range?.low, 27.5)
        XCTAssertEqual(range?.high, 29)
        let place = venue([section(["pools": [pool]])])
        XCTAssertEqual(try search(place) { _ in }.count, 1)
        XCTAssertTrue(try search(place) { $0.temperature = 27 }.isEmpty)
        let malformed: [Any] = [27, [27], [28, 27], [27, 27], [-1, 25], [22, 46], [27, 28, 29]]
        for value in malformed {
            XCTAssertThrowsError(try readFeed(["pools": [["name": "Outdoor", "temperatureRangeApproximate": value]]]))
        }
        let conflicts: [Fields] = [["temperature": [27, 29]], ["temperatureApproximate": 28], ["temperatureMinimum": 27]]
        for conflict in conflicts {
            let item = pool.merging(conflict) { _, value in value }
            XCTAssertThrowsError(try readFeed(["pools": [item]]))
        }
    }

    func testFeedRejectsContradictoryBookingEvidence() {
        let invalid = programme([slot(600, 700, ["publicBookable": true])])
        XCTAssertThrowsError(try readFeed(["hours": [invalid]]))
        let invalidGate = programme([slot(600, 700, ["ticketSalesClosed": true, "restricted": true])])
        XCTAssertThrowsError(try readFeed(["hours": [invalidGate]]))
    }

    func testFeedRejectsBadSourceReferences() {
        XCTAssertThrowsError(try readFeed(["sources": ["hours": source("no timestamp"), "facts": source()]]))
        XCTAssertThrowsError(try readFeed(["sources": ["hours": source(), "facts": ["url": "", "checkedAt": stamp]]]))
        XCTAssertNoThrow(try readFeed(["sources": ["hours": source(""), "facts": source()]]))
        XCTAssertNoThrow(try readFeed(["pools": [["name": "Lap", "lanes": 8, "lanesSource": source("2026-12-04")]]]))
        XCTAssertFalse(Source(url: "https://example.org/", checkedAt: date).isFresh(at: now))
    }

    func testFeedRejectsInvalidClassTimes() {
        let sessions: [Fields] = [slot(980, 970, ["name": "Yoga"])]
        XCTAssertThrowsError(try readFeed(facility: ["classes": ["date": date, "source": source(), "sessions": sessions]]))
    }

    func testFeedRetainsNewestTranslationsForOfflineUse() async throws {
        let storage = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: storage) }
        let older = "20261228T080000000Z"
        let current = "20261228T090000000Z"
        let transport = SwimTransport { request in
            let name = request.url?.path.contains(current) == true ? "new" : "old"
            return (Data("{\"version\":1,\"locale\":\"en\",\"texts\":{\"pool\":\"\(name)\"}}".utf8), 200)
        }
        let repo = CatalogueRepository(storage: storage, transport: transport)
        _ = try await repo.translations(release: current, locale: "en")
        _ = try await repo.translations(release: older, locale: "en")
        let offline = CatalogueRepository(storage: storage, transport: .init { _ in throw URLError(.notConnectedToInternet) })
        let dictionary = try await offline.translations(release: current, locale: "en")
        XCTAssertEqual(dictionary["pool"], "new")
    }
}

extension VisitorRegressionTests {
    func testNativeReleaseIDMustBeARealUTCInstant() {
        for invalid in ["20260229T090000000Z", "20261228T240000000Z", "20261228T103060000Z", "99999999T999999999Z"] {
            XCTAssertFalse(ReleasePointer.validReleaseID(invalid), invalid)
        }
        XCTAssertTrue(ReleasePointer.validReleaseID("20280229T235959999Z"))
    }

    func testNativeMinuteTimestampsMatchThePublisher() {
        XCTAssertEqual(catalogueTimestamp("2026-12-28T10:00+01:00"), now)
        XCTAssertEqual(catalogueTimestamp("2026-12-28T09:00Z"), now)
        XCTAssertNil(catalogueTimestamp("2026-12-28T09:00"))
    }

    func testNativeTimezoneOffsetsMustBeValid() {
        XCTAssertNil(catalogueTimestamp("2026-12-28T09:00:00+24:00"))
        XCTAssertNil(catalogueTimestamp("2026-12-28T09:00:00-03:60"))
    }

    func testNativeIDsFitTheRatingEndpointAndPublishedIndex() {
        XCTAssertFalse(isFacilityID("-pool"))
        XCTAssertFalse(isFacilityID(String(repeating: "a", count: 101)))
        XCTAssertTrue(isFacilityID("2-" + String(repeating: "b", count: 98)))
    }

    func testNativeSwedishCatalogueCannotInstallAnotherMarket() throws {
        let data: Fields = ["version": 1, "market": "fi", "generatedAt": stamp, "directories": [], "facilities": [venue([section()])]]
        let bytes = try JSONSerialization.data(withJSONObject: data)
        XCTAssertThrowsError(try Catalogue.validated(bytes))
        XCTAssertThrowsError(try readFeed(facility: ["id": "dk-pool"]))
        XCTAssertNoThrow(try readFeed(facility: ["id": "sodra-badet"]))
    }

    func testNativeScheduleAcceptsDateOnlyProvenanceWithoutInventingFreshness() {
        var schedule = lanes(4, 540, 610)
        schedule["title"] = "Lanes"
        schedule["checkedAt"] = date
        XCTAssertNoThrow(try readFeed(["schedules": [schedule]]))
        schedule["checkedAt"] = "2026-02-31"
        XCTAssertThrowsError(try readFeed(["schedules": [schedule]]))
    }

    func testNativeContactCanHaveSpecificSourcesOnly() {
        XCTAssertNoThrow(try readFeed(["contact": ["phone": "08 555 55", "phoneSource": "https://example.org/phone"]]))
        XCTAssertThrowsError(try readFeed(["contact": ["source": "https://example.org", "emailSource": "not a link"]]))
    }

    func testNativeVisitCanContainOnlyNotesOrOnlyLinks() throws {
        let notes = try readFeed(["visit": ["notes": ["Bring a towel"]]])
        XCTAssertEqual(notes.facilities[0].sections[0].visit?.links.count, 0)
        let links = try readFeed(["visit": ["links": [["label": "Directions", "url": "https://example.org/map"]]]])
        XCTAssertEqual(links.facilities[0].sections[0].visit?.notes.count, 0)
    }

    func testNativeVenueRetainsTheLastWorkingBookingRouteOnBadInput() {
        XCTAssertThrowsError(try readFeed(["booking": [["title": "Book", "url": "http://example.org"]]]))
        XCTAssertThrowsError(try readFeed(["booking": [["url": "https://example.org"]]]))
        XCTAssertNoThrow(try readFeed(["booking": [["label": "Book", "url": "https://example.org"]]]))
    }

    func testNativeAdmissionRequiresAnActualCheckAndAWorkingSource() {
        let item: Fields = ["url": "https://example.org", "checkedAt": date, "title": "Ticket", "prices": ["100 kr"], "terms": []]
        XCTAssertNoThrow(try readFeed(["admission": [item]]))
        for bad in [["url": "no link"], ["checkedAt": "2027-02-29"], ["checkedAt": ""]] {
            XCTAssertThrowsError(try readFeed(["admission": [item.merging(bad) { _, value in value }]]))
        }
    }

    func testNativeLicensedPhotosRetainAttribution() {
        let license = ["name": "CC BY 4.0", "url": "https://example.org/license"]
        var photo: Fields = ["url": "https://example.org/photo", "source": "https://example.org", "caption": "Pool", "license": license]
        XCTAssertThrowsError(try readFeed(["photos": [photo]]))
        photo["publisher"] = "Town"
        XCTAssertNoThrow(try readFeed(["photos": [photo]]))
        photo["license"] = ["name": " ", "url": "https://example.org/license"]
        XCTAssertThrowsError(try readFeed(["photos": [photo]]))
    }

    func testSectionCourseGuidanceNeedsAValidSourceAndExpiresWithTheProgramme() throws {
        var info: Fields = ["available": true, "source": source(), "validTo": date, "guidance": "On demand"]
        let entry: PoolSection = try decode(section(["amenities": ["classes": info]]))
        XCTAssertEqual(entry.amenities["classes"]?.guidance, "On demand")
        XCTAssertEqual(entry.amenityAvailable(.classes, on: date), true)
        XCTAssertNil(entry.amenityAvailable(.classes, on: "2026-12-29"))
        XCTAssertNoThrow(try readFeed(["amenities": ["classes": info]]))
        info["validTo"] = "2027-02-29"
        XCTAssertThrowsError(try readFeed(["amenities": ["classes": info]]))
        info["validTo"] = date
        info["source"] = nil
        XCTAssertThrowsError(try readFeed(["amenities": ["classes": info]]))
    }

    func testVisitorGuidancePreservesRestrictionsAndIgnoresExpiredOrUnavailableNotes() throws {
        let downtime: Fields = ["from": date, "to": date, "text": "Repair", "url": "https://example.org",
                                "unavailableAmenities": ["sauna"]]
        let amenities: Fields = [
            "sauna": ["available": true, "source": source(), "guidance": "Book the sauna"],
            "accessible": ["available": true, "source": source(), "guidance": "Lift", "validTo": date],
            "babysim": ["available": false, "source": source(), "guidance": "Minimum age 15"],
            "classes": ["available": true, "source": source(), "guidance": "See timetable"],
            "cafe": ["available": true, "source": source(), "guidance": "Card only"]
        ]
        let fields: Fields = ["amenities": amenities, "notices": [downtime], "visit": ["notes": ["Card only"]]]
        XCTAssertNoThrow(try readFeed(fields))
        let entry: PoolSection = try decode(section(fields))
        XCTAssertEqual(entry.visitorAdvice(on: date), ["Card only", "Minimum age 15", "Lift"])
        XCTAssertEqual(entry.visitorAdvice(on: "2026-12-29"), ["Card only", "Book the sauna", "Minimum age 15"])
        let unknown: Fields = ["source": source(), "guidance": "Unknown"]
        XCTAssertThrowsError(try readFeed(["amenities": ["sauna": unknown]]))
    }

    func testNativeBabySwimmingValidityMustBePossible() {
        let info: Fields = ["url": "https://example.org", "checkedAt": stamp, "validTo": "2027-02-29"]
        XCTAssertThrowsError(try readFeed(facility: ["babysim": info]))
        XCTAssertNoThrow(try readFeed(facility: ["babysim": source()]))
    }

    func testNativePublicPhotoAndPreviewMustLoadFromHTTPS() {
        var photo: Fields = ["url": "http://example.org/photo", "source": "https://example.org", "caption": "Pool"]
        XCTAssertThrowsError(try readFeed(["photos": [photo]]))
        photo["url"] = "https://example.org/photo"
        photo["preview"] = "broken"
        XCTAssertThrowsError(try readFeed(["photos": [photo]]))
    }

    func testNativeSpaNeedsItsPublishedSource() {
        XCTAssertThrowsError(try readFeed(["spaName": "The spa"]))
        XCTAssertThrowsError(try readFeed(["spaSource": "no link"]))
        XCTAssertNoThrow(try readFeed(["spaName": "The spa", "spaSource": "https://example.org/spa"]))
    }

    func testNativeAscensionClosureAtKlippan() throws {
        let field = ["holidays": [["name": "Kristi himmelsfärdsdag", "kind": "closed"]]]
        let hall: PoolSection = try decode(section(field))
        XCTAssertEqual(clock.hours(hall.hours[0], section: hall, on: "2027-05-06")?.count, 0)
        XCTAssertEqual(clock.hours(hall.hours[0], section: hall, on: "2027-05-13")?.count, 1)
    }
}

extension VisitorRegressionTests {
    private var currentID: String { "20261228T090000000Z" }

    func testNativeRecoveryRatingRowDamageDoesNotHideOtherVenues() async throws {
        let reply = #"{"ratings":{"pool":{"average":4,"count":3},"other":{"average":"broken","count":1},"bad":null}}"#
        let service = SwimCommunity(transport: .init { _ in (Data(reply.utf8), 200) })
        let ratings = try await service.ratings()
        XCTAssertEqual(ratings.keys.sorted(), ["pool"])
        XCTAssertEqual(ratings["pool"]?.average, 4)
    }

    func testNativeRecoveryUsableStringsSurviveANonTextValue() async throws {
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: directory) }
        let reply = #"{"version":1,"locale":"en","texts":{"Trappa":"Stairs","Dusch":false,"Bad":null}}"#
        let repository = CatalogueRepository(storage: directory, transport: .init { _ in (Data(reply.utf8), 200) })
        let texts = try await repository.translations(release: currentID, locale: "en")
        XCTAssertEqual(texts, ["Trappa": "Stairs"])
    }

    func testNativeRecoveryBlankCopyCannotReplaceTheOriginalOrBlockAnUpdate() async throws {
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: directory) }
        let bad = #"{"version":1,"locale":"en","texts":{"Hiss":"Lift","Trappa":"   "}}"#
        let good = #"{"version":1,"locale":"en","texts":{"Hiss":"Lift","Trappa":"Stairs"}}"#
        let first = CatalogueRepository(storage: directory, transport: .init { _ in (Data(bad.utf8), 200) })
        let partial = try await first.translations(release: currentID, locale: "en")
        XCTAssertNil(partial["Trappa"])
        let second = CatalogueRepository(storage: directory, transport: .init { _ in (Data(good.utf8), 200) })
        let repaired = try await second.translations(release: currentID, locale: "en")
        XCTAssertEqual(repaired["Trappa"], "Stairs")
    }

    func testNativeRecoveryOfflineCopyKeepsReadableEntriesAfterPartialCorruption() async throws {
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: directory) }
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        let damaged = #"{"release":"20261228T090000000Z","dictionary":{"version":1,"locale":"en","texts":{"Dusch":"Shower","Trappa":false}}}"#
        try Data(damaged.utf8).write(to: directory.appendingPathComponent("source-en.json"))
        let offline = CatalogueRepository(storage: directory, transport: .init { _ in throw URLError(.notConnectedToInternet) })
        let entries = try await offline.translations(release: currentID, locale: "en")
        XCTAssertEqual(entries, ["Dusch": "Shower"])
    }

    func testNativeRecoveryInvalidSavedPublicationCannotBlockNewerData() async throws {
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: directory) }
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        let pointer: Fields = ["version": 1, "release": currentID, "publishedAt": "not a date", "generatedAt": stamp]
        let payload = try JSONSerialization.data(withJSONObject: ["pointer": pointer, "bytes": JSONEncoder().encode(readFeed()).base64EncodedString()])
        try payload.write(to: directory.appendingPathComponent("current-catalogue.json"))
        let saved = await CatalogueRepository(storage: directory).saved()
        XCTAssertNil(saved?.release)
    }

    func testNativeRecoveryLaneSummaryDoesNotRepeatAnOverlappingReport() throws {
        let sheet = lanes(3, 560, 650)
        let current = venue([section(["schedules": [sheet, sheet]])])
        let results = try search(current) { $0.plan = .init(time: clock.today) }
        XCTAssertEqual(results.first?.laneInfo.map(\.count), [3])
    }

    func testNativeRecoveryLaneSummaryDoesNotPromiseTwoCountsForOnePool() throws {
        let current = venue([section(["schedules": [lanes(3, 560, 650), lanes(5, 550, 630), lanes(3, 560, 610)]])])
        let results = try search(current) { $0.plan = .init(time: clock.today) }
        XCTAssertEqual(results.first?.laneInfo.count, 0)
    }
}

extension VisitorRegressionTests {
    func testNativeRecoveryOfflineStartupUsesOnlyTheMatchingReleaseWithoutAnyRequests() async throws {
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: directory) }
        let good = #"{"version":1,"locale":"en","texts":{"Hiss":"Lift"}}"#
        let online = CatalogueRepository(storage: directory, transport: .init { _ in (Data(good.utf8), 200) })
        _ = try await online.translations(release: currentID, locale: "en")
        let offline = CatalogueRepository(storage: directory, transport: .init { _ in
            XCTFail("Startup must not issue a request for a stored translation")
            throw URLError(.notConnectedToInternet)
        })
        let current = try await offline.translationSnapshot(release: currentID, locale: "en", cachedOnly: true)
        XCTAssertEqual(current?.texts["Hiss"], "Lift")
        XCTAssertTrue(current?.complete == true)
        let stale = try await offline.translationSnapshot(release: "20261228T093000000Z", locale: "en", cachedOnly: true)
        XCTAssertNil(stale)
        let other = try await offline.translationSnapshot(release: currentID, locale: "de", cachedOnly: true)
        XCTAssertNil(other)
    }
}

extension VisitorRegressionTests {
    var currentPeriod: Fields { ["validFrom": date, "validTo": "2027-01-05"] }
    var oldPeriod: Fields { ["validFrom": "2026-11-01", "validTo": "2026-12-27"] }
    func exception(_ slots: [Fields]) -> Fields { ["from": date, "to": date, "intervals": slots] }

    func testNativeEditionConflictNeedsIndependentEvidence() throws {
        let early = programme([slot(480, 780)], currentPeriod)
        let late = programme([slot(900, 1020)], currentPeriod)
        let s: PoolSection = try decode(section(["hours": [early, late]]))
        XCTAssertEqual(clock.availability([s]).kind, .unconfirmed)
        XCTAssertTrue(clock.availability([s]).today.isEmpty)
        XCTAssertNil(clock.hours(s.hours[0], section: s, on: date))
        XCTAssertTrue(clock.plannedWindows(s.hours[0], section: s, plan: .init(time: clock.today)).isEmpty)
        XCTAssertEqual(try status(["hours": [early, early]]).kind, .open)
        XCTAssertEqual(try status(["hours": [early, late], "exceptions": [exception([slot(555, 690)])]]).kind, .open)
        var building = late
        building["facilityOnly"] = true
        XCTAssertEqual(try status(["hours": [early, building]]).kind, .open)
    }

    func testNativeEditionCannotBorrowExpiredCheckOnException() throws {
        let old = programme([slot(480, 780)], oldPeriod)
        var current = programme([slot(480, 780)], currentPeriod)
        current["source"] = source(stale)
        let s: PoolSection = try decode(section(["hours": [old, current], "exceptions": [exception([slot(580, 820)])]]))
        XCTAssertEqual(clock.availability([s]).kind, .unconfirmed)
        XCTAssertTrue(clock.plannedWindows(s.hours[0], section: s, plan: .init(time: clock.today)).isEmpty)
        XCTAssertNil(clock.hours(s.hours[0], section: s, on: date))
        XCTAssertEqual(clock.availability([s]).today.map(\.start), [580])
        XCTAssertEqual(try status(["hours": [old], "exceptions": [exception([slot(580, 820)])]]).kind, .open)
    }

    func testNativeEditionConflictAtTicketDeskCannotAdmit() throws {
        let day = programme([slot(480, 780)])
        let open = entry([slot(490, 720)], currentPeriod)
        let closed = entry([], currentPeriod)
        let value = try status(["hours": [day, open, closed]])
        XCTAssertEqual(value.kind, .unconfirmed)
        XCTAssertEqual(value.today.map(\.end), [780])
    }

    func testNativeEditionConflictDoesNotPublishBookingChoices() throws {
        let publicSlot: Fields = ["restricted": true, "publicBookable": true]
        let early = programme([slot(480, 780, publicSlot)], currentPeriod)
        let late = programme([slot(900, 1020, publicSlot)], currentPeriod)
        let value = try status(["reservationOnly": true, "hours": [early, late]])
        XCTAssertEqual(value.kind, .unconfirmed)
        XCTAssertTrue(value.today.isEmpty)
        XCTAssertNil(value.bookingWindows)
    }

    func testNativeEditionUnknownBookingDayIsNotATomorrowPromise() throws {
        let row = programme([slot(480, 780, ["restricted": true, "publicBookable": true])])
        let unknown: Fields = ["from": date, "to": date, "unconfirmed": true]
        let value = try status(["hours": [row], "reservationOnly": true, "exceptions": [unknown]])
        XCTAssertEqual(value.kind, .unconfirmed)
        XCTAssertNil(value.date)
    }

    func testNativeEditionPrivateSessionsStayOutOfPublicSummary() throws {
        let regular: PoolSection = try decode(section(["hours": [programme([slot(480, 780)])]]))
        let school: PoolSection = try decode(section(["id": "school", "nonPublicAccess": "schoolClubOnly",
                                                    "hours": [programme([slot(780, 1140)])]]))
        XCTAssertEqual(clock.availability([regular, school]).today.map(\.end), [780])
        XCTAssertTrue(clock.availability([school]).today.isEmpty)
    }

    func testNativeEditionNoBookingForHireOrClubOnlyArea() throws {
        let row = programme([slot(480, 780, ["restricted": true, "publicBookable": true])])
        for access in ["schoolClubOnly", "privateHire"] {
            let value = try status(["nonPublicAccess": access, "reservationOnly": true, "hours": [row]])
            XCTAssertEqual(value.kind, .unconfirmed)
            XCTAssertTrue(value.today.isEmpty)
        }
        let allowed = try status(["nonPublicAccess": "bookingRequired", "reservationOnly": true, "hours": [row]])
        XCTAssertEqual(allowed.kind, .booking)
        XCTAssertEqual(allowed.today.map(\.end), [780])
    }
}

extension VisitorRegressionTests {
    func testNativeFactsDialSwedishPhoneNumbers() throws {
        for (original, international) in [
            ("+46(0)18101660", "+4618101660"),
            ("46 (0)303-72 68 00", "+46303726800"),
            ("0046 278 621500", "+46278621500"),
            ("08-123 456 78", "+46812345678"),
            ("+46 8 123 456 78", "+46812345678")
        ] {
            let contact: Contact = try decode(["phone": original])
            XCTAssertEqual(contact.phoneLinks.map(\.label), [original])
            XCTAssertEqual(contact.phoneLinks.map { $0.url.absoluteString }, ["tel:" + international])
        }
    }

    func testNativeFactsSeparateDesksHaveIndependentCalls() throws {
        let contact: Contact = try decode(["phone": "Desk 08-123 456 78 / Spa +46(0)303 72 68 00; +, 23"])
        XCTAssertEqual(contact.phoneLinks.map(\.label), ["Desk 08-123 456 78", "Spa +46(0)303 72 68 00"])
        XCTAssertEqual(contact.phoneLinks.map { $0.url.absoluteString }, ["tel:+46812345678", "tel:+46303726800"])
    }

    func testNativeFactsShowActualRestrictionInsteadOfGenericBooking() throws {
        let bookable = Interval(start: 450, end: 630, restricted: true, publicBookable: true)
        for key in ["schoolClubOnly", "privateHire", "bookingRequired"] {
            let item: PoolSection = try decode(section(["nonPublicAccess": key, "reservationOnly": true]))
            XCTAssertEqual(item.accessLabel, key)
            XCTAssertEqual(item.restrictionLabel(bookable), key == "bookingRequired" ? key : "limited")
        }
        let item: PoolSection = try decode(section())
        XCTAssertNil(item.accessLabel)
        XCTAssertNil(item.restrictionLabel(Interval(start: 450, end: 630)))
    }

    func testNativeFactsKeepIndependentSourcesAndMostRecentEffectiveTimes() throws {
        let price = "https://example.org/admission", desk = "https://example.org/desk"
        let water = "https://example.org/water", lanes = "https://example.org/lanes"
        let hours = "https://example.org/swimming", sourceURL = "https://example.org/hours"
        let item: PoolSection = try decode(section([
            "sources": ["facts": source(stale), "hours": source()],
            "contact": ["phone": "08 123 456", "phoneSource": desk, "source": sourceURL],
            "pools": [["name": "Training", "temperatureSource": ["url": water, "checkedAt": stamp]]],
            "schedules": [["url": lanes, "checkedAt": stamp]],
            "hours": [programme([], ["source": ["url": hours, "checkedAt": stamp]])],
            "admission": [["title": "Pass", "url": price, "checkedAt": stamp, "prices": ["50 kr"], "terms": []]],
            "amenities": ["sauna": ["available": true, "source": ["url": price, "checkedAt": stale]]],
            "notices": [["text": "No children", "url": price]]
        ]))
        let rows = item.orderedSources
        XCTAssertEqual(rows.map(\.url).sorted(), [price, desk, water, lanes, hours, sourceURL].sorted())
        XCTAssertEqual(rows.first(where: { $0.url == desk })?.checkedAt, "")
        XCTAssertEqual(rows.first(where: { $0.url == price })?.displayAddress, "example.org/admission")
        XCTAssertEqual(Set(rows.map(\.displayAddress)).count, rows.count)
        for url in [price, water, lanes, hours, sourceURL] {
            XCTAssertEqual(rows.first(where: { $0.url == url })?.checkedAt, stamp, url)
        }
    }
}

extension VisitorRegressionTests {
    func testVisitorNoticesKeepDatesAndDropExpiredOrDuplicateEntries() throws {
        let closure = ["text": "Underhåll", "from": date, "to": date, "url": "https://example.org/hours"]
        let later = closure.merging(["from": "2027-01-02", "to": "2027-01-03"]) { _, new in new }
        let expired = closure.merging(["from": "2026-12-27", "to": "2026-12-27"]) { _, new in new }
        let entry: PoolSection = try decode(section(["closure": closure, "notices": [expired, closure, later]]))
        let rows = entry.visitorNotices(from: date)
        XCTAssertEqual(rows.map(\.period), [date, "2027-01-02 – 2027-01-03"])
        XCTAssertTrue(entry.visitorNotices(from: "2027-01-04").isEmpty)
    }

    func testVisitorDatesShowOneSidedValidity() throws {
        let starts: Hours = try decode(programme([], ["validFrom": date]))
        let ends: Hours = try decode(programme([], ["validTo": date]))
        let all: Hours = try decode(programme([]))
        XCTAssertEqual(starts.period, date + " – …")
        XCTAssertEqual(ends.period, "… – " + date)
        XCTAssertNil(all.period)
        let notice: Notice = try decode(["from": date, "text": "Ny säsong", "url": "https://example.org"])
        XCTAssertEqual(notice.period, starts.period)
    }

    func testVisitorSchedulesOmitSupersededLinks() throws {
        let current = lanes(3, 600, 720)
        let expired = lanes(5, 600, 720, on: "2026-12-27")
        let page = ["url": "https://example.org/plan", "title": "Banschema"]
        let entry: PoolSection = try decode(section(["schedules": [expired, current, page]]))
        XCTAssertEqual(entry.visitorSchedules(from: date).map(\.url), ["https://example.org/lanes", "https://example.org/plan"])
        XCTAssertEqual(entry.visitorSchedules(from: "2026-12-29").map(\.url), ["https://example.org/plan"])
    }

    func testVisitorLaneTimesRequireAnOnlineFreshCheck() throws {
        let fresh: Schedule = try decode(lanes(3, 660, 720))
        let old: Schedule = try decode(lanes(3, 660, 720).merging(["checkedAt": stale]) { _, new in new })
        let dateOnly: Schedule = try decode(lanes(3, 660, 720).merging(["checkedAt": date]) { _, new in new })
        XCTAssertEqual(fresh.visitorWindows(on: date, clock: clock).first?.publicLanes, 3)
        XCTAssertTrue(fresh.visitorWindows(on: date, clock: ScheduleClock(now: now, online: false)).isEmpty)
        XCTAssertTrue(old.visitorWindows(on: date, clock: clock).isEmpty)
        XCTAssertTrue(dateOnly.visitorWindows(on: date, clock: clock).isEmpty)
    }

    func testVisitorLaneTimesCannotEscapeThePublishedDateRange() throws {
        for bounds in [["from": "2026-12-29", "to": "2026-12-30"], ["from": "2026-12-26", "to": "2026-12-27"]] {
            let item: Schedule = try decode(lanes(3, 660, 720).merging(bounds) { _, new in new })
            XCTAssertTrue(item.visitorWindows(on: date, clock: clock).isEmpty)
        }
        var missingEnd = lanes(2, 600, 680)
        missingEnd["to"] = nil
        let unbounded: Schedule = try decode(missingEnd)
        XCTAssertTrue(unbounded.visitorWindows(on: date, clock: clock).isEmpty)
    }

    func testVisitorHolidaysIntersectBothBoundsAndShowTheStart() throws {
        let rules: [Fields] = [["name": "nyårsdagen", "kind": "cap", "start": 540, "end": 1200],
                               ["name": "Nyårsdagen", "kind": "cap", "end": 1080]]
        let entry: PoolSection = try decode(section(["holidays": rules]))
        let rows = clock.visitorHolidays(in: entry, from: date)
        XCTAssertEqual(rows.map(\.date), ["2027-01-01"])
        XCTAssertEqual(rows.first?.hours, .range(540, 1080))
        let ending: DateOverride = try decode(["from": date, "to": date, "floor": 375, "cap": 960])
        XCTAssertEqual(ending.limits, .range(375, 960))
    }

    func testVisitorHolidaysUseTheEffectiveClosedRule() throws {
        let regular: Fields = ["name": "nyårsdagen", "kind": "regular"]
        let cap: Fields = ["name": "nyårsdagen", "kind": "cap", "end": 0]
        for rules: [Any] in [[regular, "Nyårsdagen"], ["nyårsdagen", regular], [cap]] {
            let entry: PoolSection = try decode(section(["holidays": rules]))
            XCTAssertEqual(clock.visitorHolidays(in: entry, from: date).map(\.hours), [.closed])
        }
    }

    func testVisitorHolidaysYieldToSwimDatesAndKeepUnrelatedRules() throws {
        let day = "2027-01-01"
        let special: Fields = ["from": day, "to": day, "label": "Lap", "intervals": [slot(600, 720)]]
        for kind in ["swim", "gym", "entry"] {
            let fields: Fields = ["holidays": ["nyårsdagen"], "exceptions": [special.merging(["kind": kind]) { _, value in value }]]
            let entry: PoolSection = try decode(section(fields))
            XCTAssertEqual(clock.visitorHolidays(in: entry, from: date).isEmpty, kind == "swim", kind)
        }
    }

    func testVisitorPoolCountsAndAmenityOutages() throws {
        let maintenance: Fields = ["from": date, "to": date, "text": "Reparation", "url": "https://example.org",
                                   "unavailableAmenities": ["sauna"]]
        let fields: Fields = ["poolCount": 4, "pools": [["name": "Hot tubs", "quantity": 4]],
                              "amenities": ["sauna": ["available": true, "count": 2]], "notices": [maintenance]]
        let entry: PoolSection = try decode(section(fields))
        XCTAssertEqual(entry.pools[0].displayQuantity(label: "Hot tubs"), 4)
        XCTAssertNil(entry.pools[0].displayQuantity(label: "4 × Hot tubs"))
        XCTAssertNil(entry.pools[0].displayQuantity(label: "Hot tubs ×4"))
        XCTAssertNil(entry.amenityCount(.sauna, on: date))
        XCTAssertEqual(entry.amenityCount(.sauna, on: "2026-12-29"), 2)
    }
}


extension VisitorRegressionTests {
    func testVisitorAdmissionDoesNotPublishOldOrFutureTariffs() throws {
        func rates(_ date: String) throws -> Admission {
            try decode(["checkedAt": date, "url": "https://example.org/admission", "title": "Priser",
                        "prices": ["Vuxna 75 kr"], "terms": ["Vardagar"]])
        }
        XCTAssertTrue(try rates(stamp).pricesAreCurrent(at: now))
        XCTAssertTrue(try rates(stale).pricesAreCurrent(at: now))
        XCTAssertTrue(try rates(date).pricesAreCurrent(at: now))
        XCTAssertFalse(try rates("2026-12-27T08:59:59Z").pricesAreCurrent(at: now))
        XCTAssertFalse(try rates("2026-12-28T09:00:01Z").pricesAreCurrent(at: now))
    }
}

extension VisitorRegressionTests {
    func testNativeRecoveryOlderDictionariesDoNotShowTranslationTokens() async throws {
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: directory) }
        let reply = #"{"version":1,"locale":"is","texts":{"Brålandabadets utomhusbassäng":"Brålandabadet útilaugar ZXQ","Bad":"Klarälvsbadet zxqplaceazq","Babyplask":"嬰兒 ⁇","Pool":"�","Bastu":"Gufubað"}}"#
        let online = CatalogueRepository(storage: directory, transport: .init { _ in (Data(reply.utf8), 200) })
        let usable = try await online.translations(release: currentID, locale: "is")
        XCTAssertEqual(usable, ["Bastu": "Gufubað"])
        let offline = CatalogueRepository(storage: directory, transport: .init { _ in throw URLError(.notConnectedToInternet) })
        let saved = try await offline.translationSnapshot(release: currentID, locale: "is", cachedOnly: true)
        XCTAssertEqual(saved?.texts, ["Bastu": "Gufubað"])
        XCTAssertTrue(saved?.complete == true)
    }
}

extension VisitorRegressionTests {
    private var mixedPools: [Fields] {
        [["name": "Lap", "kind": "lap", "length": 25, "temperature": [26, 27]],
         ["name": "Play", "kind": "leisure", "temperature": [30, 32]]]
    }

    func testNativeLanesStayWithTheNamedBasinOrActivity() throws {
        for selector in [["poolKind": "leisure"], ["poolName": "Play"], ["poolKind": "lap"]] {
            let group = programme([slot(480, 900)], selector)
            let place = venue([section(["pools": mixedPools, "hours": [group], "schedules": [lanes(7, 540, 720)]])])
            let results = try search(place) { $0.plan = .init(time: clock.today, duration: 30) }
            XCTAssertEqual(results.first?.laneInfo.map(\.count), selector["poolKind"] == "lap" ? [7] : [])
        }
    }

    func testNativeLanesRequireTheSelectedWaterTemperature() throws {
        let place = venue([section(["pools": mixedPools, "schedules": [lanes(3, 540, 720)]])])
        let results = try search(place) { $0.plan = .init(time: clock.today, duration: 30, temperature: 30) }
        XCTAssertEqual(results.first?.laneInfo.count, 0)
        let all = try search(place) { $0.plan = .init(time: clock.today, duration: 30) }
        XCTAssertEqual(all.first?.laneInfo.map(\.count), [3])
    }

    func testNativeLanesRequireUnambiguousPoolWhenTwoHaveSameLength() throws {
        let pools = [mixedPools[0], mixedPools[0].merging(["name": "Other"]) { _, next in next }]
        let group = programme([slot(480, 900)], ["poolName": "Lap"])
        let place = venue([section(["pools": pools, "hours": [group], "schedules": [lanes(4, 540, 720)]])])
        let results = try search(place) { $0.length = 25; $0.plan = .init(time: clock.today) }
        XCTAssertEqual(results.first?.laneInfo.count, 0)
    }
}

extension VisitorRegressionTests {
    func testRestrictedAreaDoesNotMaskTheNextPublicOpening() throws {
        for access in ["privateHire", "schoolClubOnly"] {
            let restricted: PoolSection = try decode(section(["id": "club", "nonPublicAccess": access]))
            let walkIn: PoolSection = try decode(section(["hours": [programme([slot(420, 540)])]]))
            let status = clock.availability([walkIn, restricted])
            XCTAssertEqual(status.kind, .opens)
            XCTAssertEqual(status.date, "2026-12-29")
            XCTAssertEqual(status.start, 420)
            let closed: PoolSection = try decode(section(["hours": [programme([])]]))
            XCTAssertEqual(clock.availability([closed, restricted]).kind, .closed)
            XCTAssertEqual(clock.availability([restricted]).kind, .unconfirmed)
            let unchecked: PoolSection = try decode(section(["id": "other", "hours": []]))
            XCTAssertEqual(clock.availability([closed, restricted, unchecked]).kind, .unconfirmed)
        }
    }
}

extension VisitorRegressionTests {
    func entrances(_ first: Fields, _ other: Fields, point: Point? = Point(latitude: 58, longitude: 13)) throws -> DirectoryResult {
        func area(_ id: String, _ extra: Fields) -> Fields {
            section(extra.merging(["id": id, "address": id + " entrance", "location": [58.0, 13.0]]) { existing, _ in existing })
        }
        let place = venue([area("west", first), area("east", other)])
        let areas: Geography = try decode(["municipalities": [["0180", "Stockholm"]], "counties": [["01", "Stockholms län"]]])
        return try XCTUnwrap(SwimDirectory.search([try decode(place)], geography: areas, filters: DirectoryFilters(),
                             sort: .availability, location: point, now: now, online: true).first)
    }

    func testNativeCardLinkAtSharedPinKeepsNextPublicOpening() throws {
        let result = try entrances(["hours": [programme([slot(720, 900)])]], ["hours": [programme([slot(630, 780)])]])
        XCTAssertEqual(result.status.start, 630)
        XCTAssertEqual(result.nearestSection, "east")
        XCTAssertEqual(result.route().area, "east")
        XCTAssertEqual(result.route(area: "west").area, "west")
    }

    func testNativeCardLinkKeepsVerifiedEntranceWhenCloserOneIsUnknown() throws {
        let gate = entry([], ["week": Array(repeating: NSNull(), count: 7)])
        let result = try entrances(["hours": [programme([slot(630, 900)]), gate]],
                                   ["hours": [programme([slot(680, 780)])], "location": [58.1, 13]])
        XCTAssertEqual(result.status.start, 680)
        XCTAssertEqual(result.route().area, "east")
        XCTAssertGreaterThan(result.distance ?? 0, 10)
    }

    func testNativeCardLinkUsesOpenAreaPastEarlierEntryCutoffAtSamePin() throws {
        let result = try entrances(["hours": [programme([slot(480, 960)]), entry([slot(480, 720)])]],
                                   ["hours": [programme([slot(480, 840)])]])
        XCTAssertEqual(result.status.end, 840)
        XCTAssertEqual(result.route().area, "east")
    }

    func testNativeCardLinkWithoutLocationAvoidsClosedArea() throws {
        let result = try entrances(["hours": [programme([slot(420, 540)])]],
                                   ["hours": [programme([slot(630, 900)])]], point: nil)
        XCTAssertNil(result.nearestSection)
        XCTAssertEqual(result.route().area, "east")
        XCTAssertEqual(result.route(area: "west").area, "west")
    }

    func testNativeCardTimeMatchesTheNearestEntrance() throws {
        let result = try entrances(["hours": [programme([slot(720, 900)])]],
                                   ["hours": [programme([slot(630, 780)])], "location": [58.1, 13]])
        XCTAssertEqual(result.route().area, "west")
        XCTAssertEqual(result.status.start, 720)
    }

    func testNativePlannerPicksLatestGateForEquivalentSwimWindows() throws {
        for gates in [[slot(500, 645), slot(590, 800)], [slot(590, 800), slot(500, 645)]] {
            let item = venue([section(["hours": [programme([slot(540, 900)]), entry(gates)]])])
            let result = try XCTUnwrap(search(item) { $0.plan = .init(time: clock.today, duration: 60) }.first)
            XCTAssertEqual(result.planMatches["main"]?.window.lastEntry, 800)
        }
    }
}

extension VisitorRegressionTests {
    func testNativeReportHostMatchesReportHandler() throws {
        var report = PoolReport(type: .missing, name: "Pool", municipality: "Stockholm")
        for value in ["https://bad..example.org/", "https://pool_bad.example.org/", "https://-pool.example.org/"] {
            report.website = value
            XCTAssertFalse(report.validWebsite, value)
            XCTAssertThrowsError(try JSONEncoder().encode(report))
        }
        for value in ["", "http://example.org:9000/", "https://pool.example.org./", "https://[::1]/",
                      "https://bad-hus.example.org/@pool", "HTTPS://ÖREBRO.example.org/Örebro"] {
            report.website = value
            XCTAssertTrue(report.validWebsite, value)
            XCTAssertNoThrow(try JSONEncoder().encode(report))
        }
    }
}

extension VisitorRegressionTests {
    func testNativeReportOnlyShowsSubmittedValuesWhileWaitingAndAfterSuccess() throws {
        var draft = PoolReportDraft(.init(type: .missing, name: "Pool", municipality: "Stockholm"))
        draft.report.details = "Check gym hours"
        let first = try XCTUnwrap(draft.beginSubmission())
        XCTAssertFalse(draft.editable)
        XCTAssertNil(draft.beginSubmission())
        draft.report.details = "This was never submitted"
        XCTAssertEqual(draft.report, first)
        draft.finishSubmission(success: false)
        XCTAssertTrue(draft.editable)
        XCTAssertTrue(draft.hasChanges)
        XCTAssertEqual(draft.report.details, "Check gym hours")
        draft.report.details = "Check pool hours"
        let retry = try XCTUnwrap(draft.beginSubmission())
        XCTAssertEqual(retry.details, "Check pool hours")
        draft.finishSubmission(success: true)
        XCTAssertFalse(draft.editable)
        XCTAssertFalse(draft.hasChanges)
        draft.report.details = "Unsent"
        XCTAssertEqual(draft.report, retry)
        XCTAssertNil(draft.beginSubmission())
    }

    func testNativeCorrectionAlwaysIdentifiesTheSelectedPool() throws {
        var draft = PoolReportDraft(.init(type: .correction, name: "Selected", municipality: "Stockholm"))
        draft.report.name = "Other venue"
        draft.report.municipality = "Uppsala"
        XCTAssertFalse(draft.hasChanges)
        XCTAssertNil(draft.beginSubmission())
        draft.report.details = "The name on the sign has changed"
        let payload = try XCTUnwrap(draft.beginSubmission())
        XCTAssertEqual(payload.name, "Selected")
        XCTAssertEqual(payload.municipality, "Stockholm")
        XCTAssertEqual(payload.details, "The name on the sign has changed")
    }

    func testNativeReportDoesNotAskToDiscardRevertedEdits() {
        var draft = PoolReportDraft(.init(type: .missing, municipality: "Stockholm"))
        XCTAssertFalse(draft.hasChanges)
        draft.report.name = "Pool"
        draft.report.municipality = "Uppsala"
        XCTAssertTrue(draft.hasChanges)
        draft.report.name = ""
        XCTAssertTrue(draft.hasChanges)
        draft.report.municipality = "Stockholm"
        XCTAssertFalse(draft.hasChanges)
    }
}

extension VisitorRegressionTests {
    func testNativeRevocationAfterLocationCompletesClearsMapPosition() {
        let home = Point(latitude: 59.33, longitude: 18.06)
        var location = LocationRequest()
        location.revoke()
        XCTAssertFalse(location.failed)
        XCTAssertTrue(location.begin())
        XCTAssertFalse(location.begin())
        location.receive(home, accuracy: 10, recordedAt: now, now: now, authorized: true)
        XCTAssertEqual(location.point, home)
        XCTAssertFalse(location.loading)
        location.revoke()
        XCTAssertNil(location.point)
        XCTAssertTrue(location.failed)
    }

    func testNativeLocationRejectsDelayedCallbacksAfterRevocation() {
        let home = Point(latitude: 59.33, longitude: 18.06)
        var location = LocationRequest()
        XCTAssertTrue(location.begin())
        location.revoke()
        location.receive(home, accuracy: 20, recordedAt: now, now: now, authorized: true)
        XCTAssertNil(location.point)
        XCTAssertTrue(location.begin())
        location.receive(home, accuracy: 20, recordedAt: now, now: now, authorized: false)
        XCTAssertNil(location.point)
        XCTAssertFalse(location.loading)
        XCTAssertTrue(location.failed)
        XCTAssertTrue(location.begin())
        location.receive(home, accuracy: 20, recordedAt: now, now: now, authorized: true)
        XCTAssertEqual(location.point, home)
        XCTAssertFalse(location.failed)
        location.fail()
        XCTAssertFalse(location.failed)
    }

    func testNativeLocationRejectsStalePositionsAndClockErrors() {
        let home = Point(latitude: 59.33, longitude: 18.06)
        var location = LocationRequest()
        for delta in [-17, 6, 0, -16, 5] {
            XCTAssertTrue(location.begin())
            location.receive(home, accuracy: 15, recordedAt: now.addingTimeInterval(Double(delta)), now: now, authorized: true)
            XCTAssertEqual(location.point, (-16...5).contains(delta) ? home : nil)
            XCTAssertFalse(location.loading)
        }
    }

    func testNativeLocationNeverUsesInvalidCoordinatesForDistance() {
        for (lat, lon, accuracy) in [(91.0, 18.0, 4.0), (59, -200, 1), (.nan, 18, 1), (59, 18, .infinity), (59, 18, -1)] {
            var location = LocationRequest()
            XCTAssertTrue(location.begin())
            location.receive(Point(latitude: lat, longitude: lon), accuracy: accuracy, recordedAt: now, now: now, authorized: true)
            XCTAssertNil(location.point)
            XCTAssertTrue(location.failed)
        }
    }

    func testNativeFailedRefreshCannotKeepMeasuringFromOldFix() {
        var location = LocationRequest()
        XCTAssertTrue(location.begin())
        location.receive(Point(latitude: 59, longitude: 18), accuracy: 20, recordedAt: now, now: now, authorized: true)
        XCTAssertTrue(location.begin())
        location.fail()
        XCTAssertNil(location.point)
        XCTAssertTrue(location.failed)
    }
}

extension VisitorRegressionTests {
    private func mapPin(_ id: String, _ latitude: Double, _ plan: SwimPlan? = nil, title: String = "Pool") -> SwimMapPin {
        .init(id: id, title: title, point: .init(latitude: latitude, longitude: 15), open: plan == nil,
              route: .init(id: "venue", area: id, plan: plan))
    }

    func testNativeMapOffersEachAreaAtAnInseparableMarker() {
        let pins = [mapPin("lap", 58), mapPin("other", 59), mapPin("spa", 58), mapPin("kids", 58), mapPin("dive", 58)]
        let choices = SwimMapPin.choices(id: "spa", in: pins)
        XCTAssertEqual(choices.map { $0.route.area }, ["lap", "spa", "kids", "dive"])
        XCTAssertNil(SwimMapPin.sharedPoint(pins))
        XCTAssertEqual(SwimMapPin.sharedPoint(choices), pins[0].point)
        XCTAssertEqual(SwimMapPin.choices(id: "other", in: pins), [pins[1]])
    }

    func testNativeMapResolvesSelectedRouteAndTitleFromCurrentPlan() {
        let plan = SwimPlan(time: .init(date: date, minute: 660), duration: 30)
        let previous = mapPin("spa", 59)
        let current = mapPin("spa", 58, plan, title: "Spa")
        XCTAssertEqual(SwimMapPin.choices(id: previous.id, in: [current]), [current])
        XCTAssertTrue(SwimMapPin.choices(id: previous.id, in: [mapPin("other", 59)]).isEmpty)
    }

    func testNativeMapFitsChangedCoordinatesOnlyWhenNeeded() {
        let first = mapPin("spa", 58)
        let moved = mapPin("spa", 59)
        func frame(_ pins: [SwimMapPin]) -> SwimMapPin.Framing {
            SwimMapPin.framing(previous: [first.id: first], current: Dictionary(uniqueKeysWithValues: pins.map { ($0.id, $0) }),
                               previousUser: nil, user: nil)
        }
        XCTAssertEqual(frame([moved]), .center(moved.point, meters: 3_000))
        XCTAssertEqual(frame([moved, mapPin("lap", 59)]), .center(moved.point, meters: 3_000))
        XCTAssertEqual(frame([moved, mapPin("lap", 60)]), .fitPins)
        XCTAssertEqual(frame([mapPin("spa", 58, title: "New")]), .keep)
    }

    func testNativeMapDoesNotHideTheOnlyMatchBehindADistantUserPosition() {
        let first = mapPin("lap", 58)
        let far = mapPin("visitor", 60).point
        let near = mapPin("visitor", 58.04).point
        let pins = [first.id: first]
        XCTAssertEqual(SwimMapPin.framing(previous: [:], current: pins, previousUser: nil, user: far),
                       .center(first.point, meters: 3_000))
        XCTAssertEqual(SwimMapPin.framing(previous: pins, current: pins, previousUser: nil, user: near),
                       .center(near, meters: 35_000))
        XCTAssertEqual(SwimMapPin.framing(previous: pins, current: pins, previousUser: near, user: nil),
                       .center(first.point, meters: 3_000))
    }
}

extension VisitorRegressionTests {
    func testNativeVisitKeepsTheWholeLastDayAcrossBothClockChanges() throws {
        for first in ["2026-03-01", "2026-10-01", "2026-12-28"] {
            let start = try XCTUnwrap(catalogueTimestamp(first + "T12:00:00Z"))
            let bounds = SwimPlan.dateRange(at: start)
            let last = SwimTime(date: SwimTime.addDays(31, to: first), minute: 1439)
            XCTAssertEqual(SwimTime(bounds.upperBound), last)
            XCTAssertEqual(SwimTime(bounds.lowerBound), SwimTime(date: first, minute: 0))
            XCTAssertNotNil(SwimPlan(time: last).active(at: start))
            XCTAssertNil(SwimPlan(time: .init(date: SwimTime.addDays(32, to: first), minute: 0)).active(at: start))
            XCTAssertNil(SwimPlan(time: .init(date: SwimTime.addDays(-1, to: first), minute: 1439)).active(at: start))
        }
        let spring = try XCTUnwrap(catalogueTimestamp("2026-03-01T10:00:00Z"))
        XCTAssertNil(SwimPlan(time: .init(date: "2026-03-29", minute: 150)).active(at: spring))
    }

    func testNativeVisitEditingPreservesSharedProgrammeAndBasin() {
        let plan = SwimPlan(time: clock.today, duration: 30, length: 25, temperature: 28, programme: "Lap")
        let updated = plan.rescheduled(to: now.addingTimeInterval(900), duration: 45)
        XCTAssertEqual(updated, SwimPlan(time: .init(date: date, minute: 615), duration: 45,
                                        length: 25, temperature: 28, programme: "Lap"))
        var filters = DirectoryFilters()
        filters.plan = updated
        filters.temperature = 30
        filters.applyPoolFilters(at: now)
        XCTAssertEqual(filters.plan, SwimPlan(time: updated.time, duration: 45, temperature: 30, programme: "Lap"))
        filters.applyPoolFilters(at: now.addingTimeInterval(86_400))
        XCTAssertNil(filters.plan)
    }

    func testNativeVisitFutureSwimDoesNotChangeLiveOpeningOrHoliday() throws {
        let pool: Facility = try decode(venue([section(["hours": [programme([slot(675, 900)])]])]))
        let plan = SwimPlan(time: .init(date: "2027-01-04", minute: 700))
        let visit = FacilityVisit(facility: pool, sections: pool.sections, plan: plan, now: now, online: true)
        XCTAssertEqual(visit.activeDate, "2027-01-04")
        XCTAssertEqual(visit.clock.availability(pool.sections, at: plan.time).kind, .open)
        XCTAssertEqual(visit.status.kind, .opens)
        XCTAssertEqual(visit.status.start, 675)
        let expired = FacilityVisit(facility: pool, sections: pool.sections,
                                    plan: .init(time: .init(date: "2026-12-27", minute: 700)), now: now, online: true)
        XCTAssertNil(expired.plan)
        XCTAssertEqual(expired.activeDate, date)
    }

    func testNativeVisitSeparatesBookingUnknownAndScheduleMismatch() throws {
        let geography: Geography = try decode(["municipalities": [["0180", "Stockholm"]], "counties": [["01", "Stockholm"]]])
        func result(_ row: Fields = [:], online: Bool = true, length: Double? = nil, duration: Int? = nil) throws -> PlanAssessment {
            let pool: Facility = try decode(venue([section(row)]))
            return PlanAssessment.assess(.init(time: clock.today, duration: duration, length: length), at: pool,
                                         sections: pool.sections, geography: geography, now: now, online: online)
        }
        guard case .matches = try result() else { return XCTFail("Expected a swim window") }
        guard case .unconfirmed = try result(online: false) else { return XCTFail("Offline schedule") }
        guard case .unconfirmed = try result(["sources": ["hours": source(stale)]]) else { return XCTFail("Expired evidence") }
        guard case .noMatchingPool = try result(length: 50) else { return XCTFail("No long course pool") }
        let reserved = programme([slot(540, 660, ["restricted": true, "publicBookable": true])])
        guard case .booking = try result(["reservationOnly": true, "hours": [reserved]]) else { return XCTFail("Booking required") }
        let short = programme([slot(590, 615)])
        guard case .unavailable = try result(["hours": [short]], duration: 45) else { return XCTFail("Not enough time") }
    }

    func testNativeVisitLaneCountsBelongToTheirOwnAreaAndLength() throws {
        let other = section(["id": "second", "address": "Street 1", "schedules": [lanes(3, 590, 660)]])
        let first = section(["schedules": [lanes(1, 590, 660), lanes(5, 590, 660, length: 50)],
                             "pools": [["name": "A", "kind": "lap", "length": 25], ["name": "B", "kind": "lap", "length": 50]]])
        let result = try XCTUnwrap(search(venue([first, other])) { $0.plan = .init(time: clock.today, duration: 30) }.first)
        XCTAssertEqual(result.laneInfo.map(\.count), [3])
        XCTAssertEqual(result.planMatches["second"]?.lanes.map(\.count), [3])
        XCTAssertEqual(result.planMatches["main"]?.lanes.map(\.count), [1, 5])
        XCTAssertEqual(result.planMatches["main"]?.lanes.map(\.length), [25, 50])
    }
}

extension VisitorRegressionTests {
    func testNativeActivitiesRespectFullButNotPartialOutages() throws {
        let notice: Fields = ["from": date, "to": date, "text": "Stängt", "url": "https://example.org",
                                "unavailableAmenities": ["babysim", "classes"]]
        let classes: Fields = ["date": date, "source": source(), "sessions": [slot(670, 720, ["name": "Yoga"])]]
        var baby = source()
        baby["validTo"] = "2026-12-29"
        var venue: Facility = try decode(self.venue([section(["closure": notice])], ["classes": classes, "babysim": baby]))
        XCTAssertNil(venue.babySwimming(on: date))
        XCTAssertNotNil(venue.babySwimming(on: "2026-12-29"))
        XCTAssertNil(venue.babySwimming(on: "2026-12-30"))
        XCTAssertNil(venue.remainingClasses(clock))
        venue.sections.append(try decode(section(["id": "second"])))
        XCTAssertNotNil(venue.babySwimming(on: date))
        XCTAssertEqual(venue.remainingClasses(clock)?.map(\.name), ["Yoga"])
    }

    func testNativeActivitiesOrderClassesAndKeepOfficialEmptySchedules() throws {
        let sessions = [slot(700, 740, ["name": "Yoga"]), slot(590, 600, ["name": "Ended"]),
                        slot(630, 680, ["name": "Long"]), slot(630, 660, ["name": "Short"])]
        func listed(_ items: [Fields]) throws -> Facility {
            let group: Fields = ["date": date, "source": source(), "sessions": items]
            return try decode(venue([section()], ["classes": group]))
        }
        let facility = try listed(sessions)
        XCTAssertEqual(facility.remainingClasses(clock)?.map(\.name), ["Short", "Long", "Yoga"])
        XCTAssertNil(facility.remainingClasses(.init(now: now, online: false)))
        XCTAssertEqual(try listed([]).remainingClasses(clock), [])
    }
}

extension VisitorRegressionTests {
    private func galleryPhoto(_ url: String, _ extra: Fields = [:]) -> Fields {
        extra.merging(["url": url, "caption": "", "source": "https://example.org"]) { current, _ in current }
    }

    func testNativeGalleryMergesKnownResizesAndPreservesLicense() throws {
        let first = galleryPhoto("https://motionera.stockholm/optimized/small/siteassets/pool.jpg?format=webp",
                                 ["cover": true, "caption": "Pool"])
        let license = ["name": "CC BY", "url": "https://example.org/cc"]
        let credited = galleryPhoto("https://motionera.stockholm/siteassets/pool.jpg", ["publisher": "Town", "credit": "Local artist", "license": license])
        for photos in [[first, credited], [credited, first]] {
            let area: PoolSection = try decode(section(["photos": photos]))
            let merged = Photo.gallery(in: [area])
            XCTAssertEqual(merged.count, 1)
            XCTAssertEqual(merged.first?.license?.name, "CC BY")
            XCTAssertEqual(merged.first?.publisher, "Town")
            XCTAssertEqual(merged.first?.attribution, "Local artist · Town")
            XCTAssertEqual(merged.first?.caption, "Pool")
        }
    }

    func testNativeGalleryRetainsArchiveQueriesAndDistinctLabels() throws {
        let url = "https://archive.example.org/photo?id="
        let photos = [galleryPhoto(url + "1"), galleryPhoto(url + "2"), galleryPhoto(url + "1")]
        let area: PoolSection = try decode(section(["photos": photos]))
        let gallery = Photo.gallery(in: [area])
        XCTAssertEqual(gallery.map(\.url), [url + "1", url + "2"])
        XCTAssertEqual(gallery.enumerated().map { index, photo in
            photo.accessibleDescription(venue: "Town pool", position: String(index + 1)) { _ in "" }
        }, ["Town pool · 1", "Town pool · 2"])
    }

    func testNativeGalleryTracksAnImageAcrossReorderAndWithdrawal() throws {
        let first: Photo = try decode(galleryPhoto("https://example.org/1"))
        let second: Photo = try decode(galleryPhoto("https://example.org/2"))
        let updated: Photo = try decode(galleryPhoto("https://example.org/2", ["caption": "New"]))
        let key = second.galleryID
        XCTAssertEqual([first, second].photoIndex(for: key), 1)
        XCTAssertEqual([updated, first].photoIndex(for: key), 0)
        XCTAssertEqual([updated, first].photoIndex(for: key, offset: 1), 1)
        XCTAssertNil([updated].photoIndex(for: key, offset: 1))
        XCTAssertNil([updated].photoIndex(for: key, offset: -1))
        XCTAssertNil([first].photoIndex(for: key))
    }

    func testNativeGalleryMigratesTheReviewedLegacyAminneImage() throws {
        let legacy = "https://www.aminnefritid.se/images/gallery/"
        let area: PoolSection = try decode(section(["photos": [galleryPhoto(legacy + "pool3.jpg"), galleryPhoto(legacy + "old.jpg")]]))
        let gallery = Photo.gallery(in: [area])
        XCTAssertEqual(gallery.map(\.url), ["https://swim.voltura.se/photos/aminne-bassang.jpg"])
        XCTAssertEqual(gallery.first?.preview, "https://swim.voltura.se/photos/aminne-bassang-thumb.jpg")
    }
}

extension VisitorRegressionTests {
    func testNativeVotesRejectImpossibleResponsesAndRetainValidRounding() async throws {
        let voter = String(repeating: "a", count: 64)
        for reply in [#"{"count":0,"average":0}"#, #"{"count":1,"average":1}"#,
                      #"{"count":3,"average":1.5}"#, #"{"count":2,"average":3.25}"#] {
            let client = SwimCommunity(transport: .init { _ in (Data(reply.utf8), 200) })
            do {
                _ = try await client.rate(facility: "pool", voter: voter, stars: 5)
                XCTFail("Accepted invalid rating receipt " + reply)
            } catch CatalogueError.invalidData {}
        }
        let rounded = #"{"count":11,"average":4.454545454545454}"#
        let client = SwimCommunity(transport: .init { _ in (Data(rounded.utf8), 200) })
        let result = try await client.rate(facility: "pool", voter: voter, stars: 5)
        XCTAssertEqual(result.average, 49.0 / 11.0, accuracy: 1e-13)
        let removed = SwimCommunity(transport: .init { _ in (Data(#"{"count":0,"average":0}"#.utf8), 200) })
        let none = try await removed.rate(facility: "pool", voter: voter, stars: nil)
        XCTAssertEqual(none.count, 0)
    }
}


extension VisitorRegressionTests {
    func testNativeVotesSeparateDamagedRowsMissingRatingsAndOfflineFailure() async throws {
        let reply = #"{"ratings":{"pool":{"average":4,"count":3},"other":false,"broken":{"average":3.25,"count":2}}}"#
        let service = SwimCommunity(transport: .init { request in
            XCTAssertEqual(request.cachePolicy, .reloadIgnoringLocalCacheData)
            return (Data(reply.utf8), 200)
        })
        var snapshot = RatingSnapshot()
        XCTAssertEqual(snapshot.summary(for: "pool", loading: true), .loading)
        XCTAssertEqual(snapshot.summary(for: "pool", loading: false), .unavailable)
        snapshot = try await service.ratingSnapshot(revalidate: true)
        XCTAssertEqual(snapshot.summary(for: "pool", loading: false), .rated(.init(average: 4, count: 3)))
        XCTAssertEqual(snapshot.summary(for: "missing", loading: false), .noVotes)
        XCTAssertEqual(snapshot.summary(for: "other", loading: false), .unavailable)
        XCTAssertEqual(snapshot.summary(for: "broken", loading: false), .unavailable)
        snapshot.record(.init(average: 4, count: 1), for: "other")
        XCTAssertEqual(snapshot.summary(for: "other", loading: false), .rated(.init(average: 4, count: 1)))
        XCTAssertEqual(snapshot.summary(for: "broken", loading: false), .unavailable)
    }

    func testNativeVotesAllowEveryPossibleSingleVoteAndIntegerTally() {
        for count in 1...31 {
            for points in count...(count * 5) {
                let rating = PoolRating(average: Double(points) / Double(count), count: count)
                XCTAssertTrue(rating.valid)
                for stars in 1...5 {
                    let others = points - stars
                    XCTAssertEqual(rating.canInclude(stars), others >= count - 1 && others <= 5 * (count - 1))
                }
            }
        }
    }
}

extension VisitorRegressionTests {
    func testNativeVotesDiscardUnusableReceiptsIndependentlyAndRequireTheVoter() {
        let saved: Fields = ["pool": 4, "town": 1, "other": 6, "empty": 0, "text": "4", "flag": true, " ": 5]
        XCTAssertEqual(RatingSnapshot.personalVotes(saved, hasVoter: true), ["pool": 4, "town": 1])
        XCTAssertTrue(RatingSnapshot.personalVotes(saved, hasVoter: false).isEmpty)
    }
}

extension VisitorRegressionTests {
    func testNativeDirectionsGroupOnlyTheSameDestinationAndKeepAreaNames() throws {
        let west = section(["location": [59, 18], "address": "Allén 1"])
        let indoor = section(["id": "second", "name": "Indoor", "location": [59, 18], "address": "Allén 1"])
        let east = section(["id": "east", "name": "East", "location": [59.1, 18], "address": "Allén 1"])
        let facility: Facility = try decode(venue([west, indoor, east]))
        let options = SwimDestination.routes(for: facility.sections, municipality: facility.municipality)
        XCTAssertEqual(options.map(\.names), [["Main", "Indoor"], ["East"]])
        XCTAssertEqual(options.map(\.target), ["59.0,18.0", "59.1,18.0"])
        XCTAssertTrue(SwimDestination.routes(for: [try decode(section())], municipality: "Stockholm").isEmpty)
    }

    func testNativeDirectionsKeepTownOnAddressFallbackWithoutRepeatingIt() throws {
        let first = section(["address": "Storgatan 1"])
        let other = section(["address": "Storgatan 2, Stockholm"])
        let areas: [PoolSection] = try [first, other].map { try decode($0) }
        let options = SwimDestination.routes(for: areas, municipality: "Stockholm")
        XCTAssertEqual(options.map(\.target), ["Storgatan 1, Stockholm", "Storgatan 2, Stockholm"])
    }

    func testNativeDirectionsProtectLiteralPlusAndPreserveModes() throws {
        let area: PoolSection = try decode(section(["address": "7GXG+P3"]))
        let target = try XCTUnwrap(SwimDestination.routes(for: [area], municipality: "Stockholm").first)
        for apple in [true, false] {
            for mode in TravelMode.allCases {
                let url = try XCTUnwrap(target.url(apple: apple, mode: mode))
                XCTAssertTrue(url.absoluteString.contains("7GXG%2BP3"))
                let items = try XCTUnwrap(URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems)
                let flag = items.first { $0.name == (apple ? "dirflg" : "travelmode") }?.value
                XCTAssertEqual(flag == nil, mode == .routeDefault)
                if mode == .cycling { XCTAssertEqual(flag, apple ? "c" : "bicycling") }
                XCTAssertEqual(items.first { $0.name == (apple ? "daddr" : "destination") }?.value, "7GXG+P3, Stockholm")
            }
        }
    }

    func testNativeDirectionsRetireStaleSelectionAndReshareOnlyAvailableAreas() throws {
        let facility: Facility = try decode(venue([section(), section(["id": "spa"])]))
        for id in ["main", "spa", "old"] {
            let selected = FacilityVisit.selectedArea(id, at: facility)
            let share = FacilityRoute(id: facility.id, area: selected?.id, plan: SwimPlan(time: clock.today))
            let restored = try XCTUnwrap(FacilityRoute(url: XCTUnwrap(share.url)))
            XCTAssertEqual(restored.area, id == "old" ? nil : id)
            XCTAssertEqual(restored.plan?.time, clock.today)
            XCTAssertEqual((selected.map { [$0] } ?? facility.sections).count, id == "old" ? 2 : 1)
        }
    }
}

extension VisitorRegressionTests {
    func testNativeFavoriteCarriesTheCurrentMatchAndEntranceAcrossCollapse() throws {
        let match = try entrances(["hours": [programme([slot(420, 540)])]],
                                  ["hours": [programme([slot(630, 900)])]])
        let rows = DirectoryRows([match], favorites: [match.id, "absent"], collapsed: false, planning: false)
        XCTAssertTrue(rows.results.isEmpty)
        let saved = try XCTUnwrap(rows.pinned[match.id])
        XCTAssertNil(rows.pinned["absent"])
        XCTAssertEqual(saved.status.start, 630)
        XCTAssertEqual(saved.route().area, "east")
        XCTAssertEqual(saved.distance, match.distance)
        let collapsed = DirectoryRows([match], favorites: [match.id], collapsed: true, planning: false)
        XCTAssertTrue(collapsed.pinned.isEmpty)
        XCTAssertEqual(collapsed.results.map { $0.route() }, [saved.route()])
    }

    func testNativeFavoriteSeparatesMatchingRowsAndRetainsPlannedVisits() throws {
        let first = try XCTUnwrap(search(venue([section()])) { _ in }.first)
        let other = try XCTUnwrap(search(venue([section()], ["id": "second"])) { _ in }.first)
        let saved = DirectoryRows([first, other], favorites: [first.id], collapsed: false, planning: false)
        XCTAssertEqual(saved.results.map(\.id), ["second"])
        let planned = try XCTUnwrap(search(venue([section()])) { $0.plan = SwimPlan(time: clock.today) }.first)
        for planning in [true, false] {
            let rows = DirectoryRows([planned], favorites: [planned.id], collapsed: false, planning: planning)
            XCTAssertTrue(rows.pinned.isEmpty)
            XCTAssertEqual(rows.results.first?.route().plan?.time, clock.today)
        }
    }
}
