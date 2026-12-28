import Foundation

public struct PhoneLink: Sendable {
    public let label: String
    public let url: URL
}

public extension Contact {
    // The native directory uses the Swedish catalogue. Preserve each desk's
    // wording, but dial its international number even when calling from abroad.
    var phoneLinks: [PhoneLink] {
        (phone ?? "").split(whereSeparator: { ",;/".contains($0) }).compactMap { part in
            let label = part.trimmingCharacters(in: .whitespacesAndNewlines)
            var dial = label.filter { $0.isASCII && ($0.isNumber || "+()".contains($0)) }
            if dial.hasPrefix("00") { dial = "+" + dial.dropFirst(2) }
            for prefix in ["+46(0)", "46(0)"] where dial.hasPrefix(prefix) {
                dial = "+46" + dial.dropFirst(prefix.count)
                break
            }
            dial.removeAll { $0 == "(" || $0 == ")" }
            guard dial.wholeMatch(of: #/\+?[0-9]{5,15}/#) != nil else { return nil }
            if !dial.hasPrefix("+") {
                dial = "+46" + (dial.hasPrefix("0") ? String(dial.dropFirst()) : dial)
            }
            guard dial.count <= 16, let url = URL(string: "tel:" + dial) else { return nil }
            return PhoneLink(label: label, url: url)
        }
    }
}

public extension Source {
    var displayAddress: String {
        guard url.lowercased().hasPrefix("https://") else { return url }
        return String(url.dropFirst("https://".count))
    }
}

public extension PoolSection {
    var accessLabel: String? {
        nonPublicAccess ?? (reservationOnly == true ? "bookingRequired" : nil)
    }

    func restrictionLabel(_ interval: Interval) -> String? {
        guard interval.restricted == true else { return nil }
        return interval.generallyBookable && nonPublicAccess != "schoolClubOnly" && nonPublicAccess != "privateHire"
            ? "bookingRequired" : "limited"
    }

    var orderedSources: [Source] {
        var order = [String]()
        var evidence = [String: Source]()
        func register(_ item: Source?) {
            guard let item else { return }
            if let previous = evidence[item.url] {
                guard let next = catalogueTimestamp(item.checkedAt),
                      next > (catalogueTimestamp(previous.checkedAt) ?? .distantPast) else { return }
            } else {
                order.append(item.url)
            }
            evidence[item.url] = item
        }
        // Never borrow a check timestamp from a different page.
        func reference(_ url: String?, _ checkedAt: String? = nil) {
            if let url { register(Source(url: url, checkedAt: checkedAt ?? "")) }
        }
        for key in sources.keys.sorted() { register(sources[key]) }
        for group in hours { register(group.source) }
        for item in admission ?? [] { reference(item.url, item.checkedAt) }
        for schedule in schedules { reference(schedule.url, schedule.checkedAt) }
        for pool in pools {
            register(pool.lanesSource)
            register(pool.temperatureSource)
            register(pool.temperatureMinimumSource)
        }
        for key in amenities.keys.sorted() { register(amenities[key]?.source) }
        for notice in notices { reference(notice.url) }
        reference(closure?.url)
        reference(contact?.source)
        reference(contact?.phoneSource)
        reference(contact?.emailSource)
        reference(spaSource)
        return order.compactMap { evidence[$0] }
    }
}
