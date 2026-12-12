import { load } from "cheerio";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { normalized, pageLines } from "./iceland-pool-hours-shared.mjs";

// Both public FAQs ship their answers collapsed. Only open the panel
// connected to the reviewed question, never the other hidden answers.
export function lagoonFaqLines(html, operator) {
  const $ = load(html ?? "");
  const hvammsvik = operator === "Hvammsvík";
  const question = hvammsvik ? "Hvenær er opið?" : "Hverjir eru opnunartímarnir?";
  const button = $("button").filter((_, node) => normalized($(node).text()) === question);
  if (!button.length) return pageLines($); // Plain, visible FAQ text.
  if (button.length !== 1 || !button.closest("main").length ||
      normalized($("title").text()) !== "Algengar spurningar | " + operator ||
      !isVisibleIcelandEvidence($, button[0]) || button.is(":disabled,[aria-disabled=true i]") ||
      !button.is('[aria-expanded="false"],[aria-expanded="true"]')) return [];

  const panel = hvammsvik ? button.next("div") : button.parent("h3").next('div[role="region"]');
  const id = hvammsvik ? panel.attr("id") : button.attr("id");
  if (!panel.length || !id || $("[id]").filter((_, node) => node.attribs.id === id).length !== 1 ||
      (hvammsvik ? button.attr("aria-controls") : panel.attr("aria-labelledby")) !== id) return [];

  if (button.attr("aria-expanded") === "false") panel.removeAttr(hvammsvik ? "inert" : "hidden");
  if (!isVisibleIcelandEvidence($, panel[0])) return [];
  return pageLines(load($.html(panel)));
}
