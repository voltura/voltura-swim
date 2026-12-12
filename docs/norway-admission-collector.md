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

## Batch 2 · Drammen through Grimstad

On 12 December 2026 the review added 19 of the next 21 tariffs. The two batches together cover 44 offers, 41 distinct HTML pages and three posters. See the [admission review](norway-admission-review.md) for all 21 source URLs and rate periods.

- [Bølgen](https://bolgenbad.no/priser/) publishes a [2026 poster](https://bolgenbad.no/wp-content/uploads/2026/02/2026-Prisliste-in-progress-scaled.png) by lazy loading. The collector checks the image reference, responsive image list and full-size PNG bytes. Only the drop-in swimming row applies.
- [Gjesdal](https://www.gjesdal.kommune.no/tjenester/kultur-idrett-og-fritid/fritid/svommehall/) shows prices inside a collapsed panel. The reviewer opened it in Chromium and confirmed 40 kr per child and 60 kr per adult. The collector also checks the separate relocation notice. While Ålgård is under renovation, the tariff belongs to Oltedal only.
- [Drammen](https://oppkokbadstue.no/badstuer/drammen) shows 600 kr for private sauna hire beside a rolling booking calendar. The collector ignores changing slots and rejects price text inside that calendar. No other OPPKOK venue inherits the offer.
- [Fyresdal](https://www.fyresdal.kommune.no/tenester/kultur-idrett-og-fritid/symjehall) varies its related article order. The collector sorts only those labels. The [municipal rates](https://www.fyresdal.kommune.no/tenester/avgifter-og-gebyr/symjehallen---dagsbillett-og-arskort) also confirm 30 kr for adults and 10 kr for children.
- [Elverum](https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/) requires the UngINN card and identification at arrival. A proof with the card alone cannot renew.

## Batch 3 · Hábmer through Indre Fosen

On 12 December 2026 all 15 [third review](norway-admission-review.md#third-review-hábmer-to-indre-fosen) offers matched a second download from their operators. The three batches now cover 59 offers, 56 distinct HTML pages and three posters.

- [Bakkenteigen](https://www.ssn.no/trening/vestfold/studentidrettssenteret-i-vestfold) charges 50 kr for a swim drop-in. A separate 50 kr student padel price appears earlier on the page. SSN requires advance purchase the day before morning swims and lists 14 December as the last swim before Christmas. Checks end after 13 December Oslo time. Recheck rates before the announced 4 January reopening.
- [Holmestrand](https://www.holmestrandif.no/svomming/) ends autumn public swimming on 19 December. Checks end after 18 December Oslo time. Review the spring timetable before renewing.
- [Drag](https://www.hamaroy.kommune.no/tjenester/barn-unge-og-familie/svommebasseng) charges 270 kr for an hour of mixed group hire. The collector checks the hire conditions separately from the facts on the same page. [Isbjørnhallen](https://hammerfest.kommune.no/tjenester/kultur-fritid-friluftsliv/kff/svommehaller/isbjornhallen-svommebasseng/) also shares a download with the timetable. Breidablikk uses separate [admission](https://hammerfest.kommune.no/ung/fritidstilbud/liste-a-a/svommehaller/breidablikk-svommebasseng/) and [timetable](https://hammerfest.kommune.no/tjenester/kultur-fritid-friluftsliv/kff/svommehaller/breidablikk-svommebasseng/) addresses. Hammerfest's three-year free trial from summer 2025 applies to public swimming.
- [Fýri](https://fyrinorway.com/pool-club/) lists starting prices per day guest. The detailed schedule limits the 4+ morning window to weekends. [Ankerskogen](https://www.ankerskogen.no/svommehall/) shows weekend rates first and a 20 kr reduction on ordinary weekdays. Its UngINN discount ends in December.

## Batch 4 · Indre Østfold through Lier

On 12 December 2026 a second download matched all 16 [fourth review](norway-admission-review.md#fourth-review-indre-østfold-to-lier) tariffs and the separate Kragerø Resort rules. The four batches cover 75 offers, 73 distinct HTML pages and three posters.

- [Kragerø Resort](https://krageroresort.try.be/offerings/categories/692da37d50cc14ce5e09499a/dagspa#results) lists 180-minute day spa prices. Its [visitor rules](https://www.krageroresort.no/en/spa-2/) specify an extra 100 kr without advance booking, capacity permitting, and age restrictions at 15.00. Both pages must match. Register such secondary URLs in `supplements` and pass the URL as the third argument to `norwegianTariffFingerprint`.
- [Kragerø municipal pool](https://www.kragero.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrett/apningstider-svommehallen/) charges by the hour. The timetable and tariff share one download requiring HTML from the exact municipal URL. A changed schedule or price prevents a tariff renewal.
- [Hedrum](https://www.larvik.kommune.no/kultur-idrett-og-frivillighet/idrettsanlegg-og-svoemmehaller/gratis-svoemmetilbud-paa-brunla-og-hedrum/) offers free family swimming on selected Thursdays. Checks end after 16 December Oslo time, ahead of the final Thursday in week 51. Review the spring dates for week 3 of 2027 separately from Brunla.
- [Østfoldbadet](https://ostfoldbadet.no/info/priser/) identifies the tariff year in its footer link. The collector requires both this 2026 label and the reviewed table. [Atlanterhavsbadet](https://www.atlanterhavsbadet.no/priser/ordinaere-priser/) requires proof of student status and uses weekend prices throughout school holidays.

## Batch 5 · Lillehammer through Namsos

On 12 December 2026 a second operator download matched 13 [fifth review](norway-admission-review.md#fifth-review-lillehammer-to-namsos) rates. The five batches now cover 88 offers, 86 distinct HTML pages and four posters.

- [Dalen](https://www.fetsk.no/folkebad/) shows current and crossed-out prices together. The collector checks which three prices were retired before comparing the current 20, 30 and 70 kr rates.
- [Fjellhamar](https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/apningstider-og-priser/) and [Kjenn](https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/nar-har-vi-apent-og-hva-koster-det/) use different expandable ticket tables. Both were opened in Chromium and checked against the HTML. Each button must still control its reviewed table. Only Kjenn offers the 67 kr morning ticket with coffee.
- [Lustrabadet](https://www.lustrabadet.no/prisar) lists its [2026 admission prices](https://images.squarespace-cdn.com/content/v1/61f93be8ad75195f57fbe332/470e98da-fed2-44f5-9bf6-47109b1796eb/Prisar+2026.jpg) in an image. The URL ends in .jpg and the operator served WebP. The collector checks the responsive image list and full-size bytes. Review the [new prices](https://www.lustrabadet.no/heim/nye-prisar-fr-1-januar-2027) before extending into 2027.
- [Skjetten](https://www.tritonlillestrom.no/folkebad) has different end dates for morning swimming and free adult sessions. Checks stop after 17 December Oslo time, ahead of the last free Friday session on 18 December.
- [Sørlandsbadet](https://sorlandsbadet.no/priser) publishes all three price periods in embedded product data. The fingerprint includes the entire product list and future publication notice, excluding only the server clock.

[Bø Sommarland](https://www.sommarland.no/priser-og-apningstider/priser) needs a fresh review for next summer. Confirm [Riviera](https://hotelriviera.no/en/day-spa) morning packages against the December [pool notice](https://hotelriviera.no/en/pool-wellness) before scheduling renewals. [Polarbadet](https://www.polarbadet.no/priser/) returned the expandable ticket buttons without the rates in the downloaded HTML. The five OPPKOK booking pages also require JavaScript. Those offers retain their original check times.

## Lyngen municipal checks

Outside the 88 offers above, Eidebakken and Lenangen share [municipal hours and 2026 prices](https://www.lyngen.kommune.no/tjenester/kultur-og-fritid/svommehaller) and [visitor rules](https://www.lyngen.kommune.no/artikler/2025/q1/2025-02-05-trivselsregler-i-bassenget). The [Lyngen collector](../scripts/lyngen-pool-hours.mjs) can renew its own unchanged prices after 12 hours when both pages and that venue's timetable still match. This requires no extra requests and expires with the timetable edition after 20 December Oslo time. The municipal table omits age 16.

## Next review

[Råholt Bad](https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/priser-raholt-bad-2020/) timed out connecting to port 443 after ten seconds. Repeat that URL on Lenovo before considering a different client. [Tafjord](https://www.fjord.kommune.no/tenester/kultur-idrett-og-fritid/tafjord-friluftsbad/) lists June–August 2026 only. Review its next summer schedule and rates before enabling automatic checks.
