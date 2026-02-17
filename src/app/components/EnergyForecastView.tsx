import { motion, AnimatePresence } from "motion/react";
import { GlassCard } from "./GlassComponents";
import { EnergyWave } from "./EnergyWave";
import { PulseState } from "../hooks/usePulseEngine";
import { useEnergyForecast, EnergyMomentType } from "../hooks/useEnergyForecast";
import { X, Zap, Sparkles, Cloud, Coffee, Info } from "lucide-react";
import { useState, useMemo } from "react";
import { calculateOverallScore, getScoreAssessment } from "../../lib/calculateOverallScore";

interface EnergyForecastViewProps {
  pulseState: PulseState;
  color: string;
  onClose: () => void;
  isPro?: boolean;
}

const MOMENT_ICONS: Record<EnergyMomentType, React.ElementType> = {
  focused_window: Zap,
  creative_window: Sparkles,
  dip_likely: Cloud,
  recovery_friendly: Coffee,
};

export function EnergyForecastView({ pulseState, color, onClose, isPro = false }: EnergyForecastViewProps) {
  const { curve, moments, confidence } = useEnergyForecast(pulseState);
  const [activeMomentId, setActiveMomentId] = useState<string | null>(null);

  const activeMoment = moments.find(m => m.id === activeMomentId);

  // Calculate overall score
  const overallScore = useMemo(() => {
    const energyPoints = curve.map(p => ({ hour: p.hour, level: p.level }));
    return calculateOverallScore(energyPoints);
  }, [curve]);

  const scoreAssessment = useMemo(() => getScoreAssessment(overallScore), [overallScore]);

  return (
    <div className="absolute inset-0 z-50 flex flex-col">
       {/* Backdrop blur overlay - размытие фона белого цвета */}
       <div 
         className="absolute inset-0 pointer-events-none z-0"
         style={{
           background: "rgba(255, 255, 255, 0.4)",
           backdropFilter: "blur(250px) saturate(200%)",
           WebkitBackdropFilter: "blur(250px) saturate(200%)",
         }}
       />
       
       {/* Main content container with glass effect - more shiny */}
       <div 
         className="flex-1 flex flex-col relative z-10"
         style={{
           background: "rgba(255, 255, 255, 0.35)",
           backdropFilter: "blur(240px) saturate(320%) brightness(1.12)",
           WebkitBackdropFilter: "blur(240px) saturate(320%) brightness(1.12)",
         }}
       >

       {/* Header with metric, description, time range chip, and overall score - No background */}
       <div className="relative z-20 px-5 pt-4 pb-3">
         <div className="flex items-start justify-between gap-3 mb-2">
           <div className="flex-1 min-w-0">
             <div className="flex items-center gap-2 mb-1.5">
               <h2 
                 className="text-lg font-light tracking-wide"
                 style={{
                   color: "#374151",
                   textShadow: "0 1px 3px rgba(255, 255, 255, 0.9)",
                   letterSpacing: "0.02em",
                   fontWeight: 300,
                 }}
               >
                 Energy Forecast
               </h2>
               <motion.div
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ 
                    backgroundColor: color,
                    boxShadow: `0 0 6px ${color}40`,
                    opacity: 0.8,
                  }}
                  animate={{ opacity: [0.5, 0.9, 0.5] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
               />
             </div>
             <p 
               className="text-xs font-light leading-relaxed"
               style={{
                 color: "#6B7280",
                 textShadow: "0 1px 2px rgba(255, 255, 255, 0.7)",
                 fontWeight: 300,
               }}
             >
               Predicted energy level based on your recent metrics
             </p>
           </div>
           <motion.button
             onClick={onClose}
             className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 flex-shrink-0 transition-all duration-200"
             style={{
               background: "rgba(255, 255, 255, 0.5)",
               backdropFilter: "blur(60px) saturate(180%)",
               WebkitBackdropFilter: "blur(60px) saturate(180%)",
               border: "1.5px solid rgba(255, 255, 255, 0.7)",
               boxShadow: "0 4px 16px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255, 255, 255, 0.5), inset 0 1px 2px rgba(255, 255, 255, 0.9), inset 0 -1px 2px rgba(0, 0, 0, 0.05)",
             }}
             whileTap={{ scale: 0.92 }}
             whileHover={{ 
               scale: 1.05,
               background: "rgba(255, 255, 255, 0.6)",
               boxShadow: "0 6px 20px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.6), inset 0 1px 3px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(0, 0, 0, 0.08)",
             }}
           >
             <X className="w-4 h-4" />
           </motion.button>
         </div>
         
       </div>

       {/* Main Chart Area — Pro: confidence-weighted glow/shimmer on wave */}
       <div className="flex-1 relative w-full flex flex-col items-center justify-center px-5 pt-3 pb-2">
          {/* Chart container - no background */}
          <div className="w-full mb-3">
            <div className="w-full h-56 relative">
              <EnergyWave
                points={curve}
                color={color}
                height={220}
                interactive
                confidenceWeighted={isPro}
              />
             
             {/* Moments Chips Overlay */}
             {moments.map((moment) => {
               const Icon = MOMENT_ICONS[moment.type];
               // Find index to position horizontally
               const idx = curve.findIndex(p => p.hour === moment.startHour);
               // If not found (shouldn't happen), skip
               if (idx === -1) return null;

               const leftPercent = (idx / (curve.length - 1)) * 100;
               // Get vertical position from curve level at that point
               const point = curve[idx];
               const topPercent = 100 - (point.level * 100);

               return (
                 <motion.button
                   key={moment.id}
                   className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2.5 group"
                   style={{ 
                     left: `${leftPercent}%`, 
                     top: `${topPercent}%` 
                   }}
                   initial={{ scale: 0, opacity: 0 }}
                   animate={{ scale: 1, opacity: 1 }}
                   transition={{ delay: 0.5 + (idx * 0.05), type: "spring", stiffness: 200, damping: 15 }}
                   onClick={() => setActiveMomentId(activeMomentId === moment.id ? null : moment.id)}
                 >
                   <div 
                     className="w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-300"
                     style={{ 
                       background: activeMomentId === moment.id 
                         ? color 
                         : "rgba(255,255,255,0.5)",
                       backdropFilter: "blur(60px) saturate(180%)",
                       WebkitBackdropFilter: "blur(60px) saturate(180%)",
                       borderColor: activeMomentId === moment.id ? color : "rgba(255,255,255,0.7)",
                       borderWidth: activeMomentId === moment.id ? "2px" : "1.5px",
                       color: activeMomentId === moment.id ? "#fff" : color,
                       boxShadow: activeMomentId === moment.id 
                         ? `0 6px 24px ${color}50, 0 0 0 1px ${color}40, inset 0 1px 3px rgba(255,255,255,0.4), inset 0 -1px 2px rgba(0,0,0,0.1)`
                         : "0 4px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(255,255,255,0.6), inset 0 1px 2px rgba(255,255,255,0.9), inset 0 -1px 2px rgba(0,0,0,0.05)"
                     }}
                   >
                     <Icon className="w-4 h-4" />
                   </div>
                   
                   {/* Time Label */}
                   <span 
                     className="text-[10px] font-normal text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity duration-200 px-2.5 py-1 rounded-full"
                     style={{
                       background: "rgba(255, 255, 255, 0.5)",
                       backdropFilter: "blur(50px) saturate(180%)",
                       WebkitBackdropFilter: "blur(50px) saturate(180%)",
                       border: "1.5px solid rgba(255, 255, 255, 0.7)",
                       boxShadow: "0 4px 14px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(255, 255, 255, 0.5), inset 0 1px 2px rgba(255, 255, 255, 0.9), inset 0 -1px 2px rgba(0, 0, 0, 0.05)",
                     }}
                   >
                     {moment.startHour}:00
                   </span>
                 </motion.button>
               );
             })}
            </div>
          </div>
          
          {/* X-axis labels */}
          <div className="relative w-full text-[10px] font-normal mb-2" style={{ height: '16px' }}>
            {[0, 6, 12, 18, 24].map((h) => {
              const position = (h / 24) * 100;
              return (
                <span 
                  key={h}
                  className="absolute transform -translate-x-1/2 whitespace-nowrap"
                  style={{ 
                    left: `${position}%`,
                    color: "#6B7280",
                    textShadow: "0 1px 2px rgba(255, 255, 255, 0.8)",
                  }}
                >
                  {String(h).padStart(2, "0")}:00
                </span>
              );
            })}
          </div>
          
          {/* Subcaption */}
          <p 
            className="text-[10px] font-normal leading-relaxed text-center mb-3"
            style={{
              color: "#6B7280",
              textShadow: "0 1px 2px rgba(255, 255, 255, 0.8)",
            }}
          >
            Showing predicted energy over the next 24 hours
          </p>

          {/* Overall Score - Enhanced Glass Design */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="w-full relative overflow-hidden rounded-3xl"
            style={{
              background: `rgba(255, 255, 255, 0.25)`,
              backdropFilter: "blur(120px) saturate(200%)",
              WebkitBackdropFilter: "blur(120px) saturate(200%)",
              border: "1px solid rgba(255, 255, 255, 0.5)",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255, 255, 255, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.8), inset 0 -1px 2px rgba(0, 0, 0, 0.06)",
            }}
          >
            {/* Top highlight edge */}
            <div 
              className="absolute top-0 left-0 right-0 h-px opacity-70"
              style={{
                background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.9), transparent)",
              }}
            />
            
            <div className="relative z-10 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex-1">
                  <div className="text-[10px] text-gray-500 font-normal tracking-wide mb-1.5">Overall Energy Score</div>
                  <div className="flex items-baseline gap-1.5">
                    <span 
                      className="text-3xl font-light tracking-tight"
                      style={{
                        color: "#4B5563",
                        fontWeight: 300,
                        letterSpacing: "-0.02em",
                        textShadow: "0 1px 2px rgba(255, 255, 255, 0.8)",
                      }}
                    >
                      {overallScore}
                    </span>
                    <span className="text-sm text-gray-500 font-normal">/100</span>
                  </div>
                </div>
                <motion.div
                  className="flex flex-col items-end"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.4 }}
                >
                  <span 
                    className="text-sm font-light mb-2"
                    style={{
                      color: "#374151",
                      fontWeight: 300,
                      letterSpacing: "0.01em",
                    }}
                  >
                    {scoreAssessment}
                  </span>
                  <div className="w-28 h-1.5 bg-white/60 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background: scoreAssessment === "Great" 
                          ? "linear-gradient(90deg, #10B981, #34D399)"
                          : scoreAssessment === "Good"
                          ? `linear-gradient(90deg, ${color}80, ${color})`
                          : scoreAssessment === "Moderate"
                          ? "linear-gradient(90deg, #F59E0B, #FBBF24)"
                          : "linear-gradient(90deg, #9CA3AF, #D1D5DB)",
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${overallScore}%` }}
                      transition={{ delay: 0.8, duration: 1.2, ease: "easeOut" }}
                    />
                  </div>
                </motion.div>
              </div>
              
              {/* Decorative line */}
              <div className="h-px w-full bg-gradient-to-r from-transparent via-white/40 to-transparent mt-2" />
            </div>
          </motion.div>
       </div>

       {/* Insight Area (Dynamic) */}
       <div className="px-5 pt-3 pb-8 h-44 relative">
          <AnimatePresence mode="wait">
            {activeMoment ? (
              <motion.div
                key={activeMoment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                 <div 
                   className="p-4 relative overflow-hidden rounded-2xl"
                   style={{
                     background: `linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.9) 100%)`,
                     backdropFilter: "blur(50px)",
                     WebkitBackdropFilter: "blur(50px)",
                     border: "2px solid rgba(255, 255, 255, 0.85)",
                     boxShadow: "0 12px 40px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.6), inset 0 2px 5px rgba(255, 255, 255, 0.9)",
                   }}
                 >
                    <div className="absolute top-0 left-0 w-0.5 h-full rounded-l-2xl opacity-80" style={{ background: color }} />
                    <h3 
                      className="text-xs font-semibold mb-2 tracking-tight"
                      style={{
                        color: "#1F2937",
                        textShadow: "0 1px 1px rgba(255, 255, 255, 0.8)",
                      }}
                    >
                       {activeMoment.type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </h3>
                    <p 
                      className="text-xs font-normal leading-relaxed mb-3"
                      style={{
                        color: "#4B5563",
                        textShadow: "0 1px 1px rgba(255, 255, 255, 0.6)",
                      }}
                    >
                      {activeMoment.insight}
                    </p>
                    <div 
                      className="flex items-center gap-1.5 text-[10px] font-normal px-2.5 py-1 rounded-full w-fit"
                      style={{
                        background: "rgba(255, 255, 255, 0.95)",
                        backdropFilter: "blur(40px)",
                        WebkitBackdropFilter: "blur(40px)",
                        border: "1.5px solid rgba(255, 255, 255, 0.7)",
                        color: "#6B7280",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.8)",
                      }}
                    >
                      <Info className="w-3 h-3" />
                      <span>{activeMoment.startHour}:00 - {activeMoment.endHour}:00</span>
                    </div>
                 </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full text-center"
              >
                <p 
                  className="text-xs font-normal text-gray-500 px-4 py-2.5 rounded-full"
                  style={{
                    background: "rgba(255, 255, 255, 0.92)",
                    backdropFilter: "blur(50px)",
                    WebkitBackdropFilter: "blur(50px)",
                    border: "2px solid rgba(255, 255, 255, 0.8)",
                    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12), inset 0 1px 3px rgba(255, 255, 255, 0.9)",
                  }}
                >
                  Tap on the energy markers to see insights
                </p>
              </motion.div>
            )}
          </AnimatePresence>
       </div>
       </div>
    </div>
  );
}
