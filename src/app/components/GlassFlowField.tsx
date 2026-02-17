import { motion } from "motion/react";
import { useMemo } from "react";

interface GlassFlowFieldProps {
  direction: string;
  color: string;
  className?: string;
}

/**
 * Subtle animated background layer with drifting gradient waves
 */
export function GlassFlowField({ direction, color, className = "" }: GlassFlowFieldProps) {
  // Determine wave direction based on drift direction
  const waveDirection = useMemo(() => {
    if (direction.includes("↑") || direction.includes("↗")) return "up";
    if (direction.includes("↓") || direction.includes("↘")) return "down";
    return "neutral";
  }, [direction]);

  const waveOffset = waveDirection === "up" ? -20 : waveDirection === "down" ? 20 : 0;

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} aria-hidden>
      {/* Slow drifting gradient waves */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% ${50 + waveOffset}%, ${color}15 0%, transparent 60%)`,
        }}
        animate={{
          x: [0, 15, -10, 0],
          y: [0, waveOffset * 0.5, -waveOffset * 0.3, 0],
          scale: [1, 1.05, 0.98, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      {/* Secondary wave layer */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at ${30 + waveOffset * 0.3}% ${70 - waveOffset * 0.3}%, ${color}10 0%, transparent 50%)`,
        }}
        animate={{
          x: [0, -12, 8, 0],
          y: [0, -waveOffset * 0.3, waveOffset * 0.4, 0],
          scale: [1, 0.95, 1.02, 1],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
      />

      {/* Soft noise texture overlay (very light) */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundSize: "200px 200px",
        }}
      />
    </div>
  );
}
