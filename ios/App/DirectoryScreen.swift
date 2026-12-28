import MapKit
import SwiftUI
import SwimCore

struct DirectoryScreen: View {
    private enum Sheet: String, Identifiable {
        case filters, plan, report
        var id: String { rawValue }
    }

    @Environment(SwimState.self) private var state
    @Environment(SwimLocation.self) private var location
    @Environment(\.colorScheme) private var scheme
    @State private var filters: DirectoryFilters
    @State private var sort: DirectorySort = .availability
    @State private var results = [DirectoryResult]()
    @State private var loaded = false
    @State private var didRequestNearby = false
    @State private var map = false
    @State private var selectedPinID: String?
    @State private var sheet: Sheet?
    @State private var collapsedFavorites = false
    @State private var recovery: DirectoryRecovery?
    @State private var showingUnconfirmed = false
    @State private var reportMunicipality = ""
    private let title: String?
    private let planScope: DirectoryFilters
    private let longCourse: Bool

    init(title: String? = nil, scope: DirectoryFilters = .init(), longCourse: Bool = false,
         startingMap: Bool = false, startingPlanner: Bool = false) {
        self.title = title
        self.planScope = scope
        self.longCourse = longCourse
        _filters = State(initialValue: scope)
        _map = State(initialValue: startingMap)
        _sheet = State(initialValue: startingPlanner ? .plan : nil)
    }

    private struct SearchRequest: Hashable {
        let revision: Int
        let ratings: Int
        let minute: SwimTime
        let filters: DirectoryFilters
        let sort: DirectorySort
        let point: Point?
        let online: Bool
    }

    private var request: SearchRequest {
        SearchRequest(revision: state.revision, ratings: sort == .popular ? state.ratingsRevision : 0,
                      minute: SwimTime(state.now), filters: filters, sort: sort, point: location.point, online: state.online)
    }

    var body: some View {
        let t = state.copy
        let request = request
        VStack(spacing: 0) {
            controls
            if !state.online && state.catalogue != nil {
                Label(t("offline"), systemImage: "wifi.slash")
                    .font(.footnote.weight(.medium))
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal)
                    .padding(.vertical, 8)
                    .background(.regularMaterial)
            }
            if location.failed {
                Text(t("locationFailed")).font(.footnote).foregroundStyle(.secondary)
                    .padding(8)
            }
            if map { mapResults } else { listResults }
        }
        .background(state.palette(scheme).background)
        .navigationTitle(title ?? "Voltura Swim")
        .searchable(text: $filters.query, placement: .navigationBarDrawer(displayMode: .always), prompt: Text(t("search")))
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    Picker(t("sort"), selection: $sort) {
                        ForEach(DirectorySort.allCases, id: \.self) { Text(t($0.rawValue)).tag($0) }
                    }
                    Button(t("reportMissing"), systemImage: "exclamationmark.bubble") {
                        reportMunicipality = ""
                        sheet = .report
                    }
                } label: {
                    Label(t("moreResultOptions"), systemImage: "ellipsis.circle")
                }
            }
        }
        .sheet(item: $sheet) { sheet in
            switch sheet {
            case .filters:
                FiltersScreen(initial: filters, defaults: planScope) {
                    didRequestNearby = false
                    filters = $0
                    if location.failed && location.point == nil { resetDistanceFilters() }
                }
            case .plan:
                PlannerScreen(plan: filters.plan) {
                    filters.plan = $0
                    if $0 != nil { filters.opening = .any }
                }
            case .report:
                ReportScreen(report: .init(type: .missing, municipality: reportMunicipality))
            }
        }
        .onChange(of: request.minute.date, initial: true) {
            if let plan = filters.plan, plan.active(at: state.now) == nil { filters.plan = nil }
        }
        .onChange(of: location.point) {
            if location.point == nil {
                resetDistanceFilters()
            } else if didRequestNearby {
                didRequestNearby = false
                filters.radius = filters.radius ?? 25
                sort = .nearest
            }
        }
        .onChange(of: location.failed) {
            if location.failed && location.point == nil { resetDistanceFilters() }
        }
        .onChange(of: sort) {
            didRequestNearby = false
            if (sort == .nearest || sort == .nearestOpen) && location.point == nil {
                location.request()
                if location.failed { resetDistanceFilters() }
            }
        }
        .task(id: request) { await search(request) }
    }

    private func resetDistanceFilters() {
        didRequestNearby = false
        filters.radius = nil
        if sort == .nearest || sort == .nearestOpen { sort = .availability }
    }

    private var controls: some View {
        let t = state.copy
        return ScrollView(.horizontal) {
            HStack(spacing: 8) {
                Button(t("filters"), systemImage: "line.3.horizontal.decrease") { sheet = .filters }
                Button(t("plan"), systemImage: filters.plan == nil ? "calendar" : "calendar.badge.checkmark") { sheet = .plan }
                Button(t("nearMe"), systemImage: filters.radius == nil ? "location" : "location.fill") {
                    location.request()
                    didRequestNearby = location.loading && location.point == nil
                    if location.point != nil {
                        filters.radius = filters.radius ?? 25
                        sort = .nearest
                    }
                }
                Button(t(map ? "list" : "map"), systemImage: map ? "list.bullet" : "map") { map.toggle() }
                if filters.radius != nil {
                    Button(t("remove", ["filter": t("nearMe")]), systemImage: "xmark.circle") {
                        didRequestNearby = false
                        filters.radius = nil
                    }
                }
            }
            .font(.subheadline.weight(.semibold))
            .buttonStyle(.bordered)
            .padding(.horizontal)
            .padding(.vertical, 8)
        }
        .scrollIndicators(.hidden)
    }

    private var listResults: some View {
        let t = state.copy
        let palette = state.palette(scheme)
        let favorites = title == nil ? state.favoriteIDs.compactMap { state.facilitiesByID[$0] } : []
        let rows = DirectoryRows(results, favorites: Set(favorites.map(\.id)), collapsed: collapsedFavorites, planning: filters.plan != nil)
        return List {
            if !favorites.isEmpty {
                SwiftUI.Section {
                    if !collapsedFavorites {
                        ForEach(favorites) { facility in
                            if let match = rows.pinned[facility.id] {
                                DirectoryRow(result: match)
                                    .listRowBackground(palette.surface)
                            } else {
                                NavigationLink(value: FacilityRoute(id: facility.id, swedish: t.localeID == "sv")) {
                                    Label(facility.name, systemImage: "heart.fill")
                                }
                                .listRowBackground(palette.surface)
                            }
                        }
                    }
                } header: {
                    Button { collapsedFavorites.toggle() } label: {
                        Label(t("favorites"), systemImage: collapsedFavorites ? "chevron.right" : "chevron.down")
                    }
                    .buttonStyle(.plain)
                }
            }
            if state.catalogue == nil {
                if state.refreshing || !loaded {
                    ProgressView(t("loading"))
                } else {
                    ContentUnavailableView {
                        Label(t("failed"), systemImage: "exclamationmark.icloud")
                    } actions: {
                        Button(t("retry")) { Task { await state.refresh() } }.buttonStyle(.bordered)
                    }
                }
            } else if results.isEmpty {
                ContentUnavailableView {
                    Label(t("noResults"), systemImage: "magnifyingglass")
                } actions: {
                    recoveryAction
                }
                if showingUnconfirmed, case .unconfirmed(let candidates) = recovery {
                    ForEach(candidates) { DirectoryRow(result: $0).listRowBackground(palette.surface) }
                }
            } else if !rows.results.isEmpty {
                SwiftUI.Section(t(rows.results.count == 1 ? "oneResult" : "results", ["count": t.number(rows.results.count)])) {
                    ForEach(rows.results) { result in
                        DirectoryRow(result: result)
                            .listRowBackground(palette.surface)
                    }
                }
            }
            if let timestamp = state.catalogue.flatMap({ catalogueTimestamp($0.generatedAt) }) {
                Text(t("updated", ["date": t.date(timestamp)]))
                    .font(.caption).foregroundStyle(.secondary)
                    .listRowBackground(Color.clear)
            }
        }
        .listStyle(.insetGrouped)
        .swimListBackground(palette)
        .refreshable { await state.refresh() }
    }

    private func pinLink(_ pin: SwimMapPin) -> some View {
        NavigationLink(value: pin.route) {
            Label(pin.title, systemImage: "mappin.circle.fill")
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding()
        }
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16))
    }

    private var mapResults: some View {
        let t = state.copy
        let pins = results.flatMap { result in
            result.sections.compactMap { section -> SwimMapPin? in
                guard let point = section.location else { return nil }
                return SwimMapPin(id: section.id, title: section.displayName, point: point,
                                  open: result.sectionStatuses[section.id]?.kind == .open,
                                  route: result.route(area: section.id, swedish: t.localeID == "sv"))
            }
        }
        return Group {
            if pins.isEmpty {
                ContentUnavailableView(t("mapNoPins"), systemImage: "mappin.slash")
            } else {
                PoolMap(pins: pins, userPoint: location.point) { selectedPinID = $0.id }
                    .accessibilityLabel(t("mapLabel"))
                    .safeAreaInset(edge: .bottom) {
                        let choices = SwimMapPin.choices(id: selectedPinID, in: pins)
                        if choices.count == 1, let pin = choices.first {
                            pinLink(pin).padding()
                        } else if choices.count > 1 {
                            ScrollView(.horizontal) {
                                HStack {
                                    ForEach(choices) { pin in pinLink(pin) }
                                }
                                .padding()
                            }
                            .fixedSize(horizontal: false, vertical: true)
                        }
                    }
            }
        }
    }

    private func search(_ request: SearchRequest) async {
        guard let catalogue = state.catalogue, let geography = state.geography else {
            loaded = true
            return
        }
        if !request.filters.query.isEmpty {
            do { try await Task.sleep(for: .milliseconds(130)) } catch { return }
        }
        let now = state.now
        let ratings = state.ratings
        let longCourse = longCourse
        let operation = Task.detached(priority: .userInitiated) {
            let include: (PoolSection) -> Bool = { section in
                !longCourse || section.pools.contains {
                    $0.restricted != true && $0.swimmingLength == 50
                        && ($0.kind == .lap || $0.name.localizedCaseInsensitiveContains("avsedd för motionssim"))
                }
            }
            let matching = SwimDirectory.search(catalogue.facilities, geography: geography, filters: request.filters,
                                                sort: request.sort, location: request.point, now: now,
                                                online: request.online, ratings: ratings, includeSection: include)
            let recovery = matching.isEmpty && !Task.isCancelled
                ? DirectoryRecovery.suggest(facilities: catalogue.facilities, geography: geography, filters: request.filters,
                                            point: request.point, now: now, online: request.online, includeSection: include) : nil
            return (matching, recovery)
        }
        let (matching, suggestion) = await withTaskCancellationHandler { await operation.value } onCancel: { operation.cancel() }
        if !Task.isCancelled {
            results = matching
            recovery = suggestion
            showingUnconfirmed = false
            loaded = true
        }
    }

    @ViewBuilder
    private var recoveryAction: some View {
        let t = state.copy
        switch recovery {
        case .time(let plan):
            Button(t("trySwimTime", ["day": plan.time.date, "time": SwimTime.timeString(plan.time.minute)])) {
                filters.opening = .any
                filters.plan = plan
            }
        case .radius(let radius):
            Button(t("widenSearchRadius", ["radius": state.distance(radius)])) { filters.radius = radius }
        case .unconfirmed:
            Button(t(showingUnconfirmed ? "close" : "reviewUnconfirmedHours")) { showingUnconfirmed.toggle() }
        case .coverage(_, let municipality):
            Button(t("reportMissing")) {
                reportMunicipality = state.geography?.municipalities.first { $0.code == municipality }?.name ?? ""
                sheet = .report
            }
        case .remove(let message, let suggestion):
            Button(t("remove", ["filter": t(message)])) { filters = suggestion }
        default:
            Button(t("editFilters")) { sheet = .filters }
        }
    }
}

private struct DirectoryRow: View {
    @Environment(SwimState.self) private var state
    let result: DirectoryResult

    var body: some View {
        let t = state.copy
        HStack(spacing: 12) {
            NavigationLink(value: result.route(swedish: t.localeID == "sv")) {
                VStack(alignment: .leading, spacing: 5) {
                    Text(result.facility.name).font(.headline)
                    Text(result.facility.municipality + " · " + result.facility.operatorName)
                        .font(.subheadline).foregroundStyle(.secondary)
                    if let plan = result.planned {
                        Text(t("plannedEntry") + " · " + SwimTime.timeString(plan.time.minute))
                            .font(.footnote.weight(.semibold))
                    } else {
                        StatusLabel(status: result.status)
                    }
                    if !state.preferences.compact {
                        HStack {
                            let lengths = Set(result.sections.flatMap(\.pools).filter { $0.restricted != true && $0.kind == .lap }
                                .compactMap(\.swimmingLength)).sorted()
                            if !lengths.isEmpty {
                                Label(lengths.map(state.length).joined(separator: " · "), systemImage: "ruler")
                            }
                            if let distance = result.distance { Label(state.distance(distance), systemImage: "location") }
                            if let rating = state.ratings[result.id], rating.count > 0 {
                                Label(t.number(rating.average), systemImage: "star.fill")
                            }
                        }
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    }
                }
                .padding(.vertical, state.preferences.compact ? 1 : 7)
            }
            Button { state.saveFavorite(result.id) } label: {
                Image(systemName: state.favoriteIDs.contains(result.id) ? "heart.fill" : "heart")
                    .frame(minWidth: 44, minHeight: 44)
            }
            .buttonStyle(.borderless)
            .accessibilityLabel(t(state.favoriteIDs.contains(result.id) ? "favoriteRemove" : "favoriteAdd"))
        }
    }
}

struct StatusLabel: View {
    @Environment(SwimState.self) private var state
    let status: Availability

    var body: some View {
        let icon = switch status.kind {
        case .open: "checkmark.circle"
        case .opens: "clock"
        case .booking: "calendar"
        case .closed: "xmark.circle"
        case .unconfirmed: "questionmark.circle"
        }
        Label(state.status(status), systemImage: icon)
            .font(.footnote.weight(.semibold))
            .foregroundStyle(status.kind == .open ? Color.primary : Color.secondary)
    }
}

struct FavoritesScreen: View {
    @Environment(SwimState.self) private var state
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let t = state.copy
        let palette = state.palette(scheme)
        List {
            if state.favoriteIDs.isEmpty {
                ContentUnavailableView(t("favorites"), systemImage: "heart", description: Text(t("savedEmpty")))
            }
            ForEach(state.favoriteIDs, id: \.self) { id in
                if let pool = state.facilitiesByID[id] {
                    NavigationLink(value: FacilityRoute(id: id, swedish: t.localeID == "sv")) {
                        VStack(alignment: .leading) {
                            Text(pool.name)
                            Text(pool.municipality).font(.subheadline).foregroundStyle(.secondary)
                        }
                    }
                    .listRowBackground(palette.surface)
                } else {
                    Text(t("unknownFacility")).listRowBackground(palette.surface)
                }
            }
            .onMove { from, to in state.favoriteIDs.move(fromOffsets: from, toOffset: to) }
            .onDelete { state.favoriteIDs.remove(atOffsets: $0) }
        }
        .swimListBackground(palette)
        .navigationTitle(t("favorites"))
        .toolbar { EditButton() }
    }
}
