import { load } from "cheerio";

export const leviWaterWorldId = "fi-levi-hotel-spa";
export const leviWaterWorldUrl = "https://www.levihotelspa.fi/aukioloajat/";
export const leviWaterWorldTourismUrl = "https://www.levi.fi/en/info/openinghours/gyms-and-spa/";
const waterWorld = "Water World Levi";
const from = "2026-12-10";
const to = "2027-01-31";
const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const normalize = text => text.replace(/\s+/gu, " ").trim();

export function parseLeviWaterWorld(html, source, id, tourismHtml) {
  const instant = new Date(source.checkedAt);
  const day = Number.isFinite(instant.getTime()) ? localDate.format(instant) : "";
  if (id !== leviWaterWorldId || source.url !== leviWaterWorldUrl || day < from || day > to) {
    throw new Error("Water World Levi winter edition needs review");
  }

  const $ = load(html);
  const exact = (element, value) => normalize(element.clone().find("br").replaceWith(" ").end().text()) === value;
  const heading = $("p").filter((_, node) => exact($(node), waterWorld) &&
    exact($(node).children("strong"), waterWorld));
  const ordinary = heading.next("p");
  const christmas = ordinary.next("p");
  const archived = !exact(christmas, "Jouluaattona 24.12. avoinna klo 10–16");
  const mornings = archived ? christmas : christmas.next("p");
  if (heading.length !== 1 ||
      !exact(ordinary, "Avoinna joka päivä klo 12–20 Sisäänpääsy viimeistään klo 19") ||
      archived && day < "2026-12-30" ||
      !exact(mornings, "Aamu-uinti maanantaisin 18.1.–19.4.2027 klo 9–12. Sisäänpääsy klo 11 asti. Altailta poistuminen klo 12. Aamu-uinnin aikana käytössä kuntouintiallas, 2 lastenallasta, poreallas ja saunat.") ||
      !exact(mornings.next("p"), "Ailu Family Fun")) {
    throw new Error("Water World Levi operator schedule or venue scope needs review");
  }

  const tourism = load(tourismHtml ?? "");
  const corroboration = tourism("h3").filter((_, node) => normalize(tourism(node).text()) === waterWorld);
  if (corroboration.length !== 1 ||
      corroboration.children("a").attr("href") !== "https://www.levi.fi/en/services/water-world-levi/" ||
      normalize(corroboration.next("p").text()) !==
        "Open daily 12.00 - 20.00. " + (archived ? "" : "On Christmas eve 24.12. from 10.00 to 16.00. ") +
        "With normal opening time last entry before 19.00, you'll need to leave the pool half-hour before closing time.") {
    throw new Error("Water World Levi ordinary pool exit lacks Visit Levi corroboration");
  }

  const hours = [["Water World Levi – altaat", "swim", 1170], ["Water World Levi – sisäänpääsy", "entry", 1140]]
    .map(([label, kind, end]) => ({
      label, kind, validFrom: from, validTo: to, notes: [], source,
      week: Array.from({ length: 7 }, () => [{ start: 720, end }]),
    }));
  // Monday morning swim from 18.1.2027: partial scope, exit 12.00 sharp,
  // entry until 11.00. The operator explicitly extends Mondays to 19.4.;
  // the ordinary timetable review still ends 31.1. Easter Monday is
  // unconfirmed unless the venue publishes that exceptional date.
  hours.push(
    { label: "Aamu-uinti (kuntouintiallas, lastenaltaat, poreallas, saunat)", kind: "swim",
      validFrom: "2027-01-18", validTo: "2027-04-19", notes: [], source,
      week: [[{ start: 540, end: 720 }], [], [], [], [], [], []] },
    { label: "Aamu-uinnin sisäänpääsy", kind: "entry",
      validFrom: "2027-01-18", validTo: "2027-04-19", notes: [], source,
      week: [[{ start: 540, end: 660 }], [], [], [], [], [], []] });
  // The shortened building day has no exact water-out or cutoff. Neither
  // source publishes a full year-end pool/entry edition. Don't borrow the
  // normal closing offsets, or treat uncertainty as a closure.
  const exceptions = ["swim", "entry"].map(kind => ({
    from: "2026-12-24", to: "2027-01-06", kind, unconfirmed: true,
  }));
  exceptions.push(...hours.slice(2).map(group=>({from:"2027-03-29",to:"2027-03-29",kind:group.kind,label:group.label,unconfirmed:true})));
  return { hours, exceptions };
}

export const leviWaterWorld = {
  id: leviWaterWorldId, url: leviWaterWorldUrl, extraUrl: leviWaterWorldTourismUrl, parse: parseLeviWaterWorld,
};
