import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GlassCard } from "./GlassComponents";
import { AbstractEnergyField } from "./AbstractEnergyField";
import { InsightCapsule } from "./InsightCapsule";
import { useEnergyIdentity } from "../hooks/useEnergyIdentity";
import { Sparkles, Layers, Lightbulb, TrendingUp, TrendingDown, Activity, Zap, Gauge, Waves } from "lucide-react";
import {
  generateEnergyIdentity,
  calculateStabilityScore,
  detectPeakWindow,
  detectLowestPoint,
  classifyVolatility,
  generateEnergyRecommendations,
  calculateDailyAverage,
  calculateTrendDirection,
  type EnergyDataPoint,
} from "../energy-identity/energyIdentityUtils";

export function EnergyIdentityScreen() {
  const {
    isPro,
    params,
    insights,
    previousParams,
    showContrast,
    identityColor,
    currentIdentity,
    previousIdentity,
  } = useEnergyIdentity();
  const [contrastMode, setContrastMode] = useState(false);
  const [hoveredField, setHoveredField] = useState(false);
  const [energyData, setEnergyData] = useState<EnergyDataPoint[]>([]);
  const [previousEnergyData, setPreviousEnergyData] = useState<EnergyDataPoint[]>([]);
  const [expandedCapsule, setExpandedCapsule] = useState<string | null>(null);

  // Generate energy data from weekly snapshots
  useEffect(() => {
    if (!currentIdentity) {
      setEnergyData([]);
      return;
    }

    // Convert weekly snapshots to energy data points
    // Use forecastAlignment and recoveryVsStrain as proxies for energy
    const data: EnergyDataPoint[] = currentIdentity.weeklySnapshots.map((snapshot, idx) => {
      const date = new Date(snapshot.weekStartIso);
      // Estimate energy from snapshot metrics (0-100 scale)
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
      const prevData: EnergyDataPoint[] = previousIdentity.weeklySnapshots.map((snapshot, idx) => {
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

  // Calculate all metrics
  const identityType = useMemo(() => generateEnergyIdentity(energyData), [energyData]);
  const stabilityScore = useMemo(() => calculateStabilityScore(energyData), [energyData]);
  const peakWindow = useMemo(() => detectPeakWindow(energyData), [energyData]);
  const lowestDip = useMemo(() => detectLowestPoint(energyData), [energyData]);
  const volatility = useMemo(() => classifyVolatility(energyData), [energyData]);
  const dailyAverage = useMemo(() => calculateDailyAverage(energyData), [energyData]);
  const trendDirection = useMemo(
    () => calculateTrendDirection(energyData, previousEnergyData),
    [energyData, previousEnergyData]
  );
  const recommendations = useMemo(
    () => generateEnergyRecommendations(energyData, peakWindow, lowestDip),
    [energyData, peakWindow, lowestDip]
  );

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
          <h2 className="text-xl font-light text-gray-800 mb-2">
            Energy Identity
          </h2>
          <p className="text-sm font-light text-gray-500 leading-relaxed">
            A calm view of your long-term energy pattern, as a slow-evolving
            field. Available with Pro.
          </p>
        </motion.div>
      </div>
    );
  }

  const hasIdentity = params != null && insights.length > 0;
  const displayParams = params ?? {
    stability: 0.6,
    turbulence: 0.2,
    balance: 0.5,
    driftX: 0,
    driftY: 0,
  };

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden">
      {/* Layered glassmorphism background */}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 px-5 pt-6 pb-3"
      >
        <div className="flex items-start justify-between gap-4 mb-2">
          <div className="flex-1">
            <h1 className="text-2xl font-normal text-gray-800 mb-1 tracking-tight">
              Energy Identity
            </h1>
            <p className="text-xs font-normal text-gray-500 mb-1.5 leading-relaxed">
              Your energy over time
            </p>
            {energyData.length > 0 && (
              <p className="text-[11px] font-normal text-gray-600 mt-2 leading-relaxed">
                Identity Type: <span className="font-medium text-indigo-600">{identityType}</span>
              </p>
            )}
          </div>
          {energyData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              whileHover={{ scale: 1.02 }}
              className="relative flex flex-col items-end bg-white/60 backdrop-blur-xl rounded-full px-4 py-3 border border-white/40 shadow-sm w-20 h-20"
            >
              {/* Animated progress ring */}
              <div className="absolute inset-0 rounded-full">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="50%"
                    cy="50%"
                    r="calc(50% - 2px)"
                    fill="none"
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth="2"
                  />
                  <motion.circle
                    cx="50%"
                    cy="50%"
                    r="calc(50% - 2px)"
                    fill="none"
                    stroke={identityColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 38}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 38 }}
                    animate={{
                      strokeDashoffset: 2 * Math.PI * 38 * (1 - stabilityScore / 100),
                    }}
                    transition={{ delay: 0.4, duration: 1.5, ease: "easeOut" }}
                  />
                  {/* Rotating gradient stroke */}
                  <motion.circle
                    cx="50%"
                    cy="50%"
                    r="calc(50% - 2px)"
                    fill="none"
                    stroke={`url(#stability-gradient-${stabilityScore})`}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 38}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 38 }}
                    animate={{
                      strokeDashoffset: 2 * Math.PI * 38 * (1 - stabilityScore / 100),
                      rotate: [0, 360],
                    }}
                    transition={{
                      strokeDashoffset: { delay: 0.4, duration: 1.5, ease: "easeOut" },
                      rotate: { duration: 12, repeat: Infinity, ease: "linear" },
                    }}
                    style={{ transformOrigin: "50% 50%" }}
                  />
                  <defs>
                    <linearGradient id={`stability-gradient-${stabilityScore}`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={identityColor} stopOpacity="0.8" />
                      <stop offset="50%" stopColor={identityColor} stopOpacity="0.4" />
                      <stop offset="100%" stopColor={identityColor} stopOpacity="0.8" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              {/* Content */}
              <div className="relative z-10 text-center">
                <span className="text-[8px] text-gray-500 font-normal tracking-wide mb-0.5 block">Stability</span>
                <div className="flex items-baseline justify-center gap-0.5">
                  <span className="text-base font-semibold text-gray-900">{stabilityScore}</span>
                  <span className="text-[9px] text-gray-500 font-normal">/100</span>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Central area: floating abstract energy field with depth */}
      <div className="relative flex-1 min-h-[320px] flex items-center justify-center">
        {/* Depth: back layer (glass) */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ padding: "10%" }}
        >
          <motion.div
            className="w-full max-w-[260px] h-[260px] rounded-full opacity-30"
            style={{
              background: "rgba(255,255,255,0.12)",
              backdropFilter: "blur(40px)",
              border: "1px solid rgba(255,255,255,0.15)",
            }}
            animate={{
              scale: hoveredField ? [1, 1.02, 1] : [1, 1.01, 1],
            }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        {/* Current month field (or gentle default while identity forms) */}
        <div
          className="relative z-10 cursor-pointer"
          onMouseEnter={() => setHoveredField(true)}
          onMouseLeave={() => setHoveredField(false)}
        >
          <AbstractEnergyField
            params={displayParams}
            color={identityColor}
            variant="current"
          />
          
          {/* Central stats overlay - always visible when data exists */}
          {energyData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
            >
              {/* Breathing glow pulse */}
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${identityColor}20 0%, transparent 70%)`,
                }}
                animate={{
                  scale: [1, 1.15, 1],
                  opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />

              <div 
                className="relative bg-white/60 backdrop-blur-lg rounded-3xl px-4 py-3 border border-white/50 shadow-lg"
                style={{
                  borderColor: dailyAverage >= 70 
                    ? `${identityColor}40` 
                    : dailyAverage >= 50 
                    ? `${identityColor}30`
                    : `${identityColor}20`,
                }}
              >
                <div className="text-center space-y-1.5">
                  <div className="text-[9px] text-gray-500 font-normal tracking-wide">Energy Level</div>
                  <div className="flex items-baseline justify-center gap-1">
                    <span 
                      className="text-xl font-semibold"
                      style={{
                        color: dailyAverage >= 70 
                          ? identityColor 
                          : dailyAverage >= 50 
                          ? "#6B7280"
                          : "#9CA3AF",
                      }}
                    >
                      {dailyAverage}
                    </span>
                    <span className="text-[10px] text-gray-500 font-normal">/100</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-[9px] text-gray-600">
                    {trendDirection === "↑" && <TrendingUp className="w-3 h-3 text-emerald-500" />}
                    {trendDirection === "↓" && <TrendingDown className="w-3 h-3 text-amber-500" />}
                    {trendDirection === "→" && <Activity className="w-3 h-3 text-gray-400" />}
                    <span className="font-normal">
                      {trendDirection === "↑" ? "Rising" : trendDirection === "↓" ? "Declining" : "Stable"}
                    </span>
                  </div>
                  {/* Micro wave animation under "Stable" */}
                  {trendDirection === "→" && (
                    <motion.div
                      className="flex justify-center gap-0.5 mt-1"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          className="w-0.5 h-2 bg-gray-400 rounded-full"
                          animate={{
                            height: [4, 8, 4],
                            opacity: [0.4, 0.8, 0.4],
                          }}
                          transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            delay: i * 0.2,
                            ease: "easeInOut",
                          }}
                        />
                      ))}
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
          
          {/* Tooltip overlay on hover - enhanced */}
          <AnimatePresence>
            {hoveredField && energyData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.2 }}
                className="absolute top-full left-1/2 transform -translate-x-1/2 mt-6 bg-white/95 backdrop-blur-lg rounded-2xl px-5 py-4 border border-white/50 shadow-2xl min-w-[200px] z-50"
              >
                <div className="text-center space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <Zap className="w-4 h-4" style={{ color: identityColor }} />
                    <div className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Current Status</div>
                  </div>
                  <div className="text-3xl font-bold text-gray-900">{dailyAverage}</div>
                  <div className="text-xs text-gray-500">Daily Average Energy</div>
                  <div className="pt-2 border-t border-gray-200/50">
                    <div className="flex items-center justify-center gap-2 text-xs text-gray-600">
                      <span>Trend:</span>
                      <span className={`font-bold ${
                        trendDirection === "↑" ? "text-emerald-600" :
                        trendDirection === "↓" ? "text-amber-600" :
                        "text-gray-500"
                      }`}>
                        {trendDirection} vs previous period
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Floating stats cards around the center */}
        {energyData.length > 0 && (
          <>
            {/* Top stat */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-white/65 backdrop-blur-lg rounded-2xl px-3 py-2 border border-white/50 shadow-md z-20"
            >
              <div className="text-center">
                <div className="text-[8px] text-gray-500 font-normal tracking-wide">This Month</div>
                <div className="text-xs font-semibold text-gray-900">{energyData.length} weeks</div>
              </div>
            </motion.div>

            {/* Left stat - Balance */}
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 z-20">
              <InsightCapsule
                label="Balance"
                value={`${Math.round(displayParams.balance * 100)}%`}
                color={identityColor}
                description="Your energy balance across activity and rest"
                onExpand={() => setExpandedCapsule(expandedCapsule === "balance" ? null : "balance")}
                expanded={expandedCapsule === "balance"}
                expandedContent={
                  <div className="space-y-2">
                    <p className="text-[10px] text-gray-600 leading-relaxed">
                      Your energy balance indicates how well you're managing activity and rest cycles.
                    </p>
                    <div className="text-[9px] text-gray-500">
                      Suggestion: {displayParams.balance > 0.6 ? "Maintain current rhythm" : "Consider more rest periods"}
                    </div>
                  </div>
                }
              />
            </div>

            {/* Right stat - Turbulence */}
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 z-20">
              <InsightCapsule
                label="Turbulence"
                value={`${Math.round(displayParams.turbulence * 100)}%`}
                color={identityColor}
                description="Energy fluctuation intensity"
                onExpand={() => setExpandedCapsule(expandedCapsule === "turbulence" ? null : "turbulence")}
                expanded={expandedCapsule === "turbulence"}
                expandedContent={
                  <div className="space-y-2">
                    <p className="text-[10px] text-gray-600 leading-relaxed">
                      Lower turbulence means more predictable energy patterns.
                    </p>
                    <div className="text-[9px] text-gray-500">
                      Suggestion: {displayParams.turbulence > 0.5 ? "Focus on consistent routines" : "Your energy is stable"}
                    </div>
                  </div>
                }
              />
            </div>
          </>
        )}

        {/* Contrast: previous month overlay — subtle, glow and motion only */}
        <AnimatePresence>
          {showContrast && contrastMode && previousParams && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              className="absolute inset-0 z-20 pointer-events-none"
            >
              <AbstractEnergyField
                params={previousParams}
                color={identityColor}
                variant="previous"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Energy Pattern Breakdown - Enhanced with Insight Capsules */}
      {energyData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="relative z-10 px-5 py-3"
        >
          <div className="grid grid-cols-3 gap-2.5">
            {/* Peak Window with Timeline */}
            <InsightCapsule
              label="Peak Window"
              value={peakWindow}
              color={identityColor}
              icon={Zap}
              description="Your most consistent high-output phase"
              variant="timeline"
              timelineData={peakWindowData || undefined}
              onExpand={() => setExpandedCapsule(expandedCapsule === "peak" ? null : "peak")}
              expanded={expandedCapsule === "peak"}
              expandedContent={
                <div className="space-y-2">
                  <p className="text-[10px] text-gray-600 leading-relaxed">
                    This is when your energy is consistently at its highest. Schedule important tasks during this window.
                  </p>
                  <div className="text-[9px] text-gray-500">
                    Suggestion: Plan deep work sessions during {peakWindow}
                  </div>
                </div>
              }
            />

            {/* Lowest Dip */}
            <InsightCapsule
              label="Lowest Dip"
              value={lowestDip}
              color="#FB923C"
              icon={Activity}
              description="Time when energy naturally decreases"
              onExpand={() => setExpandedCapsule(expandedCapsule === "dip" ? null : "dip")}
              expanded={expandedCapsule === "dip"}
              expandedContent={
                <div className="space-y-2">
                  <p className="text-[10px] text-gray-600 leading-relaxed">
                    Your energy naturally decreases at this time. Consider lighter activities or rest.
                  </p>
                  <div className="text-[9px] text-gray-500">
                    Suggestion: Schedule breaks or low-intensity tasks around {lowestDip}
                  </div>
                </div>
              }
            />

            {/* Volatility */}
            <InsightCapsule
              label="Volatility"
              value={volatility}
              color={
                volatility === "Low" ? "#10B981" :
                volatility === "Medium" ? "#F59E0B" :
                "#EF4444"
              }
              icon={Waves}
              description={
                volatility === "Low" ? "Low variance detected across recent cycles" :
                volatility === "Medium" ? "Moderate energy fluctuations" :
                "High energy variance detected"
              }
              onExpand={() => setExpandedCapsule(expandedCapsule === "volatility" ? null : "volatility")}
              expanded={expandedCapsule === "volatility"}
              expandedContent={
                <div className="space-y-2">
                  <p className="text-[10px] text-gray-600 leading-relaxed">
                    {volatility === "Low" 
                      ? "Your energy patterns are very stable and predictable."
                      : volatility === "Medium"
                      ? "Your energy shows moderate variation between cycles."
                      : "Your energy levels vary significantly. Consider more structured routines."}
                  </p>
                  <div className="text-[9px] text-gray-500">
                    Suggestion: {volatility === "Low" 
                      ? "Maintain your consistent routines"
                      : "Focus on establishing more regular patterns"}
                  </div>
                </div>
              }
            />
          </div>
        </motion.div>
      )}

      {/* Contrast mode toggle — Enhanced */}
      {showContrast && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="relative z-10 px-5 py-2 flex justify-center"
        >
          <motion.button
            type="button"
            onClick={() => setContrastMode((c) => !c)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-normal text-gray-600 transition-all duration-200"
            style={{
              background: contrastMode 
                ? `linear-gradient(135deg, ${identityColor}30, ${identityColor}15)`
                : "rgba(255,255,255,0.2)",
              backdropFilter: "blur(20px)",
              border: `1px solid ${contrastMode ? identityColor + "40" : "rgba(255,255,255,0.4)"}`,
            }}
          >
            <motion.div
              animate={{ rotate: contrastMode ? 180 : 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            >
              <Layers className="w-3.5 h-3.5" style={{ color: contrastMode ? identityColor : "currentColor" }} />
            </motion.div>
            <span>{contrastMode ? "Showing last month" : "Compare with last month"}</span>
          </motion.button>
        </motion.div>
      )}

      {/* Insights: 2–3 reflective statements */}
      <div className="relative z-10 px-5 py-3">
        <GlassCard intensity="light" className="p-5 relative overflow-hidden rounded-2xl">
          <div
            className="absolute left-0 top-0 bottom-0 w-0.5 rounded-full opacity-50"
            style={{ background: identityColor }}
          />
          <div className="pl-4 space-y-2.5">
            {hasIdentity ? (
              insights.map((line, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.15, duration: 0.6 }}
                  className="text-xs font-normal text-gray-600 leading-relaxed"
                >
                  {line}
                </motion.p>
              ))
            ) : (
              <p className="text-xs font-normal text-gray-500 italic leading-relaxed">
                Your identity is forming. Check back after more time.
              </p>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Suggested Alignment Section - Enhanced */}
      {energyData.length > 0 && recommendations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="relative z-10 px-5 py-3 pb-8"
        >
          <GlassCard intensity="medium" className="p-4 relative overflow-hidden rounded-2xl">
            <div
              className="absolute left-0 top-0 bottom-0 w-0.5 rounded-full opacity-60"
              style={{ 
                background: `linear-gradient(180deg, ${identityColor}, ${identityColor}80)`
              }}
            />
            <div className="flex items-center gap-2.5 mb-3 pl-3">
              <motion.div
                animate={{ 
                  scale: [1, 1.08, 1],
                  rotate: [0, 3, -3, 0]
                }}
                transition={{ 
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="p-1.5 rounded-full bg-gradient-to-br from-amber-200/30 to-amber-100/30 backdrop-blur-sm"
              >
                <Lightbulb className="w-4 h-4" style={{ color: identityColor }} />
              </motion.div>
              <h3 className="text-xs font-semibold text-gray-900">Suggested Alignment</h3>
            </div>
            <div className="space-y-2.5 pl-3">
              {recommendations.map((rec, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.1, duration: 0.5 }}
                  whileHover={{ x: 2 }}
                  className="flex items-start gap-2.5 group cursor-pointer"
                >
                  <motion.div
                    className="mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ 
                      background: `${identityColor}80`,
                    }}
                    animate={{
                      scale: [1, 1.15, 1],
                      opacity: [0.7, 1, 0.7]
                    }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      delay: i * 0.3
                    }}
                  />
                  <p className="text-[11px] font-normal text-gray-700 leading-relaxed flex-1 group-hover:text-gray-900 transition-colors">
                    {rec}
                  </p>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
}
