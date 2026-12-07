import SwiftUI
import SwimCore

struct CoverageScreen: View {
    private enum Route: Hashable {
        case area(String), municipality(String), pools(String, Bool), spa, longCourse, statistics
    }

    @Environment(SwimState.self) private var state
    @Environment(\.colorScheme) private var scheme
    @State private var byCount = false

    var body: some View {
        let t = state.copy
        List {
            Section {
                NavigationLink(value: Route.statistics) { Label(t("poolStatistics"), systemImage: "chart.bar.xaxis") }
                NavigationLink(value: Route.spa) { Label(t("spaGuide"), systemImage: "water.waves") }
                NavigationLink(value: Route.longCourse) { Label(t("longCourse"), systemImage: "ruler") }
            }
            Section(t("allCounties")) {
                ForEach(ordered(state.geography?.counties ?? [], county: true)) { county in
                    NavigationLink(value: Route.area(county.code)) {
                        LabeledContent(county.name, value: t.number(listings(county: county.code).count))
                    }
                }
            }
        }
        .swimListBackground(state.palette(scheme))
        .navigationTitle(t("browseCounties"))
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button(t(byCount ? "name" : "sortCount"), systemImage: "arrow.up.arrow.down") { byCount.toggle() }
            }
        }
        .navigationDestination(for: Route.self) { route in
            switch route {
            case .statistics:
                statistics
            case .area(let code):
                county(code)
            case .municipality(let code):
                municipality(code)
            case .pools(let code, let spa):
                DirectoryScreen(title: spa ? spaTitle(code) : state.geography?.countyName(code), scope: makeScope(county: code, spa: spa))
            case .spa:
                spaGuide
            case .longCourse:
                longCourseGuide
            }
        }
    }

    private func code(_ facility: Facility) -> String { state.geography?.municipalityCode(for: facility) ?? "" }

    private func listings(county: String = "", municipality: String = "", spa: Bool = false) -> [Facility] {
        (state.catalogue?.facilities ?? []).filter {
            (county.isEmpty || code($0).hasPrefix(county)) && (municipality.isEmpty || code($0) == municipality)
                && (!spa || $0.sections.contains { $0.spaSource != nil })
        }
    }

    private func ordered(_ areas: [Geography.Area], county: Bool) -> [Geography.Area] {
        let counts = Dictionary(grouping: state.catalogue?.facilities ?? []) {
            county ? String(code($0).prefix(2)) : code($0)
        }.mapValues(\.count)
        return areas.sorted {
            let a = counts[$0.code] ?? 0, b = counts[$1.code] ?? 0
            if byCount && a != b { return a > b }
            return $0.name.compare($1.name, locale: Locale(identifier: "sv")) == .orderedAscending
        }
    }

    private func makeScope(county: String = "", municipality: String = "", spa: Bool = false, length: Double? = nil) -> DirectoryFilters {
        var filters = DirectoryFilters()
        filters.county = county
        filters.municipality = municipality
        filters.spa = spa
        filters.length = length
        return filters
    }

    private func county(_ county: String) -> some View {
        let t = state.copy
        let name = state.geography?.countyName(county) ?? county
        let municipalities = state.geography?.municipalities.filter { $0.code.hasPrefix(county) } ?? []
        return List {
            Section {
                NavigationLink(value: Route.pools(county, false)) { Text(t("allPoolsInCounty", ["county": name])) }
                if !listings(county: county, spa: true).isEmpty {
                    NavigationLink(spaTitle(county), value: Route.pools(county, true))
                }
                if county == "01" { NavigationLink(t("longCourse"), value: Route.longCourse) }
            }
            ForEach(ordered(municipalities, county: false)) { area in
                NavigationLink(value: Route.municipality(area.code)) {
                    LabeledContent(area.name, value: t.number(listings(municipality: area.code).count))
                }
            }
        }
        .swimListBackground(state.palette(scheme))
        .navigationTitle(name)
    }

    private func municipality(_ code: String) -> some View {
        let t = state.copy
        let name = state.geography?.municipalities.first { $0.code == code }?.name ?? code
        let status = state.catalogue?.coverage?.first { $0.municipalityCode == code }
        return DirectoryScreen(title: name, scope: makeScope(municipality: code))
            .safeAreaInset(edge: .bottom) {
                if let status {
                    Menu {
                        if let reviewedAt = status.reviewedAt { Text(t("checked", ["date": reviewedAt])) }
                        ForEach(status.sources, id: \.self) { source in
                            if let url = operatorURL(source) { Link(url.host ?? source, destination: url) }
                        }
                    } label: {
                        Label(t(status.status), systemImage: "checklist")
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding()
                    }
                    .background(.regularMaterial)
                }
            }
    }

    private var statistics: some View {
        let t = state.copy
        let all = listings()
        let byMunicipality = Dictionary(grouping: all) { code($0) }.filter { !$0.key.isEmpty }
        let counties = Set(byMunicipality.keys.map { String($0.prefix(2)) })
        let municipalities = (state.geography?.municipalities ?? []).sorted {
            let first = byMunicipality[$0.code]?.count ?? 0
            let second = byMunicipality[$1.code]?.count ?? 0
            return first == second ? $0.name < $1.name : first > second
        }
        return List {
            Section(t("poolStatistics")) {
                LabeledContent(t("listedPools"), value: t.number(all.count))
                LabeledContent(t("countiesListed"), value: t.number(counties.count))
                LabeledContent(t("municipalitiesListed"), value: t.number(byMunicipality.count))
            }
            Section(t("mostListedPools")) {
                ForEach(Array(municipalities.filter { byMunicipality[$0.code] != nil }.prefix(20))) { area in
                    NavigationLink(value: Route.municipality(area.code)) {
                        LabeledContent(area.name, value: t.number(byMunicipality[area.code]?.count ?? 0))
                    }
                }
            }
        }
        .swimListBackground(state.palette(scheme))
        .navigationTitle(t("poolStatistics"))
    }

    private var spaGuide: some View {
        let t = state.copy
        return List {
            Section {
                Text(t("spaGuideIntro"))
                Text(t("spaGuideAdvice")).foregroundStyle(.secondary)
                NavigationLink(t("showAll"), value: Route.pools("", true))
            }
            Section(t("spaGuideCounties")) {
                ForEach(ordered(state.geography?.counties ?? [], county: true).filter { !listings(county: $0.code, spa: true).isEmpty }) { county in
                    NavigationLink(value: Route.pools(county.code, true)) {
                        LabeledContent(county.name, value: t.number(listings(county: county.code, spa: true).count))
                    }
                }
            }
        }
        .swimListBackground(state.palette(scheme))
        .navigationTitle(t("spaGuide"))
    }

    private var longCourseGuide: some View {
        let t = state.copy
        return DirectoryScreen(title: t("longCourse"), scope: makeScope(county: "01", length: 50), longCourse: true)
            .safeAreaInset(edge: .bottom) {
                DisclosureGroup(t("showMore")) {
                    VStack(alignment: .leading, spacing: 8) {
                        Text(t("longCourseIntro"))
                        if state.catalogue?.facilities.contains(where: {
                            $0.sections.contains { $0.id == "nalstabadet" && $0.pools.contains { $0.name.localizedCaseInsensitiveContains("året runt") || $0.name.localizedCaseInsensitiveContains("året-runt") } }
                        }) == true {
                            Text(t("longCourseCovered"))
                        }
                        Text(t("longCourseOutdoor"))
                    }
                    .font(.footnote)
                    .padding(.top, 6)
                }
                .padding()
                .background(.regularMaterial)
            }
    }

    private func spaTitle(_ code: String) -> String {
        state.content.spaCountyNames[state.copy.localeID]?[code] ?? state.copy("spaGuide")
    }
}
