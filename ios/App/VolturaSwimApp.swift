import SwiftUI
import SwimCore

@main
@MainActor
struct VolturaSwimApp: App {
    @State private var state: SwimState
    @State private var location = SwimLocation()

    init() {
        #if DEBUG && targetEnvironment(simulator)
        _state = State(initialValue: StoreCapture.makeState(dataRoot: Self.dataRoot))
        #else
        _state = State(initialValue: SwimState(dataRoot: Self.dataRoot))
        #endif
    }

    private static var dataRoot: URL? {
        #if SWIM_STAGING
        return URL(string: "https://voltura.se/swim/staging/")
        #elseif DEBUG
        let value = ProcessInfo.processInfo.environment["SWIM_DATA_ROOT"]
        return value.flatMap(operatorURL)
        #else
        return nil
        #endif
    }

    var body: some Scene {
        WindowGroup {
            SwimRoot()
                .environment(state)
                .environment(location)
                .environment(\.locale, state.copy.locale)
                .preferredColorScheme(state.schemeOverride)
        }
    }
}

private struct SwimRoot: View {
    private enum Tab: Hashable { case explore, favorites, browse, settings }
    @Environment(SwimState.self) private var state
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.colorScheme) private var colorScheme
    @State private var selected: Tab = .explore
    @State private var explorePath = [FacilityRoute]()
    @State private var routeWaiting: FacilityRoute?
    @State private var showTour = false
    #if DEBUG && targetEnvironment(simulator)
    @State private var captureScene: StoreCapture.Scene?
    #endif

    var body: some View {
        TabView(selection: $selected) {
            NavigationStack(path: $explorePath) {
                exploreDirectory
                    .facilityDestination()
            }
            .tabItem { Label(state.copy("explore"), systemImage: "figure.pool.swim") }
            .tag(Tab.explore)

            NavigationStack {
                FavoritesScreen()
                    .facilityDestination()
            }
            .tabItem { Label(state.copy("favorites"), systemImage: "heart") }
            .tag(Tab.favorites)

            NavigationStack {
                CoverageScreen()
                    .facilityDestination()
            }
            .tabItem { Label(state.copy("browseCounties"), systemImage: "map") }
            .tag(Tab.browse)

            NavigationStack {
                SettingsScreen { showTour = true }
            }
            .tabItem { Label(state.copy("settings"), systemImage: "gearshape") }
            .tag(Tab.settings)
        }
        .tint(state.palette(colorScheme).accent)
        .sheet(isPresented: $showTour, onDismiss: { state.preferences.tourSeen = true }) { SwimTour() }
        .task(id: scenePhase) {
            guard scenePhase == .active else { return }
            await state.start()
            if !state.preferences.tourSeen && routeWaiting == nil && explorePath.isEmpty { showTour = true }
            await state.refresh()
            #if DEBUG && targetEnvironment(simulator)
            if let capture = StoreCapture.configuration {
                await capture.run(using: state) { scene in
                    captureScene = scene
                    if scene == .favorites {
                        state.favoriteIDs = StoreCapture.sampleFavorites.filter { state.facilitiesByID[$0] != nil }
                        selected = .favorites
                    } else {
                        selected = .explore
                    }
                    explorePath = scene == .hours
                        ? [FacilityRoute(id: StoreCapture.poolID, swedish: state.copy.localeID == "sv")] : []
                }
                return
            }
            #endif
            var elapsed = 0
            while !Task.isCancelled {
                do { try await Task.sleep(for: .seconds(30)) } catch { return }
                state.tick()
                elapsed += 30
                if elapsed >= 300 {
                    await state.refresh()
                    elapsed = 0
                }
            }
        }
        .task(id: state.copy.localeID) { await state.refreshTranslations() }
        .onOpenURL { url in
            guard let route = FacilityRoute(url: url) else { return }
            showTour = false
            if state.catalogue == nil { routeWaiting = route }
            else { open(route) }
        }
        .onChange(of: state.revision) {
            if let route = routeWaiting {
                routeWaiting = nil
                open(route)
            }
        }
    }

    @ViewBuilder
    private var exploreDirectory: some View {
        #if DEBUG && targetEnvironment(simulator)
        if let captureScene {
            DirectoryScreen(scope: captureScene.filters, startingMap: captureScene == .map,
                            startingPlanner: captureScene == .planner)
                .id(captureScene)
        } else {
            DirectoryScreen()
        }
        #else
        DirectoryScreen()
        #endif
    }

    private func open(_ route: FacilityRoute) {
        selected = .explore
        explorePath = [route]
        if state.facilitiesByID[route.id] == nil { Task { await state.refresh() } }
    }
}

extension View {
    func facilityDestination() -> some View {
        navigationDestination(for: FacilityRoute.self) { route in FacilityScreen(route: route) }
    }

    func swimListBackground(_ palette: SwimPalette) -> some View {
        scrollContentBackground(.hidden).background(palette.background)
    }
}

private struct SettingsScreen: View {
    @Environment(SwimState.self) private var state
    @Environment(\.colorScheme) private var scheme
    let replay: () -> Void

    var body: some View {
        @Bindable var state = state
        let t = state.copy
        Form {
            Section(t("language")) {
                Picker(t("language"), selection: $state.preferences.language) {
                    Text(t("automatic")).tag("auto")
                    ForEach(state.content.languages.keys.sorted(), id: \.self) { id in
                        Text(state.content.languages[id] ?? id).tag(id)
                    }
                }
                Toggle(t("sourceOriginal"), isOn: $state.preferences.sourceOriginal)
            }
            Section(t("appearance")) {
                Picker(t("appearance"), selection: $state.preferences.colorMode) {
                    ForEach(["system", "light", "dark"], id: \.self) { Text(t($0)).tag($0) }
                }
                Picker(t("theme"), selection: $state.preferences.theme) {
                    ForEach(state.content.themeIds, id: \.self) { theme in
                        Label {
                            Text(t(theme))
                        } icon: {
                            Circle().fill(state.palette(scheme, theme: theme).accent).frame(width: 14, height: 14)
                        }
                        .tag(theme)
                    }
                }
                Toggle(t("compactList"), isOn: $state.preferences.compact)
                Picker(t("distanceUnits"), selection: $state.preferences.imperial) {
                    Text(t("metric")).tag(false)
                    Text(t("imperial")).tag(true)
                }
                Picker(t("travelMode"), selection: $state.preferences.travelMode) {
                    Text(t("routeDefault")).tag(nil as TravelMode?)
                    ForEach(TravelMode.allCases.filter { $0 != .routeDefault }, id: \.self) { mode in
                        Text(t(mode.rawValue)).tag(Optional(mode))
                    }
                }
            }
            Section {
                Button(t("tourReplay"), systemImage: "sparkles", action: replay)
                Link(t("privacy"), destination: Self.page("privacy", locale: t.localeID))
                Link(t("support"), destination: Self.page("support", locale: t.localeID))
                Link("Voltura.se", destination: URL(string: "https://voltura.se/")!)
            }
        }
        .swimListBackground(state.palette(scheme))
        .navigationTitle(t("settings"))
    }

    private static func page(_ path: String, locale: String) -> URL {
        URL(string: "https://swim.voltura.se/ios/\(locale == "sv" ? "sv/" : "")\(path)/")!
    }
}

private struct SwimTour: View {
    @Environment(SwimState.self) private var state
    @Environment(\.dismiss) private var dismiss
    @State private var step = 0
    private let pages = ["settings", "filters", "map", "details", "rating", "favorite", "reorder"]
    private let symbols = ["gearshape", "line.3.horizontal.decrease.circle", "map", "info.circle", "star", "heart", "arrow.up.arrow.down"]

    var body: some View {
        let t = state.copy
        NavigationStack {
            TabView(selection: $step) {
                tourCard(title: t("tourWelcome"), text: t("tourInvitation"), symbol: "figure.pool.swim").tag(0)
                ForEach(pages.indices, id: \.self) { index in
                    tourCard(title: t("tour-\(pages[index])-title"), text: t("tour-\(pages[index])-body"), symbol: symbols[index]).tag(index + 1)
                }
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .safeAreaInset(edge: .bottom) {
                VStack {
                    ProgressView(value: Double(step + 1), total: Double(pages.count + 1))
                    Button(step == 0 ? t("tourStart") : step == pages.count ? t("tourFinish") : t("next")) {
                        if step == pages.count { dismiss() }
                        else { withAnimation(.easeInOut(duration: 0.22)) { step += 1 } }
                    }
                    .buttonStyle(.borderedProminent)
                }
                .padding()
                .background(.regularMaterial)
            }
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button(t("tourSkip")) { dismiss() } } }
        }
    }

    private func tourCard(title: String, text: String, symbol: String) -> some View {
        ScrollView {
            VStack(spacing: 20) {
                Image(systemName: symbol).font(.system(size: 58, weight: .light)).foregroundStyle(.tint).accessibilityHidden(true)
                Text(title).font(.largeTitle.bold()).accessibilityAddTraits(.isHeader)
                Text(text).font(.title3).foregroundStyle(.secondary)
            }
            .multilineTextAlignment(.center)
            .frame(maxWidth: .infinity)
            .padding(32)
        }
    }
}
