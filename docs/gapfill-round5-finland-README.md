# Finnish round-5 gap-fill adapters — DRAFT, NOT wired, NOT Lenovo-validated

Research-only draft, 2026-12-08/09. Strict fail-closed rules: exact
week/exception lines, dated records only from an allow-list, a changed page
throws, never publishes wrong hours. Edition window 2026-12-08 → 2027-01-31.
Tests use only captured fixtures. No dependencies — plain Node built-ins.

## What this round adds

| Venue | Id | Change | Status |
| --- | --- | --- | --- |
| Kuhmon uimahalli | `fi-kuhmon-uimahalli` | NEW parser | 21–27.12 week block + 1.1/6.1 closed by stated rule. 28–30.12 unpublished; 31.12 closes by 16:00, exact time unpublished, not encoded. |
| Karhulan uimahalli | `fi-karhulan-uimahalli` | NEW parser | 31.12 open 06:30–18:00 (eve rule, from confirmed 1.1 closure) + 1.1.2027 closed. 6.1 unknown, not emitted. |
| Ikaalisten kylpylä (Vesitropiikki) | `fi-ikaalisten-kylpyla` | SUPERSEDES round 4 | Week + 24/25/26.12 from the Christmas programme; 23.12, 31.12, 1.1, 6.1 at normal week hours, marked `derived: true` (see below). |

On merge, replace the round-4 Ikaalinen registry entry with this one; Kuhmo
and Karhula are new. Do not merge both Ikaalinen versions.

## The Ikaalinen derived records — read before wiring

The four records for 23.12, 31.12, 1.1 and 6.1 rest on the operator's own
statement "Vesitropiikkimme palvelee vuoden jokaisena päivänä!" plus the
published week table and the absence of any published exception for those
dates. That is a derivation from an explicit claim, not a guess — but the
24.12 exception (8:00–20:00) proves exceptions do happen. **Lenovo must
check the resort's pages for a published exception before wiring; if in
doubt, drop the four derived records and keep only 24/25/26.12.**

## Lenovo validation needed (before wiring)

- Kuhmo: confirm the raw-HTML layout of the week blocks (fixtures reproduce
  rendered page text).
- Karhula: confirm the hyvinvointia 1.1.2027 closure is still listed and the
  kotka.fi eve rule still applies. Note the cold pool is currently closed
  for a technical fault (kotka.fi) — do not publish it as open.
- Ikaalinen: see the derived-records warning above; confirm the programme
  times are hall hours (swim −30 / entry −60 applied).
- Teuva Christmas hours live only in an image on teuva.fi
  (`Uimahalli-joulukuu-tammikuun-alku-840x594.png`) — needs a visual read.
- Kitee Christmas slots may be in the online calendar (kitee.asio.fi) —
  needs a browser look; the miunhyvinvointi exception list mixes service
  points and was not used for an adapter.

## Verified facts for the seed (not hours)

- Rautalampi pool: length 16.6 m, width 8 m — the municipal page's "8 m"
  is the width, per the municipality's own tourism site (visitrautalampi.fi)
  and LIPAS (16.6 × 8 m, 132.8 m², depth 0.8–2 m). Address: a third variant
  appeared, "Matti Lohen tie 4" (visitrautalampi.fi), alongside Koulutie 14
  (LIPAS) and Koulutie 16 (municipal site/poster); round-4 recommendation
  (Koulutie 14) stands.
- Luumäki pool: 15 × 5 m, depth 1.2–1.6 m, water 28.5 °C (luumaki.fi wins
  over huts.fi ~27 °C); hot tub, neck-massage points, counter-current unit.
  Operator: Sotiemme Luumäen Veteraanit ry, contact Anne Pylväläinen
  040 583 3719. Christmas hours still unknown.
- Kunnonpaikka: spa almost certainly open 31.12 (New Year packages include
  free spa use + 31.12 buffet/dance) but no hours published — do not encode.
- Kitee: 24/25/26.12 likely closed (miunhyvinvointi.fi, fits the city's
  public-holiday pattern) — aggregator-sourced, not adapter-grade.
- Tiera Resort: Taivalkoski council 1.12.2026 terminated the pool service
  agreement with Tiera Resort Oy (notice period applies) and authorised
  renegotiation; Tiera is the only producer, direct award under §40.
  No service interruption published; venue status unchanged.
- Teuva wash/close: the live teuva.fi page says BOTH 15 min (info bullet)
  and 10 min (Järjestyssäännöt) — operator contradicts itself; needs a
  phone call or seed decision, do not encode either.
- Piispala week hours: Tue 11.30–13 + 16.30–20, Thu 16.30–20, Sat 10–16;
  Tue morning session ends 15.12. Christmas unknown.
- Sysmä: adult pool 17 m, children's 10 m, warm therapy pool (LIPAS);
  Mon/Sun/public holidays closed. Temps still unpublished.

## Still unknown (phone-call-only unless a page appears)

Temps: Konnevesi therapy pool, Rautalampi pool temp, Sysmä pool temps.
Christmas: Kitee 23.12/31.12/1.1/6.1, Piispala all dates, Virkku all dates,
Kuhmo 28–30.12, Kinnula 23/24/25/31.12 + 1.1/6.1, Kunnonpaikka 31.12 hours,
Uusikaupunki 6.1, Katariina 1.1/6.1, Karhula 6.1, Luumäki all dates, Teuva
Christmas (image-only). SaniFani demolition still unconfirmed.

## Run

```sh
node --test tests/
```

13 tests, all passing locally 2026-12-08/09. No `npm install` needed.
