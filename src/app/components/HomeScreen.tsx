import { motion } from "motion/react";
import { useState, useMemo } from "react";
import { GlassCard } from "./GlassComponents";
import { Zap, Moon, Activity, Droplets, Apple } from "lucide-react";
import { PulseState } from "../hooks/usePulseEngine";
import { EnergyForecastCard } from "./EnergyForecastCard";
import { PatternCards, getDismissedPatternIds } from "./PatternCard";
import { useEnergyIntelligence } from "../hooks/useEnergyIntelligence";

interface HomeScreenProps {
  pulseState: PulseState;
  metrics: {
    sleep: number;
    focus: number;
    movement: number;
    hydration: number;
    nutrition: number;
  };
  onPulseTap: () => void;
  onForecastTap: () => void;
  theme: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export function HomeScreen({ pulseState, metrics, onPulseTap, onForecastTap, theme }: HomeScreenProps) {
  const { isPro, patterns } = useEnergyIntelligence();
  const [dismissedPatternIds, setDismissedPatternIds] = useState<string[]>(() => getDismissedPatternIds());
  const stateName = pulseState.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  const handlePatternDismiss = useMemo(() => (id: string) => {
    setDismissedPatternIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);
  
  const categories = [
    { name: "Focus", icon: Zap, color: "#A78BFA", value: metrics.focus },
    { name: "Sleep", icon: Moon, color: "#F472B6", value: metrics.sleep },
    { name: "Movement", icon: Activity, color: "#FB923C", value: metrics.movement },
    { name: "Hydration", icon: Droplets, color: "#60A5FA", value: metrics.hydration },
    { name: "Nutrition", icon: Apple, color: "#34D399", value: metrics.nutrition },
  ];

  return (
    <div className="relative w-full h-full overflow-y-auto px-6 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8"
      >
        <h1 className="text-[32px] font-light text-gray-800 mb-2">Pulseboard</h1>
        <p className="text-sm font-light text-gray-500">Your current state</p>
      </motion.div>

      {/* Today's Pulse - Large abstract state card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        className="mb-6"
      >
        <motion.div
          whileHover={{ scale: 1.02, rotateX: 2, rotateY: 2 }}
          whileTap={{ scale: 0.98 }}
          onClick={onPulseTap}
          className="cursor-pointer"
        >
          <GlassCard intensity="medium" className="p-8 relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-sm font-light text-gray-500 mb-4">Today's Pulse</p>
              <div className="flex items-center gap-3 mb-6">
                <motion.div
                  className="w-3 h-3 rounded-full"
                  animate={{
                    backgroundColor: theme.primary,
                    scale: [1, 1.3, 1],
                    opacity: [0.8, 1, 0.8],
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.h3 
                  className="text-[28px] font-light text-gray-800"
                  key={stateName}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {stateName}
                </motion.h3>
              </div>
              <p className="text-sm font-light text-gray-600 leading-relaxed">
                Tap to view your daily insight based on your metrics.
              </p>
            </div>
          </GlassCard>
        </motion.div>
      </motion.div>

      {/* Pro: Pattern Cards — calm, dismissible glass cards, one insight each */}
      {isPro && patterns.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mb-6"
        >
          <PatternCards
            patterns={patterns}
            color={theme.primary}
            maxCards={3}
            dismissedIds={dismissedPatternIds}
            onDismiss={handlePatternDismiss}
          />
        </motion.div>
      )}

      {/* Energy Forecast Card */}
      <EnergyForecastCard 
        pulseState={pulseState} 
        color={theme.primary} 
        onExpand={onForecastTap}
      />

      {/* Quick Access Cards Grid */}
      <div className="grid grid-cols-2 gap-4">
        {categories.map((cat, index) => {
          const Icon = cat.icon;
          return (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ 
                duration: 0.8, 
                ease: [0.22, 1, 0.36, 1],
                delay: 0.3 + (index * 0.1)
              }}
            >
              <GlassCard 
                intensity="light" 
                hover 
                className="p-6 cursor-pointer relative overflow-hidden"
              >
                {/* Background glow */}
                <motion.div
                  className="absolute inset-0 opacity-20"
                  style={{
                    background: `radial-gradient(circle at 70% 30%, ${cat.color} 0%, transparent 70%)`,
                  }}
                  animate={{
                    opacity: [0.15, 0.25, 0.15],
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: index * 0.2 }}
                />
                
                <div className="relative z-10">
                  <Icon 
                    className="w-6 h-6 mb-4" 
                    style={{ 
                      color: cat.color,
                      filter: `drop-shadow(0 0 8px ${cat.color}40)`,
                    }} 
                  />
                  <h4 className="text-lg font-light text-gray-800 mb-2">{cat.name}</h4>
                  
                  {/* Intensity bar */}
                  <div className="w-full h-1 bg-white/30 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: cat.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${cat.value}%` }}
                      transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1], delay: 0.5 + (index * 0.1) }}
                    />
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* Ambient state text */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="text-center text-xs font-light text-gray-400 mt-8"
      >
        Live metrics • Updating
      </motion.p>
    </div>
  );
}
