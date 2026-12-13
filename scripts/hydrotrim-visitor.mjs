import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const hydrotrimDropInUrl = "https://www.hydrotrim.nu/drop-in-bad";
const venueId = "hydrotrim-eskilstuna";
const title = "Hydrotrim – pris för drop-in-bad";
const notePrefix = "Publicerat pris för drop-in-bad, vuxen:";

export function parseHydrotrimDropInPrice(html) {
  if (typeof html !== "string" || html.length > 500_000) throw Error("Invalid Hydrotrim price page");
  const $ = load(html);
  if ($('link[rel="canonical"]').attr("href") !== hydrotrimDropInUrl ||
      !/^Hydrotrim\s*[-–]\s*Drop-in bad$/iu.test(normal($("title").text()))) {
    throw Error("Wrong Hydrotrim drop-in price page");
  }
  const widget = $('[id="1348429657"][data-widget-id="809fb63aa91c4048bb0d7fa8314f0817"][data-widget-config]');
  const encoded = widget.attr("data-widget-config");
  if (widget.length !== 1 || !encoded || encoded.length > 20_000 || encoded.length % 4 ||
      !/^[A-Za-z0-9+/]+={0,2}$/u.test(encoded)) throw Error("Missing exact Hydrotrim drop-in price widget");
  const raw = Buffer.from(encoded, "base64");
  if (raw.toString("base64") !== encoded) throw Error("Malformed Hydrotrim price encoding");
  const data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(raw));
  if (data.uniqueID !== "drop-in-bad" || !Array.isArray(data.faqList) || data.faqList.length > 30) {
    throw Error("Wrong Hydrotrim admission widget");
  }
  const prices = data.faqList.map(item => typeof item?.questionTitle === "string" ? normal(load(item.questionTitle).text()) : "")
    .filter(row => /^Vuxen per gång\b/iu.test(row));
  const price = prices.length === 1 && Number(prices[0].match(/^Vuxen per gång\s*[-–]\s*(\d{2,3})\s*(?:kr|:-)\s*$/iu)?.[1]);
  if (!Number.isInteger(price) || price < 10 || price > 999) throw Error("Ambiguous Hydrotrim adult single-visit price");
  return price;
}

export async function collectHydrotrimDropInPrice(section, previous, fetchOfficial, trySource) {
  if (section.id !== venueId) return;
  const price = await trySource(hydrotrimDropInUrl, async () => parseHydrotrimDropInPrice(await fetchOfficial(hydrotrimDropInUrl)));
  const visit = section.visit ?? { notes: [], links: [] };
  const last = previous?.visit?.links.some(link => link.url === hydrotrimDropInUrl)
    && previous.visit.notes.find(note => note.startsWith(notePrefix));
  const note = price ? notePrefix + " " + price + " kr per besök." : last;
  const notes = visit.notes.filter(text => !text.startsWith(notePrefix));
  const links = [...visit.links];
  if (note) {
    notes.push(note);
    if (!links.some(link => link.url === hydrotrimDropInUrl)) links.push({ title, url: hydrotrimDropInUrl });
  }
  if (section.visit || notes.length || links.length) section.visit = { notes, links };
}
