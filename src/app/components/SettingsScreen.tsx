import { motion } from "motion/react";
import { useState } from "react";
import { GlassCard } from "./GlassComponents";
import { Eye, Zap, Bell, Focus, Sparkles, LogOut } from "lucide-react";
import { usePro } from "../context/ProContext";
import { useAuth } from "../context/AuthContext";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";

interface SettingsScreenProps {
  onOpenProOnboarding?: () => void;
}

export function SettingsScreen({ onOpenProOnboarding }: SettingsScreenProps = {}) {
  const { isPro, setPro } = usePro();
  const { signOut } = useAuth();
  const [glassIntensity, setGlassIntensity] = useState(0.7);
  const [motionSpeed, setMotionSpeed] = useState(0.5);
  const [notificationSoftness, setNotificationSoftness] = useState(0.8);
  const [focusStrictness, setFocusStrictness] = useState(0.6);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 20,
        mass: 0.8,
      }
    },
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="relative w-full h-full overflow-y-auto px-6 py-8"
    >
      <motion.div
        variants={itemVariants}
        className="mb-8"
      >
        <h1 className="text-[32px] font-light text-gray-800 mb-2">Settings</h1>
        <p className="text-sm font-light text-gray-500">Customize your experience</p>
      </motion.div>

      <div className="space-y-4">
        {/* Pro — Energy Intelligence */}
        <motion.div variants={itemVariants}>
          <GlassCard intensity="medium" className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white/40 backdrop-blur-sm">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-base font-light text-gray-800">Energy Intelligence</h3>
                  <p className="text-xs font-light text-gray-500">Patterns, adaptive forecast, replay insights</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="pro-toggle" className="text-sm font-light text-gray-600">Pro</Label>
                <Switch
                  id="pro-toggle"
                  checked={isPro}
                  onCheckedChange={setPro}
                />
              </div>
            </div>
            {!isPro && onOpenProOnboarding && (
              <button
                type="button"
                onClick={onOpenProOnboarding}
                className="mt-4 w-full py-2.5 rounded-full text-sm font-light text-gray-600 bg-white/15 hover:bg-white/25 transition-colors border border-white/20"
              >
                See Pro experience
              </button>
            )}
          </GlassCard>
        </motion.div>

        {/* Sign out */}
        <motion.div variants={itemVariants}>
          <GlassCard intensity="medium" className="p-6">
            <button
              type="button"
              onClick={() => signOut()}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full text-sm font-light text-gray-600 bg-white/15 hover:bg-white/25 transition-colors border border-white/20"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </GlassCard>
        </motion.div>

        {/* Glass Intensity */}
        <motion.div variants={itemVariants}>
          <GlassCard intensity="medium" className="p-6">
            <SettingSlider
              icon={Eye}
              label="Glass Intensity"
              value={glassIntensity}
              onChange={setGlassIntensity}
              color="#A78BFA"
            />
          </GlassCard>
        </motion.div>

        {/* Motion Speed */}
        <motion.div variants={itemVariants}>
          <GlassCard intensity="medium" className="p-6">
            <SettingSlider
              icon={Zap}
              label="Motion Speed"
              value={motionSpeed}
              onChange={setMotionSpeed}
              color="#60A5FA"
            />
          </GlassCard>
        </motion.div>

        {/* Notification Softness */}
        <motion.div variants={itemVariants}>
          <GlassCard intensity="medium" className="p-6">
            <SettingSlider
              icon={Bell}
              label="Notification Softness"
              value={notificationSoftness}
              onChange={setNotificationSoftness}
              color="#F472B6"
            />
          </GlassCard>
        </motion.div>

        {/* Focus Strictness */}
        <motion.div variants={itemVariants}>
          <GlassCard intensity="medium" className="p-6">
            <SettingSlider
              icon={Focus}
              label="Focus Strictness"
              value={focusStrictness}
              onChange={setFocusStrictness}
              color="#FB923C"
            />
          </GlassCard>
        </motion.div>

        {/* Live Preview */}
        <motion.div variants={itemVariants}>
          <GlassCard intensity="light" className="p-8 relative overflow-hidden">
            <motion.div
              className="absolute inset-0"
              style={{
                background: "radial-gradient(circle at 50% 50%, rgba(167, 139, 250, 0.2) 0%, transparent 70%)",
                opacity: glassIntensity,
              }}
              animate={{
                scale: [1, 1.1, 1],
                opacity: [glassIntensity * 0.8, glassIntensity, glassIntensity * 0.8],
              }}
              transition={{ 
                duration: 4 / (motionSpeed + 0.2), 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            />
            <p className="text-center text-sm font-light text-gray-600 relative z-10">
              Live Preview
            </p>
            <p className="text-center text-xs font-light text-gray-500 mt-2 relative z-10">
              Settings apply in real-time
            </p>
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
}

interface SettingSliderProps {
  icon: React.ElementType;
  label: string;
  value: number;
  onChange: (value: number) => void;
  color: string;
}

function SettingSlider({ icon: Icon, label, value, onChange, color }: SettingSliderProps) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center bg-white/40 backdrop-blur-sm"
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <h3 className="text-base font-light text-gray-800 flex-1">{label}</h3>
        <span className="text-sm font-light text-gray-500 w-12 text-right">{Math.round(value * 100)}%</span>
      </div>

      <div className="relative h-2 rounded-full bg-black/5 backdrop-blur-[20px] overflow-visible">
        {/* Track Background */}
        <div className="absolute inset-0 rounded-full overflow-hidden">
             <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                background: `linear-gradient(90deg, ${color}60 0%, ${color} 100%)`,
                width: `${value * 100}%`,
              }}
            />
        </div>
        
        <input
          type="range"
          min="0"
          max="100"
          value={value * 100}
          onChange={(e) => onChange(Number(e.target.value) / 100)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
        />
        
        {/* Glass Handle */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/80 backdrop-blur-md shadow-lg pointer-events-none z-10 border border-white/50"
          style={{
            left: `calc(${value * 100}% - 12px)`,
            boxShadow: `0 0 20px ${color}50, 0 4px 12px rgba(0,0,0,0.1)`,
          }}
          whileHover={{ scale: 1.2 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/90 to-transparent opacity-50" />
        </motion.div>
      </div>
    </div>
  );
}
