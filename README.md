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

With Node.js 26 LTS, start with the checked-in catalogue snapshot.

```sh
npm ci
npm run dev
```

Run `npm run lint` for JavaScript and TypeScript checks and `npm test` for the Node test suite. To fetch current hours, photos and class timetables, install Chromium and run the importer.

```sh
npx playwright install chromium
npm run import
```

Run `npm test` for the test suite or `npm run build` to generate the site and shareable facility pages in `dist/`.

## Data and deployment

The [coverage plan](docs/sweden-rollout.md) records the source strategy and the checklist for Stockholms län. The national geography registry uses SCB codes and the municipality website index comes from SKR. [SCB county and municipality codes](https://www.scb.se/hitta-statistik/regional-statistik-och-kartor/regionala-indelningar/lan-och-kommuner/lan-och-kommuner-i-kodnummerordning/) · [SKR municipality directory](https://skr.se/kommunerochregioner/kommunerlista.8288.html)

The catalogue imports official hours, notices and schedules. Each facility page links to its sources and shows the latest successful checks. Opening status becomes unconfirmed three hours after the last successful check of a required source. **Open now** excludes unconfirmed results. [Swimming halls from Stockholms stad](https://motionera.stockholm/trana-gymma-simma/simhallarna/) · [Outdoor pools from Stockholms stad](https://motionera.stockholm/hitta-utomhusbassang/) · [Medley facilities](https://www.medley.se/vara-anlaggningar/)

The **Refresh and deploy** workflow runs on pushes to `main`, manual dispatches, and automatic dispatches from the Lenovo at 8 and 38 minutes past each hour. It builds the static site for GitHub Pages and leaves the previous deployment live if an automatic import or a build fails. Automatic runs are labelled **Automatic catalogue refresh (Lenovo)**. [Workflow configuration](.github/workflows/refresh-and-deploy.yml)

On the Lenovo, install or renew the timer with `sudo bash deploy/lenovo-refresh/install.sh` from the checkout. The installer prompts privately for a fine-grained GitHub token restricted to `voltura/voltura-swim` with repository **Actions: Read and write** permission. The token stays in a root-only file on the Lenovo. Use the installer's --keep-token option to upgrade an existing installation. The Lenovo sends a small batch of selected public source pages with the refresh request. GitHub tries the official sources first and uses the matching Lenovo copy if a request fails. An automatic refresh keeps the previous deployment live if failures reduce newly verified opening-hours coverage below 75 percent of the best available baseline. A newly started timer makes its first request after one minute. Check the next run with `systemctl list-timers voltura-swim-refresh.timer`.

The [missing-pool endpoint](hosting/swim-report.php) runs at `https://voltura.se/swim-report.php` on one.com. The app posts directly from `https://swim.voltura.se`, and the PHP endpoint sends reports to `swim@voltura.se` using the host’s mail function. The endpoint is deployed separately from the GitHub Pages build.

The [ratings endpoint](hosting/swim-ratings.php) also runs on one.com, using PHP with PDO SQLite and a database in `httpd.private`. A browser can update or remove its own rating for each facility.

<details>
<summary>Source translations and offline data</summary>

Opening hours, dates and lane counts come from the structured catalogue. Descriptions and labels can use machine translation. Access rules use reviewed translations where available and stay in Swedish when review is pending. **Official sources** lets you view the original wording.

To generate source translations locally, use Python 3.14, install the dependencies, and run `python scripts/translate-source.py` after importing. It writes versioned files to `public/data/source-text/`. The installed app can cache viewed languages, app files and the last catalogue for offline browsing. [Dependencies](scripts/translation-requirements.txt) · [SMaLL-100](https://huggingface.co/alirezamsh/small100) · [OPUS-MT English–Icelandic](https://huggingface.co/Helsinki-NLP/opus-mt-en-is)

</details>

## License

The app code uses the [MIT license](LICENSE). Official source content, operator photos and logos, map data and flag artwork retain their own attribution and terms. The logos identify the facility operators. [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/) · [flag-icons license](public/flags/LICENSE.txt)

Made by [Voltura](https://voltura.se/). You can support the project on [Ko-fi](https://ko-fi.com/voltura).
