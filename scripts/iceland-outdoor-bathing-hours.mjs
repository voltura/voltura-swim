import { readSundlaugarWidget } from "./sundlaugar-widget-hours.mjs";
import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, EDITION_END, interval, pageLines, regularHours, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

const forestUrl = "https://www.forestlagoon.is/is";
const forestTermsUrl = "https://www.forestlagoon.is/is/terms-and-conditions";
const olafsvikUrl = "https://www.snb.is/is/thjonusta/ithrottir-og-tomstundir/sundlaugar/sundlaug-snaefellsbaejar";
const dalvikUrl = "https://sundlaugar.is/sundlaugasafn/dalvik/";

export function parseForestLagoonHours(html, source, _slug, terms) {
  const today = checkEdition(source);
  assertCapturedLines(pageLines(load(html)), [
    "10:00 - miðnættis (gestir þurfa að fara upp úr kl 23:30)",
  ]);
  assertCapturedLines(pageLines(load(terms ?? "")), [
    "Böðin loka kl. 23:30 og skulu allir gestir fara upp úr þá. Húsið lokar 00:00",
    "Miðinn þinn tryggir þér aðgang að Skógarböðunum á ákveðnum tíma og degi. Böðin geta eingöngu tekið á móti ákveðnum fjölda gesta á hverjum tíma svo ef þú mætir seint er ekki hægt að tryggja það að þú komist ofan í, og í þeim tilvikum ógildist miðinn. Ekki er hægt að fara fram á endurgreiðslu í þeim tilvikum.",
  ]);
  return {
    hours: [
      { ...regularHours("Opnunartími lauga", "swim", Array.from({ length: 7 }, () => [interval("10:00–23:30")]),
        today, EDITION_END, source), facilityOnly: true },
      regularHours("Aðgangur háður framboði", "entry", Array(7).fill(null), today, EDITION_END, source),
    ],
    // The regional guide has different facility hours on these dates,
    // without confirming when swimmers must leave the water.
    exceptions: unconfirmedExceptions(["2026-12-24", "2026-12-31", "2027-01-01"]),
  };
}

export function parseOlafsvikOutdoorHours(html, source) {
  const today = checkEdition(source);
  assertCapturedLines(pageLines(load(html)), [
    "Sundlaugin er opin frá kl. 07:30 - 21:00 á virkum dögum og frá kl. 10:00 - 17:00 um helgar.",
    "Sundlaugin sjálf er einnig nýtt fyrir sundkennslu og er því lokuð almenningi á vissum tímum yfir vetrartímann þegar kennsla stendur yfir.",
    "Útisvæði er þó alltaf opið almenningi. Hægt er að fara í heita potta úti og vaðlaug þótt sundkennsla standi yfir.",
  ]);
  const week = Array.from({ length: 7 }, (_, index) => [interval(index < 5 ? "07:30–21:00" : "10:00–17:00")]);
  return {
    hours: [{ ...regularHours("Útisvæði", "swim", week, today, EDITION_END, source), facilityOnly: true }],
    exceptions: unconfirmedExceptions(),
  };
}

export function parseDalvikHours(html, source) {
  const today = checkEdition(source);
  const widget = readSundlaugarWidget(html, source, "dalvik");
  if (widget) {
    // The operator-directory's dated 25 October 2026 winter confirmation
    // explicitly identifies this Christmas period. RÚV's 17 December
    // compilation corroborates the exact 31 Dec / 1 Jan rows. Its past 27
    // Dec conflicts with the site's Sunday fallback, so do not project past
    // the current review date or fabricate a matching historical interval.
    const exceptions = ["2026-12-31","2027-01-01"].filter(day => day >= today)
      .map(day => ({ from: day, to: day, kind: "swim", intervals: widget.special(day) }));
    if (today <= "2027-01-02") exceptions.push({
      from:"2027-01-02",to:"2027-01-02",kind:"swim",intervals:[interval(widget.period[0].w[5])],
    });
    return {
      hours:[{ ...regularHours("Afgreiðslutími sundlaugar","swim",widget.week,today,EDITION_END,source),facilityOnly:true }],
      exceptions,
    };
  }
  const lines = pageLines(load(html));
  assertCapturedLines(lines, ["Svarfaðarbraut 34, 620 Dalvík", "2026"]);
  const first = lines.indexOf("Afgreiðslutími");
  const end = lines.indexOf("Opnunartími í líkamsrækt", first + 1);
  if (first < 0 || end < 0) throw new Error("Missing Dalvík swimming schedule before the gym hours");
  assertCapturedLines(lines.slice(first + 1, end), [
    "Sami opnunartími allt árið",
    "Mánudaga – Fimmtudaga: 06:15- 20:00",
    "Föstudaga: 06:15 – 19:00",
    "Laugardaga: 09:00 – 17:00",
    "Sunnudaga: 11:00 – 17:15",
  ]);
  const week = ["06:15–20:00", "06:15–20:00", "06:15–20:00", "06:15–20:00",
    "06:15–19:00", "09:00–17:00", "11:00–17:15"].map(value => [interval(value)]);
  return {
    hours: [{ ...regularHours("Afgreiðslutími sundlaugar", "swim", week, today, EDITION_END, source), facilityOnly: true }],
    exceptions: unconfirmedExceptions(),
  };
}

export function outdoorBathingVenuesForRefresh() {
  return [
    { slug: "skogarbod", url: forestUrl, extraUrl: forestTermsUrl, parse: parseForestLagoonHours },
    { slug: "olafsvik", url: olafsvikUrl, parse: parseOlafsvikOutdoorHours },
    { slug: "dalvik", url: dalvikUrl, parse: parseDalvikHours },
  ];
}
