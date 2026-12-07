# iPhone screenshots and app previews

The icon is [ready to review](app-icon-1024.png). Capture the screenshots and videos on a Mac from the SwiftUI app. The command builds the current checkout for an iPhone 16 Pro Max simulator and uses real published Swim data. The capture code runs only in a Debug simulator build. App Store and TestFlight builds use the normal launch flow.

## Run on the Mac

Install Xcode and an available iOS simulator runtime that includes iPhone 16 Pro Max. Select the installed Xcode under **Settings › Locations › Command Line Tools**. Use the Node version in `.node-version`. For video export, install FFmpeg with `brew install ffmpeg` or use an existing `ffmpeg` and `ffprobe` on your PATH.

```sh
npm ci
node ios/app-store/verify.mjs
node ios/app-store/capture.mjs
```

The command creates a dedicated simulator for the session and removes it when finished. Look under `ios/app-store/media/iphone-…/` for the `sv/` and `en-GB/` files. Each set contains five original portrait PNGs at **1320 × 2868** and one **25-second 886 × 1920 H.264 MP4** with silent AAC audio. Use `node ios/app-store/capture.mjs --screenshots-only` to capture just the PNGs without FFmpeg. [Apple screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications) · [Apple preview specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications/)

## Screenshot order

| File | Screen | What to check in both languages |
|---|---|---|
| `01-directory.png` | Pool directory with a Stockholm search | Search and filters are visible and real results are on screen. |
| `02-map.png` | Map of swimming pools in Stockholm municipality | Map tiles, pins, and attribution are visible and the map has finished rendering. |
| `03-hours.png` | Eriksdalsbadet facility details | Facility name, plan control, and opening-hours information are readable. |
| `04-planner.png` | Plan a swim | The sheet is visible with the arrival date, time, and swim duration controls in the right language. |
| `05-favorites.png` | Favourites | The saved sample pools are visible. Personal data and notifications are absent. |

## App preview storyboard

| Time | Recorded in-app view |
|---|---|
| 0–5 sec | Stockholm search results in the pool directory. |
| 5–10 sec | Pool map with pins and clusters. |
| 10–16 sec | Opening-hours and visit information at Eriksdalsbadet. |
| 16–20 sec | The arrival date, time and duration controls in the planner. |
| 20–25 sec | Saved pools in Favourites. |

The preview uses actual in-app footage and is designed to work muted. In App Store Connect, pick a readable directory frame for the poster frame. Visually review the full video before uploading. The video is optional if a clean localized cut needs another pass. [Apple App Previews](https://developer.apple.com/app-store/app-previews/)

If a screen is blank, stale, or shows an out-of-date launch flow, rerun with a healthy network connection and a fresh simulator session. For a manual redo, open the matching screen in the simulator, use **File › Save Screen** for a PNG, or record with `xcrun simctl io <UDID> recordVideo preview.mov`. Use the same display class, preserve the native framing, and export a preview within Apple's accepted size and duration.
