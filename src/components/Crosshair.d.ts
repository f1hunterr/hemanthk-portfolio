import type { CSSProperties, ReactElement, RefObject } from "react";

interface CrosshairProps {
  containerRef?: RefObject<HTMLElement | null>;
  color?: string;
  thickness?: number;
  opacity?: number;
  lineStyle?: "solid" | "dashed" | "dotted";
  gap?: number;
  fade?: number;
  smoothing?: number;
  topInset?: number;
  showCoordinates?: boolean;
  targetEffect?: "lock" | "glitch" | "none";
  targetSelector?: string;
  clickPulse?: boolean;
  hideCursor?: boolean;
  blendMode?: "normal" | "difference";
  className?: string;
  style?: CSSProperties;
}

export default function Crosshair(props: CrosshairProps): ReactElement;
