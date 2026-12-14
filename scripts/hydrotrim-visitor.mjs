import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const hydrotrimDropInUrl = "https://www.hydrotrim.nu/drop-in-bad";
const venueId = "hydrotrim-eskilstuna";
const title = "Hydrotrim – pris för drop-in-bad";
const notePrefix = "Publicerat pris för drop-in-bad, vuxen:";
const childPrefix = "Drop-in-bad för barn under 15 år:";
const infantPrefix = "Drop-in-bad för barn under 2 år:";
const saunaPrefix = "Enbart bastu:";
const passes = [
  ["Drop-in klippkort vuxen 10 badtillfällen", "Badkort för vuxen, 10 besök:", 750],
  ["Halvårskort (Gå så mycket du vill)", "Halvårskort för bad:", 1000],
  ["Helårskort (Gå så mycket du vill)", "Helårskort för bad:", 1000],
  ["Bastu 10 tillfällen", "Bastukort, 10 besök:", 400],
];
const prefixes = [notePrefix, childPrefix, infantPrefix, saunaPrefix, ...passes.map(([, prefix]) => prefix)];

export function parseHydrotrimDropInRates(html) {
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
  const rows = data.faqList.map(item => typeof item?.questionTitle === "string" ? normal(load(item.questionTitle).text()) : "");
  const single = (label, free = false, min = 10, max = 999) => {
    const matches = rows.filter(row => row.toLocaleLowerCase("sv").startsWith(label.toLocaleLowerCase("sv")));
    if (matches.length !== 1) return;
    const amount = matches[0].slice(label.length).replace(/\u00ad/gu, "").trim();
    if (free && /^[-–]\s*Gratis$/iu.test(amount)) return 0;
    const price = Number(amount.match(/^[-–]\s*(\d{2,4})\s*(?:kr|:-)$/iu)?.[1]);
    if (Number.isInteger(price) && price >= min && price <= max) return price;
  };
  const adult = single("Vuxen per gång");
  if (adult === undefined) throw Error("Ambiguous Hydrotrim adult single-visit price");
  return {
    adult,
    child: single("Barn under 15 år per gång"),
    infant: single("Barn under 2 år per gång", true),
    sauna: single("Endast bastu per gång"),
    ...Object.fromEntries(passes.flatMap(([label, prefix, minimum]) => {
      const amount = single(label, false, minimum, 9999);
      return amount === undefined ? [] : [[prefix, amount]];
    })),
  };
}

export function parseHydrotrimDropInPrice(html) {
  return parseHydrotrimDropInRates(html).adult;
}

export async function collectHydrotrimDropInPrice(section, previous, fetchOfficial, trySource) {
  if (section.id !== venueId) return;
  const prices = await trySource(hydrotrimDropInUrl, async () => parseHydrotrimDropInRates(await fetchOfficial(hydrotrimDropInUrl)));
  const visit = section.visit ?? { notes: [], links: [] };
  const owned = note => prefixes.some(prefix => note.startsWith(prefix));
  const last = previous?.visit?.links.some(link => link.url === hydrotrimDropInUrl)
    ? previous.visit.notes.filter(owned) : [];
  const format = (prefix, amount) => amount === undefined ? [] :
    [prefix + (amount === 0 ? " gratis." : " " + amount + " kr per besök.")];
  const current = prices ? [
    ...format(notePrefix, prices.adult), ...format(childPrefix, prices.child),
    ...format(infantPrefix, prices.infant), ...format(saunaPrefix, prices.sauna),
    ...passes.flatMap(([, prefix]) => prices[prefix] === undefined ? [] : [prefix + " " + prices[prefix] + " kr."]),
  ] : last;
  const notes = visit.notes.filter(text => !owned(text));
  const links = [...visit.links];
  if (current.length) {
    notes.push(...current);
    if (!links.some(link => link.url === hydrotrimDropInUrl)) links.push({ title, url: hydrotrimDropInUrl });
  }
  if (section.visit || notes.length || links.length) section.visit = { notes, links };
}
