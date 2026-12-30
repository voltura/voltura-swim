import { createHash } from "node:crypto";
import { load } from "cheerio";

const normalize = value => value.normalize("NFC").replace(/[\u00ad\u200b\u200e\u200f\u2060]/gu, "").replace(/\s+/gu, " ").trim();

// A reviewed translation or price table can be rechecked only against the
// same visible article. Include the document identity and all surrounding
// conditions. A change requires another review, even if an amount survives.
export function nordicPageFingerprint(html, url, { allowEmptyTitle = false } = {}) {
  const page = new URL(url);
  if (page.protocol !== "https:" || page.username || page.password || typeof html !== "string" || !html.trim()) {
    throw new Error("Missing HTTPS venue article");
  }
  const $ = load(html);
  const title = normalize($("head > title").text());
  const links = $('head link[rel~="canonical" i]');
  if ($("meta[http-equiv]").toArray().some(node => node.attribs["http-equiv"].trim().toLowerCase() === "refresh")) {
    throw new Error("Venue article contains a refresh redirect");
  }
  if ((!title && !allowEmptyTitle) || $("head > title").length > 1 || links.length > 1) {
    throw new Error("Missing or ambiguous venue article identity");
  }
  const canonical = links.length ? new URL(links.attr("href") ?? "", page).href : "";
  $("script,style,noscript,template,nav,footer,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) =>
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(node).attr("style"))).remove();
  const headings = $("h1").map((_, node) => normalize($(node).text())).get();
  $("header").remove();
  $("p,h1,h2,h3,h4,h5,h6,div,article,li,td,th,tr,br,section,dt,dd").each((_, node) => {
    $(node).before(" ").after(" ");
  });
  const text = normalize(($("main").length ? $("main") : $("body")).text());
  if (!text) throw new Error("Venue article has no visible text");
  const article = JSON.stringify([page.href, canonical, title, headings, text]);
  return { digest: createHash("sha256").update(article).digest("hex"), title, headings, text, canonical };
}
