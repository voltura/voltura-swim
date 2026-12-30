# Voltura Swim

Find swimming pools, day spas and saunas across Sweden, Norway, Denmark, Iceland and Finland, with a separate catalogue for the Åland Islands. Voltura Swim is a free, installable web app that uses official sources to show when you can get in and how long you can swim.

**[Open Voltura Swim](https://swim.voltura.se/)** or go straight to a catalogue or day spa guide.

| Country or region | Swimming pools | Day spas |
| --- | --- | --- |
| Sweden | [Pools in Sweden](https://swim.voltura.se/se/) | [Day spas in Sweden](https://swim.voltura.se/spas/) |
| Norway | [Pools in Norway](https://swim.voltura.se/no/) | [Day spas in Norway](https://swim.voltura.se/no/spas/) |
| Denmark | [Pools in Denmark](https://swim.voltura.se/dk/) | [Day spas in Denmark](https://swim.voltura.se/dk/spas/) |
| Iceland | [Pools in Iceland](https://swim.voltura.se/is/) | [Day spas in Iceland](https://swim.voltura.se/is/spas/) |
| Finland | [Pools in Finland](https://swim.voltura.se/fi/) | [Day spas in Finland](https://swim.voltura.se/fi/spas/) |
| Åland Islands | [Pools in Åland](https://swim.voltura.se/ax/) | [Day spas in Åland](https://swim.voltura.se/ax/spas/) |

[What changed in 1.0.3](docs/releases/1.0.3.md) covers verified facilities, revised timetables, visitor information and catalogue checks. Earlier releases include [1.0.2](docs/releases/1.0.2.md) and [1.0.1](docs/releases/1.0.1.md).

## Plan a swim or a spa day

- **Find a day spa.** Browse spas that welcome day guests, narrow the list by region and follow the operator’s link for booking details.
- **Find a pool with a sauna.** Under **Filters**, choose a sauna, hot tub, relaxation area or spa. You can also filter by pool length, water temperature, indoor or outdoor setting, operator and accessibility adaptations.
- **Explore nearby.** Browse the list or map, choose a region and municipality, or use **Near me** to search within a straight-line radius. Sort by **Nearest** and open directions in Apple Maps or Google Maps.
- **Check when you can get in.** Use **Open now** or choose a date and arrival time in **Plan a swim**. Check last entry, swimming times, holiday hours and disruptions where published. Choose **Booking required** to find public sessions that need a reservation. The operator confirms whether places remain. **Open now** only includes confirmed walk-in hours.
- **Look inside.** Open a facility page for pool details, photos and official sources. Where available, check lane schedules and today’s group classes, then book on the operator’s site.
- **Save and rate places.** Tap the heart to pin favorites to the top of the list. Drag a favorite to reorder it or focus its handle and use the arrow keys. Rate a visit from one to five stars or sort by **Popularity** to see the highest-rated places first.
- **Help improve the catalogue.** Suggest a correction on a facility page or report a missing pool from the directory.

Settings include 16 languages, 14 themes, light and dark modes, metric or imperial units, and a guided tour. You can browse the last saved catalogue offline. Live availability requires a connection.

## Run locally

Use the Node.js 26 LTS patch listed in `.node-version` and the npm version in `package.json` to work with the checked-in catalogue snapshot.

```sh
npm ci
npm run dev
```

When updating the runtime, check the current Node 26 LTS release, run `npm outdated`, `npm ls --all` and `npm audit`, and check the publisher's installed pip and translation packages against PyPI advisories. Review deprecations in the clean install output. The [runtime checks](docs/verification.md#publisher-runtime) cover the HTML parser, photo encoder and SFTP client. The app ships Leaflet. The collector and build dependencies stay out of the web bundle.

For an installed publisher, follow [Lenovo collector releases](deploy/collector-release/README.md) to choose between a routine collector deployment and a protected runtime upgrade. The installer checks the package set, file access as the publisher and a live Medley timetable. Verify the active runtime and compare the public release pointers and venue indexes with the service results. Use the publisher’s SFTP results to verify thumbnail transfers.

Run `npm run lint` for JavaScript and TypeScript checks and `npm test` for the Node test suite. To refresh the checked-in Swedish catalogue with current hours, photos and class timetables, install Chromium and run the importer.

```sh
npx playwright install chromium
npm run import
```

Run `npm run build` to generate the site and shareable facility pages in `dist/`. See the [verification guide](docs/verification.md) for focused checks and the headless browser smoke suite.

## Data and deployment

The [Nordic data review guide](docs/nordic-data-review.md) covers catalogue checks across the region. The [Swedish source guide](docs/sweden-rollout.md) explains how to verify public access, add a timetable and record municipality coverage. Sweden’s geography registry uses SCB codes and the municipality website index comes from SKR. [SCB county and municipality codes](https://www.scb.se/hitta-statistik/regional-statistik-och-kartor/regionala-indelningar/lan-och-kommuner/lan-och-kommuner-i-kodnummerordning/) · [SKR municipality directory](https://skr.se/kommunerochregioner/kommunerlista.8288.html)

The catalogue imports official hours, notices and schedules. Each facility page links to its sources and shows the latest successful checks. Opening status becomes unconfirmed three hours after the last successful check of a required source. **Open now** excludes unconfirmed results.

The [hosting and data flow guide](docs/architecture.md) covers public DNS, GitHub Pages, the Ubuntu publisher, one.com, translations, public URLs and offline operation.

The [Pages workflow](.github/workflows/refresh-and-deploy.yml) deploys the app. The publisher runs independently. Maintainers can start a refresh with `sudo systemctl start voltura-swim-refresh.service`, view its result with `journalctl -u voltura-swim-refresh.service -n 50`, and see the next run with `systemctl list-timers voltura-swim-refresh.timer`. A manual start during a refresh uses the running job.

Rehearse publishing and rollback in staging before a cutover. Seed and verify public data, retire the previous dispatcher, let in-flight deployments finish, deploy the ratings endpoint and Pages app, then enable the publisher timer after live checks. Use `voltura-swim-rollback.service` to republish the previous confirmed snapshot. An uncertain activation requires operator reconciliation before further writes.

<details>
<summary>Source translations and offline data</summary>

Opening hours, dates and lane counts come from the structured catalogue. Descriptions and labels can use machine translation. The website and iPhone app apply [reviewed translations](data/catalogue-localized/) and [English phrases](data/catalogue-english.json) even when a downloaded dictionary still has older wording. Access rules use reviewed translations where available and retain the original wording when review is pending. **Official sources** lets you view the original wording.

To generate source translations locally, use Python 3.14, install the dependencies, and run `python scripts/translate-source.py` after importing. It writes versioned files to `public/data/source-text/`. The installed app can cache viewed languages, app files and the last catalogue for offline browsing. [Dependencies](scripts/translation-requirements.txt) · [SMaLL-100](https://huggingface.co/alirezamsh/small100) · [OPUS-MT English–Icelandic](https://huggingface.co/Helsinki-NLP/opus-mt-en-is)

</details>

## License

The app code uses the [MIT license](LICENSE). Official source content, operator photos and logos, map data and flag artwork retain their own attribution and terms. The logos identify the facility operators. [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/) · [flag-icons license](public/flags/LICENSE.txt)

Made by [Voltura](https://voltura.se/). You can support the project on [Ko-fi](https://ko-fi.com/voltura).
