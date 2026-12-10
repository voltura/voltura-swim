import { load } from "cheerio";

export const savoyId = "ax-hotell-savoy";
export const savoyPoolUrl = "https://www.alandhotels.fi/sv/hotell-savoy/bastu-pool";
export const savoyStatusUrl = "https://www.alandhotels.fi/sv/hotell-savoy";
const normalize = value => value.replace(/\s+/gu, " ").trim();

export function parseSavoyClosure(poolHtml, hotelHtml, status) {
  const page = load(poolHtml);
  const hotel = load(hotelHtml);
  const label = (root, selector, text) => root(selector).filter((_, node) => normalize(root(node).text()) === text).length === 1;
  if (!label(page, "h1", "Bastu & pool") || !label(page, "p", "Bastu och pool öppet endast när hotellet är bemannat.") ||
      !label(hotel, "h1", "Hotell Savoy") || !label(hotel, "h2", "Receptionens bemanning") ||
      !hotel("p").toArray().some(node =>
        normalize(hotel(node).text()).startsWith("OBS! Hotell Savoy är obemannat under lågsäsong = alla dagar under perioden 1-26.11.2026 & 29.11.2026-18.3.2027 samt söndag till torsdag"))) {
    throw new Error("Savoy pool restriction or staffing period requires review");
  }
  const from = "2026-11-29";
  const to = "2027-03-18";
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Mariehamn" }).format(new Date(status.checkedAt));
  if (today < from || today > to) throw new Error("Savoy needs review of its next staffing period");
  return { from, to, url: status.url, text: "Bastu och pool är stängda medan hotellet är obemannat." };
}
