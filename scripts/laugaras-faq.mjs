import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const laugarasFaq = "https://www.laugaraslagoon.is/faq";

// The visitor can expand these two questions. Only include the panels
// attached to the reviewed controls, never arbitrary hidden page content.
export function laugarasFaqFingerprint(html) {
  const $ = load(html);
  for (const question of ["Is there an age limit for entry?", "What is the water temperature of the lagoon?"]) {
    const button = $("main h3 > button[aria-expanded=false][id]:not([disabled])")
      .filter((_, node) => $(node).text().trim() === question);
    const id = button.attr("id");
    const panel = button.parent().next("div[role=region][hidden][aria-labelledby]");
    if (button.length !== 1 || !id || panel.length !== 1 || panel.attr("aria-labelledby") !== id ||
        $("[id]").filter((_, node) => node.attribs.id === id).length !== 1 ||
        $("[aria-labelledby]").filter((_, node) => node.attribs["aria-labelledby"] === id).length !== 1 ||
        !panel.find("p").length) {
      throw new Error("Missing or ambiguous Laugarás Lagoon answer");
    }
    panel.removeAttr("hidden");
  }
  return nordicPageFingerprint($.html(), laugarasFaq);
}
