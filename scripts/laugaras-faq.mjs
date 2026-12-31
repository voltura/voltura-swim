import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const laugarasFaq = "https://www.laugaraslagoon.is/faq";
export const laugarasAdmissionFaq = "https://www.laugaraslagoon.is/is/algengar-spurningar";

// The visitor can expand these two questions. Only include the panels
// attached to the reviewed controls, never arbitrary hidden page content.
export function laugarasFaqFingerprint(html, url = laugarasFaq) {
  const $ = load(html);
  const questions = url === laugarasAdmissionFaq
    ? ["Hvað kostar aðgangur?", "Hvernig er verðlagning á aðgangi í Laugarás Lagoon?", "Er aldurstakmark fyrir aðgang?", "Þarf ég að bóka fyrir fram?"]
    : ["Is there an age limit for entry?", "What is the water temperature of the lagoon?"];
  for (const question of questions) {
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
  return nordicPageFingerprint($.html(), url);
}
