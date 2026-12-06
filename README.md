# Voltura Swim

Find swimming pools and public entry hours in Sweden. Voltura Swim is a free, installable web app. The catalogue covers all 21 counties and takes opening hours from official sources.

**[Open Voltura Swim](https://swim.voltura.se/)**

## Find your swim

- **Swim today.** Browse the list or map, check public entry hours, or turn on **Open now**. Use **Compact list** to scan more pools at once.
- **Plan ahead.** Choose a date and arrival time in **Plan a swim**. Filter by operator, indoor or outdoor pools, length, water temperature, or amenities such as a sauna.
- **Find pools in an area.** Choose a county and municipality under **Filters**, or select **Near me** for a straight-line radius. Choose **Nearest** to sort by distance. Directions open in Apple Maps or Google Maps.
- **Check before you leave.** Facility pages show hours, disruptions, photos, and official links. See today’s published group classes without signing in, book on the operator’s site, and check published lane schedules at Eriksdalsbadet.
- **Rate a swim.** Give a facility one to five stars from its page. **Popularity** sorts by average rating, with more votes first when averages tie.

Install Voltura Swim to browse the last saved catalogue offline. Settings include 16 languages, 13 themes, light and dark modes, and metric or imperial units.

## Run locally

Use the Node.js 26 LTS patch listed in `.node-version` and the npm version in `package.json` to work with the checked-in catalogue snapshot.

```sh
npm ci
npm run dev
```

When updating the runtime, check the current Node 26 LTS release, run `npm outdated` and `npm audit`, and check the publisher's installed pip and translation packages against PyPI advisories. Review deprecations in the clean install output. Cheerio 1.2.0 uses an older HTML decoder, so Swim pins the encoding-sniffer version already adopted by Cheerio upstream. Revisit the override when upgrading Cheerio. The optional ssh2 native builds are disabled. The staging upload exercises its JavaScript implementation.

On an existing publisher installation, pass `--use-installed-system-deps` to `prepare-runtime.sh` to build a new private runtime using the installed Ubuntu packages. The script checks Python, Chromium and a live Medley timetable. Publish from that runtime in staging before switching the production runtime. Check Ubuntu's installed and candidate versions for host-package warnings.

See [Lenovo collector releases](deploy/collector-release/README.md) for the one-time setup, password-free routine releases and rollback.

Run `npm run lint` for JavaScript and TypeScript checks and `npm test` for the Node test suite. To fetch current hours, photos and class timetables, install Chromium and run the importer.

```sh
npx playwright install chromium
npm run import
```

Run `npm run build` to generate the site and shareable facility pages in `dist/`. See the [verification guide](docs/verification.md) for focused checks and the headless browser smoke suite.

## Data and deployment

The [source guide](docs/sweden-rollout.md) explains how to verify public access, add a timetable and record municipality coverage. The national geography registry uses SCB codes and the municipality website index comes from SKR. [SCB county and municipality codes](https://www.scb.se/hitta-statistik/regional-statistik-och-kartor/regionala-indelningar/lan-och-kommuner/lan-och-kommuner-i-kodnummerordning/) · [SKR municipality directory](https://skr.se/kommunerochregioner/kommunerlista.8288.html)

The catalogue imports official hours, notices and schedules. Each facility page links to its sources and shows the latest successful checks. Opening status becomes unconfirmed three hours after the last successful check of a required source. **Open now** excludes unconfirmed results. [Swimming halls from Stockholms stad](https://motionera.stockholm/trana-gymma-simma/simhallarna/) · [Outdoor pools from Stockholms stad](https://motionera.stockholm/hitta-utomhusbassang/) · [Medley facilities](https://www.medley.se/vara-anlaggningar/)

The [hosting and data flow guide](docs/architecture.md) covers public DNS, GitHub Pages, the Ubuntu publisher, one.com, translations, public URLs and offline operation.

The [Pages workflow](.github/workflows/refresh-and-deploy.yml) deploys the app. The publisher runs independently. Maintainers can start a refresh with `sudo systemctl start voltura-swim-refresh.service`, view its result with `journalctl -u voltura-swim-refresh.service -n 50`, and see the next run with `systemctl list-timers voltura-swim-refresh.timer`. A manual start during a refresh uses the running job.

Rehearse publishing and rollback in staging before a cutover. Seed and verify public data, retire the previous dispatcher, let in-flight deployments finish, deploy the ratings endpoint and Pages app, then enable the publisher timer after live checks. Use `voltura-swim-rollback.service` to republish the previous confirmed snapshot. An uncertain activation requires operator reconciliation before further writes.

<details>
<summary>Source translations and offline data</summary>

Opening hours, dates and lane counts come from the structured catalogue. Descriptions and labels can use machine translation. Access rules use reviewed translations where available and stay in Swedish when review is pending. **Official sources** lets you view the original wording.

To generate source translations locally, use Python 3.14, install the dependencies, and run `python scripts/translate-source.py` after importing. It writes versioned files to `public/data/source-text/`. The installed app can cache viewed languages, app files and the last catalogue for offline browsing. [Dependencies](scripts/translation-requirements.txt) · [SMaLL-100](https://huggingface.co/alirezamsh/small100) · [OPUS-MT English–Icelandic](https://huggingface.co/Helsinki-NLP/opus-mt-en-is)

</details>

## License

The app code uses the [MIT license](LICENSE). Official source content, operator photos and logos, map data and flag artwork retain their own attribution and terms. The logos identify the facility operators. [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/) · [flag-icons license](public/flags/LICENSE.txt)

Made by [Voltura](https://voltura.se/). You can support the project on [Ko-fi](https://ko-fi.com/voltura).
