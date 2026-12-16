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

const courseLocations = new Map([
  ["vasastan", "Vasastan"], ["hammarby-sjostad", "Hammarby Sjöstad"], ["alvsjo", "Älvsjö"],
  ["ostermalm", "Östermalm"], ["solnabergshamra", "Solna/Bergshamra"],
  ["tyreso", "Tyresö"], ["saltskogsodertalje", "Saltskog/Södertälje"],
]);

export function vattenhusetBabysim($, url) {
  const place = URL.parse(url);
  const slug = place?.pathname.match(/^\/vara-anlaggningar\/([a-z-]+)$/u)?.[1];
  const label = courseLocations.get(slug);
  if (!$ || !label || place.origin !== "https://vattenhuset.com" || place.search || place.hash) return;
  const canonical = $('link[rel="canonical"]');
  const title = $(".column h1");
  if (canonical.length !== 1 || canonical.attr("href") !== url || title.length !== 1 ||
    normal(title.text()) !== label) return;
  const heading = title.closest(".column").find(".content > p:has(> strong)").filter((_, node) =>
    normal($(node).text()) === "Kursutbud");
  const course = heading.next("p");
  if (heading.length === 1 && course.length === 1 &&
    /^Här har vi kurserna babysim(?:sim)?skola nybörjare till 3\b/iu.test(normal(course.text()))) return true;
}
