export function firstVisibleCard(list: HTMLElement) {
  let first = 0;
  let end = list.children.length;
  while (first < end) {
    const middle = Math.floor((first + end) / 2);
    if (list.children[middle].getBoundingClientRect().bottom <= 0) first = middle + 1;
    else end = middle;
  }
  const card = list.children[first] as HTMLElement | undefined;
  return card && card.getBoundingClientRect().top < window.innerHeight ? card : undefined;
}

export function observeCardWindow(
  list: HTMLElement,
  heights: Map<string, number>,
  renderCard: (index: number) => string,
  onMount: (card: HTMLElement) => void,
  onUnmount: (card: HTMLElement) => void,
) {
  const template = document.createElement("template");
  const near = new Set<HTMLElement>();
  const mounted = new Map<HTMLElement, Element>();

  function keepScrollAnchor(update: () => void) {
    const anchor = firstVisibleCard(list);
    const top = anchor?.getBoundingClientRect().top;
    update();
    if (anchor && top !== undefined) {
      const shift = anchor.getBoundingClientRect().top - top;
      if (Math.abs(shift) >= 1 && scrollY > 0) scrollBy({ top: shift, behavior: "instant" });
    }
  }

  function mount(card: HTMLElement) {
    if (mounted.has(card) || !card.firstElementChild) return;
    template.innerHTML = renderCard(Number(card.dataset.windowIndex));
    const rendered = template.content.firstElementChild;
    if (!rendered) return;
    mounted.set(card, card.firstElementChild);
    card.removeAttribute("data-window-placeholder");
    card.style.minHeight = "";
    card.replaceChildren(...rendered.childNodes);
    onMount(card);
  }

  function release(card: HTMLElement, summary: Element) {
    const height = card.getBoundingClientRect().height;
    if (card.dataset.facility) heights.set(card.dataset.facility, height);
    onUnmount(card);
    card.style.minHeight = height + "px";
    card.setAttribute("data-window-placeholder", "");
    card.replaceChildren(summary);
    mounted.delete(card);
  }

  function releaseFarCards() {
    for (const [card, summary] of mounted) {
      if (!near.has(card) && !card.contains(document.activeElement)) release(card, summary);
    }
  }

  const observer = new IntersectionObserver(entries => {
    if (!list.isConnected) return;
    keepScrollAnchor(() => {
      for (const { target, isIntersecting } of entries) {
        const card = target as HTMLElement;
        if (isIntersecting) near.add(card);
        else near.delete(card);
      }
      releaseFarCards();
      for (const card of near) mount(card);
    });
  }, { rootMargin: "600px 0px 900px" });
  for (const card of list.children) observer.observe(card);

  function reveal(card: HTMLElement) {
    if (!mounted.has(card)) keepScrollAnchor(() => mount(card));
  }

  function focusCard(event: FocusEvent) {
    const card = (event.target as Element).closest<HTMLElement>("[data-window-placeholder]");
    if (card) {
      reveal(card);
      card.querySelector<HTMLElement>("h2 a")?.focus({ preventScroll: true });
    }
    keepScrollAnchor(releaseFarCards);
  }

  list.addEventListener("focusin", focusCard);
  return {
    reveal,
    disconnect() {
      observer.disconnect();
      list.removeEventListener("focusin", focusCard);
      for (const card of mounted.keys()) {
        if (card.dataset.facility) heights.set(card.dataset.facility, card.getBoundingClientRect().height);
      }
    },
  };
}
