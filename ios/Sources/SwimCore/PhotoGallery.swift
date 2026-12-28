import Foundation

// Keep the same known image transformations as the web gallery. A query
// string can select an original photograph, particularly in city archives.
public extension Photo {
    var galleryID: String {
        guard let parts = URLComponents(string: url), parts.scheme?.lowercased() == "https",
              parts.port == nil || parts.port == 443, let host = parts.host?.lowercased() else { return url }
        let path = parts.percentEncodedPath
        let query = parts.queryItems ?? []
        switch host {
        case "motionera.stockholm":
            guard query.allSatisfy({ $0.name == "format" }),
                  path.range(of: #"(?i)^/(?:optimized/[a-z\d_]+/)?siteassets/"#, options: .regularExpression) != nil
            else { return url }
            return "https://" + host + path.replacingOccurrences(of: #"(?i)^/optimized/[a-z\d_]+"#,
                                                                 with: "", options: .regularExpression)
        case "cdn.medley.se":
            guard query.isEmpty,
                  path.range(of: #"(?i)^/uploads/[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}__[\da-f]{40}\.(?:jpe?g|png|webp)$"#,
                             options: .regularExpression) != nil else { return url }
            return "https://" + host + path.replacingOccurrences(of: #"(?i)__[\da-f]{40}(?=\.)"#,
                                                                 with: "", options: .regularExpression)
        case "www.visitkarlskrona.se":
            guard query.allSatisfy({ $0.name == "itok" }),
                  path.range(of: #"(?i)^/sites/cb_visitkarlskrona/files/styles/[\da-z_]+/http/images\.citybreak\.com/\d+\.jpe?g\.webp$"#,
                             options: .regularExpression) != nil,
                  let file = path.split(separator: "/").last else { return url }
            return "https://" + host + "/citybreak-image/" + file
        default:
            return url
        }
    }

    var attribution: String? {
        let creator = credit?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        let host = publisher?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        func includes(_ text: String, _ part: String) -> Bool {
            text.replacingOccurrences(of: " · ", with: " / ").components(separatedBy: " / ").contains(part)
        }
        if creator.isEmpty || includes(host, creator) { return host.isEmpty ? nil : host }
        if host.isEmpty || includes(creator, host) { return creator }
        return creator + " · " + host
    }

    private var displayable: Photo? {
        let origin = "https://www.aminnefritid.se/"
        if url == origin + "images/gallery/pool3.jpg" {
            let hosted = "https://swim.voltura.se/photos/aminne-bassang"
            return Photo(url: hosted + ".jpg", preview: hosted + "-thumb.jpg", source: source,
                         caption: caption, publisher: publisher, credit: credit, cover: cover, license: license)
        }
        if url.hasPrefix(origin) || preview?.hasPrefix(origin) == true { return nil }
        return self
    }

    private func merging(_ other: Photo) -> Photo {
        let replace = (license == nil) != (other.license == nil) ? other.license != nil :
            (other.cover == true && cover != true) || (cover == false && other.cover != false)
        let (preferred, duplicate) = replace ? (other, self) : (self, other)
        return Photo(url: preferred.url, preview: preferred.preview, source: preferred.source,
                     caption: preferred.caption.isEmpty ? duplicate.caption : preferred.caption,
                     publisher: preferred.publisher ?? duplicate.publisher, credit: preferred.credit ?? duplicate.credit,
                     cover: preferred.cover, license: preferred.license)
    }

    static func gallery(in sections: [PoolSection]) -> [Photo] {
        var positions = [String: Int]()
        var gallery = [Photo]()
        for section in sections {
            for item in section.photos ?? [] {
                guard let photo = item.displayable else { continue }
                let key = photo.galleryID
                if let index = positions[key] {
                    gallery[index] = gallery[index].merging(photo)
                } else {
                    positions[key] = gallery.count
                    gallery.append(photo)
                }
            }
        }
        return gallery
    }

    func accessibleDescription(venue: String, position: String, translate: (String) -> String) -> String {
        caption.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
            ? venue + " · " + position : translate(caption)
    }
}

public extension Array where Element == Photo {
    func photoIndex(for key: String, offset: Int = 0) -> Int? {
        guard let current = firstIndex(where: { $0.galleryID == key }),
              (-current..<(count - current)).contains(offset) else { return nil }
        return current + offset
    }
}
