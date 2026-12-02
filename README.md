# Voltura Swim

Voltura Swim makes it easier to find a pool in Greater Stockholm and decide when to go. It brings together Stockholm City and Medley opening hours, pool lengths, amenities, schedules and disruption notices in a searchable list and map.

**App** [swim.voltura.se](https://swim.voltura.se/) · **Made by** [Voltura](https://voltura.se/) · **Support** [Ko-fi](https://ko-fi.com/voltura)

## Find your swim

- Check today’s public entry hours or choose **Open now**. Filter by indoor or outdoor pools, 25 m and 50 m pools, water temperature, sauna, hot tubs, gym and classes.
- Use **Compact list** to scan availability, distance and pool lengths with less scrolling. The app remembers your choice. Both list styles flag disruptions that apply today.
- Use **Plan a swim** to find public entry at a future date and time in Stockholm. Combine it with a pool length or amenity and look for published lane counts where a schedule supports them.
- **Open first** puts pools admitting swimmers now first, followed by the next confirmed openings. You can also sort by name or choose **Nearest** to calculate straight-line distances on your device. Settings switches distance and pool-length labels between metres and feet. The Directions menu supports driving, walking, cycling and public transport in Apple Maps and Google Maps.
- Open a facility for weekly and holiday hours, pool details, disruption notices, class booking, official timetables and published photos. The official website, phone, email and Facebook links are available where the operator publishes them. At Eriksdalsbadet, the app also reads its published 25 m and 50 m lane timetables.
- Install from Safari’s **Add to Home Screen** or Chrome’s **Install app** menu. The installed app can show the last catalogue offline. Settings offer 16 interface languages, independent System, Light and Dark modes, and 13 themes including all ten from Voltura Places. The browser icon and install assets follow the selected appearance.
- When a new app version is ready, choose **Update now** or **Later**. You can also check for updates in Settings. Catalogue refreshes arrive independently.

## Run locally

Use Node.js 24 or later.

```sh
npm ci
npm run import
npm run dev
```

`npm test` checks parsing, directory filtering, opening logic and translations. `npm run build` creates the PWA and individual shareable pages in `dist/`. The checked-in catalogue is a bootstrap snapshot so the build works before the first successful import.

## Data and deployment

The importer reads the [city’s simhall directory](https://motionera.stockholm/trana-gymma-simma/simhallarna/), [outdoor pool directory](https://motionera.stockholm/hitta-utomhusbassang/) and Medley’s [Greater Stockholm directory](https://www.medley.se/vara-anlaggningar/), with facility pages, operating notices, holiday exceptions and published schedules. The versioned catalogue records source links and successful check times. During a source outage, previous verified facts remain available and opening status becomes unconfirmed after three hours. Lane schedules reflect published plans. Bookings can change at short notice.

GitHub Actions runs the importer twice an hour and deploys a static site to GitHub Pages. **Refresh and deploy** also supports manual dispatch. The scheduled build reads the last published catalogue before the bootstrap snapshot and keeps the previous Pages deployment if import or build fails. GitHub may delay scheduled jobs. If GitHub disables the schedule after inactivity, re-enable the workflow and run it manually once. [GitHub schedule behavior](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

Facility cards use photos from the operator’s own venue pages. A pool symbol replaces the photo when the source has none or the image fails to load. Galleries link back to the original publishers. The [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/) governs map tiles. The service worker caches first-party app assets and catalogue data.

## License

The app code is [MIT licensed](LICENSE). Official source content, facility photos and map data retain their respective attribution and terms. Language flags include artwork from [flag-icons](https://github.com/lipis/flag-icons), distributed under its [MIT license](public/flags/LICENSE.txt).
