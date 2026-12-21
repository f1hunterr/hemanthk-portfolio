let stop: (() => void) | undefined;

export function stopRulerJump() {
  stop?.();
}

// Damped motion for explicit ruler jumps only. Wheel and trackpad input stays native.
export function jumpFromRuler(target: number) {
  stopRulerJump();
  const start = window.scrollY;
  const end = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, target));
  const distance = end - start;
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  if (preference.matches || Math.abs(distance) < 2) {
    window.scrollTo({ top: end, behavior: "instant" });
    return;
  }
  const duration = Math.min(850, 340 + 6 * Math.sqrt(Math.abs(distance)));
  const begin = performance.now();
  const controller = new AbortController();
  let frame = 0;
  stop = () => {
    controller.abort();
    cancelAnimationFrame(frame);
    stop = undefined;
  };
  const options = { signal: controller.signal, passive: true };
  for (const event of ["wheel", "pointerdown", "touchstart", "keydown", "popstate", "resize"]) {
    window.addEventListener(event, stopRulerJump, options);
  }
  preference.addEventListener("change", stopRulerJump, options);
  const response = (t: number) => 1 - (1 + t) * Math.exp(-t);
  function advance(now: number) {
    const progress = Math.min(1, Math.max(0, (now - begin) / duration));
    window.scrollTo({ top: start + distance * response(8 * progress) / response(8), behavior: "instant" });
    if (progress < 1) frame = requestAnimationFrame(advance);
    else stopRulerJump();
  }
  frame = requestAnimationFrame(advance);
}
