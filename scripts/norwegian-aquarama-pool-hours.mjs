import { load } from "cheerio";

export const aquaramaId = "no-aquarama";
export const aquaramaHoursUrl = "https://aquarama.no/badeland/apningstider";
const from = "2026-12-10";
const through = "2027-01-17";
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const values = ["06-21", "12-21", "06-21", "12-21", "06-21", "09-18", "09-18"];
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const clean = value => value.replace(/\s+/gu, " ").trim();
const ticketPolicy = "Alle billetter kjøpes i resepsjonen ved ankomst. Vi har ingen plass- eller timereservasjon, og du kan bade så lenge du vil.";
const holidayWarning = "Åpningstider i ferier og på helligdager kan avvike fra ordinære åpningstider.";

export function parseAquaramaPool(html, source, id) {
  const checkedAt = new Date(source?.checkedAt);
  const day = Number.isFinite(checkedAt.getTime()) ? oslo.format(checkedAt) : "";
  if (id !== aquaramaId || source?.url !== aquaramaHoursUrl || day < from || day > through) {
    throw new Error("Aquarama ordinary timetable needs review");
  }
  const $ = load(html);
  const titles = $("main .card_grid_custom h2").filter((_, node) => clean($(node).text()) === "Badeland");
  const rows = titles.closest(".card_grid_custom").find(".card_content_bottom [mt-day]").toArray();
  const visible = $("main .hero_scnd_wrap .w-richtext").toArray().map(node => clean($(node).text()));
  if (titles.length !== 1 || rows.length !== days.length ||
    !visible.some(text => text.endsWith(ticketPolicy)) || !visible.some(text => text.startsWith(holidayWarning)) ||
    rows.some((node, i) => $(node).attr("mt-day") !== String(i + 1) ||
      $(node).find("[mt-text]").length !== 1 || clean($(node).find("[mt-text]").text()) !== days[i] ||
      $(node).find("[mt-value]").length !== 1 || clean($(node).find("[mt-value]").text()) !== values[i])) {
    throw new Error("Aquarama Badeland programme or admission wording changed; re-review");
  }
  const week = values.map(value => {
    const [start, end] = value.split("-").map(hour => Number(hour) * 60);
    return [{ start, end }];
  });
  return {
    hours: [{ kind: "swim", label: "Badeland – publikumsbading", week, validFrom: from, validTo: through, source,
      notes: ["Ordinære åpningstider for badelandet. Banefordeling i idrettsbassenget kan variere. Siste inngang er ikke oppgitt."] }],
    exceptions: [{ kind: "swim", from: "2026-12-24", to: "2027-01-03", unconfirmed: true }],
  };
}

export const aquaramaPool = {
  id: aquaramaId, url: id => id === aquaramaId ? aquaramaHoursUrl : undefined, parse: parseAquaramaPool, through,
};
