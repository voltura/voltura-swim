import { normal } from "./stockholm.mjs";

export function vattenhusetAccessibility($, url) {
  if ($("link[rel=canonical]").attr("href") !== url) return undefined;
  const marker = $(".list-symbols li").filter((_, node) => {
    const badge = $(node).find("span[title]:has(.fa-wheelchair)");
    const label = normal($(node).find(".symbol-desc").text());
    return badge.attr("title") === label && /^Denna anläggning är anpassad för personer med funktionsnedsättning\.$/iu.test(label);
  }).first();
  if (!marker.length) return { description: "" };
  const entry = $(".content p").filter((_, node) => /^Entré$/iu.test(normal($(node).text()))).next("p").first();
  const directions = normal(entry.text()).split(/(?<=[.!?])\s+/u).find(sentence => /\btrappa (?:upp|ned)\b/iu.test(sentence));
  const description = normal(marker.find(".symbol-desc").text());
  return { description: [description, directions].filter(Boolean).join(" ") };
}
