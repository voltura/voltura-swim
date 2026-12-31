import { load } from "cheerio";
import { winterDocument } from "./nordic-winter-document.mjs";

// Kvinnherad shuffles these five related links on each request. Preserve
// their labels and all other content, sorting only these exact list items.
export function kvinnheradDocument(html) {
  const $ = load(html);
  const links = [
    "/prisregulativ-2026/kultur-og-fritid/symjehall",
    "/prisregulativ-2026/helse-og-omsorg/varmebasseng",
    "/prisregulativ/kultur-og-fritid/symjehall",
    "/prisregulativ/helse-og-omsorg/varmebasseng",
    "/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/varmebasseng",
  ];
  const list = $("ul.normal").filter((_, node) => $(node).find('a[href="' + links[0] + '"]').length);
  const items = links.map(url => list.children("li").has('a[href="' + url + '"]'));
  if (list.length !== 1 || list.children().length !== links.length || items.some(item => item.length !== 1) ||
    new Set(items.map(item => item[0])).size !== links.length) throw Error("Øyatun related links changed");
  for (const item of items) list.append(item);
  return winterDocument($.html());
}
