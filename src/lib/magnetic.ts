import type { PointerEvent } from "react";

// Move only a few pixels within the target, never on touch or keyboard input.
export const magnetic = {
  onPointerMove({ pointerType, currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) {
    if (pointerType !== "mouse" || !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    currentTarget.style.setProperty("--pull-x", `${(clientX - left - width / 2) * Math.min(0.07, 10 / width)}px`);
    currentTarget.style.setProperty("--pull-y", `${(clientY - top - height / 2) * 0.12}px`);
  },
  onPointerLeave({ currentTarget }: PointerEvent<HTMLElement>) {
    currentTarget.style.removeProperty("--pull-x");
    currentTarget.style.removeProperty("--pull-y");
  },
};
