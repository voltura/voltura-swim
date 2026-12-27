# Verify a Voltura Swim change

Run the checks for the behavior you changed. Use the checked-in catalogue to develop locally and share a verified `npm run dev` preview link for a site change ready for local review.

| Change | Checks |
| --- | --- |
| Site copy or contained styling | `npm run lint`, `npm run build`, and a focused check of the affected view. |
| Shared navigation, input, ratings, reporting, or offline behavior | `npm run lint`, `npm run build`, `npm run test:browser`, and the focused Node or PHP tests for changed logic. |
| Importer or parser | Follow the [source rules](sweden-rollout.md#discovery-and-publishing). Run the affected Node fixture tests with a fixed Stockholm date. Use a full import when live source coverage or the candidate catalogue needs review. |
| Collector activation, rollback, or retention | Run the [collector tests](../deploy/collector-release/README.md#test-locally) on Linux. |

## Browser smoke tests

Install the project's Chromium headless shell once with `npx playwright install --only-shell chromium`. Run `npm run test:browser` after `npm run build` from the default `/` base path. The suite serves `dist/` on a temporary loopback port and uses disposable browser profiles. The existing development preview can stay open.

The compiled app exercises directory and map navigation, header input and focus, ratings and report responses, and a cached reload offline. An update test holds the outgoing service worker to verify that the directory stays usable until the new worker activates. The browser uses the checked-in catalogue and simulated responses for ratings and reports. The PHP tests exercise the server handlers separately. Use an actual device for platform-specific behavior such as iPhone Safari installation, native permission prompts, and hardware gestures.

The [pull request workflow](../.github/workflows/check.yml) runs the normal suites and build. It adds Chromium and collector release tests when the corresponding code, data, or tooling changes. `npm test` remains the Node suite. The [deployment guide](architecture.md) covers the Pages app and the independently published catalogue.

## Collection monitoring

Use the [collection review guide](collection-review.md) for the private dashboard, source assignments and worker handoff. Run `node --test tests/collection-health.test.mjs tests/nordic-refresh-budget.test.mjs` for the registry, history, cursor and market count checks.

## Publisher runtime

Use the repository’s Node and npm versions. Start from a clean installation in the Linux checkout.

```sh
npm ci
npm ls --all
npm audit --audit-level=low
npm outdated
node --test tests/publisher-runtime.test.mjs tests/card-thumbnails.test.mjs tests/publication.test.mjs
node --test --test-name-pattern="dated municipal calendars" tests/swim.test.mjs
python3 -B -m unittest discover -s deploy/collector-release
```

Cheerio 1.2 still requests older versions of the HTML decoder, CSS parser, parse5 and domutils. The overrides in `package.json` keep these parsers current. The [DOM adapter](../scripts/cheerio-dom-adapter/index.mjs) forwards to the upstream domutils package and re-exports `isTag` from domhandler for the current selectors. Keep the adapter directory in any runtime package. When upgrading Cheerio, check whether its selectors still need the adapter and run the full importer suite before removing it.

The publisher uses prebuilt Sharp binaries for thumbnail encoding. Include the optional platform packages when installing with `npm ci --ignore-scripts`. The SFTP client runs with its optional native builds disabled. The focused tests exercise the image encoder, HTML selection, SFTP client initialization and simulated uploads. Verify a staged publication separately when updating the remote runtime.

On the publisher, check `python/bin/python -m pip check` and `python/bin/python -m pip list --outdated` inside the active runtime. Check each installed version against PyPI advisories. Use the [collector release instructions](../deploy/collector-release/README.md) to switch runtimes. A Pages release updates the site and leaves the publisher’s private runtime unchanged.
