import { motion, AnimatePresence } from "motion/react";
import { useState, useMemo, useEffect } from "react";
import { GlassCard } from "./GlassComponents";
import { GlassPanel } from "./GlassPanel";
import { GlassFlowField } from "./GlassFlowField";
import { DirectionCapsule } from "./DirectionCapsule";
import { MomentumOrb } from "./MomentumOrb";
import { CentralDriftIndicator } from "./CentralDriftIndicator";
import { DriftField } from "./DriftField";
import { useLifeDrift } from "../hooks/useLifeDrift";
import { useEnergyIdentity } from "../hooks/useEnergyIdentity";
import { Sparkles, X, Lightbulb, ChevronLeft, ChevronRight, TrendingUp, TrendingDown, ArrowRight, Share2, Download, BarChart3, Bell, RefreshCw } from "lucide-react";
import {
  calculateDriftMetrics,
  type DriftCategory,
} from "../life-drift/driftCalculations";
import type { EnergyDataPoint } from "../energy-identity/energyIdentityUtils";
import { calculateStabilityScore } from "../energy-identity/energyIdentityUtils";
import { compareDriftPeriods } from "../life-drift/driftComparison";

const DEFAULT_VECTORS = { dx: 0, dy: 0, intensity: 0.2 };

export function LifeDriftScreen() {
  const {
    isPro,
    driftState,
    weeklySuggestion,
    dismissWeeklySuggestion,
    driftColor,
  } = useLifeDrift();
  
  const { currentIdentity, previousIdentity } = useEnergyIdentity();
  const [energyData, setEnergyData] = useState<EnergyDataPoint[]>([]);
  const [previousEnergyData, setPreviousEnergyData] = useState<EnergyDataPoint[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<"current" | "previous">("current");
  const [showActions, setShowActions] = useState(false);

  // Generate energy data from weekly snapshots
  useEffect(() => {
    if (!currentIdentity) {
      setEnergyData([]);
      setPreviousEnergyData([]);
      return;
    }

    const data: EnergyDataPoint[] = currentIdentity.weeklySnapshots.map((snapshot) => {
      const date = new Date(snapshot.weekStartIso);
      const energy = Math.round(
        (snapshot.forecastAlignment * 0.6 + snapshot.recoveryVsStrain * 0.4) * 100
      );
      return {
        energy,
        timestamp: date,
      };
    });

    setEnergyData(data);

    // Previous month data
    if (previousIdentity) {
      const prevData: EnergyDataPoint[] = previousIdentity.weeklySnapshots.map((snapshot) => {
        const date = new Date(snapshot.weekStartIso);
        const energy = Math.round(
          (snapshot.forecastAlignment * 0.6 + snapshot.recoveryVsStrain * 0.4) * 100
        );
        return {
          energy,
          timestamp: date,
        };
      });
      setPreviousEnergyData(prevData);
    } else {
      setPreviousEnergyData([]);
    }
  }, [currentIdentity, previousIdentity]);

  // Calculate drift metrics
  const stability = useMemo(() => calculateStabilityScore(energyData), [energyData]);
  const driftMetrics = useMemo(() => {
    if (energyData.length < 2) {
      return {
        direction: "→ Stabilizing" as const,
        momentum: 50,
        category: "Reflection" as DriftCategory,
        insight: "Your drift is still forming.",
      };
    }
    return calculateDriftMetrics(energyData, stability);
  }, [energyData, stability]);

  // Comparison data
  const comparison = useMemo(() => {
    return compareDriftPeriods(energyData, previousEnergyData);
  }, [energyData, previousEnergyData]);

  // Get data for selected period
  const displayData = selectedPeriod === "current" ? energyData : previousEnergyData;
  const displayStability = useMemo(() => calculateStabilityScore(displayData), [displayData]);
  const displayMetrics = useMemo(() => {
    if (displayData.length < 2) {
      return {
        direction: "→ Stabilizing" as const,
        momentum: 50,
        category: "Reflection" as DriftCategory,
        insight: "Your drift is still forming.",
      };
    }
    return calculateDriftMetrics(displayData, displayStability);
  }, [displayData, displayStability]);


  if (!isPro) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-sm"
        >
          <div
            className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{
              background: "rgba(255,255,255,0.2)",
              backdropFilter: "blur(20px)",
            }}
          >
            <Sparkles className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-light text-gray-800 mb-2">Life Drift</h2>
          <p className="text-sm font-light text-gray-500 leading-relaxed">
            The long-term direction of your energy. Calm and reflective. Available with Pro.
          </p>
        </motion.div>
      </div>
    );
  }

  const vectors = driftState?.vectors ?? DEFAULT_VECTORS;

  return (
    <div className="relative w-full h-full flex flex-col overflow-y-auto overflow-x-hidden">
      {/* Smooth gradient background without sharp edges */}
      <div 
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.12) 0%, transparent 40%),
                       radial-gradient(ellipse at 50% 100%, rgba(255, 255, 255, 0.08) 0%, transparent 50%),
                       linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 50%, rgba(255, 255, 255, 0.05) 100%)`,
          backdropFilter: "blur(1px)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 px-6 pt-4 pb-2"
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex-1">
            <h1 className="text-lg font-light text-gray-800 mb-0.5 tracking-tight" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>Life Drift</h1>
            <p className="text-[10px] font-light text-gray-500 mb-2 leading-relaxed" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
              Where your energy is tending
            </p>
            {/* Period Navigation - Ultra Glass */}
            {previousIdentity && (
              <div className="flex items-center gap-1 mb-2">
                <motion.button
                  onClick={() => setSelectedPeriod("previous")}
                  className="p-1 rounded-lg transition-all"
                  style={{
                    background: selectedPeriod === "previous" 
                      ? "rgba(255, 255, 255, 0.4)" 
                      : "rgba(255, 255, 255, 0.2)",
                    backdropFilter: "blur(80px)",
                    WebkitBackdropFilter: "blur(80px)",
                    border: `1px solid rgba(255, 255, 255, ${selectedPeriod === "previous" ? "0.6" : "0.3"})`,
                    boxShadow: selectedPeriod === "previous" 
                      ? "0 2px 8px rgba(0, 0, 0, 0.05), inset 0 1px 2px rgba(255, 255, 255, 0.8)"
                      : "none",
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ChevronLeft className="w-3 h-3 text-gray-600" />
                </motion.button>
                <span className="text-[9px] font-normal text-gray-600 px-2 py-0.5 rounded-lg" style={{
                  background: "rgba(255, 255, 255, 0.25)",
                  backdropFilter: "blur(80px)",
                  WebkitBackdropFilter: "blur(80px)",
                  border: "1px solid rgba(255, 255, 255, 0.35)",
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                }}>
                  {selectedPeriod === "current" ? "This Month" : "Last Month"}
                </span>
                <motion.button
                  onClick={() => setSelectedPeriod("current")}
                  className="p-1 rounded-lg transition-all"
                  style={{
                    background: selectedPeriod === "current" 
                      ? "rgba(255, 255, 255, 0.4)" 
                      : "rgba(255, 255, 255, 0.2)",
                    backdropFilter: "blur(80px)",
                    WebkitBackdropFilter: "blur(80px)",
                    border: `1px solid rgba(255, 255, 255, ${selectedPeriod === "current" ? "0.6" : "0.3"})`,
                    boxShadow: selectedPeriod === "current" 
                      ? "0 2px 8px rgba(0, 0, 0, 0.05), inset 0 1px 2px rgba(255, 255, 255, 0.8)"
                      : "none",
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ChevronRight className="w-3 h-3 text-gray-600" />
                </motion.button>
              </div>
            )}
            {/* Drift Direction Indicator - Minimalist */}
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-normal text-gray-500">Direction:</span>
              <DirectionCapsule direction={displayMetrics.direction} color={driftColor} />
            </div>
          </div>
          {/* Momentum Score Badge - Floating Glass Orb */}
          <MomentumOrb momentum={displayMetrics.momentum} color={driftColor} />
        </div>
      </motion.div>

      {/* Glass Flow Field with animated background */}
      <div className="relative flex-1 min-h-[180px] flex items-center justify-center overflow-hidden">
        {/* Glass Flow Field - animated gradient waves (background layer) */}
        <GlassFlowField 
          direction={displayMetrics.direction} 
          color={driftColor} 
          className="z-0"
        />
        
        {/* Central glass orb (middle layer) */}
        <div
          className="absolute inset-0 flex items-center justify-center opacity-15 pointer-events-none"
          style={{ padding: "15%", zIndex: 5 }}
        >
          <div
            className="w-full max-w-[200px] h-[200px] rounded-full"
            style={{
              background: "rgba(255,255,255,0.1)",
              backdropFilter: "blur(40px)",
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          />
        </div>
        
        {/* Drift Field particles (foreground layer) */}
        <DriftField 
          vectors={vectors} 
          color={driftColor} 
          className="z-10"
          volatility={displayStability < 0.5 ? 0.3 : 0.1}
        />

        {/* Central Drift Indicator */}
        <CentralDriftIndicator
          momentum={displayMetrics.momentum}
          stability={displayStability}
          direction={displayMetrics.direction}
          category={displayMetrics.category}
          color={driftColor}
          averageEnergy={
            displayData.length > 0
              ? Math.round(displayData.reduce((sum, d) => sum + d.energy, 0) / displayData.length)
              : 0
          }
        />
      </div>

      {/* Action Buttons Row */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="relative z-10 px-6 py-2"
      >
        <div className="grid grid-cols-4 gap-2">
          {/* Share Button */}
          <motion.button
            onClick={() => {
              // Share functionality
              if (navigator.share) {
                navigator.share({
                  title: "Life Drift",
                  text: `My energy drift: ${displayMetrics.direction} with ${displayMetrics.momentum}/100 momentum`,
                }).catch(() => {});
              }
            }}
            className="flex flex-col items-center gap-1 p-2.5 rounded-2xl relative overflow-hidden group"
            style={{
              background: `rgba(255, 255, 255, 0.3)`,
              backdropFilter: "blur(80px)",
              WebkitBackdropFilter: "blur(80px)",
              border: "1px solid rgba(255, 255, 255, 0.5)",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.7), inset 0 -1px 1px rgba(0, 0, 0, 0.02)",
            }}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out" style={{
              background: `radial-gradient(circle at 50% 50%, ${driftColor}15 0%, transparent 70%)`,
            }} />
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-2/3 h-px opacity-50" style={{
              background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent)",
            }} />
            <Share2 className="w-3.5 h-3.5 relative z-10" style={{ color: driftColor }} />
            <span className="text-[8px] font-medium text-gray-700 relative z-10" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>Share</span>
          </motion.button>

          {/* Export Button */}
          <motion.button
            onClick={() => {
              // Export data as JSON
              const data = {
                period: selectedPeriod,
                direction: displayMetrics.direction,
                momentum: displayMetrics.momentum,
                category: displayMetrics.category,
                stability: displayStability,
                timestamp: new Date().toISOString(),
              };
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `life-drift-${selectedPeriod}-${new Date().toISOString().split("T")[0]}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="flex flex-col items-center gap-1 p-2.5 rounded-2xl relative overflow-hidden group"
            style={{
              background: `rgba(255, 255, 255, 0.3)`,
              backdropFilter: "blur(80px)",
              WebkitBackdropFilter: "blur(80px)",
              border: "1px solid rgba(255, 255, 255, 0.5)",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.7), inset 0 -1px 1px rgba(0, 0, 0, 0.02)",
            }}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out" style={{
              background: `radial-gradient(circle at 50% 50%, ${driftColor}15 0%, transparent 70%)`,
            }} />
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-2/3 h-px opacity-50" style={{
              background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent)",
            }} />
            <Download className="w-3.5 h-3.5 relative z-10" style={{ color: driftColor }} />
            <span className="text-[8px] font-medium text-gray-700 relative z-10" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>Export</span>
          </motion.button>

          {/* Stats Button */}
          <motion.button
            onClick={() => setShowActions(!showActions)}
            className="flex flex-col items-center gap-1 p-2.5 rounded-2xl relative overflow-hidden group"
            style={{
              background: `rgba(255, 255, 255, 0.3)`,
              backdropFilter: "blur(80px)",
              WebkitBackdropFilter: "blur(80px)",
              border: "1px solid rgba(255, 255, 255, 0.5)",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.7), inset 0 -1px 1px rgba(0, 0, 0, 0.02)",
            }}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out" style={{
              background: `radial-gradient(circle at 50% 50%, ${driftColor}15 0%, transparent 70%)`,
            }} />
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-2/3 h-px opacity-50" style={{
              background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent)",
            }} />
            <BarChart3 className="w-3.5 h-3.5 relative z-10" style={{ color: driftColor }} />
            <span className="text-[8px] font-medium text-gray-700 relative z-10" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>Stats</span>
          </motion.button>

          {/* Refresh Button */}
          <motion.button
            onClick={() => {
              // Refresh data
              window.location.reload();
            }}
            className="flex flex-col items-center gap-1 p-2.5 rounded-2xl relative overflow-hidden group"
            style={{
              background: `rgba(255, 255, 255, 0.3)`,
              backdropFilter: "blur(80px)",
              WebkitBackdropFilter: "blur(80px)",
              border: "1px solid rgba(255, 255, 255, 0.5)",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.7), inset 0 -1px 1px rgba(0, 0, 0, 0.02)",
            }}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out" style={{
              background: `radial-gradient(circle at 50% 50%, ${driftColor}15 0%, transparent 70%)`,
            }} />
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-2/3 h-px opacity-50" style={{
              background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent)",
            }} />
            <RefreshCw className="w-3.5 h-3.5 relative z-10" style={{ color: driftColor }} />
            <span className="text-[8px] font-medium text-gray-700 relative z-10" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>Refresh</span>
          </motion.button>
        </div>

        {/* Expanded Stats Panel */}
        <AnimatePresence>
          {showActions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden mt-3"
            >
              <GlassPanel intensity="medium">
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">Statistics</span>
                    <button
                      onClick={() => setShowActions(false)}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-white/20 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">Stability Score</span>
                      <span className="text-xs font-semibold text-gray-800">{Math.round(displayStability * 100)}/100</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">Average Energy</span>
                      <span className="text-xs font-semibold text-gray-800">
                        {displayData.length > 0 
                          ? Math.round(displayData.reduce((sum, d) => sum + d.energy, 0) / displayData.length)
                          : "N/A"
                        }
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">Data Points</span>
                      <span className="text-xs font-semibold text-gray-800">{displayData.length}</span>
                    </div>
                    {comparison.previous && (
                      <div className="pt-2 border-t border-gray-200/50">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">Previous Momentum</span>
                          <span className="text-xs font-semibold text-gray-800">{comparison.previous.momentum}/100</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </GlassPanel>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Exactly one drift insight - Ultra Glass */}
      <div className="relative z-10 px-6 py-1.5">
        <motion.div
          className="relative rounded-2xl overflow-hidden"
          style={{
            background: "rgba(255, 255, 255, 0.25)",
            backdropFilter: "blur(80px)",
            WebkitBackdropFilter: "blur(80px)",
            border: "1px solid rgba(255, 255, 255, 0.4)",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.6)",
          }}
          whileHover={{ y: -1 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute left-0 top-0 bottom-0 w-0.5 rounded-full opacity-50"
            style={{ background: driftColor }}
          />
          <p className="text-[11px] font-light text-gray-700 leading-relaxed pl-3 pr-4 py-2.5" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            {driftState?.insight ?? displayMetrics.insight}
          </p>
        </motion.div>
      </div>

      {/* Focus Shift Section - Ultra Glass */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="relative z-10 px-6 pb-1.5"
      >
        <motion.div
          className="relative rounded-2xl overflow-hidden"
          style={{
            background: "rgba(255, 255, 255, 0.25)",
            backdropFilter: "blur(80px)",
            WebkitBackdropFilter: "blur(80px)",
            border: "1px solid rgba(255, 255, 255, 0.4)",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.6)",
          }}
          whileHover={{ y: -1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center gap-2 px-3 py-2">
            <Lightbulb className="w-2.5 h-2.5" style={{ color: driftColor, opacity: 0.6 }} />
            <span className="text-[8px] font-medium text-gray-600 uppercase tracking-wide" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
              Current Drift Toward
            </span>
            <span className="text-[11px] font-medium text-gray-800 ml-auto" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
              {displayMetrics.category}
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* Comparison & Improvements Section */}
      {comparison.previous && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="relative z-10 px-6 pb-3"
        >
          <motion.button
            onClick={() => setShowComparison(!showComparison)}
            className="w-full"
            whileTap={{ scale: 0.98 }}
          >
            <motion.div
              className="relative rounded-2xl overflow-hidden"
              style={{
                background: "rgba(255, 255, 255, 0.25)",
                backdropFilter: "blur(80px)",
                WebkitBackdropFilter: "blur(80px)",
                border: "1px solid rgba(255, 255, 255, 0.4)",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.6)",
              }}
              whileHover={{ y: -1 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center justify-between px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <motion.div
                    animate={{ rotate: showComparison ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ArrowRight className="w-2.5 h-2.5 text-gray-500" />
                  </motion.div>
                  <span className="text-[8px] font-medium text-gray-600 uppercase tracking-wide" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                    Compare & Insights
                  </span>
                </div>
                {comparison.improvements.length > 0 && (
                  <motion.div 
                    className="flex items-center gap-1 px-1.5 py-0.5 rounded-full"
                    style={{
                      background: "rgba(16, 185, 129, 0.12)",
                      border: "1px solid rgba(16, 185, 129, 0.25)",
                    }}
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600" />
                    <span className="text-[8px] font-medium text-emerald-700">
                      {comparison.improvements.length}
                    </span>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.button>

          <AnimatePresence>
            {showComparison && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="mt-2 space-y-2">
                  {/* Improvements */}
                  {comparison.improvements.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      <motion.div
                        className="relative rounded-2xl overflow-hidden"
                        style={{
                          background: "rgba(255, 255, 255, 0.25)",
                          backdropFilter: "blur(80px)",
                          WebkitBackdropFilter: "blur(80px)",
                          border: "1px solid rgba(255, 255, 255, 0.4)",
                          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.6)",
                        }}
                        whileHover={{ y: -1 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="flex items-center gap-1.5 mb-2 px-3 pt-2">
                          <TrendingUp className="w-2.5 h-2.5 text-emerald-600" />
                          <span className="text-[8px] font-medium text-emerald-700 uppercase tracking-wide" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                            Improvements
                          </span>
                        </div>
                        <div className="space-y-1.5 px-3 pb-2">
                          {comparison.improvements.map((improvement, idx) => (
                            <motion.div 
                              key={idx} 
                              className="flex items-start gap-1.5"
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.15 + idx * 0.05 }}
                            >
                              <span className="text-[8px] text-emerald-600 mt-0.5">•</span>
                              <span className="text-[11px] font-normal text-gray-700 leading-relaxed" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                                {improvement}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    </motion.div>
                  )}

                  {/* Changes */}
                  {comparison.changes.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <motion.div
                        className="relative rounded-2xl overflow-hidden"
                        style={{
                          background: "rgba(255, 255, 255, 0.25)",
                          backdropFilter: "blur(80px)",
                          WebkitBackdropFilter: "blur(80px)",
                          border: "1px solid rgba(255, 255, 255, 0.4)",
                          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.6)",
                        }}
                        whileHover={{ y: -1 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="flex items-center gap-1.5 mb-2 px-3 pt-2">
                          <TrendingDown className="w-2.5 h-2.5 text-amber-600" />
                          <span className="text-[8px] font-medium text-amber-700 uppercase tracking-wide" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                            Changes
                          </span>
                        </div>
                        <div className="space-y-1.5 px-3 pb-2">
                          {comparison.changes.map((change, idx) => (
                            <motion.div 
                              key={idx} 
                              className="flex items-start gap-1.5"
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.25 + idx * 0.05 }}
                            >
                              <span className="text-[8px] text-amber-600 mt-0.5">•</span>
                              <span className="text-[11px] font-normal text-gray-700 leading-relaxed" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                                {change}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    </motion.div>
                  )}

                  {/* Recommendations */}
                  {comparison.recommendations.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <motion.div
                        className="relative rounded-2xl overflow-hidden"
                        style={{
                          background: "rgba(255, 255, 255, 0.25)",
                          backdropFilter: "blur(80px)",
                          WebkitBackdropFilter: "blur(80px)",
                          border: "1px solid rgba(255, 255, 255, 0.4)",
                          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.6)",
                        }}
                        whileHover={{ y: -1 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="flex items-center gap-1.5 mb-2 px-3 pt-2">
                          <Lightbulb className="w-2.5 h-2.5" style={{ color: driftColor, opacity: 0.6 }} />
                          <span className="text-[8px] font-medium text-gray-600 uppercase tracking-wide" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                            Recommendations
                          </span>
                        </div>
                        <div className="space-y-1.5 px-3 pb-2">
                          {comparison.recommendations.map((rec, idx) => (
                            <motion.div 
                              key={idx} 
                              className="flex items-start gap-1.5"
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.35 + idx * 0.05 }}
                            >
                              <span className="text-[8px] text-gray-500 mt-0.5">•</span>
                              <span className="text-[11px] font-normal text-gray-600 leading-relaxed" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                                {rec}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Optional weekly gentle suggestion (dismissible) */}
      <AnimatePresence>
        {weeklySuggestion && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="relative z-10 px-6 pb-6 overflow-hidden"
          >
            <GlassCard intensity="light" className="p-4 pr-12 relative">
              <button
                type="button"
                onClick={dismissWeeklySuggestion}
                className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-white/20 transition-colors"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
              <p className="text-sm font-light text-gray-500 italic leading-relaxed">
                {weeklySuggestion}
              </p>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="h-8" />
    </div>
  );
}
