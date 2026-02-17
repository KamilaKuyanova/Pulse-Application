import { motion } from "motion/react";

interface MomentumOrbProps {
  momentum: number;
  color: string;
}

/**
 * Floating glass orb with circular animated progress ring and slow breathing scale
 */
export function MomentumOrb({ momentum, color }: MomentumOrbProps) {
  const circumference = 2 * Math.PI * 28; // radius = 28

  return (
    <motion.div
      className="relative flex flex-col items-end"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2, duration: 0.5 }}
    >
      <motion.div
        className="relative w-20 h-20 rounded-full flex items-center justify-center overflow-hidden"
        style={{
          background: `rgba(255, 255, 255, 0.3)`,
          backdropFilter: "blur(80px)",
          WebkitBackdropFilter: "blur(80px)",
          border: `1px solid rgba(255, 255, 255, 0.5)`,
          boxShadow: `0 8px 32px rgba(0, 0, 0, 0.05), inset 0 1px 2px rgba(255, 255, 255, 0.7), inset 0 -1px 1px rgba(0, 0, 0, 0.02)`,
        }}
        animate={{
          scale: [1, 1.02, 1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Inner glow */}
        <div
          className="absolute inset-0 rounded-full opacity-30"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${color}40 0%, transparent 70%)`,
          }}
        />

        {/* Circular progress ring */}
        <svg
          className="absolute inset-0 w-full h-full transform -rotate-90"
          viewBox="0 0 64 64"
        >
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth="2"
          />
          <motion.circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - (momentum / 100) * circumference }}
            transition={{ delay: 0.4, duration: 1.2, ease: "easeOut" }}
          />
        </svg>

        {/* Center content */}
        <div className="relative z-10 flex flex-col items-center">
          <span className="text-[9px] text-gray-500 font-normal tracking-wide mb-0.5">Momentum</span>
          <div className="flex items-baseline gap-0.5">
            <span className="text-lg font-semibold text-gray-900">{momentum}</span>
            <span className="text-[10px] text-gray-500 font-normal">/100</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
