import { load } from "cheerio";

export const husebyId = "no-husebybadet";
export const husebyUrl = "https://www.trondheim.kommune.no/tema/kultur-og-fritid/lokaler/husebybadet/";
const normalize = value => value.replace(/\s+/gu, " ").trim();
const publicRows = [
  "Mandag, tirsdag og torsdag: 15.00-17.00 og 20.00-22.30",
  "Onsdag og fredag: 15.00-19.00",
  "Lørdag og søndag: 10.00-16.00",
];
const weekdayMorning = "Alle hverdager: 06.30-08.30 Garderobe åpner tidligst 06.15";
const evening = [900, 1020, 1200, 1350], afternoon = [900, 1140], weekend = [600, 960];
const periods = (hours) => hours.flatMap((start, index) => index % 2 ? [] : [{ start, end: hours[index + 1] }]);
const osloDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const reviewFrom = "2026-12-10";
const reviewTo = "2027-01-31";

export function parseHusebyHours(html, source, id) {
  const instant = new Date(source.checkedAt);
  const local = Number.isFinite(instant.getTime()) ? osloDate.format(instant) : "";
  if (id !== husebyId || source.url !== husebyUrl || local < reviewFrom || local > reviewTo) {
    throw new Error("Husebybadet programme needs a new review");
  }

  const $ = load(html);
  const heading = $(".rich-text h2").filter((_, node) => normalize($(node).text()) === "Åpningstider");
  const ordinary = heading.next("h4");
  const schedule = ordinary.next("ul");
  const morning = schedule.next("h4");
  const morningText = morning.next("p");
  const adult = morningText.next("h4");
  morningText.find("br").replaceWith(" ");
  const actualRows = schedule.children("li").toArray().map(node => normalize($(node).text()));
  const title = $("h1").toArray().map(node => normalize($(node).text()));
  if (!title.includes("Svømmehall - Husebybadet") || heading.length !== 1 ||
      normalize(ordinary.text()) !== "Ordinær publikumsbading" ||
      actualRows.length !== publicRows.length || actualRows.some((row, i) => row !== publicRows[i]) ||
      normalize(morning.text()) !== "Morgenbading" || normalize(morningText.text()) !== weekdayMorning ||
      normalize(adult.text()) !== "Trimsvømming for voksne" ||
      normalize(adult.next("p").text()) !== "Alle hverdager: 14.00-15.00" ||
      normalize(adult.next("p").next("h2").text()) !== "Vanngym, babysvømming og morgensvømming") {
    throw new Error("Husebybadet public swim scope or times changed; re-review");
  }

  const group = (label, week) => ({ label, kind: "swim", week, validFrom: reviewFrom, validTo: reviewTo, notes: [], source });
  return {
    hours: [
      group("Ordinær publikumsbading", [evening, evening, afternoon, evening, afternoon, weekend, weekend].map(periods)),
      group("Morgenbading", [[390, 510], [390, 510], [390, 510], [390, 510], [390, 510], [], []].map(periods)),
    ],
    // The operator does not publish Christmas/New Year swimming for this
    // period. Unknown is neither a closure nor a regular-hours claim.
    exceptions: [{ from: "2026-12-24", to: "2027-01-03", kind: "swim", unconfirmed: true }],
  };
}

export const husebyPool = {
  id: husebyId, url: actual => actual === husebyId ? husebyUrl : undefined, parse: parseHusebyHours, through: reviewTo,
};
