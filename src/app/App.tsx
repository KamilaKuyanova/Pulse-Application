import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { LoginScreen } from "./components/LoginScreen";
import { HomeScreen } from "./components/HomeScreen";
import { DailyCheckIn } from "./components/DailyCheckIn";
import { FocusModes, focusModes } from "./components/FocusModes";
import { DayReplayScreen } from "./components/DayReplayScreen";
import { BalanceView } from "./components/BalanceView";
import { SettingsScreen } from "./components/SettingsScreen";
import { MicroRitual } from "./components/MicroRitual";
import { SmartSuggestion } from "./components/SmartSuggestion";
import { InsightCard } from "./components/InsightCard";
import { EnergyForecastView } from "./components/EnergyForecastView";
import { ProOnboarding } from "./components/ProOnboarding";
import { usePulseEngine } from "./hooks/usePulseEngine";
import { useDailyData } from "./hooks/useDailyData";
import { useAuth } from "./context/AuthContext";
import { usePro } from "./context/ProContext";
import { Home, Calendar, Target, TrendingUp, Scale, Settings, Sparkles, Lightbulb } from "lucide-react";

type Screen = "login" | "home" | "checkin" | "focus" | "replay" | "balance" | "settings";

const today = () => new Date();

export default function App() {
  const { user, loading: authLoading } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<Screen>("home");
  const [showRitual, setShowRitual] = useState(false);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [showInsight, setShowInsight] = useState(false);
  const [showForecast, setShowForecast] = useState(false);
  const [showProOnboarding, setShowProOnboarding] = useState(false);
  const [focusMode, setFocusMode] = useState<string | null>(null);
  const [isTimerActive, setIsTimerActive] = useState(false);

  const dailyData = useDailyData(user?.id ?? "", today());
  const pulseEngineOptions =
    user && dailyData.metrics != null
      ? { metrics: dailyData.metrics, setMetrics: dailyData.setMetrics }
      : undefined;
  const { pulseState, metrics, theme, insight } = usePulseEngine(pulseEngineOptions);

  const { isPro, setPro } = usePro();

  const activeModeData = focusModes.find(m => m.id === focusMode);

  // Auto-trigger recovery suggestions or visual states based on Pulse
  useEffect(() => {
    if (pulseState === "low_energy" && !focusMode) {
      // Could auto-suggest recovery here
      // For now, the theme adaptation handles the visual "dimming" and slowing
    }
  }, [pulseState, focusMode]);

  const navItems = [
    { id: "home" as Screen, icon: Home, label: "Home" },
    { id: "checkin" as Screen, icon: Calendar, label: "Check-in" },
    { id: "focus" as Screen, icon: Target, label: "Focus" },
    { id: "replay" as Screen, icon: TrendingUp, label: "Replay" },
    { id: "balance" as Screen, icon: Scale, label: "Balance" },
    { id: "settings" as Screen, icon: Settings, label: "Settings" },
  ];

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-6">
        <div className="glass-card w-full max-w-md h-[90vh] flex flex-col items-center justify-center overflow-hidden relative" style={{ maxWidth: "390px", maxHeight: "844px", margin: "0 auto" }}>
          <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-sm font-light text-gray-500">
            Loading…
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-6">
      <div 
        className="glass-card w-full max-w-md h-[90vh] flex flex-col overflow-hidden relative"
        style={{ 
          maxWidth: "390px",
          maxHeight: "844px",
          margin: "0 auto",
        }}
      >
        {/* Animated gradient background - Adaptive to Pulse Engine */}
        <AnimatedBackground 
          theme={theme} 
          focusMode={activeModeData}
        />

        {/* Main content area */}
        <motion.div 
          className="flex-1 relative overflow-hidden"
          animate={{
            filter: isTimerActive
              ? `blur(8px) saturate(${activeModeData?.saturation || 1}) brightness(${activeModeData?.effects.brightness || 1}) contrast(${activeModeData?.effects.contrast || 1})`
              : activeModeData && !activeModeData.effects.reduceMotion
              ? `saturate(${activeModeData.saturation}) brightness(${activeModeData.effects.brightness}) contrast(${activeModeData.effects.contrast})`
              : "saturate(1) brightness(1) contrast(1)",
            scale: activeModeData ? 0.98 : 1,
          }}
          transition={{ 
            duration: activeModeData?.effects.animationSpeed ? 1.5 * activeModeData.effects.animationSpeed : 1.5, 
            ease: [0.22, 1, 0.36, 1] 
          }}
        >
          <AnimatePresence mode="wait">
            {!user && !authLoading && (
              <motion.div
                key="login"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full"
              >
                <LoginScreen />
              </motion.div>
            )}

            {user && currentScreen === "home" && (
              <motion.div
                key="home"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full"
              >
                <HomeScreen 
                  pulseState={pulseState}
                  metrics={metrics}
                  onPulseTap={() => setShowInsight(true)}
                  onForecastTap={() => setShowForecast(true)}
                  theme={theme}
                />
              </motion.div>
            )}
            
            {user && currentScreen === "checkin" && (
              <motion.div
                key="checkin"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full"
              >
                <DailyCheckIn
                  saveCheckIn={dailyData.saveCheckIn}
                  initialMood={dailyData.mood != null ? dailyData.mood / 100 : undefined}
                  initialNote={dailyData.note ?? undefined}
                />
              </motion.div>
            )}

            {user && currentScreen === "focus" && (
              <motion.div
                key="focus"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full"
              >
                <FocusModes 
                  activeMode={focusMode} 
                  onModeChange={setFocusMode}
                  onTimerStateChange={setIsTimerActive}
                />
              </motion.div>
            )}

            {user && currentScreen === "replay" && (
              <motion.div
                key="replay"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full"
              >
                <DayReplayScreen activities={dailyData.activities} />
              </motion.div>
            )}

            {user && currentScreen === "balance" && (
              <motion.div
                key="balance"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full"
              >
                <BalanceView />
              </motion.div>
            )}

            {user && currentScreen === "settings" && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full"
              >
                <SettingsScreen onOpenProOnboarding={() => setShowProOnboarding(true)} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Smart Suggestion */}
        {user && showSuggestion && (
          <SmartSuggestion onDismiss={() => setShowSuggestion(false)} />
        )}

        {/* Insight Card */}
        {user && (
        <InsightCard 
          text={insight}
          isVisible={showInsight}
          onDismiss={() => setShowInsight(false)}
          color={theme.primary}
        />
        )}

        {/* Energy Forecast Expanded View */}
        {user && (
        <AnimatePresence>
          {showForecast && (
            <div className="absolute inset-0 z-50 w-full h-full overflow-hidden rounded-[inherit]">
              <EnergyForecastView
                pulseState={pulseState}
                color={theme.primary}
                onClose={() => setShowForecast(false)}
                isPro={isPro}
              />
            </div>
          )}
        </AnimatePresence>
        )}

        {/* Micro Ritual Overlay */}
        {user && (
        <MicroRitual isOpen={showRitual} onClose={() => setShowRitual(false)} />
        )}

        {/* Pro Onboarding overlay */}
        {user && (
        <AnimatePresence>
          {showProOnboarding && (
            <ProOnboarding
              onComplete={() => {
                setPro(true);
                setShowProOnboarding(false);
              }}
              onSkip={() => setShowProOnboarding(false)}
            />
          )}
        </AnimatePresence>
        )}

        {/* Navigation System - only when authenticated */}
        {user && (
        <div 
          className="p-4 pb-6 relative z-20" 
          style={{ 
            background: 'transparent',
            backdropFilter: 'none',
            WebkitBackdropFilter: 'none',
          }}
        >

          {/* Ritual trigger button (AI) */}
          {user && <motion.button
            onClick={() => setShowRitual(true)}
            className="absolute -top-16 right-6 w-14 h-14 rounded-full flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
              boxShadow: `0 8px 24px ${theme.primary}60`,
            }}
            whileHover={{ scale: 1.1, y: -4 }}
            whileTap={{ scale: 0.95 }}
            animate={{
              y: [0, -4, 0],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <Sparkles className="w-6 h-6 text-white" />
          </motion.button>}

          {/* Suggestion trigger (demo) */}
          {user && <motion.button
            onClick={() => setShowSuggestion(!showSuggestion)}
            className="absolute -top-16 left-6 w-12 h-12 rounded-full flex items-center justify-center bg-white/30 backdrop-blur-[30px] border border-white/40"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <Lightbulb className="w-5 h-5 text-gray-600" />
          </motion.button>}

          {/* Main navigation */}
          <div 
            className="flex gap-1 p-1.5 rounded-full mx-auto overflow-x-auto scrollbar-hide"
            style={{
              background: "rgba(255, 255, 255, 0.3)",
              backdropFilter: "blur(40px)",
              WebkitBackdropFilter: "blur(40px)",
              border: "1px solid rgba(255, 255, 255, 0.4)",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.05), inset 0 1px 2px rgba(255, 255, 255, 0.6)",
              width: "fit-content",
              maxWidth: "100%",
            }}
          >
            {navItems.map((item) => (
              <NavButton
                key={item.id}
                icon={item.icon}
                isActive={currentScreen === item.id}
                onClick={() => setCurrentScreen(item.id)}
                color={theme.primary}
              />
            ))}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}

interface NavButtonProps {
  icon: React.ElementType;
  isActive: boolean;
  onClick: () => void;
  color: string;
}

function NavButton({ icon: Icon, isActive, onClick, color }: NavButtonProps) {
  return (
    <motion.button
      onClick={onClick}
      className="relative w-12 h-12 rounded-full flex items-center justify-center transition-colors"
      whileTap={{ scale: 0.92 }}
    >
      {isActive && (
        <motion.div
          layoutId="active-nav"
          className="absolute inset-0 rounded-full"
          style={{
            background: `linear-gradient(135deg, ${color}60 0%, ${color}40 100%)`,
            boxShadow: `none`,
          }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 35,
          }}
        />
      )}
      <Icon 
        className={`w-5 h-5 relative z-10 ${
          isActive ? "text-white" : "text-gray-600"
        }`}
      />
    </motion.button>
  );
}
