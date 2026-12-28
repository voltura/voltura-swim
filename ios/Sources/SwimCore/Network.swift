import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

public struct ReleasePointer: Codable, Equatable, Sendable {
    public let version: Int
    public let release: String
    public let generatedAt: String
    public let publishedAt: String

    public static func validated(_ bytes: Data) throws -> Self {
        let pointer = try JSONDecoder().decode(Self.self, from: bytes)
        guard pointer.version == 1, validReleaseID(pointer.release),
              catalogueTimestamp(pointer.generatedAt) != nil, catalogueTimestamp(pointer.publishedAt) != nil else {
            throw CatalogueError.invalidData
        }
        return pointer
    }

    static func validReleaseID(_ text: String) -> Bool {
        guard text.wholeMatch(of: #/[0-9]{8}T(?:[01][0-9]|2[0-3])[0-5][0-9][0-5][0-9][0-9]{3}Z/#) != nil else { return false }
        let date = text.prefix(4) + "-" + text.dropFirst(4).prefix(2) + "-" + text.dropFirst(6).prefix(2)
        return SwimTime.isValidDate(String(date))
    }
}

public struct PublishedCatalogue: Sendable {
    public let catalogue: Catalogue
    public let release: String?

    public init(catalogue: Catalogue, release: String?) {
        self.catalogue = catalogue
        self.release = release
    }
}

public struct SwimTransport: Sendable {
    public typealias Send = @Sendable (URLRequest) async throws -> (Data, Int)
    private let send: Send

    public init(send: @escaping Send = { request in
        let (bytes, response) = try await URLSession.shared.data(for: request)
        guard let response = response as? HTTPURLResponse else { throw CatalogueError.invalidData }
        return (bytes, response.statusCode)
    }) {
        self.send = send
    }

    func read(_ request: URLRequest, maximum: Int) async throws -> Data {
        let (bytes, status) = try await send(request)
        guard (200..<300).contains(status) else { throw CatalogueError.httpStatus(status) }
        guard bytes.count <= maximum else { throw CatalogueError.invalidData }
        return bytes
    }
}

// Decode independent dictionary entries separately so that one damaged value
// cannot make an entire locale or the ratings of unrelated venues unreadable.
private struct Readable<Value: Decodable>: Decodable {
    let value: Value?
    init(from decoder: Decoder) throws { value = try? Value(from: decoder) }
}

public actor CatalogueRepository {
    public static let production = URL(string: "https://voltura.se/swim/")!
    private let root: URL
    private let directory: URL
    private let transport: SwimTransport

    private struct SavedCatalogue: Codable {
        let pointer: ReleasePointer
        let bytes: Data
    }

    private struct SourceDictionary: Codable {
        let version: Int
        let locale: String
        let texts: [String: String]
        let complete: Bool
        private enum CodingKeys: CodingKey { case version, locale, texts }

        init(from decoder: Decoder) throws {
            let fields = try decoder.container(keyedBy: CodingKeys.self)
            version = try fields.decode(Int.self, forKey: .version)
            locale = try fields.decode(String.self, forKey: .locale)
            let entries = try fields.decode([String: Readable<String>].self, forKey: .texts)
            let readable = entries.compactMapValues(\.value).filter { source, copy in
                !source.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty &&
                !copy.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
            }
            complete = entries.count == readable.count
            // A complete, immutable release can still contain an old decoder placeholder.
            let marker = #/(?i)⁇|�|zxq(?:place|\b)/#
            texts = readable.filter { _, copy in copy.firstMatch(of: marker) == nil }
        }
    }

    private struct SavedDictionary: Codable {
        let release: String
        let dictionary: SourceDictionary
    }

    public init(root: URL = production, storage: URL, transport: SwimTransport = .init()) {
        self.root = root.appendingPathComponent("data", isDirectory: true)
        directory = storage
        self.transport = transport
    }

    private var catalogueFile: URL { directory.appendingPathComponent("current-catalogue.json") }

    public func saved() -> PublishedCatalogue? {
        guard let bytes = try? Data(contentsOf: catalogueFile),
              let saved = try? JSONDecoder().decode(SavedCatalogue.self, from: bytes),
              saved.pointer.version == 1, ReleasePointer.validReleaseID(saved.pointer.release),
              catalogueTimestamp(saved.pointer.publishedAt) != nil,
              let catalogue = try? Catalogue.validated(saved.bytes, generatedAt: saved.pointer.generatedAt) else { return nil }
        return PublishedCatalogue(catalogue: catalogue, release: saved.pointer.release)
    }

    public func refresh(after previous: String?) async throws -> PublishedCatalogue? {
        let first = try await active()
        if let previous, first.release <= previous { return nil }
        let pointer: ReleasePointer
        let bytes: Data
        do {
            bytes = try await download(first)
            pointer = first
        } catch CatalogueError.httpStatus(404) {
            let next = try await active()
            guard next.release > first.release else { throw CatalogueError.httpStatus(404) }
            bytes = try await download(next)
            pointer = next
        }
        try Task.checkCancellation()
        let catalogue = try Catalogue.validated(bytes, generatedAt: pointer.generatedAt)
        // A late response from an earlier request cannot replace a newer persisted release.
        if let existing = saved(), let release = existing.release, release >= pointer.release { return existing }
        try? persist(SavedCatalogue(pointer: pointer, bytes: bytes), at: catalogueFile)
        return PublishedCatalogue(catalogue: catalogue, release: pointer.release)
    }

    public func translations(release: String, locale: String) async throws -> [String: String] {
        try await translationSnapshot(release: release, locale: locale)?.texts ?? [:]
    }

    public func translationSnapshot(release: String, locale: String, cachedOnly: Bool = false) async throws
        -> (texts: [String: String], complete: Bool)? {
        guard ReleasePointer.validReleaseID(release),
              locale.wholeMatch(of: #/[a-z]{2}(?:-[A-Z]{2})?/#) != nil, locale != "sv" else { return nil }
        let file = directory.appendingPathComponent("source-\(locale).json")
        func saved() -> SavedDictionary? {
            guard let data = try? Data(contentsOf: file),
                  let saved = try? JSONDecoder().decode(SavedDictionary.self, from: data),
                  saved.dictionary.locale == locale, saved.dictionary.version == 1,
                  ReleasePointer.validReleaseID(saved.release) else { return nil }
            return saved
        }
        let stored = saved()
        let cached = stored?.release == release ? stored?.dictionary : nil
        if let cached, cached.complete || cachedOnly { return (cached.texts, cached.complete) }
        if cachedOnly { return nil }
        let url = releaseURL(release).appendingPathComponent("source-text/\(locale).v1.json")
        let dictionary: SourceDictionary
        do {
            let bytes = try await transport.read(URLRequest(url: url, timeoutInterval: 12), maximum: 8 * 1024 * 1024)
            dictionary = try JSONDecoder().decode(SourceDictionary.self, from: bytes)
            guard dictionary.version == 1, dictionary.locale == locale else { throw CatalogueError.invalidData }
        } catch {
            try Task.checkCancellation()
            if let cached { return (cached.texts, false) }
            throw error
        }
        try Task.checkCancellation()
        // The actor can accept another release while the network request is suspended.
        let latest = saved()
        if let latest, latest.release == release, latest.dictionary.complete { return (latest.dictionary.texts, true) }
        if !dictionary.complete {
            return ((cached?.texts ?? [:]).merging(dictionary.texts) { _, value in value }, false)
        }
        if (latest?.release ?? "") <= release {
            try? persist(SavedDictionary(release: release, dictionary: dictionary), at: file)
        }
        return (dictionary.texts, true)
    }

    private func active() async throws -> ReleasePointer {
        let url = root.appendingPathComponent("current.v1.json")
        var request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 12)
        request.setValue("no-cache", forHTTPHeaderField: "Cache-Control")
        let bytes = try await transport.read(request, maximum: 2_048)
        return try ReleasePointer.validated(bytes)
    }

    private func releaseURL(_ release: String) -> URL {
        root.appendingPathComponent("releases", isDirectory: true).appendingPathComponent(release, isDirectory: true)
    }

    private func download(_ pointer: ReleasePointer) async throws -> Data {
        let url = releaseURL(pointer.release).appendingPathComponent("catalog.v1.json")
        return try await transport.read(URLRequest(url: url, timeoutInterval: 20), maximum: 32 * 1024 * 1024)
    }

    private func persist<Value: Encodable>(_ value: Value, at file: URL) throws {
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        try JSONEncoder().encode(value).write(to: file, options: .atomic)
    }
}

public struct PoolReport: Encodable, Equatable, Sendable {
    public enum Kind: String, Encodable, Sendable { case missing, correction }
    public let type: Kind
    public var name: String
    public var municipality: String
    public var website: String
    public var details: String
    private let company = ""

    public init(type: Kind, name: String = "", municipality: String = "", website: String = "", details: String = "") {
        self.type = type
        self.name = name
        self.municipality = municipality
        self.website = website
        self.details = details
    }

    // Match the web form's 500-character input and encode Unicode before
    // sending the URL to the PHP handler.
    private var websiteValue: String? {
        let value = website.trimmingCharacters(in: .whitespacesAndNewlines)
        if value.isEmpty { return "" }
        guard value.utf16.count <= 500, !Self.invalidCharacters(value, multiline: false),
              let url = URL(string: value), let scheme = url.scheme?.lowercased(), ["https", "http"].contains(scheme),
              let host = url.host, !host.isEmpty, url.user == nil, url.password == nil, !host.contains("%"),
              (url.port.map { (0...65535).contains($0) } ?? true), url.absoluteString.utf8.count <= 4600 else { return nil }
        // The handler validates every DNS label in the encoded host.
        // URL has already parsed IPv6 literals and encoded Unicode names.
        if !host.contains(":") {
            let name = host.hasSuffix(".") ? host.dropLast() : host[...]
            guard name.utf8.count <= 253,
                  name.split(separator: ".", omittingEmptySubsequences: false).allSatisfy({
                      $0.wholeMatch(of: #/[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?/#) != nil
                  }) else { return nil }
        }
        return url.absoluteString
    }

    private static func invalidCharacters(_ value: String, multiline: Bool) -> Bool {
        value.unicodeScalars.contains {
            ($0.value < 32 && !(multiline && ($0.value == 9 || $0.value == 10))) || $0.value == 127
        }
    }

    private var normalizedDetails: String {
        details.replacingOccurrences(of: "\r\n", with: "\n").replacingOccurrences(of: "\r", with: "\n")
    }

    public var validWebsite: Bool { websiteValue != nil }

    public var valid: Bool {
        let fields = [name, municipality].map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
        guard fields.allSatisfy({ !$0.isEmpty && !Self.invalidCharacters($0, multiline: false) }),
              fields[0].unicodeScalars.count <= 120, fields[1].unicodeScalars.count <= 90, validWebsite else { return false }
        let message = normalizedDetails
        let trimmed = message.trimmingCharacters(in: .whitespacesAndNewlines)
        if type == .correction {
            return !trimmed.isEmpty && message.utf16.count <= 1000 && !Self.invalidCharacters(message, multiline: true)
        }
        return trimmed.unicodeScalars.count <= 1200 && !Self.invalidCharacters(trimmed, multiline: true)
    }

    public var remainingCharacters: Int { max(0, 1000 - normalizedDetails.utf16.count) }

    public func encode(to encoder: Encoder) throws {
        guard valid, let websiteValue else { throw CatalogueError.invalidData }
        enum Keys: CodingKey { case type, name, municipality, website, details, company }
        var values = encoder.container(keyedBy: Keys.self)
        try values.encode(type, forKey: .type)
        try values.encode(name.trimmingCharacters(in: .whitespacesAndNewlines), forKey: .name)
        try values.encode(municipality.trimmingCharacters(in: .whitespacesAndNewlines), forKey: .municipality)
        try values.encode(websiteValue, forKey: .website)
        try values.encode(normalizedDetails.trimmingCharacters(in: .whitespacesAndNewlines), forKey: .details)
        try values.encode(company, forKey: .company)
    }
}

// Keep the form and the submitted value identical until delivery finishes.
// Failed attempts resume editing the same draft.
public struct PoolReportDraft: Sendable {
    private let original: PoolReport
    private var value: PoolReport
    public private(set) var sending = false
    public private(set) var sent = false

    public init(_ report: PoolReport) {
        original = report
        value = report
    }

    public var report: PoolReport {
        get { value }
        set {
            guard editable, newValue.type == original.type else { return }
            value = newValue
            // A correction identifies its venue by name and municipality.
            if original.type == .correction {
                value.name = original.name
                value.municipality = original.municipality
            }
        }
    }

    public var editable: Bool { !sending && !sent }
    public var hasChanges: Bool { !sent && value != original }

    public mutating func beginSubmission() -> PoolReport? {
        guard editable && value.valid else { return nil }
        sending = true
        return value
    }

    public mutating func finishSubmission(success: Bool) {
        guard sending else { return }
        sent = success
        sending = false
    }
}

public struct SwimCommunity: Sendable {
    private let root: URL
    private let transport: SwimTransport

    public init(root: URL = CatalogueRepository.production, transport: SwimTransport = .init()) {
        self.root = root
        self.transport = transport
    }

    public func ratings() async throws -> [String: PoolRating] {
        try await ratingSnapshot().values
    }

    public func ratingSnapshot(revalidate: Bool = false) async throws -> RatingSnapshot {
        struct Summary: Decodable { let ratings: [String: Readable<PoolRating>] }
        let request = URLRequest(url: root.appendingPathComponent("swim-ratings.php"),
                                 cachePolicy: revalidate ? .reloadIgnoringLocalCacheData : .useProtocolCachePolicy,
                                 timeoutInterval: 9)
        let bytes = try await transport.read(request, maximum: 1_048_576)
        let rows = try JSONDecoder().decode(Summary.self, from: bytes).ratings
        return RatingSnapshot(entries: rows.mapValues(\.value))
    }

    public func rate(facility: String, voter: String, stars: Int?) async throws -> PoolRating {
        struct Vote: Encodable {
            let facility: String
            let voter: String
            let stars: Int?
            enum Keys: CodingKey { case facility, voter, stars }
            func encode(to encoder: Encoder) throws {
                var values = encoder.container(keyedBy: Keys.self)
                try values.encode(facility, forKey: .facility)
                try values.encode(voter, forKey: .voter)
                try values.encode(stars, forKey: .stars)
            }
        }
        guard isFacilityID(facility), voter.wholeMatch(of: #/[a-f0-9]{64}/#) != nil,
              stars.map({ (1...5).contains($0) }) ?? true else { throw CatalogueError.invalidData }
        let bytes = try await post("swim-ratings.php", payload: Vote(facility: facility, voter: voter, stars: stars))
        let rating = try JSONDecoder().decode(PoolRating.self, from: bytes)
        guard rating.valid, stars.map(rating.canInclude) ?? true else { throw CatalogueError.invalidData }
        return rating
    }

    public func report(_ report: PoolReport) async throws {
        struct Receipt: Decodable { let ok: Bool }
        guard report.valid else { throw CatalogueError.invalidData }
        let bytes = try await post("swim-report.php", payload: report)
        guard try JSONDecoder().decode(Receipt.self, from: bytes).ok else { throw CatalogueError.invalidData }
    }

    private func post<Value: Encodable>(_ path: String, payload: Value) async throws -> Data {
        var request = URLRequest(url: root.appendingPathComponent(path), timeoutInterval: 12)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("ios-v1", forHTTPHeaderField: "X-Voltura-Swim-Client")
        request.httpBody = try JSONEncoder().encode(payload)
        return try await transport.read(request, maximum: 4_096)
    }
}
