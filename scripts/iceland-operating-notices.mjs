import { load } from "cheerio";

const hidden = "[hidden],[inert],[aria-hidden=true i],template,noscript";
const inlineHidden = /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\b/iu;

export function isVisibleIcelandEvidence($, node) {
  const item = $(node);
  return !item.closest(hidden).length &&
    ![node, ...item.parents().toArray()].some(parent => inlineHidden.test($(parent).attr("style") ?? ""));
}

const operation = /(?:sundlaug|sundmiðstöð|náttúruböð|baðlaug|böðin|sund|swim|pool|baths?)/iu;
const change = /(?:loka(?:ð|ðar|dur|st|r)|lokuð|lokun|opna?|opin|opið|breyting|breytt|viðhald|closed?|reopen|opening|maintenance|cancel)/iu;
const notice = 'aside,[role="alert" i],[aria-live]:not([aria-live="off" i]),.alert,.notice,.notification';
const media = 'img,picture,svg,video,object,embed,[role="img" i]';
const datedHeading = /(?:\b\d{1,2}\s*\.?(?:\s+|[./-])(?:janúar|febrúar|mars|apríl|maí|júní|júlí|ágúst|september|október|nóvember|desember|january|february|march|april|may|june|july|august|october|november|december|\d{1,2})\b)/iu;
const operativeProse = /(?:\b(?:er|eru|verður|verða|is|are|will be|has been)\s+(?:lokað(?:ar|ur|ir)?|lokuð(?:ust)?|closed|reopened)|(?:lokuð|lokað|closed)\s+(?:vegna|due to|for maintenance))/iu;
export function assertVisibleIcelandHoursDocument(input) {
  if (typeof input !== "string" || !input.trim()) throw new Error("Missing Icelandic timetable document");
  const $ = load(input);
  const body = $("body");
  if (!body.is("body") || !isVisibleIcelandEvidence($, body[0]) ||
      $("meta[http-equiv]").toArray().some(node => /^refresh$/iu.test(($(node).attr("http-equiv") ?? "").trim()))) {
    throw new Error("Icelandic timetable page is hidden or redirects");
  }
  for (const element of $(notice).toArray()) {
    if (!isVisibleIcelandEvidence($, element)) continue;
    const block = $(element);
    const copy = block.clone();
    copy.find(hidden).remove();
    // Hrunamannahreppur puts its ordinary sitemap in a sidebar box,
    // alongside the article. Its menu links are not operating notices.
    if (block.is("aside#sidebar") && !block.is('[role="alert" i],[aria-live]')) copy.children(".box_sitemap").remove();
    const images = block.find(media).toArray().filter(node => isVisibleIcelandEvidence($, node));
    const text = [copy.text(), block.attr("aria-label"), ...images.flatMap(node =>
      [$(node).attr("alt"), $(node).attr("aria-label"), $(node).attr("title")])].filter(Boolean).join(" ");
    if (operation.test(text) && change.test(text)) throw new Error("Competing visible Icelandic operating notice; keeping last-good");
    if (images.length && (block.is('[role="alert" i]') || block.is("[aria-live]"))) {
      throw new Error("Unreviewed media in a visible Icelandic notice; keeping last-good");
    }
  }
  // Operators also publish notices as ordinary dated articles, without an
  // alert role. Only examine authored date headings and adjacent prose; a
  // date in a normal holiday timetable is not itself a new notice.
  for (const element of $("article,main > section,main ~ section").toArray()) {
    if (!isVisibleIcelandEvidence($,element)) continue;
    const block=$(element);
    const heading=block.find("h2,h3,h4,h5,h6,time").toArray().some(node =>
      isVisibleIcelandEvidence($,node) && datedHeading.test($(node).text()));
    if (!heading) continue;
    const paragraphs=block.find("p,div").toArray().filter(node=>isVisibleIcelandEvidence($,node));
    if (paragraphs.some(node=>{
      const copy=$(node).clone();
      copy.find(hidden).remove();
      if ($(node).is("div")) copy.find("div,p,section,article,table,ul,ol").remove();
      const text=copy.text().replace(/\s+/gu," ").trim();
      return operation.test(text) && operativeProse.test(text);
    })) throw new Error("Competing visible Icelandic operating notice; keeping last-good");
  }
  return input;
}
