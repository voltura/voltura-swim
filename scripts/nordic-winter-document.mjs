import { createHash } from "node:crypto";
import { load } from "cheerio";
const normalized = value => value.replace(/\u00ad/gu, "").replace(/\s+/gu, " ").trim();

// A season, a sauna shift and a private hire can all be printed on the same
// page. Keep semantic boundaries, notices and linked operating posters in
// the review. An altered page requires a review, even with unchanged clocks.
export function winterDocument(html, { allowRepeatedTitle = false } = {}) {
  const $ = load(html);
  // Some Finnish municipal templates output the same title twice. Include
  // both in the reviewed digest and reject a different or a third title.
  const titles = $("head title").toArray().map(node => normalized($(node).text()));
  const repeated = allowRepeatedTitle && titles.length === 2 && titles[0] && titles[0] === titles[1];
  if ((titles.length !== 1 && !repeated) || $("meta[http-equiv=refresh i]").length ||
    $("link[rel=canonical]").length > 1) throw Error("Unexpected winter swimming document");
  $("script,style,svg,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /(?:display\s*:\s*none|visibility\s*:\s*hidden)/iu.test(node.attribs.style)).remove();
  if (normalized($("[role=alert]").text())) throw Error("Winter swimming alert needs review");
  $("nav,footer").remove();
  $("br,p,li,h1,h2,h3,h4,h5,h6,dt,dd,td,th,tr,section,article,div").each((_, node) => {
    $(node).before(" ␞ ").after(" ␞ ");
  });
  const title = repeated ? titles.join(" ␞ ") : titles[0];
  const canonical = $("link[rel=canonical]").attr("href");
  const body = normalized($("body").text());
  const attachments = $("body a[href],body img[src]").toArray()
    .map(node => node.attribs.href ?? node.attribs.src)
    .filter(url => /\.pdf\b|(?:aukiolo|talviuinti|poikkeus|joul|uusivuosi|jul|åpning|opning|apning|romjul|nyttår).*\.(?:png|webp|jpe?g)\b/iu.test(url));
  const digest = createHash("sha256").update(JSON.stringify([title, canonical, body, attachments])).digest("hex");
  return { title, canonical, digest, text: normalized(body.replaceAll("␞", " ")) };
}
