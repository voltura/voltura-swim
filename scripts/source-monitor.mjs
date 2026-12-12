import { createHash } from "node:crypto";
import { load } from "cheerio/slim";

// These signals only prioritize investigation. They neither approve a fact nor
// replace the collector's own parser, expiry rules or evidence timestamps.
const topics = {
  hours: /öppettid|öppet|stängt|stängd|åpningstid|åpent|stengt|åbningstid|åbent|lukket|opnunartím|opið|lokað|aukiolo|avoinna|suljettu|opening hours|closed|timetable|schedule|julafton|julaften|juleferie|joulun|jóla|christmas|(?<![.\d])[0-2]?\d[:.][0-5]\d\b(?!\.\d)|\bkl\.?\s*\d/u,
  admission: /pris|hinta|hinnat|hinnasto|maksu|verð(?!laun)|gjald|entré|entrepris|inngang|adgang|biljett|billett?|lippu|booking|boka|varaus|admission|price|tariff|\b(?:nok|dkk|sek|isk|eur)\b|\d\s*(?:kr\b|€|,-)/u,
  amenities: /sauna|bastu|badstu|gufubað|poreallas|bubbelpool|boblebad|spabad|heitir pottar|hot tub|gym\b|fitness|tränings|kuntosali|líkamsrækt|caf[eé]|kaf[eé]|kahvio|hiss|rullstol|kørestol|hjólstól|tillgänglig|tilgjengelig|handicap|accessib|esteetön|aðgengi|bassäng|basseng|bassin|allas|laugar|pool length|temperatur|lämpötila|hitastig|°\s*c\b|rutsch|sklie|rutsje|rennibraut|liukumäki|simskola|babysim|svømmekurs|uimakoulu|simhall|svømmehal|uimahalli|sundlaug|swimming pool/u,
  photos: /foto|photo|gallery|galler[iy]|bilder|myndir|kuvat/u,
};
const ignored = new Set(["script","style","noscript","template","svg","head","iframe","footer","form"]);
const blocks = new Set(["div","p","br","li","tr","h1","h2","h3","h4","h5","h6","article","section","dt","dd","address","hr"]);
const digest = value => createHash("sha256").update(value).digest("hex");
const clean = value => value.toLowerCase().replace(/\s+/gu," ").trim();
const publicPage = url => url.protocol === "https:" && !url.port && !url.username && !url.password &&
  !url.search && url.href.length <= 480 && !/(?:^|\.)(?:fbcdn\.net|cdninstagram\.com)$/u.test(url.hostname);

function targetFor(raw, base) {
  if (!raw || raw.startsWith("#") || raw.length > 480) return;
  try {
    const target = new URL(raw, base);
    target.hash = "";
    if (publicPage(target) && target.origin === base.origin && target.href !== base.href) return target.href;
  } catch { /* Invalid links do not invalidate the page. */ }
}

export function inspectSource(url, html, base = url) {
  if (!html || html.length > 750000) return;
  const source = new URL(url), destination = new URL(base);
  if (!publicPage(source) || !publicPage(destination) ||
      source.hostname.replace(/^www\./u,"") !== destination.hostname.replace(/^www\./u,"")) return;
  const leads = new Map(), menu = new Map(), values = new Map();
  function record(kind, value) {
    if (!values.has(kind)) values.set(kind, new Set());
    values.get(kind).add(value);
  }
  let line = "", nodes = 0, heading;
  function flush() {
    const value = clean(line);
    line = "";
    if (!value) return;
    for (const [kind,re] of Object.entries(topics)) if (re.test(value)) record(kind,value);
    // A row under "Priser" might contain only "Voksen | 80", and opening
    // times under "Aukiolo" might simply read "ma-pe 7–20".
    if (heading && /\d/u.test(value)) record(heading,value);
  }
  function link(raw, label, image, navigation) {
    const target = targetFor(raw, destination);
    if (!target) return;
    const path = target.slice(destination.origin.length);
    let hint = clean(label + " " + path);
    try { hint = decodeURIComponent(hint).toLowerCase(); } catch { /* tolerate literal % */ }
    const topic = Object.keys(topics).find(key => topics[key].test(hint));
    if (navigation && !topic) return;
    const kind = /\.pdf$/iu.test(target) ? "documents" :
      image || /\.(?:webp|avif|png|jpe?g)$/iu.test(target) ? "photos" :
      topic;
    if (!kind || (kind === "photos" && /logo|icon|avatar|favicon|banner|sprite|pixel/u.test(hint))) return;
    const links = navigation ? menu : leads;
    if (links.size < 24) links.set(target,{url:target, kind});
    // Menu links can aid discovery but should not trigger a content alert.
    if (!navigation) record(kind,target);
  }
  function walk(node, navigation, anchor, depth) {
    if (depth > 80) nodes = 30001;
    if (++nodes > 30000) return;
    if (node.type === "text") {
      if (!navigation) line += node.data;
      if (anchor && anchor.text.length < 400) anchor.text += node.data.slice(0,400);
      return;
    }
    const {name,attribs:a} = node;
    if (!a || ignored.has(name) || a.hidden !== undefined || a.inert !== undefined || a["aria-hidden"] === "true" ||
        /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(a.style ?? "") ||
        /cookie|newsletter|banner|advertise/iu.test((a.id ?? "")+" "+(a.class ?? ""))) return;
    const nav = navigation || name === "nav" || name === "header" || a.role === "navigation";
    const block = !nav && blocks.has(name);
    if (block) flush();
    if (!nav && (name === "td" || name === "th")) line += " ";
    const current = name === "a" ? {text:a.title ?? ""} : anchor;
    if (name === "img" && !nav) link(a["data-src"] || a.src,a.alt ?? "",true,false);
    for (const child of node.children) walk(child,nav,current,depth+1);
    if (name === "a") link(a.href,current.text,false,nav);
    if (!nav && /^h[1-6]$/u.test(name)) {
      const title = clean(line);
      heading = topics.admission.test(title) ? "admission" : topics.hours.test(title) ? "hours" : undefined;
    }
    if (block) flush();
  }
  const root = load(html).root()[0];
  for (const child of root.children) walk(child,false,null,0);
  if (nodes > 30000) return;
  flush();
  const fingerprints = {};
  for (const [kind,parts] of values) fingerprints[kind] = digest(JSON.stringify([...parts].sort()));
  for (const [target,item] of menu) if (leads.size < 24 && !leads.has(target)) leads.set(target,item);
  return { fingerprints, leads:[...leads.values()] };
}

// Reuse completed downloads only. Never fetch a discovered URL automatically.
export function inspectBody({key, base, contentType, bytes, text}) {
  if (contentType === "application/pdf" || /^image\/(?:png|jpeg|webp|avif)$/u.test(contentType)) {
    const field = contentType === "application/pdf" ? "documents" : "photos";
    return { fingerprints:{ [field]:digest(bytes) }, leads:[] };
  }
  if (bytes.length > 750000 || !["text/html","application/xhtml+xml"].includes(contentType)) return;
  return inspectSource(key,text ?? new TextDecoder().decode(bytes),base);
}
