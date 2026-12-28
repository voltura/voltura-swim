import CoreLocation
import Foundation
import Network
import Observation
import Security
import SwimCore
import SwiftUI

struct NativeContent: Decodable {
    let languages: [String: String]
    let themeIds: [String]
    let palettes: [String: [String: [String]]]
    let defaultTheme: String
    let reviewed: [String: [String: String]]
    let poolLabels: [String: [String: String]]
    let spaCountyNames: [String: [String: String]]

    static let empty = NativeContent(languages: ["en": "English", "sv": "Svenska"], themeIds: ["modern-blue"],
                                     palettes: [:], defaultTheme: "modern-blue", reviewed: [:], poolLabels: [:], spaCountyNames: [:])

    static func resource(_ name: String) -> URL? {
        Bundle.main.url(forResource: name, withExtension: "json", subdirectory: "Content")
    }

    static func decode<T: Decodable>(_ name: String, as type: T.Type) -> T? {
        guard let file = resource(name), let bytes = try? Data(contentsOf: file) else { return nil }
        return try? JSONDecoder().decode(type, from: bytes)
    }
}

enum TravelMode: String, Codable, Hashable, CaseIterable {
    case routeDefault, driving, transit, walking, cycling
}

struct SwimPreferences: Codable {
    var language = "auto"
    var theme = "modern-blue"
    var colorMode = "system"
    var imperial = false
    var compact = false
    var sourceOriginal = false
    var tourSeen = false
    var travelMode: TravelMode? = nil
}

struct SwimCopy {
    let localeID: String
    private let bundle: Bundle

    init(_ localeID: String) {
        self.localeID = localeID
        bundle = Bundle.main.path(forResource: localeID, ofType: "lproj").flatMap(Bundle.init(path:)) ?? .main
    }

    var locale: Locale { Locale(identifier: localeID) }

    func callAsFunction(_ key: String, _ arguments: [String: String] = [:]) -> String {
        let value = bundle.localizedString(forKey: key, value: nil, table: "Localizable")
        return arguments.reduce(value) { text, entry in text.replacingOccurrences(of: "{\(entry.key)}", with: entry.value) }
    }

    func number(_ number: Int) -> String { number.formatted(.number.locale(locale)) }

    func number(_ number: Double, precision: Int = 1) -> String {
        number.formatted(.number.locale(locale).precision(.fractionLength(0...precision)))
    }

    func date(_ date: Date) -> String {
        var format = Date.FormatStyle(date: .abbreviated, time: .shortened, locale: locale,
                                      calendar: SwimTime.stockholm, timeZone: SwimTime.stockholmZone)
        format.timeZone = SwimTime.stockholmZone
        return date.formatted(format)
    }
}

struct SwimPalette {
    let background: Color
    let surface: Color
    let accent: Color

    init(_ colors: [String]?, scheme: ColorScheme) {
        if let colors, colors.count == 3 {
            background = Self.color(colors[0])
            surface = Self.color(colors[1])
            accent = Self.color(colors[2])
        } else {
            background = Color(uiColor: .systemGroupedBackground)
            surface = Color(uiColor: .secondarySystemGroupedBackground)
            accent = scheme == .dark ? .cyan : .teal
        }
    }

    private static func color(_ hex: String) -> Color {
        let value = UInt32(hex.dropFirst(), radix: 16) ?? 0
        return Color(red: Double(value >> 16 & 255) / 255,
                     green: Double(value >> 8 & 255) / 255,
                     blue: Double(value & 255) / 255)
    }
}

@MainActor
@Observable
final class SwimState {
    private let defaults: UserDefaults
    private let repository: CatalogueRepository
    private let community: SwimCommunity
    private let connectivity = NWPathMonitor()
    private var didStart = false

    let content: NativeContent
    let geography: Geography?
    private(set) var catalogue: Catalogue?
    private(set) var facilitiesByID = [String: Facility]()
    private(set) var release: String?
    private(set) var revision = 0
    private(set) var ratingSnapshot = RatingSnapshot()
    private var revalidateRatings = false
    private(set) var pendingVotes = Set<String>()
    var ratings: [String: PoolRating] { ratingSnapshot.values }
    private(set) var ratingsRevision = 0
    private(set) var ownVotes: [String: Int]
    private(set) var online = false
    private(set) var refreshing = false
    private(set) var now = Date()
    private var sourceDictionary = [String: String]()
    private var sourceContext: String?
    private var sourceComplete = false
    var favoriteIDs: [String] {
        didSet { defaults.set(favoriteIDs, forKey: "swim-favorites") }
    }
    var preferences: SwimPreferences {
        didSet { defaults.set(try? JSONEncoder().encode(preferences), forKey: "swim-preferences") }
    }

    init(defaults: UserDefaults = .standard, dataRoot: URL? = nil) {
        self.defaults = defaults
        let storage = URL.applicationSupportDirectory.appendingPathComponent("VolturaSwim", isDirectory: true)
        let root = dataRoot ?? CatalogueRepository.production
        repository = CatalogueRepository(root: root, storage: storage)
        community = SwimCommunity(root: root)
        favoriteIDs = defaults.stringArray(forKey: "swim-favorites") ?? []
        preferences = defaults.data(forKey: "swim-preferences").flatMap { try? JSONDecoder().decode(SwimPreferences.self, from: $0) } ?? .init()
        let stored = defaults.dictionary(forKey: "swim-ratings") ?? [:]
        ownVotes = RatingSnapshot.personalVotes(stored, hasVoter: !stored.isEmpty && (try? VoterKeychain.value(create: false)) != nil)
        content = NativeContent.decode("native-content", as: NativeContent.self) ?? .empty
        geography = NativeContent.decode("geography", as: Geography.self)
    }

    var copy: SwimCopy {
        if content.languages[preferences.language] != nil { return SwimCopy(preferences.language) }
        let match = Bundle.preferredLocalizations(from: Array(content.languages.keys), forPreferences: Locale.preferredLanguages)
        return SwimCopy(match.first ?? "en")
    }

    var schemeOverride: ColorScheme? {
        switch preferences.colorMode {
        case "light": .light
        case "dark": .dark
        default: nil
        }
    }

    func palette(_ scheme: ColorScheme, theme: String? = nil) -> SwimPalette {
        let theme = theme ?? preferences.theme
        let colors = content.palettes[theme]?[scheme == .dark ? "dark" : "light"]
        return SwimPalette(colors, scheme: scheme)
    }

    func start() async {
        guard !didStart else { return }
        didStart = true
        if let saved = await repository.saved() {
            replace(saved)
            await refreshTranslations(cachedOnly: true)
        } else if let file = NativeContent.resource("catalog.v1"),
                  let bundled = await Task.detached(operation: {
                      (try? Data(contentsOf: file)).flatMap { try? Catalogue.validated($0) }
                  }).value {
            replace(PublishedCatalogue(catalogue: bundled, release: nil))
        }
        connectivity.pathUpdateHandler = { [weak self] path in
            let reachable = path.status == .satisfied
            Task { @MainActor in
                guard let self else { return }
                if reachable {
                    if !self.online { await self.refresh() }
                } else {
                    self.online = false
                }
            }
        }
        connectivity.start(queue: DispatchQueue(label: "se.voltura.swim.network"))
    }

    func tick() { now = Date() }

    func refresh() async {
        guard !refreshing else { return }
        refreshing = true
        defer { refreshing = false }
        tick()
        do {
            if let updated = try await repository.refresh(after: release) { replace(updated) }
            try Task.checkCancellation()
            online = true
        } catch is CancellationError {
            return
        } catch {
            if !Task.isCancelled { online = false }
            return
        }
        await refreshTranslations()
        await refreshRatings()
    }

    private func refreshRatings() async {
        // A vote can finish during the first fetch. Retry with a fresh summary
        // so the older response neither rolls it back nor hides other venues.
        for _ in 0..<2 {
            guard online, !Task.isCancelled else { return }
            let before = ratingsRevision
            guard let next = try? await community.ratingSnapshot(revalidate: revalidateRatings),
                  !Task.isCancelled else { return }
            if before != ratingsRevision { continue }
            revalidateRatings = false
            if next != ratingSnapshot {
                ratingSnapshot = next
                ratingsRevision += 1
            }
            return
        }
    }

    private func replace(_ value: PublishedCatalogue) {
        var catalogue = value.catalogue
        if !catalogue.facilities.contains(where: { $0.sections.contains { $0.spaSource != nil } }),
           let reviews = NativeContent.decode("reviewed-spas", as: [String: ReviewedSpa].self) {
            catalogue.backfillSpas(reviews)
        }
        self.catalogue = catalogue
        facilitiesByID = Dictionary(uniqueKeysWithValues: catalogue.facilities.map { ($0.id, $0) })
        release = value.release
        revision += 1
    }

    func refreshTranslations(cachedOnly: Bool = false) async {
        let locale = copy.localeID
        guard let release, locale != "sv" else {
            sourceDictionary = [:]
            sourceContext = nil
            sourceComplete = false
            return
        }
        let context = release + "/" + locale
        if sourceContext == context && sourceComplete { return }
        if let snapshot = try? await repository.translationSnapshot(release: release, locale: locale, cachedOnly: cachedOnly),
           release == self.release, locale == copy.localeID, !Task.isCancelled {
            if sourceContext == context && !snapshot.complete {
                if sourceComplete { return }
                sourceDictionary.merge(snapshot.texts) { _, newer in newer }
            } else {
                sourceDictionary = snapshot.texts
            }
            sourceContext = context
            sourceComplete = snapshot.complete
        }
    }

    private func phraseKey(_ text: String) -> String {
        text.split(whereSeparator: \.isWhitespace).joined(separator: " ").lowercased()
    }

    func poolLabel(_ text: String, reviewedOnly: Bool = false) -> String {
        let locale = copy.localeID
        if preferences.sourceOriginal || locale == "sv" { return text }
        let key = phraseKey(text.replacingOccurrences(of: "\u{ad}", with: ""))
        if let translated = content.poolLabels[locale]?[key] {
            return translated == key ? text : translated
        }
        return source(text, reviewedOnly: reviewedOnly)
    }

    func source(_ text: String, reviewedOnly: Bool = false) -> String {
        let locale = copy.localeID
        if preferences.sourceOriginal || locale == "sv" { return text }
        if let reviewed = content.reviewed[locale]?[phraseKey(text)] { return reviewed }
        if (!reviewedOnly || locale == "en"), sourceContext == (release ?? "") + "/" + locale,
           let translation = sourceDictionary[text], !translation.isEmpty { return translation }
        return text
    }

    func saveFavorite(_ id: String) {
        if let index = favoriteIDs.firstIndex(of: id) { favoriteIDs.remove(at: index) }
        else { favoriteIDs.append(id) }
    }

    func vote(_ stars: Int?, facility: String) async throws {
        guard pendingVotes.insert(facility).inserted else { throw CatalogueError.invalidData }
        defer { pendingVotes.remove(facility) }
        guard let voter = try VoterKeychain.value(create: stars != nil) else {
            ownVotes = [:]
            throw CatalogueError.invalidData
        }
        let rating = try await community.rate(facility: facility, voter: voter, stars: stars)
        ratingSnapshot.record(rating, for: facility)
        revalidateRatings = true
        ratingsRevision += 1
        ownVotes[facility] = stars
        defaults.set(ownVotes, forKey: "swim-ratings")
    }

    func report(_ value: PoolReport) async throws { try await community.report(value) }

    func length(_ metres: Double) -> String {
        copy.number(preferences.imperial ? metres / 0.3048 : metres) + (preferences.imperial ? " ft" : " m")
    }

    func distance(_ kilometres: Double) -> String {
        copy.number(preferences.imperial ? kilometres / 1.609344 : kilometres) + (preferences.imperial ? " mi" : " km")
    }

    func temperature(_ celsius: Double) -> String {
        copy.number(preferences.imperial ? 32 + celsius * 1.8 : celsius) + (preferences.imperial ? " °F" : " °C")
    }

    private func bookingStatus(_ value: Availability) -> String {
        let windows = (value.bookingWindows ?? []).map {
            SwimTime.timeString($0.start) + "–" + SwimTime.timeString($0.end)
        }
        let day = value.date == SwimTime(now).date ? copy("today") : value.date ?? ""
        return [copy("bookingRequired"), day, windows.joined(separator: ", ")].filter { !$0.isEmpty }.joined(separator: " · ")
    }

    func status(_ value: Availability) -> String {
        switch value.kind {
        case .open:
            copy(value.lastEntry ? "lastEntryAt" : "openUntil", ["time": SwimTime.timeString(value.end ?? 0)])
        case .opens:
            if value.entryUnknown {
                copy("swimFrom", ["time": SwimTime.timeString(value.start ?? 0)])
            } else if value.date == SwimTime(now).date {
                copy("opensToday", ["time": SwimTime.timeString(value.start ?? 0)])
            } else if value.date == SwimTime.addDays(1, to: SwimTime(now).date) {
                copy("opensTomorrow", ["time": SwimTime.timeString(value.start ?? 0)])
            } else {
                copy("opensAt", ["day": value.date ?? "", "time": SwimTime.timeString(value.start ?? 0)])
            }
        case .booking:
            bookingStatus(value)
        case .closed: copy("closed")
        case .unconfirmed: copy("unconfirmed")
        }
    }
}

@MainActor
@Observable
final class SwimLocation: NSObject, CLLocationManagerDelegate {
    private let manager = CLLocationManager()
    private var lookup = LocationRequest()
    var point: Point? { lookup.point }
    var loading: Bool { lookup.loading }
    var failed: Bool { lookup.failed }

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyHundredMeters
    }

    func request() {
        guard lookup.begin() else { return }
        locationManagerDidChangeAuthorization(manager)
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        switch manager.authorizationStatus {
        case .notDetermined:
            if point != nil { lookup.revoke() }
            else if loading { manager.requestWhenInUseAuthorization() }
        case .authorizedAlways, .authorizedWhenInUse:
            if loading { manager.requestLocation() }
        case .denied, .restricted:
            lookup.revoke()
        @unknown default:
            lookup.revoke()
        }
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let position = locations.last else { lookup.fail(); return }
        let status = manager.authorizationStatus
        lookup.receive(Point(latitude: position.coordinate.latitude, longitude: position.coordinate.longitude),
                       accuracy: position.horizontalAccuracy, recordedAt: position.timestamp, now: Date(),
                       authorized: status == .authorizedAlways || status == .authorizedWhenInUse)
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: any Error) {
        lookup.fail()
    }
}

private enum VoterKeychain {
    static func value(create: Bool) throws -> String? {
        let base: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: "se.voltura.swim.rating",
            kSecAttrAccount as String: "voter",
        ]
        var query = base
        query[kSecReturnData as String] = true
        var found: CFTypeRef?
        let read = SecItemCopyMatching(query as CFDictionary, &found)
        if read == errSecSuccess, let bytes = found as? Data, let value = String(data: bytes, encoding: .utf8) { return value }
        guard read == errSecItemNotFound else { throw CatalogueError.invalidData }
        guard create else { return nil }
        var bytes = [UInt8](repeating: 0, count: 32)
        guard SecRandomCopyBytes(kSecRandomDefault, bytes.count, &bytes) == errSecSuccess else { throw CatalogueError.invalidData }
        let value = bytes.map { String(format: "%02x", $0) }.joined()
        var item = base
        item[kSecValueData as String] = Data(value.utf8)
        item[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        let write = SecItemAdd(item as CFDictionary, nil)
        guard write == errSecSuccess else { throw CatalogueError.invalidData }
        return value
    }
}
