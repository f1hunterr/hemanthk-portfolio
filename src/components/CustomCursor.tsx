import { useEffect, useState } from "react";
import { NAV_HEIGHT } from "@/hooks/use-active-section";
import Crosshair from "./Crosshair";

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const preference = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const sync = () => setEnabled(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  if (!enabled) return null;
  return (
    <Crosshair
      className="portfolio-crosshair"
      blendMode="difference"
      targetEffect="lock"
      targetSelector="a[href], button:not(:disabled), [role='button'], [data-crosshair-target]"
      smoothing={0.35}
      opacity={0.85}
      gap={6}
      fade={0.55}
      hideCursor
      topInset={NAV_HEIGHT}
      showCoordinates
      clickPulse
    />
  );
}
