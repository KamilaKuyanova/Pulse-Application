import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { GlassCard } from "./GlassComponents";
import { DayRibbon } from "./DayRibbon";
import { useDayReplay, MomentType } from "../hooks/useDayReplay";
import { usePulseEngine } from "../hooks/usePulseEngine";
import { useEnergyIntelligence } from "../hooks/useEnergyIntelligence";
import type { DailyActivity } from "../types/daily";
import { Zap, Moon, Activity, Droplets, Coffee, Sparkles } from "lucide-react";

const MOMENT_ICONS: Record<MomentType, React.ElementType> = {
  focus: Zap,
  rest: Coffee,
  movement: Activity,
  hydration: Droplets,
  sleep_prep: Moon,
};

interface DayReplayScreenProps {
  activities?: DailyActivity[];
}

export function DayReplayScreen({ activities = [] }: DayReplayScreenProps) {
  const { pulseState, theme } = usePulseEngine();
  const { ribbonPoints, moments, reflection } = useDayReplay(pulseState, activities);
  const { isPro, getReplayInsightForMoment, isReplayMomentSignificant } = useEnergyIntelligence();
  const [activeMomentId, setActiveMomentId] = useState<string | null>(null);

  const activeMoment = moments.find(m => m.id === activeMomentId);
  const activePatternInsight = activeMoment && isPro && isReplayMomentSignificant(activeMoment.type)
    ? getReplayInsightForMoment(activeMoment.type)
    : null;

  // Layout Constants
  const ribbonHeight = 240;
  const centerY = ribbonHeight / 2;

  return (
    <div className="relative w-full h-full flex flex-col px-6 py-4 overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-3 z-20"
      >
        <h1 className="text-2xl font-normal text-gray-800 mb-1">Day Replay</h1>
        <p className="text-xs font-normal text-gray-500">Your flow today</p>
      </motion.div>

      {/* Ribbon Container */}
      <div className="relative w-full h-[320px] flex-shrink-0 mb-3">
        {/* The Ribbon */}
        <div className="absolute inset-0">
           <DayRibbon points={ribbonPoints} color={theme.primary} height={ribbonHeight} />
        </div>

        {/* Moments Nodes */}
        {moments.map((moment) => {
           const Icon = MOMENT_ICONS[moment.type];
           // Calculate positions
           const left = `${moment.timeProgress * 90 + 5}%`; // 5% padding
           const top = centerY - (moment.energyLevel * 20); 

           return (
             <motion.button
               key={moment.id}
               className="absolute w-10 h-10 -ml-5 -mt-5 rounded-full flex items-center justify-center backdrop-blur-md shadow-lg border border-white/40 z-10 transition-colors"
               style={{ 
                 left, 
                 top,
                 background: activeMomentId === moment.id ? theme.primary : "rgba(255,255,255,0.6)",
                 color: activeMomentId === moment.id ? "#fff" : theme.primary,
               }}
               initial={{ scale: 0, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               transition={{ delay: 1 + moment.timeProgress, type: "spring" }}
               onClick={() => setActiveMomentId(activeMomentId === moment.id ? null : moment.id)}
               whileTap={{ scale: 0.9 }}
             >
                <Icon className="w-5 h-5" />
                
                {/* Connector Line (Faint) */}
                <div 
                  className="absolute top-full left-1/2 w-px h-8 bg-gradient-to-b from-white/50 to-transparent -translate-x-1/2 pointer-events-none"
                />
             </motion.button>
           );
        })}

        {/* Causal Lines (Simplified) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
          {moments.map(m => {
            if (!m.relatedMomentId) return null;
            const target = moments.find(tm => tm.id === m.relatedMomentId);
            if (!target) return null;

            const x1 = `${m.timeProgress * 90 + 5}%`;
            const y1 = centerY - (m.energyLevel * 20);
            const x2 = `${target.timeProgress * 90 + 5}%`;
            const y2 = centerY - (target.energyLevel * 20);

            return (
              <motion.path
                key={`link-${m.id}-${target.id}`}
                d={`M 0 0`} // Placeholder, actual drawing logic needs pixels or percentage support in SVG d
                // SVG percentage coordinates are tricky in path 'd'. 
                // Better to use a simpler HTML div line or standard SVG with viewbox.
                // Skipping complex lines for this iteration to ensure robustness.
                display="none"
              />
            );
          })}
        </svg>
      </div>

      {/* Insight Overlay (Floating near bottom of ribbon area) */}
      <div className="h-20 mb-3 relative z-30">
        <AnimatePresence mode="wait">
           {activeMoment ? (
             <motion.div
               key={activeMoment.id}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -10 }}
               className="w-full"
             >
               <GlassCard intensity="medium" className="p-3 flex items-center gap-3 rounded-2xl">
                  <div className="w-9 h-9 rounded-full bg-white/30 flex items-center justify-center shrink-0">
                    {(() => {
                      const Icon = MOMENT_ICONS[activeMoment.type];
                      return <Icon className="w-4.5 h-4.5" style={{ color: theme.primary }} />;
                    })()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-semibold text-gray-800 mb-0.5">{activeMoment.label}</h3>
                    <p className="text-xs font-normal text-gray-600 leading-relaxed">{activeMoment.insight}</p>
                    {activePatternInsight && (
                      <p className="text-[10px] font-normal text-gray-500 mt-1.5 italic leading-relaxed">
                        {activePatternInsight}
                      </p>
                    )}
                  </div>
               </GlassCard>
             </motion.div>
           ) : (
             <motion.div
               key="placeholder"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="w-full h-full flex items-center justify-center"
             >
               <p className="text-xs font-light text-gray-400 italic">
                 Tap a moment to replay the memory
               </p>
             </motion.div>
           )}
        </AnimatePresence>
      </div>

      {/* End Reflection Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.5, duration: 1, ease: "easeOut" }}
      >
        <GlassCard intensity="medium" className="p-4 relative overflow-hidden rounded-2xl">
           <div className="relative z-10">
             <div className="flex items-center gap-2 mb-2">
               <Sparkles className="w-3.5 h-3.5" style={{ color: theme.primary }} />
               <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Daily Reflection</span>
             </div>
             <h3 className="text-sm font-normal text-gray-800 mb-1.5 leading-tight">
               {reflection.summary}
             </h3>
             <div className="h-px w-full bg-gradient-to-r from-gray-200 to-transparent my-2.5" />
             <p className="text-xs font-normal text-gray-600 italic leading-relaxed">
               "{reflection.suggestion}"
             </p>
           </div>
        </GlassCard>
      </motion.div>
      
      {/* Spacer for bottom nav */}
      <div className="h-4" />
    </div>
  );
}
