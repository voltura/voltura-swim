export function installPointerLight() {
  const root = document.documentElement;
  const forcedColors = matchMedia("(forced-colors: active)");
  const pointer = { x: 0, y: 0 };
  const beam = { x: 0, y: 0, vx: 0, vy: 0 };
  let frame = 0;
  let lastFrame = 0;
  let lastMove = 0;
  let active = false;
  let enabled = false;

  const paint = () => {
    root.style.setProperty("--page-light-x", `${beam.x}px`);
    root.style.setProperty("--page-light-y", `${beam.y}px`);
  };

  function moveLight() {
    const now = performance.now();
    const elapsed = Math.min((now - lastFrame) / 1000, 0.032);
    lastFrame = now;
    const easing = Math.min(1, Math.max(0, (now - lastMove - 45) / 110));
    const stiffness = 430 - 210 * easing;
    const damping = Math.exp(-(17 + 3 * easing) * elapsed);
    beam.vx = (beam.vx + (pointer.x - beam.x) * stiffness * elapsed) * damping;
    beam.vy = (beam.vy + (pointer.y - beam.y) * stiffness * elapsed) * damping;
    beam.x += beam.vx * elapsed;
    beam.y += beam.vy * elapsed;

    if (Math.hypot(pointer.x - beam.x, pointer.y - beam.y) < 0.5 && Math.hypot(beam.vx, beam.vy) < 8) {
      Object.assign(beam, pointer, { vx: 0, vy: 0 });
      frame = 0;
    } else {
      frame = requestAnimationFrame(moveLight);
    }
    paint();
  }

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    active = false;
    beam.vx = 0;
    beam.vy = 0;
    root.classList.remove("has-pointer-light");
  }

  window.addEventListener("pointermove", event => {
    if (!enabled || forcedColors.matches) return;
    if (event.pointerType !== "mouse") {
      clear();
      return;
    }
    if (active && pointer.x === event.clientX && pointer.y === event.clientY) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    lastMove = performance.now();
    if (!active) {
      active = true;
      Object.assign(beam, pointer);
      paint();
      root.classList.add("has-pointer-light");
    } else if (!frame) {
      lastFrame = lastMove;
      frame = requestAnimationFrame(moveLight);
    }
  }, { passive: true });
  window.addEventListener("pointerdown", event => { if (active && event.pointerType !== "mouse") clear(); }, { passive: true });
  root.addEventListener("pointerleave", clear);
  window.addEventListener("pointercancel", clear);
  window.addEventListener("blur", clear);
  forcedColors.addEventListener("change", clear);

  return (value: boolean) => {
    enabled = value;
    if (!enabled && active) clear();
  };
}
