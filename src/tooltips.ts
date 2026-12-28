const tooltipId = "app-tooltip";
const anchors = "[data-tooltip], [title]";

function anchorFor(target: EventTarget | null) {
  return target instanceof Element ? target.closest(anchors) : null;
}

function tooltipText(element: Element) {
  const nativeTitle = element.getAttribute("title");
  if (nativeTitle !== null) {
    element.setAttribute("data-tooltip", nativeTitle);
    element.removeAttribute("title");
  }
  return element.getAttribute("data-tooltip")?.trim() ?? "";
}

export function installTooltips() {
  const box = document.createElement("div");
  box.id = tooltipId;
  box.className = "app-tooltip";
  box.hidden = true;
  box.setAttribute("role", "tooltip");
  let anchor: Element | null = null;
  let pointer: { x: number; y: number } | undefined;
  let showTimer = 0;
  let hideTimer = 0;

  function describedBy(element: Element, include: boolean) {
    const ids = (element.getAttribute("aria-describedby") ?? "").split(/\s+/u)
      .filter(id => id && id !== tooltipId);
    if (include) ids.push(tooltipId);
    if (ids.length) element.setAttribute("aria-describedby", ids.join(" "));
    else element.removeAttribute("aria-describedby");
  }

  function hide() {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    if (anchor && !box.hidden) describedBy(anchor, false);
    anchor = null;
    pointer = undefined;
    box.hidden = true;
    box.remove();
  }

  function position() {
    if (!anchor || box.hidden) return;
    const target = anchor.getBoundingClientRect();
    const bubble = box.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    const height = document.documentElement.clientHeight;
    if (target.bottom <= 0 || target.top >= height || target.right <= 0 || target.left >= width) {
      hide();
      return;
    }
    const originX = pointer ? pointer.x + 12 : target.left + (target.width - bubble.width) / 2;
    const below = pointer ? pointer.y + 14 : target.bottom + 6;
    const above = (pointer ? pointer.y - 10 : target.top - 6) - bubble.height;
    const left = Math.max(8, Math.min(originX, width - bubble.width - 8));
    const top = below + bubble.height + 8 <= height ? below : Math.max(8, above);
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;
  }

  function enter(next: Element | null, delay: number, point?: { x: number; y: number }) {
    if (!next) return;
    const text = tooltipText(next);
    if (next === anchor && (delay || !box.hidden)) {
      clearTimeout(hideTimer);
      return;
    }
    hide();
    if (!text) return;
    anchor = next;
    pointer = point;
    const show = () => {
      if (!next.isConnected) { hide(); return; }
      box.textContent = text;
      (next.closest("dialog[open]") ?? document.body).append(box);
      describedBy(next, true);
      box.hidden = false;
      position();
    };
    if (delay) showTimer = window.setTimeout(show, delay);
    else show();
  }

  document.addEventListener("pointerover", event => {
    if (event.pointerType === "touch") return;
    if (event.target instanceof Node && box.contains(event.target)) { clearTimeout(hideTimer); return; }
    const next = anchorFor(event.target);
    if (next?.hasAttribute("data-tooltip-immediate")) enter(next, 0, { x: event.clientX, y: event.clientY });
    else enter(next, 350);
  });
  document.addEventListener("pointerout", event => {
    if (event.pointerType === "touch" || !(event.target instanceof Node) ||
      (!anchor?.contains(event.target) && !box.contains(event.target))) return;
    const related = event.relatedTarget;
    if (related instanceof Node && (anchor?.contains(related) || box.contains(related))) return;
    if (anchor?.matches(":focus-visible")) return;
    // The grace period is for reaching a visible tooltip, not a pending hover.
    if (box.hidden) { hide(); return; }
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(hide, 160);
  });
  document.addEventListener("focusin", event => {
    const next = anchorFor(event.target);
    if (next?.matches(":focus-visible")) enter(next, 0);
  });
  document.addEventListener("focusout", event => {
    if (event.target === anchor && !anchor?.matches(":hover")) hide();
  });
  document.addEventListener("pointerdown", hide);
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !anchor) return;
    if (!box.hidden) {
      event.preventDefault();
      event.stopPropagation();
    }
    hide();
  }, true);
  window.addEventListener("resize", position);
  document.addEventListener("scroll", position, { capture: true, passive: true });
  new MutationObserver(() => {
    if (!anchor) return;
    if (!anchor.isConnected) hide();
    else if (!box.hidden) {
      const text = tooltipText(anchor);
      if (!text) hide();
      else if (text !== box.textContent) {
        box.textContent = text;
        position();
      }
    }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["title", "data-tooltip"] });
}
