import { motion } from "motion/react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface CentralDriftIndicatorProps {
  momentum: number;
  stability: number;
  direction: string;
  category: string;
  color: string;
  averageEnergy: number;
}

/**
 * Central visual indicator showing key drift metrics - Premium glass design
 */
export function CentralDriftIndicator({
  momentum,
  stability,
  direction,
  category,
  color,
  averageEnergy,
}: CentralDriftIndicatorProps) {
  const getTrendIcon = () => {
    if (direction.includes("↑") || direction.includes("↗")) return TrendingUp;
    if (direction.includes("↓") || direction.includes("↘")) return TrendingDown;
    return Minus;
  };

  const TrendIcon = getTrendIcon();
  const radius = 75;
  const circumference = 2 * Math.PI * radius;

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        className="relative w-40 h-40 rounded-full flex flex-col items-center justify-center overflow-hidden"
        style={{
          background: "rgba(255, 255, 255, 0.25)",
          backdropFilter: "blur(80px)",
          WebkitBackdropFilter: "blur(80px)",
          border: "1px solid rgba(255, 255, 255, 0.5)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.05), inset 0 1px 2px rgba(255, 255, 255, 0.7), inset 0 -1px 1px rgba(0, 0, 0, 0.02)",
        }}
      >
        {/* Minimal progress ring */}
        <svg
          className="absolute inset-0 w-full h-full transform -rotate-90 opacity-40"
          viewBox="0 0 200 200"
        >
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.5)"
            strokeWidth="2"
          />
          <motion.circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - (momentum / 100) * circumference }}
            transition={{ delay: 0.6, duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
            opacity={0.6}
          />
        </svg>

        {/* Center content - Minimalist */}
        <div className="relative z-10 flex flex-col items-center">
          {/* Average Energy - Main metric */}
          <div className="flex items-baseline gap-0.5 mb-2">
            <motion.span
              className="text-3xl font-light text-gray-900 tracking-tight"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
            >
              {averageEnergy}
            </motion.span>
            <span className="text-sm font-light text-gray-500" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>/100</span>
          </div>
          
          {/* Direction - minimal */}
          <motion.div
            className="flex items-center gap-1 mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.4 }}
          >
            <TrendIcon className="w-3 h-3" style={{ color, opacity: 0.7 }} />
            <span className="text-xs font-normal text-gray-600" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>{direction}</span>
          </motion.div>

          {/* Category badge - minimal */}
          <motion.div
            className="px-2 py-0.5 rounded-full"
            style={{
              background: `rgba(255, 255, 255, 0.3)`,
              backdropFilter: "blur(40px)",
              WebkitBackdropFilter: "blur(40px)",
              border: `1px solid ${color}25`,
              boxShadow: `0 2px 8px ${color}10, inset 0 1px 1px rgba(255, 255, 255, 0.6)`,
            }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.2, duration: 0.4 }}
          >
            <span className="text-[8px] font-medium uppercase tracking-wider" style={{ color, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
              {category}
            </span>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
