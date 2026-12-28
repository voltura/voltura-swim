type Drag = {
  pointer: number;
  startY: number;
  y: number;
  x: number;
  card: HTMLElement;
  cards: HTMLElement[];
  origin: number;
  destination: number;
  rect: DOMRect;
  centers: number[];
  ghost?: HTMLElement;
  focus?: HTMLElement;
  frame?: number;
};

export function bindFavoriteReorder(list: HTMLElement, changed: (ids: string[]) => void, ghostHost = document.body) {
  let drag: Drag | undefined;
  let listeners: AbortController | undefined;
  const cards = () => [...list.querySelectorAll<HTMLElement>(":scope > [data-facility]")];
  const ids = (items: HTMLElement[]) => items.map(card => card.dataset.facility!);

  function finish(commit = false) {
    if (!drag) return;
    const current = drag;
    drag = undefined;
    listeners?.abort();
    listeners = undefined;
    if (list.hasPointerCapture(current.pointer)) list.releasePointerCapture(current.pointer);
    if (current.frame !== undefined) cancelAnimationFrame(current.frame);
    if (!current.ghost) return;
    current.ghost.remove();
    current.card.classList.remove("favorite-reorder-slot");
    const bounds = list.getBoundingClientRect();
    const inside = current.x >= bounds.left - 16 && current.x <= bounds.right + 16
      && current.y >= bounds.top - 16 && current.y <= bounds.bottom + 16;
    const moved = current.origin !== current.destination;
    const save = commit && inside && moved;
    if (moved && !save) list.insertBefore(current.card, current.cards[current.origin + 1] ?? null);
    if (document.activeElement === document.body) current.focus?.focus({ preventScroll: true });
    if (save) changed(ids(cards()));
  }

  function place(current: Drag) {
    const { card, rect, ghost, y, startY, centers } = current;
    if (!ghost) return;
    ghost.style.transform = "translate3d(0, " + (y - startY) + "px, 0)";
    const center = rect.top + rect.height / 2 + scrollY + y - startY;
    const destination = centers.reduce((nearest, value, index) =>
      Math.abs(value - center) < Math.abs(centers[nearest] - center) ? index : nearest, current.destination);
    if (destination === current.destination) return;
    if (document.activeElement instanceof HTMLElement && card.contains(document.activeElement)) {
      current.focus = document.activeElement;
    }
    current.destination = destination;
    const other = cards().filter(item => item !== card);
    list.insertBefore(card, other[destination] ?? null);
  }

  function scrollAtEdge(current: Drag) {
    if (current.frame !== undefined) return;
    const edge = 56;
    const tick = () => {
      current.frame = undefined;
      if (drag !== current || !current.ghost) return;
      const bounds = list.getBoundingClientRect();
      if (current.x < bounds.left || current.x > bounds.right) return;
      const speed = current.y < edge && bounds.top < 0 ? -Math.ceil((edge - current.y) / 4)
        : current.y > innerHeight - edge && bounds.bottom > innerHeight ? Math.ceil((current.y - innerHeight + edge) / 4) : 0;
      if (!speed) return;
      const before = scrollY;
      scrollBy(0, speed);
      if (scrollY === before) return;
      place(current);
      current.frame = requestAnimationFrame(tick);
    };
    current.frame = requestAnimationFrame(tick);
  }

  function move(event: PointerEvent) {
    const current = drag;
    if (!current || event.pointerId !== current.pointer) return;
    current.x = event.clientX;
    current.y = event.clientY;
    if (!current.ghost) {
      if (Math.abs(current.y - current.startY) < 6) return;
      const ghost = current.card.cloneNode(true) as HTMLElement;
      ghost.classList.add("favorite-drag-ghost");
      ghost.inert = true;
      ghost.setAttribute("aria-hidden", "true");
      Object.assign(ghost.style, { width: current.rect.width + "px", left: current.rect.left + "px", top: current.rect.top + "px" });
      current.ghost = ghost;
      current.card.classList.add("favorite-reorder-slot");
      ghostHost.append(ghost);
    }
    event.preventDefault();
    place(current);
    scrollAtEdge(current);
  }

  list.addEventListener("pointerdown", event => {
    const handle = (event.target as Element).closest<HTMLElement>(".favorite-grip");
    const card = handle?.closest<HTMLElement>("[data-facility]");
    if (!card || !event.isPrimary || event.button !== 0 || drag) return;
    const items = cards();
    const origin = items.indexOf(card);
    if (origin < 0 || items.length < 2) return;
    const rect = card.getBoundingClientRect();
    const centers = items.map(item => {
      const bounds = item.getBoundingClientRect();
      return bounds.top + bounds.height / 2 + scrollY;
    });
    drag = { pointer: event.pointerId, card, cards: items, origin, destination: origin, rect, centers,
      startY: event.clientY, y: event.clientY, x: event.clientX };
    try { list.setPointerCapture(event.pointerId); } catch {}
    listeners = new AbortController();
    const options = { signal: listeners.signal };
    window.addEventListener("pointermove", move, { ...options, passive: false });
    window.addEventListener("pointerup", event => {
      if (drag?.pointer !== event.pointerId) return;
      drag.x = event.clientX;
      drag.y = event.clientY;
      place(drag);
      finish(true);
    }, options);
    window.addEventListener("pointercancel", event => { if (drag?.pointer === event.pointerId) finish(); }, options);
    window.addEventListener("blur", () => finish(), options);
    window.addEventListener("keydown", event => {
      if (event.key === "Escape" && drag) { event.preventDefault(); finish(); }
    }, options);
  });
  list.addEventListener("lostpointercapture", event => { if (drag?.pointer === event.pointerId) finish(); });
  list.addEventListener("contextmenu", event => {
    if ((event.target as Element).closest(".favorite-grip")) event.preventDefault();
  });
  list.addEventListener("keydown", event => {
    const handle = (event.target as Element).closest(".favorite-grip");
    const card = handle?.closest<HTMLElement>("[data-facility]");
    if (!card || !["ArrowUp", "ArrowDown"].includes(event.key) || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (drag) return;
    const items = cards();
    const from = items.indexOf(card);
    const to = from + (event.key === "ArrowUp" ? -1 : 1);
    if (to < 0 || to >= items.length) return;
    [items[from], items[to]] = [items[to], items[from]];
    changed(ids(items));
  });
  return () => finish();
}
