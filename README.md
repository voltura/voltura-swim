# Voltura Swim

Voltura Swim makes it easier to find a pool in Greater Stockholm and decide when to go. It brings together Stockholm City and Medley opening hours, pool lengths, amenities, schedules and disruption notices in a searchable list and map.

**App** [swim.voltura.se](https://swim.voltura.se/) · **Made by** [Voltura](https://voltura.se/) · **Support** [Ko-fi](https://ko-fi.com/voltura)

## Find your swim

- Check today’s public entry hours or choose **Open now**. Filter by indoor or outdoor pools, 25 m and 50 m pools, water temperature, sauna, hot tubs, gym and classes.
- Use **Compact list** to scan availability, distance and pool lengths with less scrolling. The app remembers your choice. Both list styles flag disruptions that apply today.
- Use **Plan a swim** to find public entry at a future date and time in Stockholm. Collapse the panel to keep the active filter in a chip. Combine it with a pool length or facility amenity and look for published lane counts where a schedule supports them.
- **Open first** puts pools admitting swimmers now first, followed by the next confirmed openings. With location permission, the cards show straight-line distances in every sort mode. **Nearest** sorts by distance and asks for permission if needed. Metric distance uses metres, kilometres or Swedish mil. Imperial distance uses yards or miles. Pool lengths use metres or feet. The Directions menu supports driving, walking, cycling and public transport in Apple Maps or Google Maps.
- Open a facility for weekly and holiday hours, pool details, disruption notices, class booking, official timetables and published photos. The official website, phone, email and Facebook links are available where the operator publishes them. At Eriksdalsbadet, the app also reads its published 25 m and 50 m lane timetables.
- Open **Classes** to see today’s published group sessions without signing in. The booking button opens the operator’s timetable, where you can check places and sign in to book. [Stockholm City group training](https://etjanster.stockholm.se/Aktivitetsbokningen/exercise) · [Medley’s Lidingö timetable](https://www.medley.se/lidingo-simhall/boka-pass/)
- Install from Safari’s **Add to Home Screen** or Chrome’s **Install app** menu. The installed app can show the last catalogue offline. Settings offer 16 interface languages, independent System, Light and Dark modes, and 13 themes including all ten from Voltura Places. The browser icon and install assets follow the selected appearance.
- When a new app version is ready, choose **Update now** or **Later**. You can also check for updates in Settings. Catalogue refreshes arrive independently.

## Run locally

Use Node.js 24 or later.

```sh
npm ci
npx playwright install chromium
npm run import
npm run dev
```

`npm test` checks parsing, directory filtering, opening logic and translations. `npm run build` creates the PWA and individual shareable pages in `dist/`. The checked-in catalogue is a bootstrap snapshot so the build works before the first successful import.

## Data and deployment

The importer reads the [city’s simhall directory](https://motionera.stockholm/trana-gymma-simma/simhallarna/), [outdoor pool directory](https://motionera.stockholm/hitta-utomhusbassang/) and Medley’s [Greater Stockholm directory](https://www.medley.se/vara-anlaggningar/), with facility pages, operating notices, holiday exceptions and published schedules. The versioned catalogue records source links and successful check times. During a source outage, previous verified facts remain available and opening status becomes unconfirmed after three hours. Lane schedules reflect published plans. Bookings can change at short notice.

GitHub Actions runs the importer twice an hour and deploys a static site to GitHub Pages. **Refresh and deploy** also supports manual dispatch. The scheduled build reads the last published catalogue before the bootstrap snapshot and keeps the previous Pages deployment if import or build fails. GitHub may delay scheduled jobs. If GitHub disables the schedule after inactivity, re-enable the workflow and run it manually once. [GitHub schedule behavior](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

The same refresh builds language-specific operator-text files. Swedish shows the published copy. Other languages use reviewed access wording and machine translations for descriptions and labels. For operational wording without a reviewed translation, the app shows the source text. Opening status, public entry, dates and lane counts come directly from the structured source catalogue. The **Official sources** section offers a Swedish text toggle and links to the operator.

To generate source translations locally after importing, install the packages in `scripts/translation-requirements.txt` with Python 3.13 and run `python scripts/translate-source.py`. The process checks model hashes, reuses translations for unchanged source excerpts, and writes versioned JSON to `public/data/source-text/`. It uses [SMaLL-100](https://huggingface.co/alirezamsh/small100) and [Helsinki-NLP English–Icelandic OPUS-MT](https://huggingface.co/Helsinki-NLP/opus-mt-en-is) on the CPU. The model weights stay in the build cache. GitHub Pages serves the resulting JSON, and the app caches viewed language files for offline use.

Facility cards use photos from the operator’s own venue pages. A pool symbol replaces the photo when the source has none or the image fails to load. Galleries link back to the original publishers. The [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/) governs map tiles. The service worker caches first-party app assets and catalogue data.

## License

The app code is [MIT licensed](LICENSE). Official source content, facility photos and map data retain their respective attribution and terms. Language flags include artwork from [flag-icons](https://github.com/lipis/flag-icons), distributed under its [MIT license](public/flags/LICENSE.txt).
