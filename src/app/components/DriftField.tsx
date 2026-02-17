import { motion } from "motion/react";
import { useMemo } from "react";
import type { DriftVectors } from "../life-drift/types";

const DURATION = 55;
const BLUR = 70;
const PARTICLE_COUNT = 12;

interface DriftFieldProps {
  vectors: DriftVectors;
  color: string;
  className?: string;
  volatility?: number;
}

/**
 * Directional energy field with subtle flow and layered depth.
 * Almost imperceptible motion; no charts or numbers.
 */
export function DriftField({ vectors, color, className = "", volatility = 0.2 }: DriftFieldProps) {
  const { dx, dy, intensity } = vectors;
  const moveX = 8 + intensity * 12;
  const moveY = 6 + intensity * 10;
  const offsetX = dx * 15;
  const offsetY = dy * 12;
  
  // Adjust animation speed based on volatility
  const speedMultiplier = 1 + volatility * 0.5;
  
  // Generate particle positions
  const particles = useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      id: i,
      initialX: (Math.random() - 0.5) * 200,
      initialY: (Math.random() - 0.5) * 200,
      delay: i * 0.3,
      size: 2 + Math.random() * 3,
    }));
  }, []);

  return (
    <div
      className={`absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden ${className}`}
      aria-hidden
    >
      {/* Subtle particles drifting in direction */}
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            width: particle.size,
            height: particle.size,
            background: color,
            opacity: 0.15 + intensity * 0.1,
            filter: `blur(2px)`,
          }}
          initial={{
            x: particle.initialX,
            y: particle.initialY,
          }}
          animate={{
            x: [
              particle.initialX,
              particle.initialX + offsetX * 0.5 + dx * 20,
              particle.initialX + offsetX * 0.3,
              particle.initialX,
            ],
            y: [
              particle.initialY,
              particle.initialY + offsetY * 0.5 + dy * 15,
              particle.initialY + offsetY * 0.3,
              particle.initialY,
            ],
            opacity: [0.15, 0.25, 0.2, 0.15],
          }}
          transition={{
            duration: DURATION * speedMultiplier,
            repeat: Infinity,
            ease: "easeInOut",
            delay: particle.delay,
          }}
        />
      ))}
      {/* Back layer: very slow drift direction */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 240,
          height: 240,
          background: `radial-gradient(circle, ${color} 0%, transparent 65%)`,
          opacity: 0.12 + intensity * 0.08,
          filter: `blur(${BLUR}px)`,
        }}
        animate={{
          x: [0, offsetX + moveX * 0.3, -moveX * 0.2 + offsetX, 0],
          y: [0, -offsetY - moveY * 0.25, offsetY + moveY * 0.2, 0],
        }}
        transition={{
          duration: DURATION,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      {/* Mid layer */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 160,
          height: 160,
          background: `radial-gradient(circle, ${color} 0%, transparent 60%)`,
          opacity: 0.1 + intensity * 0.06,
          filter: `blur(${BLUR * 0.6}px)`,
        }}
        animate={{
          x: [0, -offsetX * 0.6 - moveX * 0.2, moveX * 0.15, 0],
          y: [0, offsetY * 0.5 + moveY * 0.15, -moveY * 0.15, 0],
        }}
        transition={{
          duration: DURATION * 1.05,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 3,
        }}
      />
      {/* Front accent: faint */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 100,
          height: 100,
          background: `radial-gradient(circle, ${color} 0%, transparent 55%)`,
          opacity: 0.08,
          filter: `blur(${BLUR * 0.4}px)`,
        }}
        animate={{
          x: [0, moveX * 0.2 + offsetX * 0.4, -moveX * 0.15, 0],
          y: [0, -moveY * 0.2 - offsetY * 0.4, moveY * 0.1, 0],
        }}
        transition={{
          duration: DURATION * 0.95,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 6,
        }}
      />
    </div>
  );
}
