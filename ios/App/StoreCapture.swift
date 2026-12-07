#if DEBUG && targetEnvironment(simulator)
import Foundation
import SwimCore

// The capture command uses a disposable simulator and this debug-only entry point.
@MainActor
struct StoreCapture {
    enum Scene: String, Hashable {
        case directory, map, hours, planner, favorites

        var filters: DirectoryFilters {
            var value = DirectoryFilters()
            if self == .map { value.municipality = "0180" }
            if self == .directory { value.query = "Stockholm" }
            return value
        }
    }

    static let poolID = "eriksdalsbadet"
    static let sampleFavorites = [poolID, "vastertorps-simhall", "medley-balsta-simhall"]
    let scene: Scene
    let locale: String
    let video: Bool

    static var configuration: Self? {
        let env = ProcessInfo.processInfo.environment
        guard let value = env["SWIM_STORE_SCENE"], let locale = env["SWIM_STORE_LOCALE"],
              ["sv", "en"].contains(locale) else { return nil }
        if value == "video" { return Self(scene: .directory, locale: locale, video: true) }
        return Scene(rawValue: value).map { Self(scene: $0, locale: locale, video: false) }
    }

    static func makeState(dataRoot: URL?) -> SwimState {
        guard let config = configuration, let defaults = UserDefaults(suiteName: "se.voltura.swim.store-capture") else {
            return SwimState(dataRoot: dataRoot)
        }
        var preferences = SwimPreferences()
        preferences.language = config.locale
        preferences.tourSeen = true
        preferences.colorMode = "light"
        defaults.set(try? JSONEncoder().encode(preferences), forKey: "swim-preferences")
        defaults.removeObject(forKey: "swim-favorites")
        return SwimState(defaults: defaults)
    }

    func run(using state: SwimState, show: (Scene) -> Void) async {
        let directory = URL.cachesDirectory.appendingPathComponent("VolturaSwimStoreCapture", isDirectory: true)
        do {
            try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
            let deadline = Date().addingTimeInterval(24)
            while (!state.online || state.facilitiesByID[Self.poolID] == nil) && Date() < deadline {
                try await Task.sleep(for: .milliseconds(200))
            }
            guard state.online, state.facilitiesByID[Self.poolID] != nil else {
                try mark("error", "The live catalogue or Eriksdalsbadet did not load.", in: directory)
                return
            }
            show(scene)
            try await Task.sleep(for: .seconds(2))
            try mark("ready", state.release ?? "catalogue loaded", in: directory)
            guard video else { return }
            let trigger = directory.appendingPathComponent("start-video")
            let triggerDeadline = Date().addingTimeInterval(30)
            while !FileManager.default.fileExists(atPath: trigger.path) && Date() < triggerDeadline {
                try await Task.sleep(for: .milliseconds(100))
            }
            guard FileManager.default.fileExists(atPath: trigger.path) else {
                try mark("error", "The video recorder did not start.", in: directory)
                return
            }
            try await Task.sleep(for: .seconds(5))
            show(.map)
            try await Task.sleep(for: .seconds(5))
            show(.hours)
            try await Task.sleep(for: .seconds(6))
            show(.planner)
            try await Task.sleep(for: .seconds(4))
            show(.favorites)
            try await Task.sleep(for: .seconds(5))
            try mark("finished", "", in: directory)
        } catch is CancellationError {
            return
        } catch {
            try? mark("error", error.localizedDescription, in: directory)
        }
    }

    private func mark(_ file: String, _ contents: String, in directory: URL) throws {
        try Data(contents.utf8).write(to: directory.appendingPathComponent(file), options: .atomic)
    }
}
#endif
