import { motion } from "motion/react";
import { GlassCard } from "./GlassComponents";
import { EnergyWave } from "./EnergyWave";
import { PulseState } from "../hooks/usePulseEngine";
import { useEnergyForecast } from "../hooks/useEnergyForecast";
import { ArrowUpRight } from "lucide-react";

interface EnergyForecastCardProps {
  pulseState: PulseState;
  color: string;
  onExpand: () => void;
}

export function EnergyForecastCard({ pulseState, color, onExpand }: EnergyForecastCardProps) {
  const { curve, confidence } = useEnergyForecast(pulseState);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
      className="mb-6"
    >
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onExpand}
        className="cursor-pointer"
      >
        <GlassCard intensity="medium" className="p-5 relative overflow-hidden">
           {/* Header with metric, description, time range chip, and overall score */}
           <div className="mb-4 flex flex-col gap-3 z-20 relative">
             <div className="flex items-start justify-between gap-4">
               <div className="flex-1 min-w-0 pr-2">
                 <div className="flex items-center gap-2 mb-1.5">
                   <h3 className="text-base font-semibold text-gray-900 tracking-tight">
                     Energy Forecast
                   </h3>
                   <motion.div
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ 
                        backgroundColor: color,
                        boxShadow: `0 0 6px ${color}40`
                      }}
                      animate={{ opacity: [0.6, 1, 0.6] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                   />
                 </div>
                 <p className="text-xs text-gray-600 leading-relaxed">
                   Predicted energy level based on your recent metrics
                 </p>
               </div>
               
               <div className="absolute top-0 right-0 z-30">
                 <ArrowUpRight className="w-4 h-4 text-gray-400" />
               </div>
             </div>
             
           </div>

           {/* Wave Viz */}
           <div className="relative h-36 w-full -mx-1 mb-3">
              <EnergyWave points={curve} color={color} height={140} />
           </div>

           {/* X-axis labels */}
           <div className="relative mb-2 text-[10px] text-gray-600 font-medium" style={{ height: '14px' }}>
             {[0, 6, 12, 18].map((h) => {
               const position = (h / 24) * 100;
               return (
                 <span 
                   key={h}
                   className="absolute transform -translate-x-1/2 whitespace-nowrap"
                   style={{ left: `${position}%` }}
                 >
                   {String(h).padStart(2, "0")}:00
                 </span>
               );
             })}
             {/* Last label at 100% */}
             <span 
               className="absolute transform -translate-x-full whitespace-nowrap"
               style={{ right: '0' }}
             >
               24:00
             </span>
           </div>

           {/* Subcaption */}
           <p className="text-[11px] text-gray-500 leading-relaxed text-center">
             Showing predicted energy over the next 24 hours
           </p>

           {/* Confidence Glow (Bottom) */}
           <div 
             className="absolute bottom-0 left-0 right-0 h-1"
             style={{ 
               background: `linear-gradient(90deg, transparent, ${color}40, transparent)`,
               opacity: confidence
             }}
           />
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
