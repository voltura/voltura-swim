import MapKit
import SwiftUI
import SwimCore

struct FacilityScreen: View {
    private enum Sheet: String, Identifiable {
        case correction, planner, directions, photos
        var id: String { rawValue }
    }

    @Environment(SwimState.self) private var state
    @Environment(\.colorScheme) private var scheme
    @State private var area: String?
    @State private var plan: SwimPlan?
    @State private var sheet: Sheet?
    @State private var selectedPhoto = ""
    let route: FacilityRoute

    init(route: FacilityRoute) {
        self.route = route
        _area = State(initialValue: route.area)
        _plan = State(initialValue: route.plan)
    }

    var body: some View {
        let t = state.copy
        if let facility = state.facilitiesByID[route.id] {
            let sections = area.flatMap { selected in facility.sections.first { $0.id == selected }.map { [$0] } } ?? facility.sections
            let photos = Photo.gallery(in: sections)
            let visit = FacilityVisit(facility: facility, sections: sections, plan: self.plan, now: state.now, online: state.online)
            let plan = visit.plan
            let activeDate = visit.activeDate
            let clock = visit.clock
            let share = FacilityRoute(id: facility.id, area: area, plan: plan, swedish: t.localeID == "sv")
            List {
                Section {
                    VStack(alignment: .leading, spacing: 8) {
                        Text(facility.name).font(.largeTitle.bold()).accessibilityAddTraits(.isHeader)
                        Text([facility.municipality, facility.operatorName, facility.hotel].compactMap { $0 }.joined(separator: " · "))
                            .foregroundStyle(.secondary)
                        if facility.upcoming != true { StatusLabel(status: visit.status) }
                        if facility.upcoming == true { Label(t("comingSoon"), systemImage: "calendar.badge.clock") }
                        if facility.sections.count > 1 {
                            Picker(t("section"), selection: $area) {
                                Text(t("all")).tag(nil as String?)
                                ForEach(facility.sections) { Text($0.displayName).tag(Optional($0.id)) }
                            }
                            .pickerStyle(.menu)
                        }
                    }
                    .padding(.vertical, 8)
                    Button(t("plan"), systemImage: "calendar") { sheet = .planner }
                    if sections.contains(where: { $0.address != nil || $0.location != nil }) {
                        Button(t("directions"), systemImage: "arrow.triangle.turn.up.right.diamond") { sheet = .directions }
                    }
                    if let plan {
                        Text(plan.time.date + " · " + SwimTime.timeString(plan.time.minute)).font(.subheadline.monospacedDigit())
                        if let duration = plan.duration {
                            LabeledContent(t("timeToSwim"), value: t.number(duration) + " min")
                        }
                        planSummary(facility: facility, sections: sections, plan: plan)
                    }
                }
                ForEach(sections) { section in
                    FacilityHours(section: section, clock: clock, activeDate: activeDate, planned: plan != nil)
                    FacilityFacts(section: section, clock: clock, activeDate: activeDate)
                }
                if let classes = facility.classes {
                    classSchedule(classes, upcoming: facility.remainingClasses(clock))
                }
                if let babysim = facility.babySwimming(on: activeDate),
                   let url = operatorURL(babysim.url) {
                    Section(t("babysim")) { Link(t("website"), destination: url) }
                }
                photoGallery(photos, venue: facility.name)
                RatingSection(facility: facility)
                surrounding(facility: facility, sections: sections)
                Section {
                    Button(t("reportCorrection"), systemImage: "exclamationmark.bubble") { sheet = .correction }
                }
            }
            .swimListBackground(state.palette(scheme))
            .navigationTitle(facility.name)
            .navigationBarTitleDisplayMode(.inline)
            .refreshable { await state.refresh() }
            .toolbar {
                ToolbarItemGroup(placement: .topBarTrailing) {
                    Button {
                        state.saveFavorite(facility.id)
                    } label: {
                        Label(t(state.favoriteIDs.contains(facility.id) ? "favoriteRemove" : "favoriteAdd"),
                              systemImage: state.favoriteIDs.contains(facility.id) ? "heart.fill" : "heart")
                    }
                    if let url = share.url { ShareLink(item: url) { Label(t("share"), systemImage: "square.and.arrow.up") } }
                }
            }
            .sheet(item: $sheet) { sheet in
                switch sheet {
                case .correction:
                    ReportScreen(report: .init(type: .correction, name: facility.name, municipality: facility.municipality))
                case .planner:
                    PlannerScreen(plan: plan) { self.plan = $0 }
                case .directions:
                    DirectionsScreen(sections: sections, mode: state.preferences.travelMode ?? .routeDefault)
                case .photos:
                    PhotoViewer(photos: photos, venue: facility.name, selection: $selectedPhoto)
                }
            }
        } else {
            ContentUnavailableView {
                Label(t("unknownFacility"), systemImage: "mappin.slash")
            } actions: {
                Button(t("retry")) { Task { await state.refresh() } }.buttonStyle(.bordered)
            }
        }
    }

    @ViewBuilder
    private func planSummary(facility: Facility, sections: [PoolSection], plan: SwimPlan) -> some View {
        let t = state.copy
        if let geography = state.geography {
            switch PlanAssessment.assess(plan, at: facility, sections: sections, geography: geography,
                                         now: state.now, online: state.online) {
            case .matches(let result):
                ForEach(result.sections) { section in
                    if let match = result.planMatches[section.id] {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(section.displayName).font(.headline)
                            Text(t("swimmingSession") + " · " + match.window.range)
                            Text(state.source(match.hours.label, reviewedOnly: true)).foregroundStyle(.secondary)
                            if let entry = match.window.lastEntry {
                                Text(t("lastEntryAt", ["time": SwimTime.timeString(entry)]))
                            }
                            ForEach(Array(match.lanes.enumerated()), id: \.offset) { _, lanes in
                                let count = t("publicLanes", ["count": t.number(lanes.count)])
                                Text(lanes.length.map { state.length($0) + " · " + count } ?? count)
                            }
                        }
                        .font(.subheadline)
                    }
                }
            case .booking: Text(t("bookingRequired")).foregroundStyle(.secondary)
            case .unconfirmed: Text(t("unconfirmed")).foregroundStyle(.secondary)
            case .noMatchingPool: Text(t("timetableNoMatch")).foregroundStyle(.secondary)
            case .unavailable: Text(t("swimPlanUnavailable")).foregroundStyle(.secondary)
            }
        }
    }

    @ViewBuilder
    private func classSchedule(_ classes: SwimClasses, upcoming: [SwimClasses.Session]?) -> some View {
        let t = state.copy
        Section(t("todayClasses")) {
            if let upcoming {
                if upcoming.isEmpty { Text(t("noClassesToday")) }
                ForEach(upcoming, id: \.self) { session in
                    LabeledContent(state.source(session.name),
                                   value: SwimTime.timeString(session.start) + "–" + SwimTime.timeString(session.end))
                }
            } else {
                Text(t("classesUnconfirmed")).foregroundStyle(.secondary)
            }
            if let url = operatorURL(classes.source.url) { Link(t("viewClassSchedule"), destination: url) }
        }
    }

    @ViewBuilder
    private func photoGallery(_ photos: [Photo], venue: String) -> some View {
        let t = state.copy
        if !photos.isEmpty {
            Section(t("photos")) {
                ScrollView(.horizontal) {
                    HStack(alignment: .top, spacing: 12) {
                        ForEach(Array(photos.enumerated()), id: \.element.galleryID) { index, photo in
                            VStack(alignment: .leading, spacing: 6) {
                                if let url = operatorURL(photo.preview ?? photo.url) {
                                    Button {
                                        selectedPhoto = photo.galleryID
                                        sheet = .photos
                                    } label: {
                                        AsyncImage(url: url) { phase in
                                            if let image = phase.image {
                                                image.resizable().scaledToFill()
                                            } else if phase.error != nil {
                                                ContentUnavailableView(t("photoError"), systemImage: "photo")
                                            } else {
                                                ProgressView().frame(maxWidth: .infinity, maxHeight: .infinity)
                                            }
                                        }
                                        .frame(width: 248, height: 158)
                                        .background(.secondary.opacity(0.08))
                                        .clipShape(RoundedRectangle(cornerRadius: 12))
                                    }
                                    .buttonStyle(.plain)
                                    .accessibilityLabel(photo.accessibleDescription(venue: venue,
                                        position: t.number(index + 1) + " / " + t.number(photos.count)) { state.source($0) })
                                }
                                if !photo.caption.isEmpty { Text(state.source(photo.caption)).font(.caption) }
                                if let url = operatorURL(photo.source) {
                                    Link(photo.attribution ?? t("photoBy"), destination: url).font(.caption2)
                                }
                                if let license = photo.license, let url = operatorURL(license.url) {
                                    Link(license.name, destination: url).font(.caption2)
                                }
                                if let url = operatorURL(photo.url) { Link(t("original"), destination: url).font(.caption2) }
                            }
                            .frame(width: 248, alignment: .leading)
                        }
                    }
                    .padding(.vertical, 6)
                }
            }
        }
    }

    @ViewBuilder
    private func surrounding(facility: Facility, sections: [PoolSection]) -> some View {
        let t = state.copy
        if let alternative = facility.alternative.flatMap({ state.facilitiesByID[$0] }) {
            Section(t("alternative")) {
                NavigationLink(alternative.name, value: FacilityRoute(id: alternative.id, swedish: t.localeID == "sv"))
            }
        }
        let pins = sections.compactMap { section -> SwimMapPin? in
            guard let point = section.location else { return nil }
            return SwimMapPin(id: section.id, title: section.displayName, point: point, open: false, route: route)
        }
        if !pins.isEmpty {
            Section(t("map")) {
                PoolMap(pins: pins) { _ in sheet = .directions }
                    .frame(height: 220)
                    .accessibilityLabel(t("mapLabel"))
            }
        }
    }
}

private extension SwimWindow {
    var range: String { SwimTime.timeString(start) + "–" + SwimTime.timeString(end) }
}

private struct FacilityHours: View {
    @Environment(SwimState.self) private var state
    let section: PoolSection
    let clock: ScheduleClock
    let activeDate: String
    let planned: Bool

    var body: some View {
        let t = state.copy
        let title = planned ? t("plannedHours", ["day": activeDate]) : t("todayHours")
        let active = section.hours.filter { $0.applies(on: activeDate) || !(clock.hours($0, section: section, on: activeDate)?.isEmpty ?? true) }
        Section(section.displayName + " · " + title) {
            if let access = section.accessLabel {
                Label(t(access), systemImage: access == "bookingRequired" ? "calendar" : "lock")
            }
            if section.memberSwimming == true { Label(t("memberSwimming"), systemImage: "person.crop.circle.badge.checkmark") }
            if active.isEmpty { Text(t("unconfirmed")) }
            ForEach(Array(active.enumerated()), id: \.offset) { _, group in
                VStack(alignment: .leading, spacing: 6) {
                    Text(state.source(group.label, reviewedOnly: true)).font(.headline)
                    if let intervals = clock.hours(group, section: section, on: activeDate) {
                        if intervals.isEmpty {
                            Text(t("closed"))
                        } else {
                            ForEach(intervals.indices, id: \.self) { index in interval(intervals[index]) }
                        }
                    } else {
                        Text(t("unconfirmed")).foregroundStyle(.secondary)
                    }
                    ForEach(group.notes.indices, id: \.self) { index in
                        Text(state.source(group.notes[index], reviewedOnly: true)).font(.footnote).foregroundStyle(.secondary)
                    }
                }
            }
            if !section.hours.isEmpty {
                DisclosureGroup(t("regular")) {
                    let weekdays = state.copy.locale.calendar.weekdaySymbols
                    ForEach(Array(section.hours.enumerated()), id: \.offset) { _, group in
                        Text(state.source(group.label, reviewedOnly: true)).font(.headline)
                        if let period = group.period { Text(period).font(.caption) }
                        ForEach(group.week.indices, id: \.self) { index in
                            let day = weekdays[(index + 1) % 7]
                            LabeledContent(day) {
                                if let intervals = group.week[index] {
                                    if intervals.isEmpty { Text(t("closed")) }
                                    ForEach(intervals.indices, id: \.self) { interval(intervals[$0]) }
                                } else {
                                    Text(t("unconfirmed"))
                                }
                            }
                        }
                    }
                }
            }
            holidayHours
            if let source = section.sources["hours"], let url = operatorURL(source.url) {
                Link(t("officialHours"), destination: url)
                if !source.checkedAt.isEmpty {
                    let stamp = catalogueTimestamp(source.checkedAt).map(t.date) ?? source.checkedAt
                    Text(t("checked", ["date": stamp])).font(.caption).foregroundStyle(.secondary)
                }
            }
        }
    }

    private func interval(_ value: Interval) -> some View {
        let t = state.copy
        return VStack(alignment: .leading, spacing: 3) {
            Text(SwimTime.timeString(value.start) + "–" + SwimTime.timeString(value.end)).monospacedDigit()
            if let label = section.restrictionLabel(value) {
                Text(t(label)).font(.caption).foregroundStyle(.secondary)
            }
            if let note = value.note { Text(state.source(note, reviewedOnly: true)).font(.caption).foregroundStyle(.secondary) }
        }
    }

    @ViewBuilder
    private func publishedHours(_ hours: PublishedHours) -> some View {
        let t = state.copy
        switch hours {
        case .closed: Text(t("closed"))
        case .regular: Text(t("regular"))
        case .closesBy(let end): Text(t("cap", ["time": SwimTime.timeString(end)]))
        case .startsAt(let start): Text(SwimTime.timeString(start) + "–…")
        case .range(let start, let end): Text(SwimTime.timeString(start) + "–" + SwimTime.timeString(end))
        }
    }

    @ViewBuilder
    private var holidayHours: some View {
        let t = state.copy
        let holidays = clock.visitorHolidays(in: section, from: activeDate)
        let overrides = section.exceptions.filter { $0.to >= activeDate }.sorted { $0.from < $1.from }
        if !holidays.isEmpty || !overrides.isEmpty {
            DisclosureGroup(t("holiday")) {
                ForEach(Array(holidays.enumerated()), id: \.offset) { _, holiday in
                    VStack(alignment: .leading) {
                        Text(state.source(holiday.name)).font(.headline)
                        Text(holiday.date)
                        publishedHours(holiday.hours)
                    }
                }
                ForEach(Array(overrides.enumerated()), id: \.offset) { _, override in
                    VStack(alignment: .leading) {
                        Text(override.from == override.to ? override.from : override.from + " – " + override.to)
                        if let label = override.label { Text(state.source(label, reviewedOnly: true)) }
                        if override.unconfirmed == true {
                            Text(t("unconfirmed"))
                        } else if let intervals = override.intervals {
                            if intervals.isEmpty { Text(t("closed")) }
                            ForEach(intervals.indices, id: \.self) { interval(intervals[$0]) }
                        } else if override.cap != nil || override.floor != nil {
                            publishedHours(override.limits)
                        }
                    }
                }
            }
        }
    }
}

private struct FacilityFacts: View {
    @Environment(SwimState.self) private var state
    let section: PoolSection
    let clock: ScheduleClock
    let activeDate: String

    var body: some View {
        let t = state.copy
        let notices = section.visitorNotices(from: activeDate)
        if !notices.isEmpty {
            Section(t("notices")) {
                ForEach(notices, id: \.self) { notice in
                    VStack(alignment: .leading, spacing: 4) {
                        if let period = notice.period { Text(period).font(.caption) }
                        if let url = operatorURL(notice.url) {
                            Link(state.source(notice.text, reviewedOnly: true), destination: url)
                        } else {
                            Text(state.source(notice.text, reviewedOnly: true))
                        }
                    }
                }
            }
        }
        Section(t("pools")) {
            Text(t(section.environment.rawValue)).foregroundStyle(.secondary)
            if let count = section.poolCount { Text(t("poolCount", ["count": t.number(count)])) }
            ForEach(Array(section.pools.enumerated()), id: \.offset) { _, pool in
                VStack(alignment: .leading, spacing: 4) {
                    let name = state.poolLabel(pool.name, reviewedOnly: pool.restricted == true)
                    let suffix = pool.displayQuantity(label: name).map { " × " + t.number($0) } ?? ""
                    Text(name + suffix).font(.headline)
                    if let length = pool.swimmingLength { Text(state.length(length)) }
                    if let lanes = pool.lanes { Text(t("lanes", ["count": t.number(lanes)])) }
                    if let temperature = pool.temperature {
                        Text(temperature.low == temperature.high ? state.temperature(temperature.low)
                            : state.temperature(temperature.low) + " – " + state.temperature(temperature.high))
                    } else if let approximate = pool.temperatureApproximate { Text("≈ " + state.temperature(approximate)) }
                    else if let minimum = pool.temperatureMinimum { Text("≥ " + state.temperature(minimum)) }
                    if pool.restricted == true { Text(t("limited")).foregroundStyle(.secondary) }
                }
            }
            ForEach(AmenityKey.allCases, id: \.self) { key in
                if let available = section.amenityAvailable(key, on: activeDate) {
                    let count = section.amenityCount(key, on: activeDate).map { " · " + t.number($0) } ?? ""
                    LabeledContent(t(key.rawValue), value: t(available ? "present" : "absent") + count)
                }
            }
        }
        admission
        schedules
        contacts
        links
    }

    @ViewBuilder
    private var admission: some View {
        let t = state.copy
        if let prices = section.admission, !prices.isEmpty {
            Section(t("admission")) {
                ForEach(Array(prices.enumerated()), id: \.offset) { _, item in
                    VStack(alignment: .leading, spacing: 5) {
                        Text(state.source(item.title, reviewedOnly: true)).font(.headline)
                        if item.pricesAreCurrent(at: clock.now) {
                            if let scope = item.scope { Text(state.source(scope, reviewedOnly: true)) }
                            ForEach(item.prices.indices, id: \.self) { Text(state.source(item.prices[$0], reviewedOnly: true)) }
                            ForEach(item.terms.indices, id: \.self) { Text(state.source(item.terms[$0], reviewedOnly: true)).foregroundStyle(.secondary) }
                        }
                        let stamp = catalogueTimestamp(item.checkedAt).map(t.date) ?? item.checkedAt
                        Text(t("checked", ["date": stamp])).font(.caption).foregroundStyle(.secondary)
                        if let url = operatorURL(item.url) { Link(t("sources"), destination: url) }
                    }
                }
            }
        }
    }

    @ViewBuilder
    private var schedules: some View {
        let t = state.copy
        let current = section.visitorSchedules(from: activeDate)
        if !current.isEmpty {
            Section(t("schedule")) {
                ForEach(Array(current.enumerated()), id: \.offset) { _, schedule in
                    if let url = operatorURL(schedule.url) { Link(state.source(schedule.name), destination: url) }
                    let windows = schedule.visitorWindows(on: activeDate, clock: clock)
                    ForEach(windows, id: \.self) { lane in
                        VStack(alignment: .leading, spacing: 4) {
                            Text(SwimTime.timeString(lane.start) + "–" + SwimTime.timeString(lane.end))
                            if let count = lane.publicLanes { Text(t("publicLanes", ["count": t.number(count)])) }
                            ForEach(lane.activities.indices, id: \.self) { Text(state.source(lane.activities[$0], reviewedOnly: true)) }
                        }
                        .font(.subheadline)
                    }
                }
            }
        }
    }

    @ViewBuilder
    private var contacts: some View {
        let t = state.copy
        if section.address != nil || section.contact != nil || section.website != nil {
            Section(t("contact")) {
                if let address = section.address { Text(address) }
                ForEach(Array((section.contact?.phoneLinks ?? []).enumerated()), id: \.offset) { _, number in
                    Link(number.label, destination: number.url)
                }
                if let email = section.contact?.email, let url = URL(string: "mailto:" + email) { Link(email, destination: url) }
                if let facebook = section.contact?.facebook.flatMap(operatorURL) { Link("Facebook", destination: facebook) }
                if let url = section.website.flatMap(operatorURL) { Link(t("website"), destination: url) }
            }
        }
    }

    @ViewBuilder
    private var links: some View {
        let t = state.copy
        if !section.booking.isEmpty || section.visit != nil {
            Section(t("beforeYouGo")) {
                if let visit = section.visit {
                    ForEach(visit.notes.indices, id: \.self) { Text(state.source(visit.notes[$0], reviewedOnly: true)) }
                }
                let links = section.booking + (section.visit?.links ?? [])
                ForEach(Array(links.enumerated()), id: \.offset) { _, link in
                    if let url = operatorURL(link.url) { Link(state.source(link.name), destination: url) }
                }
            }
        }
        Section(t("sources")) {
            ForEach(section.orderedSources, id: \.url) { source in
                if let url = operatorURL(source.url) {
                    Link(destination: url) {
                        VStack(alignment: .leading) {
                            Text(source.displayAddress)
                            if !source.checkedAt.isEmpty {
                                let stamp = catalogueTimestamp(source.checkedAt).map(t.date) ?? source.checkedAt
                                Text(t("checked", ["date": stamp])).font(.caption).foregroundStyle(.secondary)
                            }
                        }
                    }
                }
            }
        }
    }
}

private struct RatingSection: View {
    @Environment(SwimState.self) private var state
    @State private var feedback: String?
    let facility: Facility

    private var sending: Bool { state.pendingVotes.contains(facility.id) }

    var body: some View {
        let t = state.copy
        let vote = state.ownVotes[facility.id] ?? 0
        Section(t("ratePool")) {
            switch state.ratingSnapshot.summary(for: facility.id, loading: state.refreshing && state.online) {
            case .rated(let rating):
                Text(t("ratingSummary", ["average": t.number(rating.average), "count": t.number(rating.count)]))
            case .noVotes: Text(t("ratingNone")).foregroundStyle(.secondary)
            case .unavailable: Text(t("ratingsUnavailable")).foregroundStyle(.secondary)
            case .loading: Text(t("ratingsLoading")).foregroundStyle(.secondary)
            }
            HStack(spacing: 0) {
                ForEach(1...5, id: \.self) { stars in
                    Button { Task { await rate(stars) } } label: {
                        Image(systemName: stars <= vote ? "star.fill" : "star")
                            .font(.title2)
                            .frame(maxWidth: .infinity, minHeight: 44)
                    }
                    .buttonStyle(.borderless)
                    .accessibilityLabel(t("rateStars", ["stars": t.number(stars)]))
                    .accessibilityAddTraits(stars == vote ? .isSelected : [])
                }
            }
            .disabled(sending || !state.online)
            if vote > 0 {
                Button(t("ratingRemove"), role: .destructive) { Task { await rate(nil) } }
                    .disabled(sending || !state.online)
            }
            if let feedback { Text(feedback).font(.footnote).foregroundStyle(.secondary) }
        }
    }

    private func rate(_ stars: Int?) async {
        guard !sending else { return }
        feedback = nil
        do {
            try await state.vote(stars, facility: facility.id)
            feedback = state.copy(stars == nil ? "ratingRemoved" : "ratingSaved")
        } catch { feedback = state.copy("ratingFailed") }
    }
}

private struct DirectionsScreen: View {
    @Environment(SwimState.self) private var state
    @Environment(\.dismiss) private var dismiss
    @State private var mode: TravelMode
    let sections: [PoolSection]

    init(sections: [PoolSection], mode: TravelMode) {
        self.sections = sections
        _mode = State(initialValue: mode)
    }

    var body: some View {
        let t = state.copy
        NavigationStack {
            Form {
                Picker(t("travelMode"), selection: $mode) {
                    ForEach(TravelMode.allCases, id: \.self) { Text(t($0.rawValue)).tag($0) }
                }
                ForEach(sections) { section in
                    if let target = section.location.map({ "\($0.latitude),\($0.longitude)" }) ?? section.address {
                        Section(section.displayName) {
                            if let url = directions(target, apple: true) { Link("Apple Maps", destination: url) }
                            if let url = directions(target, apple: false) { Link("Google Maps", destination: url) }
                        }
                    }
                }
            }
            .navigationTitle(t("directions"))
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button(t("done")) { dismiss() } } }
        }
    }

    private func directions(_ target: String, apple: Bool) -> URL? {
        var result = URLComponents()
        result.scheme = "https"
        result.host = apple ? "maps.apple.com" : "www.google.com"
        result.path = apple ? "/" : "/maps/dir/"
        let flags: [TravelMode: String] = [.driving: "d", .walking: "w", .transit: "r", .cycling: "c"]
        var items = apple ? [URLQueryItem(name: "daddr", value: target)]
            : [URLQueryItem(name: "api", value: "1"), URLQueryItem(name: "destination", value: target)]
        if let flag = flags[mode] {
            items.append(.init(name: apple ? "dirflg" : "travelmode", value: apple ? flag : (mode == .cycling ? "bicycling" : mode.rawValue)))
        }
        result.queryItems = items
        return result.url
    }
}

private struct PhotoViewer: View {
    @Environment(SwimState.self) private var state
    @Environment(\.dismiss) private var dismiss
    let photos: [Photo]
    let venue: String
    @Binding var selection: String

    private func move(_ step: Int) {
        if let next = photos.photoIndex(for: selection, offset: step) { selection = photos[next].galleryID }
    }

    var body: some View {
        let t = state.copy
        if let current = photos.photoIndex(for: selection) {
            NavigationStack {
                TabView(selection: $selection) {
                    ForEach(Array(photos.enumerated()), id: \.element.galleryID) { index, photo in
                        VStack(spacing: 10) {
                            if let url = operatorURL(photo.url) {
                                AsyncImage(url: url) { phase in
                                    if let image = phase.image { image.resizable().scaledToFit() }
                                    else if phase.error != nil { ContentUnavailableView(t("photoError"), systemImage: "photo") }
                                    else { ProgressView() }
                                }
                                .frame(maxWidth: .infinity, maxHeight: .infinity)
                                .accessibilityLabel(photo.accessibleDescription(venue: venue,
                                    position: t.number(index + 1) + " / " + t.number(photos.count)) { state.source($0) })
                            }
                            if !photo.caption.isEmpty { Text(state.source(photo.caption)).font(.subheadline) }
                            if let url = operatorURL(photo.source) {
                                Link(photo.attribution ?? t("photoBy"), destination: url).font(.footnote)
                            }
                            if let license = photo.license, let url = operatorURL(license.url) {
                                Link(license.name, destination: url).font(.footnote)
                            }
                        }
                        .padding()
                        .tag(photo.galleryID)
                    }
                }
                .tabViewStyle(.page(indexDisplayMode: .never))
                .safeAreaInset(edge: .bottom) {
                    HStack {
                        Button(t("previous"), systemImage: "chevron.left") { move(-1) }.disabled(current == 0)
                        Spacer()
                        Text(t.number(current + 1) + " / " + t.number(photos.count)).font(.footnote.monospacedDigit())
                        Spacer()
                        Button(t("next"), systemImage: "chevron.right") { move(1) }.disabled(current == photos.count - 1)
                    }
                    .padding()
                }
                .navigationTitle(t("photos"))
                .navigationBarTitleDisplayMode(.inline)
                .toolbar { ToolbarItem(placement: .confirmationAction) { Button(t("done")) { dismiss() } } }
            }
        } else {
            // The operator withdrew the selected photo while the sheet was open.
            Color.clear.onAppear { dismiss() }
        }
    }
}
