# Norwegian admission checks

The [December review](norway-admission-review.md) identified 25 public tariffs in the first 14 municipalities. On 12 December 2026 the [collector](../scripts/norwegian-reviewed-admission.mjs) verified all 25 using 22 distinct operator pages and two posters. Hotel Norge remains outside this set because the published rate applies to hotel guests.

## Refresh and retirement

The existing Nordic run checks an eligible offer once its proof is at least 12 hours old. A match updates only the admission check time. If evidence changes, a download fails, or the source budget runs out, the previous tariff keeps its timestamp. The app hides amounts after 24 hours. A changed tariff needs a fresh review.

The December edition stops starting checks at midnight in Oslo on 31 December. This leaves 24 hours for verified 2026 amounts to expire before 1 January. Before extending the window, confirm the applicable tariff year and any holiday exceptions. Retire a seasonal supplement when its terms no longer apply.

## Adding an offer

1. Read the official page for this venue. Match the period, every price, admission class, age rule and restriction. Check for separate ticket pages, notices and image-only terms. Record the evidence in the review and the verified offer in the Norwegian seed.
2. Run the following in a Node ES module from the repository root, substituting the reviewed ID. Inspect the returned hashes before editing the manifest.

```js
import seed from "./public/pilots/no/catalog.v1.json" with { type: "json" };
import { fetchNordicSource } from "./scripts/nordic-source-resilience.mjs";
import { norwegianTariffFingerprint } from "./scripts/norwegian-reviewed-admission.mjs";

const venue = seed.facilities.find(f => f.id === "no-garnes");
const html = await fetchNordicSource(venue.sections[0].admission[0].url);
console.log(norwegianTariffFingerprint(venue, html));
```

3. In the collector, record the offer hash under the venue ID and the page hash under the exact URL. SHA-256 binds the venue identity and all offer fields except the check time. The page hash covers the title and normalized visible text. Bergen checks the two municipal ticket and age-policy sections independently of schedule changes. The AdO and Nordnes counters and temperature readings vary by minute and are excluded.
4. For a poster, inspect the image and register its exact URL and SHA-256 of the response bytes in `posters` before generating the page fingerprint. For a separate notice, include the second URL in the venue route and its reviewed hash in `pages`. Nordnes Christmas swimming is the existing example.
5. Update [the test expectations](../tests/norwegian-reviewed-admission.test.mjs). Run `node --test tests/norwegian-reviewed-admission.test.mjs` and repeat with `SWIM_LIVE_NORWEGIAN_TARIFFS=1`. Replay the importer twice against the previous publication. Check timestamps advance only on verified offers, including when a shared source changes or a poster disappears.

## Next review

Start with [Drammensbadet](https://drammensbadet.no/billetter-og-priser/) and [Eknes](https://drammensbadet.no/eknes-svommehall/). Both returned text containing the recorded amounts on 12 December. Check the categories and terms separately before enabling checks.

The ordinary downloader returned pages for [Bølgen](https://bolgenbad.no/priser/) and [Oltedal](https://www.gjesdal.kommune.no/tjenester/kultur-idrett-og-fritid/fritid/svommehall/) but the visible text used by this collector lacked the reviewed amounts. [Råholt Bad](https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/priser-raholt-bad-2020/) failed during fetch. Keep all three out of automatic checks until complete evidence is available.
