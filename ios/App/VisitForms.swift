import SwimCore
import SwiftUI

struct FiltersScreen: View {
    @Environment(SwimState.self) private var state
    @Environment(SwimLocation.self) private var location
    @Environment(\.dismiss) private var dismiss
    @State private var draft: DirectoryFilters
    let defaults: DirectoryFilters
    let apply: (DirectoryFilters) -> Void

    init(initial: DirectoryFilters, defaults: DirectoryFilters, apply: @escaping (DirectoryFilters) -> Void) {
        _draft = State(initialValue: initial)
        self.defaults = defaults
        self.apply = apply
    }

    var body: some View {
        let t = state.copy
        let sections = state.catalogue?.facilities.flatMap(\.sections) ?? []
        let lengths = Set(sections.flatMap(\.pools).compactMap(\.swimmingLength)).sorted()
        let operators = Set(state.catalogue?.facilities.map(\.operatorName) ?? []).sorted()
        NavigationStack {
            Form {
                Section(t("openingFilter")) {
                    Picker(t("openingFilter"), selection: $draft.opening) {
                        ForEach(DirectoryFilters.Opening.allCases, id: \.self) { opening in
                            Text(openingLabel(opening)).tag(opening)
                        }
                    }
                    .disabled(draft.plan != nil)
                    Picker(t("environment"), selection: $draft.environment) {
                        Text(t("any")).tag(nil as PoolEnvironment?)
                        ForEach([PoolEnvironment.indoor, .outdoor], id: \.self) { Text(t($0.rawValue)).tag(Optional($0)) }
                    }
                    Toggle(t("spa"), isOn: $draft.spa)
                    Picker(t("swimAccess"), selection: $draft.access) {
                        ForEach(DirectoryFilters.Access.allCases, id: \.self) { Text(t($0.rawValue)).tag($0) }
                    }
                    Picker(t("swimBooking"), selection: $draft.booking) {
                        ForEach(DirectoryFilters.Booking.allCases, id: \.self) { Text(t($0.rawValue)).tag($0) }
                    }
                }
                Section(t("pools")) {
                    Picker(t("length"), selection: $draft.length) {
                        Text(t("any")).tag(nil as Double?)
                        ForEach(lengths, id: \.self) { Text(state.length($0)).tag(Optional($0)) }
                    }
                    Picker(t("temperature"), selection: $draft.temperature) {
                        Text(t("any")).tag(nil as Double?)
                        ForEach([27.0, 28, 29, 30, 32], id: \.self) { Text("≥ " + state.temperature($0)).tag(Optional($0)) }
                    }
                    Picker(t("operator"), selection: $draft.operatorName) {
                        Text(t("allOperators")).tag("")
                        ForEach(operators, id: \.self) { Text($0).tag($0) }
                    }
                }
                Section(t("location")) {
                    Picker(t("county"), selection: $draft.county) {
                        Text(t("allCounties")).tag("")
                        ForEach(state.geography?.counties ?? []) { Text($0.name).tag($0.code) }
                    }
                    .onChange(of: draft.county) { if !draft.municipality.hasPrefix(draft.county) { draft.municipality = "" } }
                    Picker(t("municipality"), selection: $draft.municipality) {
                        Text(t("allMunicipalities")).tag("")
                        ForEach(state.geography?.municipalities.filter { $0.code.hasPrefix(draft.county) } ?? []) { Text($0.name).tag($0.code) }
                    }
                    Picker(t("radius"), selection: $draft.radius) {
                        Text(t("any")).tag(nil as Double?)
                        ForEach(SwimDirectory.radii, id: \.self) { Text(state.distance($0)).tag(Optional($0)) }
                    }
                    if draft.radius != nil {
                        Button(t("nearMe"), systemImage: "location") { location.request() }
                        if location.loading { ProgressView(t("locating")) }
                        if location.failed { Text(t("locationFailed")).foregroundStyle(.secondary) }
                    }
                }
                Section(t("amenity")) {
                    ForEach(AmenityKey.allCases, id: \.self) { amenity in
                        Toggle(t(amenity.rawValue), isOn: Binding(
                            get: { draft.amenities.contains(amenity) },
                            set: { if $0 { draft.amenities.insert(amenity) } else { draft.amenities.remove(amenity) } }
                        ))
                    }
                }
                Button(t("clear"), role: .destructive) { draft = defaults }
            }
            .navigationTitle(t("filters"))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button(t("close")) { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button(t("done")) {
                        if draft.radius != nil && location.point == nil { location.request() }
                        if let plan = draft.plan {
                            draft.plan = SwimPlan(time: plan.time, duration: plan.duration, length: draft.length, temperature: draft.temperature)
                        }
                        apply(draft)
                        dismiss()
                    }
                }
            }
        }
    }

    private func openingLabel(_ opening: DirectoryFilters.Opening) -> String {
        if opening == .any { return state.copy("bothOpenAndClosed") }
        if opening == .now { return state.copy("openNow") }
        return state.copy("openingWithin", ["duration": DateComponentsFormatter.localizedString(
            from: DateComponents(minute: opening.rawValue), unitsStyle: .short) ?? "\(opening.rawValue) min"])
    }
}

struct PlannerScreen: View {
    @Environment(SwimState.self) private var state
    @Environment(\.dismiss) private var dismiss
    @State private var date: Date
    @State private var duration: Int?
    private let plan: SwimPlan?
    let apply: (SwimPlan?) -> Void

    init(plan: SwimPlan?, apply: @escaping (SwimPlan?) -> Void) {
        self.plan = plan
        self.apply = apply
        let initial = plan.flatMap { value -> Date? in
            let parts = value.time.date.split(separator: "-").compactMap { Int($0) }
            guard parts.count == 3 else { return nil }
            return SwimTime.stockholm.date(from: DateComponents(year: parts[0], month: parts[1], day: parts[2],
                                                               hour: value.time.minute / 60, minute: value.time.minute % 60))
        }
        _date = State(initialValue: initial ?? Date())
        _duration = State(initialValue: plan?.duration)
    }

    var body: some View {
        let t = state.copy
        let calendar = SwimTime.stockholm
        let start = calendar.startOfDay(for: state.now)
        let end = calendar.date(byAdding: .day, value: SwimTime.planningDays - 1, to: start) ?? start
        NavigationStack {
            Form {
                Section {
                    DatePicker(t("date"), selection: $date, in: start...max(end, date), displayedComponents: .date)
                    DatePicker(t("arrival"), selection: $date, displayedComponents: .hourAndMinute)
                    Picker(t("timeToSwim"), selection: $duration) {
                        Text(t("any")).tag(nil as Int?)
                        ForEach(SwimTime.durations, id: \.self) { Text(t.number($0) + " min").tag(Optional($0)) }
                    }
                } footer: {
                    Text(t("planIntro"))
                }
                if plan != nil {
                    Button(t("remove", ["filter": t("plan")]), role: .destructive) {
                        apply(nil)
                        dismiss()
                    }
                }
            }
            .environment(\.calendar, calendar)
            .environment(\.timeZone, SwimTime.stockholmZone)
            .navigationTitle(t("plan"))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button(t("close")) { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button(t("done")) {
                        apply(SwimPlan(time: SwimTime(date), duration: duration, length: plan?.length, temperature: plan?.temperature))
                        dismiss()
                    }
                }
            }
        }
    }
}

struct ReportScreen: View {
    @Environment(SwimState.self) private var state
    @Environment(\.dismiss) private var dismiss
    @State private var draft: PoolReportDraft
    @State private var response: String?
    @State private var discard = false

    init(report: PoolReport) { _draft = State(initialValue: PoolReportDraft(report)) }

    var body: some View {
        let t = state.copy
        let report = draft.report
        let correction = report.type == .correction
        NavigationStack {
            Form {
                Group {
                    TextField(t("reportName"), text: $draft.report.name)
                    Picker(t("municipality"), selection: $draft.report.municipality) {
                        Text(t("reportChooseMunicipality")).tag("")
                        ForEach(state.geography?.municipalities ?? []) { Text($0.name).tag($0.name) }
                    }
                }
                .disabled(correction || !draft.editable)
                TextField(t(correction ? "reportCorrectionSource" : "reportWebsite"), text: $draft.report.website)
                    .keyboardType(.URL).textInputAutocapitalization(.never).autocorrectionDisabled()
                    .disabled(!draft.editable)
                if !report.validWebsite {
                    Label("https://example.org/…", systemImage: "exclamationmark.triangle")
                        .font(.footnote).foregroundStyle(.secondary)
                }
                TextField(t(correction ? "reportCorrectionDetails" : "reportDetails"), text: $draft.report.details, axis: .vertical)
                    .lineLimit(4...8)
                    .disabled(!draft.editable)
                if correction {
                    Text(t("reportCharactersLeft", ["remaining": t.number(report.remainingCharacters), "limit": t.number(1000)]))
                        .font(.caption).foregroundStyle(.secondary)
                }
                if let response { Text(response).accessibilityAddTraits(.updatesFrequently) }
                Button(draft.sending ? t("reportSending") : t(correction ? "reportSuggestionSend" : "reportSend")) {
                    guard let submission = draft.beginSubmission() else { return }
                    response = nil
                    Task { await send(submission) }
                }
                .disabled(!draft.editable || !report.valid)
            }
            .navigationTitle(t(correction ? "reportCorrection" : "reportMissing"))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button(t(draft.sent ? "done" : "close")) {
                        if draft.hasChanges { discard = true } else { dismiss() }
                    }
                    .disabled(draft.sending)
                }
            }
            .confirmationDialog(t("reportDiscardTitle"), isPresented: $discard, titleVisibility: .visible) {
                Button(t("reportDiscard"), role: .destructive) { dismiss() }
                Button(t("reportKeepEditing"), role: .cancel) {}
            } message: { Text(t("reportDiscardBody")) }
            .interactiveDismissDisabled(draft.hasChanges || draft.sending)
        }
    }

    private func send(_ report: PoolReport) async {
        do {
            try await state.report(report)
            response = state.copy(report.type == .correction ? "reportSuggestionSent" : "reportSent")
            draft.finishSubmission(success: true)
            return
        } catch CatalogueError.httpStatus(429) {
            response = state.copy("reportRateLimit")
        } catch {
            response = state.copy("reportFailed")
        }
        draft.finishSubmission(success: false)
    }
}
