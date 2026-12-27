import { base, pagePath, routedPath } from "./html";
import { activeMarket, marketInfo, publishedMarkets } from "./markets";
import type { Photo } from "./photos";

// A service worker may serve the cached home document for any unvisited URL.
// Capture that mismatch before the app updates the canonical link.
const initialCanonical = new URL(document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? location.href).pathname;
export const homeFallback = initialCanonical === base && location.pathname !== base &&
  !document.head.querySelector('meta[name="robots"]');
const originalPath = homeFallback ? base : location.pathname;
const originalLocale = document.documentElement.lang;
const structured = [...document.head.querySelectorAll('script[type="application/ld+json"]')];
const robots = document.head.querySelector('meta[name="robots"]');
const fields = [...document.head.querySelectorAll<HTMLMetaElement>(
  'meta[name="description"],meta[property="og:title"],meta[property="og:description"],meta[property^="og:image"],meta[name^="twitter:image"]',
)].map(node => ({ node, content: node.content }));
const originalAlternates = document.head.querySelector('link[rel="alternate"][hreflang]');
const generated: HTMLLinkElement[] = [];

function include(node: Element, present: boolean) {
  if (!present) node.remove();
  else if (!node.isConnected) document.head.append(node);
}

// Static search results carry the initial venue’s structured data and cover.
// Keep the originals for history navigation and never label another pool with them.
export function syncPageMetadata({ photo, locale, trialCatalogue, description }: {
  photo?: Photo; locale: string; trialCatalogue: boolean; description: string;
}) {
  const original = location.pathname === originalPath;
  const published = original && locale === originalLocale;
  for (const script of structured) include(script, original);
  if (robots) include(robots, original || trialCatalogue);
  for (const link of generated.splice(0)) link.remove();
  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) return;
  if (!original && !originalAlternates && !trialCatalogue) {
    const languages = new Set(["en", marketInfo.language, ...(activeMarket === "fi" ? ["sv"] : [])]);
    for (const language of languages) {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = language;
      const path = activeMarket === "se" && !routedPath() && publishedMarkets.length
        ? base + (language === "sv" ? "sv/" : "se/") : pagePath(routedPath(), language);
      link.href = new URL(path, canonical.href).href;
      generated.push(link);
      document.head.append(link);
    }
  }
  const cover = photo?.preview ?? photo?.url ?? new URL(base + "social.png?v=nordics", canonical.href).href;
  for (const { node, content } of fields) {
    const key = node.name || node.getAttribute("property") || "";
    const dimension = key === "og:image:width" || key === "og:image:height";
    include(node, published || !dimension || !photo);
    if (published) node.content = content;
    else if (key === "og:title") node.content = document.title;
    else if (key.endsWith("description")) node.content = description;
    else if (key.endsWith("image")) node.content = cover;
    else if (key.endsWith("image:alt")) node.content = photo?.caption || "Voltura Swim";
  }
}
