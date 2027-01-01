import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const elementsUmeaCatalogue = "https://clarionhotelumea.try.be/";
const hidden = "[hidden],[aria-hidden=true i],[inert],script,template,noscript,[style*='display:none' i],[style*='display: none' i]";
const products = new Map([
  ["696e2421aa3c358f960e7af3/elements-spa-entre", ["ELEMENTS SPA - ENTRÉ", "Ordinarie spaentré, 2 timmar", ""]],
  ["698099cb126c03ce3d0782f6/elements-spa-hotellgast", ["ELEMENTS SPA - HOTELLGÄST", "Hotellgäst, 2 timmar", ""]],
  ["69809773cf2ebd3b8406e6c3/elements-spa-strawberry-medlem", ["ELEMENTS SPA - STRAWBERRY MEDLEM", "Strawberry-medlem, 2 timmar", "uppvisa ditt medlemskap vid ankomst"]],
  ["6985b35d6d6ca001580b5108/elements-spa-barnentre", ["ELEMENTS SPA - BARNENTRÉ", "Barn 4–12 år, 2 timmar", "fredag till söndag, mellan klockan 10:00 och 14:00. Detta gäller för barn i åldrarna 4 till 12 år."]],
]);

export function parseElementsUmeaAdmission(html, rule) {
  const product = products.get(rule.url.replace(elementsUmeaCatalogue + "items/", ""));
  if (!rule.url.startsWith(elementsUmeaCatalogue + "items/") || !product ||
      rule.advertisedAt !== elementsUmeaCatalogue || rule.heading !== product[0]) throw Error("Unexpected Elements Spa admission product");
  const $ = load(html);
  if ($('link[rel="canonical"]').length !== 1 || $('link[rel="canonical"]').attr("href") !== rule.url ||
      $("title").text() !== "SPA · Clarion Hotel Umeå") throw Error("Unexpected Clarion Umeå booking identity");
  $(hidden).remove();
  if ($("h1").length !== 1 || normal($("h1").text()) !== product[0] ||
      $("li span").filter((_, node) => normal($(node).text()) === "Lasts 2 hours").length !== 1) {
    throw Error("Missing unique Elements Spa product or duration");
  }
  const paragraphs = $("p").toArray().map(node => normal($(node).text()));
  const child = product[0].endsWith("BARNENTRÉ");
  if (child ? !paragraphs.some(text => text.includes("Välkommen till Elements Spa") || text.includes("vår pool tillsammans med er vuxna"))
      : !paragraphs.some(text => text.includes("Clarion Hotel Umeå") && text.includes("inomhuspool"))) {
    throw Error("Missing Elements Spa venue proof");
  }
  if (product[2] && paragraphs.filter(text => text.includes(product[2])).length !== 1) {
    throw Error("Missing Elements Spa audience terms");
  }
  if (child && !paragraphs.some(text => text.includes("vår pool tillsammans med er vuxna"))) throw Error("Missing child-admission supervision");
  const fee = $(".react-availability-check div.text-gray-500.text-sm.flex-1").filter((_, node) => normal($(node).text()).startsWith("From SEK "));
  const match = fee.length === 1 && /^From SEK ([1-9]\d{0,4})\.00$/u.exec(normal(fee.text()));
  if (!match) throw Error("Missing unique Elements Spa starting fee");
  const terms = ["Förbokning; pris enligt vald tid."];
  if (child) terms.push("Barn 4–12 år med vuxen fredag–söndag kl. 10–14.");
  if (product[0].endsWith("MEDLEM")) terms.push("Medlemskap visas vid ankomst.");
  return { prices: [product[1] + " – från " + Number(match[1]).toLocaleString("sv-SE").replace(/\u00a0/g, " ") + " kr"], terms };
}
