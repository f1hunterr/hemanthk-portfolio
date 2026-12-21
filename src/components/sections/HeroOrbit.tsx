import { useLayoutEffect, useRef } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";

type OrbitProps = { x: MotionValue<number>; y: MotionValue<number>; paused: boolean; ready: boolean };

type RingId = 1 | 2 | 3;

// Photo cards grouped by parallax depth (public/hero, see CREDITS.txt there).
const RINGS: { ring: RingId; photos: number[] }[] = [
  { ring: 1, photos: [1, 2, 3, 4, 5, 6] },
  { ring: 2, photos: [7, 8, 9, 10, 11, 12, 13, 14, 15] },
  // Reuse the same 19 images across 27 positions without extra downloads.
  { ring: 3, photos: [16, 17, 18, 19, 2, 8, 5, 12, 1, 10, 4, 14] },
];

// Displayed card widths per ring (match .orbit-card-N in index.css) so the browser picks 240w or 360w
const CARD_SIZES: Record<RingId, string> = {
  1: "(min-width: 1600px) 128px, 8vw",
  2: "(min-width: 1600px) 168px, 10.5vw",
  3: "(max-width: 767px) 112px, (min-width: 1643px) 230px, 14vw",
};

const photoSrc = (n: number, w?: 240) =>
  `${import.meta.env.BASE_URL}hero/h${String(n).padStart(2, "0")}${w ? `-${w}` : ""}.webp`;

const photoImgProps = (n: number, ring: RingId) => ({
  src: photoSrc(n),
  srcSet: `${photoSrc(n, 240)} 240w, ${photoSrc(n)} 360w`,
  sizes: CARD_SIZES[ring],
  alt: "",
  width: 360,
  height: 225,
  decoding: "async",
  fetchPriority: "low",
}) as const;

// Distribute the existing photos along six interleaved spirals. Only the
// centers move, so the pictures stay upright without counter-rotation.
function usePhotoSpiral(ready: boolean, paused: boolean) {
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef({ elapsed: 0, intro: 0 });
  useLayoutEffect(() => {
    if (!ready || paused) return;
    const field = root.current!;
    const hero = field.closest("section")!;
    const slots = Array.from(field.querySelectorAll<HTMLElement>(".orbit-slot"));
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let active: HTMLElement[] = [];
    let radius = 0;
    const time = clock.current;
    function draw(now: number) {
      const reduced = preference.matches;
      const dt = Math.min(.08, (now - last) / 1000);
      last = now;
      time.elapsed += dt;
      const skip = hero.hasAttribute("data-entered");
      if (skip) time.intro = Math.max(1, time.intro);
      time.intro = reduced ? 5 : time.intro + dt * (skip ? 4 : 1);
      const mobile = innerWidth < 768;
      const arms = mobile ? 3 : 6;
      const t = Math.max(0, time.intro - 1);
      const wave = 1 - Math.max(0, 1 - t / 4) ** 4;
      const burst = Math.max(0, 1 - t / 2.5) ** 3;
      const travel = reduced ? 0 : time.elapsed * .57 / 60 + scrollY * .0002;
      const spin = reduced ? 0 : time.elapsed * 50 / 3600;
      for (let index = 0; index < active.length; index++) {
        const slot = active[index];
        const arm = index % arms;
        // Offset neighboring arms without bunching photos along one diagonal.
        const step = Math.floor(index / arms);
        const count = Math.ceil((active.length - arm) / arms);
        const depth = ((step + .5 + .23 * Math.sin(arm * 4)) / count + travel) % 1;
        const phase = depth * wave;
        const r = radius * (.08 + .92 * phase);
        const turns = arm / arms + phase * (mobile ? .7 : 1.05) + spin - burst * .17;
        const angle = turns * Math.PI * 2;
        const scale = (.43 + phase * .84) * Math.min(1, wave * 2);
        slot.style.transform = `translate3d(${Math.cos(angle) * r}px,${Math.sin(angle) * r}px,0) scale(${scale})`;
        slot.style.opacity = String(Math.min(1, depth * 8, (1 - depth) * 9));
      }
      if (!reduced) frame = requestAnimationFrame(draw);
    }
    function resize() {
      active = slots.filter(slot => slot.offsetParent !== null);
      radius = Math.max(innerWidth * .58, innerHeight * .52);
      cancelAnimationFrame(frame);
      last = performance.now();
      draw(last);
    }
    resize();
    preference.addEventListener("change", resize);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", resize);
      window.removeEventListener("resize", resize);
    };
  }, [ready, paused]);
  return root;
}

/** Decorative rings, colour arcs and spiral photo cards behind the hero copy. */
export function HeroOrbit({ x, y, paused, ready }: OrbitProps) {
  const root = usePhotoSpiral(ready, paused);
  const near = { x: useTransform(x, v => v * 36), y: useTransform(y, v => v * 28) };
  const middle = { x: useTransform(x, v => v * 22), y: useTransform(y, v => v * 16) };
  const far = { x: useTransform(x, v => v * 10), y: useTransform(y, v => v * 8) };
  const layers = { 1: far, 2: middle, 3: near };
  return (
    <div ref={root} className="hero-orbit" data-ready={ready} data-paused={paused} aria-hidden="true">
      <span className="hero-ring hero-ring-0" />
      {[1, 2, 3].map((r) => (
        <span key={r} className={`hero-ring hero-ring-${r}`} />
      ))}
      <span className="hero-arc hero-arc-1" />
      <span className="hero-arc hero-arc-2" />

      {RINGS.map(({ ring, photos }) => (
        <motion.div key={ring} className="orbit-depth" style={layers[ring]}>
          <div className={`orbit-spin orbit-spin-${ring}`}>
            {photos.map(n => (
              <div key={n} className="orbit-slot">
                <div className={`orbit-card orbit-card-${ring}`}>
                  {/* Backlight (after Magic UI): a blurred, saturated copy of the photo glowing behind it.
                      Same file as the photo, so no extra download; CSS shows it on desktop only. */}
                  <img className="orbit-glow" aria-hidden="true" {...photoImgProps(n, ring)} />
                  <img {...photoImgProps(n, ring)} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
