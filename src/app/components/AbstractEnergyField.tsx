import { motion } from "motion/react";
import type { IdentityParams } from "../energy-identity/types";

interface AbstractEnergyFieldProps {
  params: IdentityParams;
  color: string;
  /** Subtle overlay for contrast mode (previous month) */
  variant?: "current" | "previous";
  className?: string;
}

const BASE_DURATION = 42;
const BLUR = 80;

/**
 * Slow-evolving abstract energy field. No numbers or metrics.
 * Params drive drift direction, turbulence (movement amount), stability (smoothness).
 */
export function AbstractEnergyField({
  params,
  color,
  variant = "current",
  className = "",
}: AbstractEnergyFieldProps) {
  const { stability, turbulence, driftX, driftY, balance } = params;
  const isPrevious = variant === "previous";

  const duration = BASE_DURATION + (1 - stability) * 12;
  const amplitude = 15 + turbulence * 35;
  const driftOffsetX = driftX * 25;
  const driftOffsetY = driftY * 20;

  const opacity = isPrevious ? 0.2 : 0.35 + balance * 0.15;

  return (
    <div
      className={`absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden ${className}`}
      aria-hidden
    >
      {/* Layer 1: large soft core */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 280,
          height: 280,
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          opacity,
          filter: `blur(${BLUR}px)`,
        }}
        animate={{
          x: [0, driftOffsetX + amplitude * 0.3, -amplitude * 0.2 + driftOffsetX, 0],
          y: [0, -driftOffsetY - amplitude * 0.2, driftOffsetY + amplitude * 0.25, 0],
          scale: [1, 1.05 + turbulence * 0.08, 0.98, 1],
        }}
        transition={{
          duration,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      {/* Layer 2: mid blob */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 200,
          height: 200,
          background: `radial-gradient(circle, ${color} 0%, transparent 65%)`,
          opacity: opacity * 0.7,
          filter: `blur(${BLUR * 0.6}px)`,
        }}
        animate={{
          x: [0, -driftOffsetX * 0.8 - amplitude * 0.2, amplitude * 0.15, 0],
          y: [0, driftOffsetY * 0.6 + amplitude * 0.15, -amplitude * 0.2, 0],
          scale: [1, 0.95, 1.02 + turbulence * 0.05, 1],
        }}
        transition={{
          duration: duration * 1.1,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
      />
      {/* Layer 3: small accent */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 120,
          height: 120,
          background: `radial-gradient(circle, ${color} 0%, transparent 60%)`,
          opacity: opacity * 0.5,
          filter: `blur(${BLUR * 0.4}px)`,
        }}
        animate={{
          x: [0, amplitude * 0.4 + driftOffsetX * 0.5, -amplitude * 0.3, 0],
          y: [0, -amplitude * 0.35 - driftOffsetY * 0.5, amplitude * 0.2, 0],
          scale: [1, 1.1, 0.92, 1],
        }}
        transition={{
          duration: duration * 0.9,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 4,
        }}
      />
    </div>
  );
}
