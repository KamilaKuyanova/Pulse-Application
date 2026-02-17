import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { LucideIcon } from "lucide-react";

interface InsightCapsuleProps {
  label: string;
  value: string | number;
  color?: string;
  icon?: LucideIcon;
  description?: string;
  trend?: "up" | "down" | "stable";
  onExpand?: () => void;
  expanded?: boolean;
  expandedContent?: React.ReactNode;
  variant?: "default" | "timeline" | "badge";
  timelineData?: { start: number; end: number; max: number };
}

export function InsightCapsule({
  label,
  value,
  color = "#A78BFA",
  icon: Icon,
  description,
  trend,
  onExpand,
  expanded = false,
  expandedContent,
  variant = "default",
  timelineData,
}: InsightCapsuleProps) {
  const [isHovered, setIsHovered] = useState(false);

  if (variant === "timeline") {
    if (!timelineData) {
      // Fallback to default if no timeline data
      return (
        <motion.div
          className="relative"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={onExpand}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="bg-white/50 backdrop-blur-xl rounded-3xl px-3.5 py-2.5 border border-white/40 cursor-pointer relative overflow-hidden"
            animate={{
              boxShadow: isHovered
                ? `0 4px 20px ${color}15, 0 0 0 1px ${color}20`
                : "0 2px 10px rgba(0,0,0,0.05), 0 0 0 1px rgba(255,255,255,0.3)",
            }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="absolute inset-0 rounded-3xl opacity-0"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${color}20 0%, transparent 70%)`,
              }}
              animate={{
                opacity: isHovered ? 0.3 : 0,
              }}
              transition={{ duration: 0.2 }}
            />
            <div className="relative z-10 text-center">
              {Icon && (
                <motion.div
                  className="flex justify-center mb-1"
                  animate={{
                    scale: isHovered ? 1.1 : 1,
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <Icon className="w-3 h-3" style={{ color }} />
                </motion.div>
              )}
              <div className="text-[8px] text-gray-500 font-normal tracking-wide mb-1">
                {label}
              </div>
              <div className="text-xs font-semibold text-gray-900">{value}</div>
            </div>
            <motion.div
              className="absolute bottom-0 left-1/2 h-0.5 rounded-full"
              style={{ backgroundColor: color }}
              initial={{ width: 0, x: "-50%" }}
              animate={{
                width: isHovered ? "60%" : "0%",
                x: "-50%",
              }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            />
            <AnimatePresence>
              {isHovered && description && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-white/90 backdrop-blur-md rounded-xl px-3 py-2 text-[10px] text-gray-700 font-normal whitespace-nowrap border border-white/50 shadow-lg z-50"
                >
                  {description}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          <AnimatePresence>
            {expanded && expandedContent && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-2 bg-white/40 backdrop-blur-lg rounded-2xl p-3 border border-white/30">
                  {expandedContent}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      );
    }

    const { start, end, max } = timelineData;
    const startPercent = (start / max) * 100;
    const endPercent = (end / max) * 100;
    const widthPercent = endPercent - startPercent;

    return (
      <motion.div
        className="relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onExpand}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="bg-white/50 backdrop-blur-xl rounded-3xl px-4 py-3 border border-white/40 cursor-pointer relative overflow-hidden"
          animate={{
            boxShadow: isHovered
              ? `0 4px 20px ${color}15, 0 0 0 1px ${color}20`
              : "0 2px 10px rgba(0,0,0,0.05), 0 0 0 1px rgba(255,255,255,0.3)",
          }}
          transition={{ duration: 0.2 }}
        >
          {/* Inner glow */}
          <motion.div
            className="absolute inset-0 rounded-3xl opacity-0"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${color}20 0%, transparent 70%)`,
            }}
            animate={{
              opacity: isHovered ? 0.3 : 0,
            }}
            transition={{ duration: 0.2 }}
          />

          <div className="relative z-10">
            <div className="text-[9px] text-gray-500 font-normal tracking-wide mb-2">
              {label}
            </div>

            {/* Timeline visualization */}
            <div className="relative h-8 mb-2">
              <div className="absolute inset-0 flex items-center">
                {/* Base line */}
                <div className="w-full h-0.5 bg-white/40 rounded-full" />
                {/* Active range */}
                <motion.div
                  className="absolute h-1 bg-gradient-to-r rounded-full"
                  style={{
                    left: `${startPercent}%`,
                    width: `${widthPercent}%`,
                    background: `linear-gradient(90deg, ${color}60, ${color}80, ${color}60)`,
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
                >
                  {/* Shimmer animation */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent rounded-full"
                    animate={{
                      x: ["-100%", "100%"],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                </motion.div>
                {/* Start marker */}
                <motion.div
                  className="absolute w-2 h-2 rounded-full border-2 border-white"
                  style={{
                    left: `${startPercent}%`,
                    transform: "translateX(-50%)",
                    backgroundColor: color,
                  }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.4, type: "spring" }}
                />
                {/* End marker */}
                <motion.div
                  className="absolute w-2 h-2 rounded-full border-2 border-white"
                  style={{
                    left: `${endPercent}%`,
                    transform: "translateX(-50%)",
                    backgroundColor: color,
                  }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.4, type: "spring" }}
                />
              </div>
            </div>

            <div className="text-xs font-semibold text-gray-900 mt-2">{value}</div>
          </div>

          {/* Animated underline */}
          <motion.div
            className="absolute bottom-0 left-1/2 h-0.5 rounded-full"
            style={{ backgroundColor: color }}
            initial={{ width: 0, x: "-50%" }}
            animate={{
              width: isHovered ? "60%" : "0%",
              x: "-50%",
            }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Tooltip on hover */}
          <AnimatePresence>
            {isHovered && description && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                transition={{ duration: 0.2 }}
                className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-white/90 backdrop-blur-md rounded-xl px-3 py-2 text-[10px] text-gray-700 font-normal whitespace-nowrap border border-white/50 shadow-lg z-50"
              >
                {description}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Expanded content */}
        <AnimatePresence>
          {expanded && expandedContent && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-2 bg-white/40 backdrop-blur-lg rounded-2xl p-3 border border-white/30">
                {expandedContent}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onExpand}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="bg-white/50 backdrop-blur-xl rounded-3xl px-3.5 py-2.5 border border-white/40 cursor-pointer relative overflow-hidden"
        animate={{
          boxShadow: isHovered
            ? `0 4px 20px ${color}15, 0 0 0 1px ${color}20`
            : "0 2px 10px rgba(0,0,0,0.05), 0 0 0 1px rgba(255,255,255,0.3)",
        }}
        transition={{ duration: 0.2 }}
      >
        {/* Inner glow */}
        <motion.div
          className="absolute inset-0 rounded-3xl opacity-0"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${color}20 0%, transparent 70%)`,
          }}
          animate={{
            opacity: isHovered ? 0.3 : 0,
          }}
          transition={{ duration: 0.2 }}
        />

        <div className="relative z-10 text-center">
          {Icon && (
            <motion.div
              className="flex justify-center mb-1"
              animate={{
                scale: isHovered ? 1.1 : 1,
              }}
              transition={{ duration: 0.2 }}
            >
              <Icon className="w-3 h-3" style={{ color }} />
            </motion.div>
          )}
          <div className="text-[8px] text-gray-500 font-normal tracking-wide mb-1">
            {label}
          </div>
          <div
            className={`text-xs font-semibold ${
              typeof value === "string" && value.includes("Low")
                ? "text-emerald-500"
                : typeof value === "string" && value.includes("Medium")
                ? "text-amber-500"
                : typeof value === "string" && value.includes("High")
                ? "text-red-400"
                : "text-gray-900"
            }`}
          >
            {value}
          </div>
        </div>

        {/* Animated underline */}
        <motion.div
          className="absolute bottom-0 left-1/2 h-0.5 rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0, x: "-50%" }}
          animate={{
            width: isHovered ? "60%" : "0%",
            x: "-50%",
          }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Tooltip on hover */}
        <AnimatePresence>
          {isHovered && description && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-white/90 backdrop-blur-md rounded-xl px-3 py-2 text-[10px] text-gray-700 font-normal whitespace-nowrap border border-white/50 shadow-lg z-50"
            >
              {description}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && expandedContent && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-2 bg-white/40 backdrop-blur-lg rounded-2xl p-3 border border-white/30">
              {expandedContent}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
