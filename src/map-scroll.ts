const mapNavigationKey = "voltura-swim-map-navigation";

export function rememberMapNavigation(url: URL) {
  try { sessionStorage.setItem(mapNavigationKey, url.href); } catch {}
}

export function arrivingFromMapLink() {
  try {
    const destination = sessionStorage.getItem(mapNavigationKey);
    sessionStorage.removeItem(mapNavigationKey);
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    return destination === location.href && navigation?.type === "navigate";
  } catch { return false; }
}

export function revealMapSurface(surface: Element, fallback?: () => DOMRect | undefined) {
  const viewport = window.visualViewport;
  const offsetTop = viewport?.offsetTop ?? 0;
  const style = getComputedStyle(surface);
  const top = offsetTop + (Number.parseFloat(style.scrollMarginTop) || 0);
  const bottom = offsetTop + (viewport?.height ?? document.documentElement.clientHeight)
    - (Number.parseFloat(style.scrollMarginBottom) || 0);
  const height = bottom - top;
  const frame = surface.getBoundingClientRect();
  const frameFits = frame.height <= height;
  const target = frameFits ? frame : fallback?.();
  if (!target || target.height > height) {
    if (Math.abs(frame.top - top) > 1) window.scrollBy({ top: frame.top - top, behavior: "instant" });
    return;
  }
  const padding = Math.min(16, Math.max(0, (height - target.height) / 2));
  const margin = frameFits ? 0 : padding;
  if (target.bottom > bottom - margin) window.scrollBy({ top: target.bottom - bottom + padding, behavior: "instant" });
  else if (target.top < top + margin) window.scrollBy({ top: target.top - top - padding, behavior: "instant" });
}
