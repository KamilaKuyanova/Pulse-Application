import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { Sparkles } from "lucide-react";

interface GlassEnergySphereProps {
  color: string;
  onTap: () => void;
  insight?: string;
}

/**
 * Glass energy sphere with multi-layer gradient, inner glow, and radial ripple on tap
 */
export function GlassEnergySphere({ color, onTap, insight }: GlassEnergySphereProps) {
  const [showRipple, setShowRipple] = useState(false);
  const [showInsight, setShowInsight] = useState(false);

  const handleTap = () => {
    setShowRipple(true);
    setShowInsight(true);
    onTap();
    
    setTimeout(() => {
      setShowRipple(false);
    }, 600);
    
    setTimeout(() => {
      setShowInsight(false);
    }, 4000);
  };

  return (
    <div className="relative">
      <motion.button
        onClick={handleTap}
        className="relative w-14 h-14 rounded-full flex items-center justify-center overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${color}80 0%, ${color}60 100%)`,
          backdropFilter: "blur(30px)",
          WebkitBackdropFilter: "blur(30px)",
          border: "2px solid rgba(255, 255, 255, 0.6)",
          boxShadow: `0 8px 24px ${color}30, inset 0 2px 4px rgba(255, 255, 255, 0.5)`,
        }}
        whileTap={{ scale: 1.05 }}
        whileHover={{ scale: 1.02 }}
        animate={{
          scale: [1, 1.02, 1],
        }}
        transition={{
          scale: {
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
      >
        {/* Inner glow layers */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.4) 0%, transparent 60%)`,
          }}
          animate={{
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 70% 70%, ${color}40 0%, transparent 50%)`,
          }}
          animate={{
            opacity: [0.2, 0.4, 0.2],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
        />

        {/* Animated core pulse */}
        <motion.div
          className="absolute inset-2 rounded-full"
          style={{
            background: `radial-gradient(circle, ${color}60 0%, transparent 70%)`,
          }}
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.4, 0.7, 0.4],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Icon */}
        <Sparkles className="w-6 h-6 text-white relative z-10" />

        {/* Radial glass ripple on tap */}
        <AnimatePresence>
          {showRipple && (
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background: `radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%)`,
                backdropFilter: "blur(20px)",
              }}
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 2.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          )}
        </AnimatePresence>
      </motion.button>

      {/* Floating contextual insight bubble */}
      <AnimatePresence>
        {showInsight && insight && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            transition={{ duration: 0.3 }}
            className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 bg-white/95 backdrop-blur-xl rounded-2xl px-4 py-3 border-2 border-white/70 shadow-xl max-w-[200px] z-50"
            style={{
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.8)",
            }}
          >
            <p className="text-xs font-normal text-gray-700 text-center leading-relaxed">
              {insight}
            </p>
            {/* Arrow pointer */}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
              <div 
                className="w-2 h-2 rotate-45 border-r-2 border-b-2"
                style={{
                  borderColor: "rgba(255, 255, 255, 0.95)",
                  background: "rgba(255, 255, 255, 0.95)",
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
