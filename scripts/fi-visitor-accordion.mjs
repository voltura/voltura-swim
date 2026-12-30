import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

// Some venues put their access guidance in a collapsed accordion. An
// arbitrary hidden block is not evidence. Open only the panel paired to
// the reviewed title and make sure its control is visible in the article.
export function finnishAccordionArticle(html, url, panel) {
  const $ = load(html);
  const label = panel.button;
  const controls = $("button").filter((_, node) =>
    $(node).text().replace(/\s+/gu, " ").trim() === label);
  if (controls.length !== 1 || controls.is(":disabled,[aria-disabled=true i]")) {
    throw Error("Missing or ambiguous Finnish panel button");
  }
  let content;
  if (panel.id) {
    content = $("[id]").filter((_, node) => node.attribs.id === panel.id);
    if (content.length !== 1 || controls.attr("aria-controls") !== panel.id ||
        controls.attr("aria-expanded") !== "false" ||
        content.attr("aria-labelledby") && content.attr("aria-labelledby") !== controls.attr("id") ||
        !content.is("[hidden],[aria-hidden=true i]")) {
      throw Error("Finnish access panel or button changed");
    }
    content.removeAttr("aria-hidden").removeAttr("hidden");
  } else {
    // Kruunupuisto's own accordion links its title and panel by siblings.
    const header = controls.parent(".dg-accordion-item-header");
    content = header.next(".dg-accordion-item-body");
    if (!header.parent().is(".dg-accordion-item") || content.length !== 1 ||
        !/^display:\s*none;?$/iu.test(content.attr("style") ?? "")) {
      throw Error("Missing Kruunupuisto accordion panel");
    }
    content.removeAttr("style");
  }
  // Both markers must survive the same visibility rules as the reviewed
  // text. A hidden copy of the old control cannot refresh these facts.
  const markers = ["FI-ACCORDION-BUTTON", "FI-ACCORDION-PANEL"];
  controls.append(" " + markers[0] + " ");
  content.prepend(" " + markers[1] + " ");
  const article = nordicPageFingerprint($.html(), url);
  if (markers.some(marker => article.text.split(marker).length !== 2)) {
    throw Error("Hidden Finnish accordion control or panel");
  }
  return article;
}
