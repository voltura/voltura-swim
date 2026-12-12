# Åland filter review, 12 December 2026

Compared [AX release 20261212T221630955Z](https://voltura.se/swim/data/ax/releases/20261212T221630955Z/catalog.v1.json) with an offline refresh using the reviewed seed. A second refresh produced identical facilities. Searches covered Swedish, Finnish and English. The table shows the candidate results from findFacilities at 12:00 UTC on 12 December with no open-now filter. These are facility attributes. Confirm the date, admission and individual pool access before planning a swim.

All ten match sauna, café and the directory's without-membership filter. All have photos and contact information. A tick means a filter match, ? means unresolved, and n/a means the listed offer is a sauna with a hot tub and has no swimming basin in the inventory. Neither ? nor n/a writes a negative into the catalogue. A dash in a measured column means no qualifying measurement.

| Operator page | Setting | Booking required | Spa | 25 m | Highest °C filter | Hot tub | Gym | Classes | Baby swim | Adaptations | Relax | Diving tower |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [Mariebad](https://www.mariehamn.ax/idrott-och-fritid/badhuset-mariebad) | Indoor | No | ✓ | ✓ | – | Closed | ? | ✓ | ✓ | ✓ | ✓ | ? |
| [Godby](https://www.idrottscenter.com/simhall/) | Indoor | No | ? | ✓ | 32 | ? | ✓ | ✓ | ? | ✓ | ? | ? |
| [Folkhälsan](https://www.folkhalsan.fi/vara-verksamhetsplatser/allaktivitetshuset-i-mariehamn) | Indoor | Yes | ? | 13.5 m only | 30 | ? | ✓ | ✓ | ✓ | ? | ? | ? |
| [Havsvidden](https://www.havsvidden.com/sv/information) | Indoor | Yes | ✓ | – | – | ✓ | ? | ? | ? | ? | ✓ | ? |
| [Adlon](https://www.alandhotels.fi/sv/hotell-adlon/bastu-pool) | Indoor | Yes | ? | – | – | ? | ? | ? | ? | ? | ✓ | ? |
| [Savoy](https://www.alandhotels.fi/sv/hotell-savoy/bastu-pool) | Indoor | Yes | ? | – | – | ? | ? | ? | ? | ? | ✓ | ? |
| [Käringsund](https://www.karingsund.ax/aktiviteter/bastu-bad-chillax) | Outdoor | Yes | ? | – | – | ✓ | ✓ | ? | ? | ? | ? | ? |
| [Brudhäll](https://www.brudhall.com/aktiviteter-pa-kokar/) | Mixed | Yes | ✓ | n/a | n/a | ✓ | ? | ? | ? | ? | ? | n/a |
| [Eckerö Camping](https://www.eckerocamping.ax/aktiviteter-aventyrsgolf-discgolf/) | Mixed | Yes | ✓ | n/a | n/a | ✓ | ? | ? | ? | ✓ | ? | n/a |
| [Grelsby Strand](https://grelsby.ax/) | Mixed | Yes | ✓ | n/a | n/a | ✓ | ? | ? | ? | ? | ? | n/a |

## Measurement and access limits

- No 50 m matches. Both 25 m pools have eight physical lanes. There is no confirmed tower at a listed venue. Beach diving platforms do not establish an indoor tower.
- Godby and Folkhälsan match 27, 28, 29 and 30 °C. Only Godby matches 32 °C, through its smaller pools. The lap pool is 28 °C. Folkhälsan lists 31–33 °C. Mariebad's approximate 27 °C does not establish a minimum.
- Mixed listings match both settings because the sauna and outdoor tub share a section. No indoor lap swimming is implied. Savoy has a staffing closure and Käringsund has a seasonal pool closure. Neither determines private hire elsewhere.

## Changes supported by operator evidence

- [Mariebad's trilingual guide, page 2](https://www.mariehamn.ax/sites/default/files/attachments/guidedocument/folder-mariebad_web.pdf#page=2) identifies baby swimming in the therapy pool. No timetable was added. The current repair notice suppresses the hot-tub match. The separately booked relax area remains distinct.
- [Eckerö Camping's service building](https://www.eckerocamping.ax/camping-husbil-husvagn-talt-med-el-eller-utan-servicehus/) has an adapted WC and shower. Day access and help entering the tub remain unconfirmed.
- [Folkhälsan booking](https://folkhalsan.timeworks.fi/shop/sv/products/1) lists €59 standard pool hire without a confirmed unit of time. The [€75 children's party](https://www.folkhalsan.fi/boka/fodelsedagskalas-och-fest-for-barn) includes one hour in the pool and one in party rooms.
- Käringsund lists two-hour sauna and tub packages at €358, €560 and €665. Extra hours cost €50, €100 and €100 respectively. These are group rates. Eight venues now have structured prices. Havsvidden and Grelsby Strand still require enquiries for relevant visitor rates.

## Refresh and dashboard reconciliation

On 12 December the local collection dashboard listed 76 questions. A replay against AX release 20261212T221630955Z resolved the four described above. No questions were hidden or marked negative. The remaining 72 are accounted for below.

| Question type | Remaining | Disposition |
|---|---:|---|
| Amenities | 49 | Unknown or outside the listed offer. See the table above. No source establishes an explicit negative for these fields. |
| Dimensions and water temperature | 14 | Four pool venues lack measurements for both fields. The other six questions concern the three sauna and tub listings. |
| Prices | 2 | Enquire at Havsvidden and Grelsby Strand. |
| Swim programmes | 7 | One scheduled booking-only entry programme at Havsvidden, one seasonal closure at Käringsund, five private booking offers without a verified public calendar. |

The filter checks cover 41 recorded positive amenity answers across all ten venues. The Mariebad outage suppresses one in the directory. Existing facts retain their original evidence date. Changed or missing required text triggers a diagnostic. Check the actual change before removing a pool, adding a new service or updating a measurement. The checks do not automatically classify new wording.

- The refresh plan has 27 HTML filter checks, two document checks, and seven timetable, supplementary and status checks. Planning counts individual roles, not unique URLs. Mariebad uses conditional PDF requests with byte checks for a full response.
- [Havsvidden in English](https://www.havsvidden.com/en/information) gives the individual weekend windows. The Swedish page confirms the season and access conditions. Both editions must match. Review before 20 December, the last covered day. Only an entry programme is renewed.
- [Käringsund opening dates](https://www.karingsund.ax/oppettider) are checked separately from sauna hire. Review the closure by 30 December. The five other booking calendars have a proposed manual review on 12 January 2027. These are internal reminders.
- [Eckerö Camping](https://www.eckerocamping.ax/aktiviteter-aventyrsgolf-discgolf/) lists five daily time choices for each of two hot tubs. Check selectable dates with the operator. The time choices do not establish daily opening.
- For a source replay set ALAND_OPERATOR_REPLAY and KARINGSUND_IMMUTABLE_REPLAY to 1 and run `node --test tests/aland-*.test.mjs tests/nordic.test.mjs`. The directory test uses the Åland route and a simulated fresh Saturday afternoon for opening filters.
