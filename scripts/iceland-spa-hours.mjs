import { load } from "cheerio";
import { lagoonFaqLines } from "./iceland-lagoon-faq.mjs";
import {
  assertCapturedLines, checkEdition, EDITION_END, interval, pageLines, regularHours, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

function programme(source, label, ranges, exceptions, entryUnconfirmed = true) {
  const today = checkEdition(source);
  const week = ranges.map(time => [interval(time)]);
  const hours = [{ ...regularHours(label, "swim", week, today, EDITION_END, source), facilityOnly: true }];
  if (entryUnconfirmed) {
    hours.push(regularHours("Aðgangur háður framboði", "entry", Array(7).fill(null), today, EDITION_END, source));
  }
  return { hours, exceptions };
}

function daily(time) {
  return Array(7).fill(time);
}

export function parseHvammsvikHours(html, source, _slug, faq) {
  assertCapturedLines(pageLines(load(html)), ["Open daily from 10:30am - 8:30pm", "Last entry is at 7:00 PM."]);
  assertCapturedLines(lagoonFaqLines(faq, "Hvammsvík"), [
    "Á veturnar (frá 21. ágúst til og með 31. maí) eru sjóböðin opin daglega frá 10:30 til 20:30 (síðasti aðgangur er klukkan 19:00). Veitingastaðurinn Stormur er opinn frá 11:30 til 19:30.",
  ]);
  return programme(source, "Opnunartími sjóbaða", daily("10:30–20:30"), unconfirmedExceptions());
}

export function parseReykjabodHours(html, source, _slug, bathhouse) {
  const special = "Special opening hours Christmas Eve 10:00-16:00 New Years Eve 10:00-18:00";
  assertCapturedLines(pageLines(load(html)), [
    "Winter opening hours (October 1- May 31) Monday-Thursday 10:00-21:00 Friday-Sunday 10:00-22:00",
    special,
  ]);
  assertCapturedLines(pageLines(load(bathhouse ?? "")), [
    "Winter opening hours (October 1- April 30) Monday-Thursday 10:00-21:00 Friday-Sunday 10:00-22:00",
    special,
    "Guests are kindly asked to exit the water 30 minutes before closing time.",
  ]);
  const week = Array.from({ length: 7 }, (_, index) => index < 4 ? "10:00–20:30" : "10:00–21:30");
  const dates = [["2026-12-24", "10:00–15:30"], ["2026-12-31", "10:00–17:30"]];
  const exceptions = dates.map(([day, time]) => ({ from: day, to: day, kind: "swim", intervals: [interval(time)] }));
  return programme(source, "Opnunartími jarðhitabaða", week, exceptions);
}

export function parseKefSpaHours(html, source) {
  assertCapturedLines(pageLines(load(html)), [
    "Opnunartímar",
    "Virka daga · 06:00 – 21:00",
    "Helgar · 08:00 – 21:00",
    "Með öllum aðgöngum í heilsulindina er innifalið afnot af slopp, handklæði og inniskóm, auk aðgengis að hágæða vörum frá Blue Lagoon Science, þar á meðal sjampói, hárnæringu, sápu og kremi í klefunum.",
  ]);
  const week = Array.from({ length: 7 }, (_, index) => index < 5 ? "06:00–21:00" : "08:00–21:00");
  return programme(source, "Opnunartími heilsulindar", week, unconfirmedExceptions());
}

export function parseLindinHours(html, source, _slug, translated) {
  assertCapturedLines(pageLines(load(html)), [
    "Frá 25. september til 1. október verður sundlaugin opin frá kl. 15:00 til 20:00 (laugardaga frá kl. 11:00 til 20:00). Frá 1. október verður opnunartími sundlaugarinnar frá kl. 10:00 til 20:00.",
  ]);
  assertCapturedLines(pageLines(load(translated ?? "")), ["From 01.10. swimming pool opening hours are from 10:00 to 20:00"]);
  return programme(source, "Opnunartími sundlaugar", daily("10:00–20:00"), unconfirmedExceptions(), false);
}

export function icelandSpaVenuesForRefresh() {
  return [
    { slug: "hvammsvik", url: "https://hvammsvik.com/opening-hours/", extraUrl: "https://hvammsvik.com/is/faq/", parse: parseHvammsvikHours },
    { slug: "reykjabod", url: "https://reykjabod.is/opening-hours", extraUrl: "https://reykjabod.is/bathhouse", parse: parseReykjabodHours },
    { slug: "kef-spa", url: "https://www.kef.is/kefspa", parse: parseKefSpaHours },
    { slug: "lindin", url: "https://www.husafell.is/afthreying/lindin", extraUrl: "https://www.husafell.com/activities/thermal-baths", parse: parseLindinHours },
  ];
}
