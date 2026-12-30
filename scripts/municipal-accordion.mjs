import { normal } from "./stockholm.mjs";

const hidden = "[hidden],[aria-hidden=true i],[inert],template,noscript,script,style,[style*='display:none' i],[style*='display: none' i]";

// Staffanstorp starts with public answers collapsed. Accept only the
// body paired to the selected, visible control on the named venue page.
export function municipalAccordionRows($, url, title, label) {
  const canonical = $("link[rel=canonical]");
  const heading = $("main h1");
  if (canonical.length !== 1 || canonical.attr("href") !== url || heading.length !== 1 ||
      normal(heading.text()) !== title || heading.closest(hidden).length) return [];
  const controls = $("main .c-accordion__section > a.c-accordion__button[js-expand-button]").filter((_, node) => {
    const control = $(node);
    const text = control.find(".c-accordion__button-column");
    return text.length === 1 && !text.closest(hidden).length && normal(text.text()) === label;
  });
  if (controls.length !== 1) return [];
  const id = controls.attr("aria-controls");
  const token = id?.match(/^c-accordion__aria-([a-f0-9]{6,32})$/u)?.[1];
  if (!token || controls.attr("href") !== "#" + token || $('[id="' + id + '"]').length !== 1) return [];
  const panel = controls.siblings(".c-accordion__content");
  if (panel.length !== 1 || panel.attr("id") !== id || panel.is("[hidden],[inert]") ||
      controls.attr("aria-expanded") !== "false" || panel.attr("aria-hidden") !== "true") return [];
  const body = panel.children(".prose");
  if (body.length !== 1 || body.is(hidden)) return [];
  return body.clone().find(hidden).remove().end().find("p,li").toArray().map(node => normal($(node).text()));
}
