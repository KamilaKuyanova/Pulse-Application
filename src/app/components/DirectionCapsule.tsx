import { motion } from "motion/react";
import { ArrowUpRight, ArrowDownRight, ArrowRight, TrendingUp, TrendingDown } from "lucide-react";

interface DirectionCapsuleProps {
  direction: string;
  color: string;
}

/**
 * Soft glass capsule with stronger backdrop blur, inner gradient glow, thin luminous border,
 * subtle animated arrow movement, and gentle shimmer sweep
 */
export function DirectionCapsule({ direction, color }: DirectionCapsuleProps) {
  // Determine arrow icon based on direction
  const getArrowIcon = () => {
    if (direction.includes("↑") || direction.includes("↗")) return ArrowUpRight;
    if (direction.includes("↓") || direction.includes("↘")) return ArrowDownRight;
    if (direction.includes("→")) return ArrowRight;
    return ArrowRight;
  };

  const ArrowIcon = getArrowIcon();

  return (
    <motion.div
      className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full overflow-hidden"
      style={{
        background: `rgba(255, 255, 255, 0.3)`,
        backdropFilter: "blur(80px)",
        WebkitBackdropFilter: "blur(80px)",
        border: `1px solid rgba(255, 255, 255, 0.5)`,
        boxShadow: `0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.7), inset 0 -1px 1px rgba(0, 0, 0, 0.02)`,
      }}
      animate={{
        x: [0, 1, -1, 0],
        y: [0, -1, 1, 0],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {/* Inner gradient glow */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: `radial-gradient(circle at 30% 50%, ${color}30 0%, transparent 70%)`,
        }}
      />

      {/* Shimmer sweep */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.3) 50%, transparent 100%)`,
        }}
        animate={{
          x: ["-100%", "200%"],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "linear",
          repeatDelay: 2,
        }}
      />

      {/* Content */}
      <motion.div
        className="relative z-10 flex items-center gap-1.5"
        animate={{
          x: [0, 1, -1, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <ArrowIcon className="w-3 h-3" style={{ color }} />
        <span className="text-xs font-medium text-gray-700">
          {direction}
        </span>
      </motion.div>
    </motion.div>
  );
}
