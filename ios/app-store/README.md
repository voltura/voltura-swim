# Voltura Swim App Store handoff

This folder is the handoff for the Apple account holder. The iPhone app and the existing [web app](https://swim.voltura.se/) use the same live catalogue. The iPhone app has its own signing and release process.

| Item | Where to find it |
|---|---|
| Swedish and English listing copy | [Copyable fields](listing.md) and [structured metadata](listing.json) |
| Instructions for Apple's reviewer | [Review notes](review-notes.txt) |
| App icon | [1024 × 1024 RGB PNG](app-icon-1024.png). Xcode includes the same artwork in the archive. |
| Screenshots and app previews | [Capture workflow and storyboard](media.md) |
| Xcode setup and live data | [Native app README](../README.md) |
| Full release plan | [iOS release plan](../iOS.md) |

## 1. Confirm publishing ownership

- Sign in with an active Apple Developer Program membership. If Voltura is the intended seller and is eligible for organization enrollment, use Voltura's Apple team. An individual membership displays the member's legal name as seller. Confirm the publisher before reserving `se.voltura.swim`. The Account Holder accepts the current program agreement. [Apple enrollment](https://developer.apple.com/programs/enroll/) · [Roles and permissions](https://developer.apple.com/help/app-store-connect/reference/account-management/role-permissions/)
- In App Store Connect, create **Voltura Swim** as an iOS app, with primary language **Swedish**, SKU `voltura-swim-ios`, and the registered bundle ID. Select the **Lifestyle** category, **Free**, **Sweden**, and **manual release**. Add the **English (U.K.)** localization and copy the matching fields from [listing.md](listing.md). For version 1.0, complete the copyright owner and year using the actual rights holder. [Create an app record](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app/) · [Listing fields](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information)

## 2. Check the build and service before submission

1. On the Mac, use an Xcode and iOS SDK version accepted by App Store Connect. From the repository root, run `npm ci`, `node ios/prepare-resources.mjs`, `node ios/prepare-parity-fixture.mjs`, and `swift test --package-path ios`. Open `ios/VolturaSwim.xcodeproj`. Build the **VolturaSwim** scheme for a simulator and a real iPhone. Choose the intended Apple team in Signing & Capabilities. The iPhone deployment target is iOS 17. [Current SDK requirements](https://developer.apple.com/support/upcoming-requirements/)
2. Coordinate service deployment with the Voltura maintainer. The native catalogue reader already uses the existing live feed. The maintainer needs to publish the localized support and privacy pages, deploy the native ratings and report handling, and serve the Associated Domains file with the real app identifier prefix. Keep the existing web routes and catalogue publishing job in service. Run `node ios/app-store/verify.mjs --live` after deployment to check the four listing URLs. Verify that facility links work in Safari and the installed build. Use the actual submitted build to test search, dates, map, favorites, ratings, private reports, denied location permission, and offline browsing.
3. Use the staging scheme and publisher to test that a new facility, corrected hours, and a rollback reach the same installed build. Archive the production **VolturaSwim** scheme in Xcode and upload it using Organizer. Check the archive's version and build number and select that build in App Store Connect after processing. Test it internally via TestFlight. Apple reviews the first build sent to external TestFlight testers. [Xcode archive distribution](https://developer.apple.com/documentation/xcode/distributing-your-app-for-beta-testing-and-releases/) · [TestFlight](https://developer.apple.com/testflight/)

## 3. Complete the compliance fields

| App Store Connect field | What the account holder needs to enter or verify |
|---|---|
| Review contact | A real name, reachable email, and phone with country code. Paste [review-notes.txt](review-notes.txt). The app is account-free. |
| Privacy policy and App Privacy | Enter the localized privacy URLs. Answer from the tested build and the actual server/third-party practices. Check the installation identifier used for ratings, aggregate ratings, private report contents, rate-limit and hosting records, and MapKit and image requests. Verify retention, deletion and publisher contact details before publishing the policy. The project includes a privacy manifest for review. |
| Age Rating | Complete the questionnaire based on the submitted feature set. Include the numeric rating feature and the external operator links when assessing the applicable questions. Position Swim as a general-audience directory. Apple determines the rating from the submitted answers. |
| Content Rights | Check rights for facility photos, operator logos, source text, and anything shown in the listing media. Record the source, attribution, and permission or license. Use actual screenshots from the app and clear any third-party material visible in them. |
| Export compliance | Review the archive's use of Apple's HTTPS stack and system APIs. The project proposes `ITSAppUsesNonExemptEncryption = NO`. Confirm that matches the actual binary and the account's distribution answers. |
| EU Digital Services Act | Confirm the publisher's trader status in App Store Connect. If applicable, verify the trader contact details Apple will display in Sweden. |
| License and developer conduct | Use Apple's standard EULA. Follow the Developer Code of Conduct in guideline 5.6. Maintain a reachable support contact and a way to investigate abusive voting. Reports go privately to Voltura. |

[App privacy](https://developer.apple.com/app-store/app-privacy-details/) · [App information and rights](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information/) · [Export compliance](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance/) · [EU trader requirements](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/) · [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)

## 4. Capture, upload and submit

- Run the Mac [capture workflow](media.md), then look through the two screenshot sets and play both videos. Confirm each image and clip matches the TestFlight build and contains cleared content. Upload the five screenshots in order to the large iPhone display slot for each localization. Upload the matching optional preview video and select a poster frame.
- Confirm App Store Connect has processed the correct icon and build. Open the version record, select the tested build, choose **Add for Review**, and select **Submit for Review** in the draft submission. Address any reviewer questions with exact reproduction steps. After approval, release manually and verify a clean Swedish App Store install and a fresh catalogue load. [Submit a version](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/) · [Manual release](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/select-an-app-store-version-release-option/)
