import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect } from "react";

interface MicroRitualProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MicroRitual({ isOpen, onClose }: MicroRitualProps) {
  const [breathPhase, setBreathPhase] = useState<"in" | "hold" | "out">("in");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const cycle = () => {
      setBreathPhase("in");
      setTimeout(() => setBreathPhase("hold"), 4000);
      setTimeout(() => setBreathPhase("out"), 7000);
      setTimeout(() => {
        setIsComplete(true);
        setTimeout(onClose, 2000);
      }, 11000);
    };

    cycle();
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            background: "rgba(247, 247, 247, 0.95)",
            backdropFilter: "blur(40px)",
          }}
          onClick={onClose}
        >
          <div className="relative">
            {/* Breathing circle */}
            <motion.div
              className="w-64 h-64 rounded-full relative"
              style={{
                background: "radial-gradient(circle, rgba(167, 139, 250, 0.3) 0%, rgba(244, 114, 182, 0.2) 100%)",
                boxShadow: "0 0 80px rgba(167, 139, 250, 0.4)",
              }}
              animate={{
                scale: breathPhase === "in" ? 1.3 : breathPhase === "hold" ? 1.3 : 1,
                opacity: breathPhase === "hold" ? 0.9 : 0.7,
              }}
              transition={{
                duration: breathPhase === "in" ? 4 : breathPhase === "hold" ? 3 : 4,
                ease: "easeInOut",
              }}
            >
              {/* Inner glow */}
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background: "radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, transparent 70%)",
                }}
                animate={{
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </motion.div>

            {/* Text instruction */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              animate={{
                opacity: isComplete ? 0 : 1,
              }}
            >
              <p className="text-2xl font-light text-gray-700">
                {isComplete ? "Complete" : breathPhase === "in" ? "Breathe in" : breathPhase === "hold" ? "Hold" : "Breathe out"}
              </p>
            </motion.div>

            {/* Completion glow */}
            {isComplete && (
              <motion.div
                className="absolute inset-0 rounded-full"
                initial={{ scale: 1, opacity: 0 }}
                animate={{ scale: 2, opacity: 0 }}
                transition={{ duration: 2, ease: "easeOut" }}
                style={{
                  background: "radial-gradient(circle, rgba(167, 139, 250, 0.6) 0%, transparent 70%)",
                }}
              />
            )}

            {/* Tap to skip hint */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 2 }}
              className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-xs font-light text-gray-500"
            >
              Tap anywhere to close
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
