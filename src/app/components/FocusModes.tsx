import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { GlassCard } from "./GlassComponents";
import { Zap, Sparkles, Waves, Heart } from "lucide-react";
import { FocusFeatures } from "./FocusFeatures";

export const focusModes = [
  {
    id: "deep",
    name: "Deep Focus",
    icon: Zap,
    description: "Intense concentration",
    color: "#A78BFA",
    blur: 60,
    saturation: 0.6,
    effects: {
      brightness: 0.85,
      contrast: 1.15,
      animationSpeed: 0.7,
      showMinimalUI: true,
    },
  },
  {
    id: "light",
    name: "Light Focus",
    icon: Sparkles,
    description: "Gentle attention",
    color: "#60A5FA",
    blur: 40,
    saturation: 0.8,
    effects: {
      brightness: 1.1,
      contrast: 1.0,
      animationSpeed: 1.2,
      glowIntensity: 0.3,
    },
  },
  {
    id: "creative",
    name: "Creative Drift",
    icon: Waves,
    description: "Free exploration",
    color: "#F472B6",
    blur: 50,
    saturation: 1,
    effects: {
      brightness: 1.0,
      contrast: 1.0,
      animationSpeed: 1.5,
      waveEffect: true,
      colorShift: true,
    },
  },
  {
    id: "recovery",
    name: "Recovery",
    icon: Heart,
    description: "Rest and restore",
    color: "#34D399",
    blur: 35,
    saturation: 0.7,
    effects: {
      brightness: 0.9,
      contrast: 0.95,
      animationSpeed: 0.5,
      calmingColors: true,
      reduceMotion: true,
    },
  },
];

export interface FocusModesProps {
  activeMode: string | null;
  onModeChange: (mode: string | null) => void;
  onTimerStateChange?: (isActive: boolean) => void;
}

export function FocusModes({ activeMode, onModeChange, onTimerStateChange }: FocusModesProps) {
  const activeModeData = focusModes.find(m => m.id === activeMode);

  return (
    <motion.div
      className="relative w-full h-full flex flex-col items-center justify-center px-6"
      style={{
        filter: "blur(0px)", // Ensure no blur on focus modes screen
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="mb-12 text-center"
      >
        <h1 className="text-[32px] font-light text-gray-800 mb-2">Focus Mode</h1>
        <p className="text-sm font-light text-gray-500">
          {activeMode ? "Active" : "Select your state"}
        </p>
      </motion.div>

      {/* Mode Pills */}
      <div className="space-y-4 w-full max-w-md">
        {focusModes.map((mode, index) => {
          const Icon = mode.icon;
          const isActive = activeMode === mode.id;

          return (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ 
                duration: 0.8, 
                ease: [0.22, 1, 0.36, 1],
                delay: index * 0.1
              }}
            >
              <motion.button
                onClick={() => onModeChange(isActive ? null : mode.id)}
                className="w-full relative"
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.div
                  animate={{
                    scale: isActive ? 1.02 : 1,
                  }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <GlassCard
                    intensity={isActive ? "strong" : "medium"}
                    className="p-6 relative overflow-hidden"
                  >
                    {/* Active state glow */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{
                            opacity: [0.4, 0.6, 0.4],
                          }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                          className="absolute inset-0"
                          style={{
                            background: `radial-gradient(circle at 50% 50%, ${mode.color}40 0%, transparent 70%)`,
                          }}
                        />
                      )}
                    </AnimatePresence>
                    
                    <div className="relative z-10 flex items-center gap-4">
                      <motion.div
                        className="w-12 h-12 rounded-full flex items-center justify-center"
                        animate={{
                          background: isActive 
                            ? `linear-gradient(135deg, ${mode.color}60, ${mode.color}40)`
                            : "rgba(255, 255, 255, 0.2)",
                          scale: isActive ? [1, 1.05, 1] : 1,
                        }}
                        transition={{ 
                          background: { duration: 0.3, ease: "easeInOut" },
                          scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                        }}
                      >
                        <motion.div
                          animate={{
                            color: isActive ? mode.color : "#6B7280",
                            scale: isActive ? [1, 1.1, 1] : 1,
                          }}
                          transition={{ 
                            color: { duration: 0.3, ease: "easeInOut" },
                            scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                          }}
                        >
                          <Icon className="w-5 h-5" />
                        </motion.div>
                      </motion.div>

                      <div className="flex-1 text-left">
                        <motion.h3 
                          className="text-lg font-light text-gray-800"
                          animate={{
                            color: isActive ? mode.color : "#1F2937",
                          }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                        >
                          {mode.name}
                        </motion.h3>
                        <p className="text-sm font-light text-gray-500">{mode.description}</p>
                      </div>

                      <AnimatePresence>
                        {isActive && (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{
                              scale: [1, 1.2, 1],
                              opacity: [0.8, 1, 0.8],
                            }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ 
                              initial: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                              animate: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                              exit: { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
                            }}
                            layoutId="active-indicator"
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: mode.color }}
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  </GlassCard>
                </motion.div>
              </motion.button>
            </motion.div>
          );
        })}
      </div>

      {/* Active mode features */}
      <AnimatePresence mode="wait">
        <FocusFeatures key={activeMode || "none"} modeId={activeMode} onTimerStateChange={onTimerStateChange} />
      </AnimatePresence>

      {/* Active mode info */}
      <AnimatePresence>
        {activeModeData && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 w-full max-w-md"
          >
          <GlassCard intensity="light" className="px-6 py-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-700 text-center">
                {activeModeData.name} Mode Active
              </p>
              <div className="space-y-1">
                {activeModeData.id === "deep" && (
                  <>
                    <p className="text-[10px] font-normal text-gray-600 text-center">
                      • Pomodoro timer enabled
                    </p>
                    <p className="text-[10px] font-normal text-gray-600 text-center">
                      • Reduced brightness & enhanced contrast
                    </p>
                  </>
                )}
                {activeModeData.id === "light" && (
                  <>
                    <p className="text-[10px] font-normal text-gray-600 text-center">
                      • Gentle reminders active
                    </p>
                    <p className="text-[10px] font-normal text-gray-600 text-center">
                      • Increased brightness & glow effects
                    </p>
                  </>
                )}
                {activeModeData.id === "creative" && (
                  <>
                    <p className="text-[10px] font-normal text-gray-600 text-center">
                      • Idea generator ready
                    </p>
                    <p className="text-[10px] font-normal text-gray-600 text-center">
                      • Wave animations & dynamic colors
                    </p>
                  </>
                )}
                {activeModeData.id === "recovery" && (
                  <>
                    <p className="text-[10px] font-normal text-gray-600 text-center">
                      • Breathing exercise available
                    </p>
                    <p className="text-[10px] font-normal text-gray-600 text-center">
                      • Calming colors & reduced motion
                    </p>
                  </>
                )}
              </div>
            </div>
          </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
