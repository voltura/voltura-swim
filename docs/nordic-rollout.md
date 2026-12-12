# Nordic catalogues

The same Swim app serves Sweden and the five new catalogues. The first-visit chooser is available in development. A production build uses it once the first additional catalogue has qualified for launch. Previous Swedish facility and browsing URLs keep their original paths.

## Catalogue review

| Catalogue | Local preview | Pilot area | Current scope |
| --- | --- | --- | --- |
| Åland | [`/ax/`](http://127.0.0.1:5173/ax/) | All 16 municipality reviews complete | [Ten verified listings](aland-coverage.md) |
| Norway | [`/no/`](http://127.0.0.1:5173/no/) | All 15 counties | [228 listings across 132 municipalities](norway-coverage.md) |
| Finland | [`/fi/`](http://127.0.0.1:5173/fi/) | All 18 mainland regions | [366 listings in 183 municipalities](finland-coverage.md) |
| Denmark | [`/dk/`](http://127.0.0.1:5173/dk/) | All five regions | [274 listings in 95 municipalities](denmark-coverage.md) |
| Iceland | [`/is/`](http://127.0.0.1:5173/is/) | All eight regions | [159 listings in 57 municipalities](iceland-venue-audit.md) |

Review venue candidates under the [Swedish catalogue source rules](sweden-rollout.md). Keep the physical municipality, source, check time, and public access evidence for each listing. Keep the municipality in review until its coverage audit is complete. A pilot snapshot lives under `public/pilots/<catalogue>/catalog.v1.json` and uses the existing catalogue schema plus a catalogue code. Its venue and section IDs carry the catalogue prefix.

### Lane-count audit, 7 December 2026

The audit inventoried all 938 listings in the five added catalogues and filled 98 previously blank lane counts. Operator and municipal pages, swimming club facility descriptions, competition documentation and facility directories supplied the counts. The numbers describe documented pool configurations. Lane bookings and public allocations depend on the venue’s schedules.

| Catalogue | Pool counts added | Lap pools with a count | Documented lap pools without a count |
| --- | ---: | ---: | ---: |
| Finland | 41 | 63 | 160 |
| Norway | 24 | 31 | 25 |
| Iceland | 17 | 20 | 49 |
| Denmark | 16 | 158 | 2 |
| Åland | 0 | 2 | 0 |

The audit also documented 21 previously missing lap-pool records within existing venues and classified Siltamäki’s existing 17 m basin as a lap pool based on the operator’s four-lane specification. Some venues still lack enough pool information to determine whether they have a marked lap basin. Denmark’s remaining documented gaps are Herlufmagle Friluftsbad and Islands Brygge. Both of Åland’s existing eight-lane counts were corroborated. [Siltamäki](https://www.urheiluhallit.fi/hallit/siltamaki/) · [Herlufmagle](https://www.herlufmaglehallen.dk/svoemmebad/) · [Islands Brygge](https://svoemkbh.kk.dk/swimming-facilities/harbour/harbour-pools/islands-brygge?language=da) · [Mariebad](https://www.mariehamn.ax/sites/default/files/attachments/guidedocument/folder-mariebad_web.pdf#page=2) · [Ålands Idrottscenter](https://www.idrottscenter.com/)

Counts are attached to the appropriate length and basin. Examples include AdO’s ten-lane 50 m configuration, Roskilde’s eight-lane 50 m and five-lane 25 m pools, and Ásvallalaug’s ten-lane 50 m configuration. [AdO](https://adoarena.no/om-ado-arena/fasilitetene/) · [Roskilde](https://www.roskildebadene.dk/da-dk/vores-svommehaller/roskilde-badet/faciliteter/bassiner/) · [Ásvallalaug](https://www.sh.is/%C3%A1smegin-m%C3%B3t-2026)
## Amenities, filter data, hours and photos

On 7 December 2026 the field audit measured the five local snapshots, requested 799 distinct HTTPS venue sources, and followed up with named municipal and operator pages. It patched 99 venue records. A successful response is an indication that the source loaded. Shared directories, generic text, classes held elsewhere and hotel-guest-only hours require separate venue-specific evidence.

| Catalogue | Records patched | Current admission or swim hours | Pool lengths | Pool temperatures usable by the filter | Venues with photos | Confirmed amenity values added |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Åland | 3 | 2 → 2 | 3 → 3 | 2 → 2 | 0 → 1 | 2 |
| Denmark | 40 | 16 → 21 | 152 → 154 | 3 → 15 | 0 → 4 | 56 |
| Finland | 25 | 14 → 25 | 227 → 227 | 200 → 202 | 0 → 3 | 47 |
| Iceland | 13 | 22 → 25 | 58 → 58 | 0 → 3 | 0 → 2 | 12 |
| Norway | 18 | 11 → 14 | 11 → 16 | 2 → 5 | 0 → 2 | 41 |

Hours counts include schedules whose published date windows cover the audit day. The Open now filter also applies the existing three-hour freshness limit. Reviewed snapshot hours remain visible in the timetable beyond that limit, subject to their date windows. Holiday exceptions and facility-specific restrictions still apply. The temperature count requires an exact temperature, a documented range or a minimum. An approximate figure can appear in the venue details. Hours, temperatures and amenities still have substantial gaps, and outdoor baths may lack an upcoming season schedule. Unknown amenities remain unclassified. Each photo links to the file’s source and credits its author and licence. There are venues without a verified reusable photo in every catalogue.

- **Åland.** Mariebad received a licensed exterior photo. Käringsund links to separately bookable saunas and hot tubs, and Havsvidden’s poolhouse notes now include its low-season visitor windows. Mariebad’s adventure-area repair notice continues to suppress its hot tub in the filter. [Mariebad photo](https://commons.wikimedia.org/wiki/File:Mariebad_Mariehamn_(Kenny_McFly).jpg) · [Käringsund](https://www.karingsund.ax/aktiviteter/bastu-bad-chillax) · [Havsvidden](https://www.havsvidden.com/en/information)
- **Denmark.** Copenhagen’s published pool tables supply temperatures and dimensions. Aarhus swim schedules distinguish admission, pool exit and adult-only windows where the operator specifies them. The Ørestad opening-date conflict remains in the visit notes. [Bellahøj](https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/bellahoej-svoemmestadion) · [Badeanstalten Spanien](https://vigirbyenpuls.dk/svoemmehaller/badeanstalten-spanien/aabningstider) · [Aarhus Svømmestadion](https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider)
- **Finland.** The Mäkelänrinne lap lengths now reflect the operator’s 50 m and 25 m configurations. Several Helsinki halls have verified public hours with school or club sessions accounted for. Flamingo’s adults-only spa and waterpark use separate hours and amenities. [Mäkelänrinne](https://www.urheiluhallit.fi/hallit/makelanrinne/) · [Flamingo](https://www.flamingospa.fi/info/aukiolo/) · [Vesi-Jatuli](https://www.ouka.fi/uimahallit/uimahalli-vesi-jatuli)
- **Iceland.** Reykjavík’s eight baths have exact Christmas and New Year exceptions. Published city schedules reflect Sundhöll’s return to regular hours. Its two 25 m pools and Laugardalslaug’s 50 m pools now have temperatures. Akureyri, Glerárlaug and Hrísey received their published winter opening windows. [Reykjavík schedule](https://reykjavik.is/sundlaugar/afgreidslutimi) · [Holiday exceptions](https://reykjavik.is/en/news/2026/holiday-hours-swimming-pools-museums-libraries-geothermal-beach-and-family-park-and-zoo) · [Visit Akureyri](https://www.visitakureyri.is/static/files/2012-VISIT/pdf/activities-and-opening-hours-summer-2026.pdf#page=2)
- **Norway.** Pirbadet records a separate last admission and pool closing time. AdO and Tromsøbadet now have published opening or admission windows. Several Oslo baths received pool dimensions or amenity evidence. [Pirbadet](https://www.pirbadet.no/apningstider/) · [AdO](https://adoarena.no/apningstider/) · [Tromsøbadet](https://www.tromsobadet.no/apningstider) · [Tøyenbadet](https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/toyenbadet/)

### Source failures on Lenovo

Sources that initially failed were retried from Lenovo using HTTPS and normal certificate validation. Vesi-Jatuli and Blue Lagoon have working operator replacements. The three Kurikka outdoor pools use their LIPAS entries with a link to the municipal guide. The remaining records retain their last verified data.

| Venue record | Exact URL tested | Observed result |
| --- | --- | --- |
| dk-hvide-sande-svoemmehal | `https://hvidesandehallen.dk/svommehal/` | HTTP 403 |
| dk-hjortespringbadet | `https://go.herlev.dk/hjortespringbadet/aabningstider-og-priser` | HTTP 403 |
| dk-korsoer-svoemmehal, dk-slagelse-svoemmehal | `https://svoemmehal.slagelse.dk/` | HTTP 403 |
| fi-ametistikylpyla | `https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/kylpyla` | HTTP 429 |
| dk-vandhalla | `https://www.vandhalla.dk/priser` | SSL certificate OpenSSL verify result: unable to get local issuer certificate (20) |
| fi-lapland-hotels-saagan-kylpyla | `https://www.laplandhotels.com/fi/hotellit-ja-kohteet/yllas/lapland-hotels-saaga/kylpyla` | HTTP 429 |
| fi-haukiputaan-uimahalli-vesi-jatuli | `https://www.ouka.fi/uimahallit/vesi-jatulin-uimahalli` | HTTP 404 |
| fi-kotkan-uimala-katariina, fi-katariinan-maauimala | `https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/` | SSL certificate OpenSSL verify result: unable to get local issuer certificate (20) |
| fi-pajulahden-uimahalli | `https://pajulahti.com/wp-content/uploads/2025/01/Yleishinnasto_2025_2.pdf#page=4` | Could not resolve host: pajulahti.com |
| fi-sarvijoen-maauimala | `https://kurikka.fi/vapaa-aika-ja-matkailu/liikunta/uimarannat/sarvijoen-maauimala-jurva/` | HTTP 404 |
| fi-niemenkylan-maauimala | `https://kurikka.fi/vapaa-aika-ja-matkailu/liikunta/uimarannat/niemenkylan-maauimala-jurva/` | HTTP 404 |
| fi-narvijoen-maauimala | `https://kurikka.fi/vapaa-aika-ja-matkailu/liikunta/uimarannat/narvijoen-maauimala-jurva/` | HTTP 404 |
| is-blue-lagoon | `https://support.bluelagoon.com/hc/en-us/articles/360006000617-Is-pre-booking-necessary` | HTTP 403 |
| is-laugar-spa | `https://www.worldclass.is/verslun/vorur/adgangur-i-badstofu-laugar-spa` | HTTP 404 |
| fi-nokian-kylpylahotelli-eden | `https://www.scandichotels.com/fi/hotellit/scandic-eden-nokia/kylpyla` | HTTP/2 stream 1 was not closed cleanly: INTERNAL_ERROR (err 2) |
| fi-kylpyla-scandic-laajavuori | `https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla` | HTTP/2 stream 1 was not closed cleanly: INTERNAL_ERROR (err 2) |
| fi-scandic-aulangon-kylpyla | `https://www.scandichotels.com/fi/hotellit/scandic-aulanko/kylpyla` | HTTP/2 stream 1 was not closed cleanly: INTERNAL_ERROR (err 2) |
| no-hotel-norge-pool-spa | `https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa` | HTTP/2 stream 1 was not closed cleanly: INTERNAL_ERROR (err 2) |

### Norway and Denmark opening-hours follow-up

| Catalogue | Venues with current hours | Newly supported by the collector |
| --- | ---: | --- |
| Norway | 14 → 25 | Five Bergen pools and six Stavanger pools |
| Denmark | 21 → 24 | Four existing Aarhus listings |

- **Bergen.** The collector reads each hall by name from the shared municipal page. Ortun has separate times for its 25 m training pool and its warm teaching pool. Slåtthaug opens an hour later on 17 December. The reviewed hours run through 22 December while holiday hours await confirmation. [Bergen public hours](https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller)
- **Stavanger.** The collector checks the three displayed calendar weeks and weekday order. It records the pool exit and last admission separately. Stavanger Svømmehall has a separate weekday lap-swim schedule because the pool is divided without lanes on weekends. [Stavanger facilities and times](https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/)
- **Aarhus.** The collector reads each public timetable and its Christmas list, including adult-only sessions. Aarhus Svømmestadion distinguishes 25 m short-course and 50 m long-course days and had an extra short-course day on 7 December. Its image is credited to RhinoMind under CC BY-SA 4.0. [Aarhus schedule](https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider) · [Photo licence](https://commons.wikimedia.org/wiki/File:Aarhus_Sv%C3%B8mmestadion.jpg)
- **Other Danish venues.** Roskilde Badet received holiday hours, Maglegårdsbadet received weekday morning swims, and Nordvest in Silkeborg received separate pool times with restricted sessions identified. These three use reviewed local snapshots. [Roskilde Badet](https://www.roskildebadene.dk/da-dk/abningstider/) · [Maglegårdsbadet](https://www.roskildebadene.dk/da-dk/kontakt/) · [Nordvest](https://nordvestbadet.silkeborg.dk/aabningstider)

| Facility | Exact URL tested | Observed result |
| --- | --- | --- |
| Svømmecenter Nordvest | `https://nordvestbadet.silkeborg.dk/aabningstider` | HTTP 403 from the workstation. Lenovo returned HTTP 200 and supplied both pool schedules. |
| Frognerbadet | `https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/frognerbadet/` | The existing Oslo parser did not find its ticket-counter and swim-closing terms. The site confirmed the ongoing renovation, and the previous catalogue closure was retained. |

The new collector adapters were run locally against the official sources. The existing three-hour limit for Open now still applies. The Bergen and Aarhus adapters require a new review after the verified edition ends.

### Finland, Åland and Iceland opening-hours follow-up

| Catalogue | Venues with current public hours | Official sources tested with the collector |
| --- | ---: | --- |
| Finland | 25 → 37 | Four Espoo, five Vantaa and three Oulu pools |
| Åland | 2 → 2 | Mariebad and Ålands Idrottscenter |
| Iceland | 25 → 28 | Eight Reykjavík and two Kópavogur pools |

- **Finland.** Espoo, Vantaa, Oulu and Petrelius schedules distinguish last admission from pool exit where the city publishes both. The Oulu pages give exact Christmas and New Year hours. Raatti’s Finnish Sunday row shows both hours and a closure, so ordinary Sundays are unconfirmed. Impivaara’s partial reopening is for named groups. Its public pool reopening date remains unconfirmed. [Leppävaara](https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/leppavaaran-uimahalli) · [Tikkurila](https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/tikkurilan-uimahalli) · [Raatti](https://www.ouka.fi/uimahallit/raatin-uimahalli) · [Linnanmaa](https://www.ouka.fi/uimahallit/linnanmaan-uimahalli) · [Vesi-Jatuli](https://www.ouka.fi/uimahallit/uimahalli-vesi-jatuli) · [Impivaara](https://www.turku.fi/ajankohtaista/impivaaran-uimahallin-25-metrin-allas-ja-lasten-altaat-avataan-rajatuille-ryhmille)
- **Åland.** Verified Mariebad and Ålands Idrottscenter’s public schedules. Havsvidden’s low-season hours apply to booked day visitors. Folkhälsan’s reception hours are listed alongside its separate pool booking requirement. [Havsvidden](https://www.havsvidden.com/en/information) · [Folkhälsan](https://www.folkhalsan.fi/boka/konferens-och-moten/konferens-och-moten-i-allaktivitetshuset-i-mariehamn)
- **Iceland.** Reykjavík and Kópavogur use each pool’s published holiday entries. The main Kópavogur pool’s Christmas Day hours are unconfirmed. Added Borgarnes’s weekly hours and updated the three Hafnarfjörður pools in the local snapshot. Borgarnes and Hafnarfjörður’s holiday hours still need confirmation. [Reykjavík](https://reykjavik.is/sundlaugar/afgreidslutimi) · [Borgarnes](https://www.borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar) · [Hafnarfjörður](https://hafnarfjordur.is/thjonusta/ithrottir-og-utivera/sundlaugar/)

| Facility | Exact URL tested | Observed result |
| --- | --- | --- |
| Petrelius | `https://www.turku.fi/petreliuksen-uimahalli` | Workstation request timed out. Lenovo returned HTTP 200. |
| Impivaara | `https://www.turku.fi/impivaaran-uimahalli` | Workstation request timed out. Lenovo returned HTTP 200. |
| Ásvallalaug, Suðurbæjarlaug and Sundhöll Hafnarfjarðar | `https://en.hafnarfjordur.is/services/sports-and-outdoors/swimming-pools/` | Workstation and Lenovo timed out. The Icelandic municipal page supplied regular hours. |

The new adapters retain previous check timestamps if the source cannot be parsed. The holiday editions require review before their verified date windows end.

### Remaining opening-hours gaps

- **Oulu.** The city’s Suomi.fi service records corroborate Raatti’s regular Sunday hours of 08:00–21:00 at the venue, with last admission at 20:00 and pool exit at 20:30. They also give 6 January hall hours for Raatti (07:00–15:30), Linnanmaa (08:00–15:15) and Vesi-Jatuli (09:00–17:00). The pool pages still supply the regular schedules and Christmas exceptions. [Raatti](https://www.suomi.fi/palvelut/palvelupiste/raatin-uimahalli-oulun-kaupunki/b9e640a4-08dc-41da-8543-39077522dc1d) · [Linnanmaa](https://www.suomi.fi/palvelut/palvelupiste/linnanmaan-uimahalli-oulun-kaupunki/bc0c0c2c-5774-48a9-9013-843405ad379a) · [Vesi-Jatuli](https://www.suomi.fi/palvelut/palvelupiste/uimahalli-vesi-jatuli-oulun-kaupunki/492a455d-b59a-4c1d-8638-8943ae18de71)
- **Hafnarfjörður.** The collector reads six Christmas and New Year entries per pool from the municipality’s individual venue pages. Those are the published standing schedules, pending any superseding date-specific announcement. The municipal news search surfaced separate notices for earlier years. [Ásvallalaug](https://hafnarfjordur.is/sundlaug/asvallalaug/) · [Suðurbæjarlaug](https://hafnarfjordur.is/sundlaug/sudurbaejarlaug/) · [Sundhöll Hafnarfjarðar](https://hafnarfjordur.is/sundlaug/sundholl-hafnarfjardar/)
- **Borgarbyggð and Kópavogur.** Borgarnes’s official contact is listed alongside its unconfirmed holiday hours. The same municipal source confirms that Varmaland is closed until June 2027, with the exact reopening day unresolved. The main Kópavogur pool’s official table still omits Christmas Day. [Borgarbyggð](https://borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar) · [Kópavogslaug](https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/kopavogslaug)
- **Turku and Åland.** Turku estimates a public reopening around the turn of the year for Impivaara and has yet to announce the day. Petrelius’s published holiday section only covers Independence Day. Both records have updated operator contacts. Havsvidden’s 2026 New Year package includes overnight accommodation and pool access. Havsvidden remains booking-only, with separate day-visitor holiday hours unconfirmed. Mariebad still reports the adventure pool, children’s pool and hot tub closed for repair. [Impivaara](https://www.turku.fi/impivaaran-uimahalli) · [Petrelius](https://www.turku.fi/petreliuksen-uimahalli) · [Havsvidden package](https://www.eckerolinjen.se/en/new-years-package-at-havsvidden) · [Mariebad](https://www.mariehamn.ax/idrott-och-fritid/badhuset-mariebad)

### Priority hours and amenity filters

| Catalogue | Venues with public hours before and after this pass |
| --- | ---: |
| Finland | 37 → 47 |
| Åland | 2 → 2 |
| Iceland | 28 → 33 |

- Finland’s additions cover four Lahti pools, both municipal pools in Kuopio and both indoor municipal pools in Pori, with published holiday exceptions and distinct swim and admission cutoffs. Added regular day-visitor hours for Turun Caribia and Ikaalinen. Their public holiday hours remain unconfirmed. Lippumäki’s renovation is scheduled to begin in week 3 of 2027, with reopening due by 1 July. [Lahti](https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/) · [Kuopio Kuntolaakso](https://www.kuopio.fi/kohteet/kuntolaakson-uimahalli/) · [Kuopio Lippumäki](https://www.kuopio.fi/kohteet/lippumaen-uimahalli/) · [Pori exceptions](https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/poikkeavat-aukioloajat/) · [Turun Caribia](https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/turun-caribia/kylpyla-ja-hoidot/) · [Ikaalinen](https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto)
- Iceland’s additions cover two pools in Mosfellsbær and three in Reykjanesbær, including Vatnaveröld’s 50 m indoor pool. Laugar Spa now has a working operator link, advance-booking hours, and sauna, hot tub and relaxation-area evidence. The Blue Lagoon and Krauma have verified relaxation-area evidence. [Mosfellsbær](https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/) · [Vatnaveröld](https://www.reykjanesbaer.is/mannlif/sundlaugar/vatnaverold) · [Laugar Spa](https://laugarspa.is/en/badstofa) · [Blue Lagoon](https://support.bluelagoon.com/hc/en-us/articles/360005870577-Is-there-an-out-of-water-relaxation-area) · [Krauma](https://www.krauma.is/en/Krauma-relaxation-spa-saunas)
- Leppävaara has two verified hot tubs and an eight-lane 25 m lap pool. Its diving pool is identified separately from the lap pool. Flamingo’s heated relaxation loungers are part of the adults-only spa. Mariebad’s private relax hot tub and Havsvidden’s wood-fired tub are described with the separate booking requirements. [Leppävaara](https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/leppavaaran-uimahalli) · [Flamingo](https://www.flamingospa.fi/en/info/tickets-and-pricing-2/) · [Mariebad](https://www.mariehamn.ax/idrott-och-fritid/mariebad/relaxavdelning) · [Havsvidden](https://www.havsvidden.com/sv/aktiviteter)
- Petrelius and Borgarnes’s holiday hours, Kópavogslaug’s Christmas Day hours and Impivaara’s public reopening date remain unconfirmed in the current operator sources.

## Geography and flags

[Statistics Norway’s Klass](https://data.ssb.no/api/klass/v1/api-guide.html) supplies the Norwegian divisions, from tables 104 and 131 for 2026. [Statistics Finland’s 2026 classifications](https://stat.fi/en/luokitukset/tupa) supply Finland and Åland’s municipality codes and names. [Statistics Denmark’s classification](https://www.dst.dk/da/Statistik/dokumentation/nomenklaturer/nuts) supplies the Danish hierarchy. Apply the [Region Østdanmark change](https://www.retsinformation.dk/eli/lta/2026/1160) from January 2027. [Statistics Iceland’s MAN02005 table](https://px.hagstofa.is/pxen/pxweb/en/Ibuar/Ibuar__mannfjoldi__2_byggdir__sveitarfelog/MAN02005.px/) supplies the Icelandic municipality codes and names. Iceland uses the eight [Nordregio geographic regions](https://pub.nordregio.org/r-2026-2-state-of-the-nordic-region-2026/r-2026-2-state-of-the-nordic-region-2026.pdf#page=13) for browsing.

Device location is checked on-device only when the visitor asks for a suggestion. The app remembers the catalogue the visitor selects. The boundary asset uses [Natural Earth 1:10m map units v5.1.2](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2) under the public domain and the [geoBoundaries Denmark ADM0 snapshot](https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/DNK/ADM0/geoBoundaries-DNK-ADM0_simplified.geojson) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The boundary coordinates are simplified or rounded for country suggestions. The flags use the existing [flag-icons](https://github.com/lipis/flag-icons) set and [licence](../public/flags/LICENSE.txt).

## Refresh and publish

The 8 December national launch review covers 1,001 distinct venues across all regions of the five new catalogues. Each listed section has a dated facts source and a visitor link. The country reports document how national sources, operators and municipalities were used to check day access, and which questions remain open. The final pass consolidated two records for Badeparken Langesund and updated the schedules at KAI and Ørestad. [Badeparken public access](https://www.strawberry.no/spa/norge/langesund/badeparken/) · [KAI](https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/kai-vandkulturhuset-papiroeen) · [Ørestad](https://svoemkbh.kk.dk/en/swimming-facilities/swimming-centres/orestad-svommehal)

Åland qualifies through its completed municipality reviews. The other four catalogues qualify through the [recorded national launch reviews](../data/nordic-launch-reviews.json). These reviews identify the exact inventory of venues, sections and municipality assignments. An inventory change must pass the municipality review check or have a fresh national review. Hours and other sourced facts can continue to refresh. Detailed reviews remain open in 25 Icelandic, 83 Danish, 124 Norwegian and 176 Finnish municipalities with listings. Known missing hours, amenities and images remain visible as gaps in the catalogue or in its coverage notes.

- `npm run dev` serves the pilot snapshots. Set `VITE_SWIM_PILOTS=1` for a local production-style build with pilot pages excluded from the sitemap. A default build leaves the pilot routes and snapshots out of the Pages artifact.
- Run `node scripts/prepare-nordic-catalogue.mjs <input-catalogue.json> <new-candidate-directory>` to prepare a release and the matching facility ID index. The live adapters cover the named Åland, Finnish and Icelandic pools above, compatible Oslo municipal pool calendars, nine Copenhagen swim halls, four Odense swim halls, five Bergen pools, six Stavanger pools and four Aarhus halls. Use the last good candidate or confirmed release as the input for later checks. A failed parse carries the original source timestamps forward. Other venues currently use reviewed snapshots. See the [Norway coverage review](norway-coverage.md) and [Denmark coverage review](denmark-coverage.md).
- On Lenovo, invoke `run-publisher.sh` with `SWIM_MARKET=ax|no|fi|dk|is` and the existing publisher credentials. Use the staging service state and `SWIM_STAGING=1` for staging. The publisher creates the market's data directories inside the existing data root on its first upload. The runner locks and reads the market's own state. `refresh` starts from the last confirmed snapshot, `reseed` starts from the checked-in catalogue when curated venue records have changed, and `rollback` republishes that market's previous snapshot. Deploy the updated protected runtime using the [collector release guide](../deploy/collector-release/README.md) before the first Nordic staging run.
- Verify staging for all five catalogues. For the coordinated launch, set the Pages variable `SWIM_PUBLISHED_MARKETS` to `ax,dk,fi,is,no` before merging the reviewed release commit into `main`. The workflow leaves the currently deployed app in place if any production catalogue or index is unavailable. Publish the compatible report and rating endpoints and complete the first Lenovo production run, then rerun the Pages workflow for the reviewed commit. Verify the app, current release pointers, deep links, and report and rating endpoints against that release.
- Run `node scripts/check-nordic-publication.mjs --staging` to check staged pointers, snapshots and facility indexes over HTTPS. The Pages workflow verifies the equivalent production files against the catalogue used to build its pages. From the clean, reviewed checkout on Lenovo, run `sudo bash deploy/lenovo-refresh/install-nordic-refresh.sh --publish-first FULL_REVIEWED_SHA` to install the reviewed runtime, publish each market, verify all production files and enable recurring refreshes. Omit the SHA when that runtime is already active. Run without the flag to install the timers for already published releases.
- The five catalogue homes link to 24 featured city guides on their municipality URLs. These pages use the same result cards, compact list, sort and map controls as Stockholm. Country and language prefixes distinguish the URLs. Municipalities with no listings and pilot pages use `noindex` and are excluded from `sitemap.xml`.
- Once a catalogue is public, verify the live `robots.txt` and `sitemap.xml`, spot-check its featured guides and facility URLs for HTTP 200 and a self-canonical URL, and check reciprocal language links. Confirm the ownership tag on the home page and submit the live sitemap in Google Search Console. Use URL Inspection to check the released country landing page and a featured city. [Google sitemap instructions](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Google URL recrawl instructions](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)
