# Voltura Swim for iPhone

The iPhone app uses SwiftUI and MapKit. It reads the same versioned catalogue as the web app, including newly published facilities. The web build continues to use its existing npm commands.

## Open on a Mac

From the repository root, using the Node version in `.node-version`:

```sh
npm ci
node ios/prepare-resources.mjs
node ios/prepare-parity-fixture.mjs
swift test --package-path ios
open ios/VolturaSwim.xcodeproj
```

Select **VolturaSwim** and an iPhone simulator. The project targets iOS 17 and later. Use an Apple-supported upload SDK for archives. The generated resources are ignored and should be rebuilt when the bundled snapshot, app copy, or brand inputs change.

For an unsigned simulator build:

```sh
xcodebuild -project ios/VolturaSwim.xcodeproj -scheme VolturaSwim \
  -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
```

## Test against staging

For a Debug device or simulator run, set `SWIM_DATA_ROOT=https://voltura.se/swim/staging/` in Xcode's Run scheme environment. Production builds use `https://voltura.se/swim/`. The staging host needs the staged catalogue and PHP handlers. Use a separate bundle ID and the **VolturaSwim Staging** scheme for staging TestFlight. Check the report destination before using the live report form during testing.

On staging, add a facility, publish updated hours, and publish a rollback while keeping the same iPhone build installed. Reopen or pull down to refresh and observe the changes. The active app also refreshes every five minutes. A valid cached snapshot keeps the directory usable during outages. Current opening status is marked unconfirmed while offline.

## Signing and web association

Select the intended publisher's Apple team under **Signing & Capabilities** and reserve the bundle ID. Enable Associated Domains for the production app ID. Use the app identifier prefix from the profile to generate the website association file:

```sh
node ios/associated-domains.mjs TEAM_OR_APP_PREFIX se.voltura.swim
```

Publish the output at `swim.voltura.se/.well-known/apple-app-site-association` with an HTTPS `200` response and `application/json` MIME type. Keep facility links usable in Safari. The generated association covers only regular and Swedish facility URLs. Publish the privacy and support pages under `/ios/` and verify both languages before submission.

The existing PHP handlers accept public native JSON POST requests with the app client header and retain their existing web origin checks. Test backend changes in staging before promoting them. The read-only feed requires no new deployment path.

Use the [App Store handoff](app-store/README.md) for listing copy, reviewer notes, icon, media capture, and submission steps. The [iOS release plan](iOS.md) covers architecture, ownership, compliance, and verification.
