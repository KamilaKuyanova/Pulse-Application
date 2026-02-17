import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GlassCard } from "./GlassComponents";
import { FloatingOrb } from "./GlassComponents";
import { EnergyWave } from "./EnergyWave";
import { AbstractEnergyField } from "./AbstractEnergyField";
import type { IdentityParams } from "../energy-identity/types";
import type { EnergyPoint } from "../hooks/useEnergyForecast";

const SCENE_DURATION_MS = 6200;
const TRANSITION_DURATION = 1.2;
const COLOR = "#A78BFA";

const DEFAULT_IDENTITY_PARAMS: IdentityParams = {
  stability: 0.6,
  turbulence: 0.2,
  balance: 0.5,
  driftX: 0,
  driftY: 0,
};

/** Simple wave curve for onboarding (calm sine-like) */
function onboardingWavePoints(): EnergyPoint[] {
  const points: EnergyPoint[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const level = 0.4 + 0.4 * Math.sin(t * Math.PI) + 0.05 * Math.sin(t * Math.PI * 3);
    points.push({ hour: i, level: Math.max(0.2, Math.min(0.9, level)), confidence: 0.8 });
  }
  return points;
}

const SCENES: { line: string; id: string }[] = [
  { id: "glass", line: "Layers that breathe." },
  { id: "orb", line: "A gentle pulse." },
  { id: "wave", line: "Your rhythm, visualized." },
  { id: "identity", line: "Energy over time." },
  { id: "cta", line: "" },
];

interface ProOnboardingProps {
  onComplete: () => void;
  onSkip?: () => void;
}

export function ProOnboarding({ onComplete, onSkip }: ProOnboardingProps) {
  const [scene, setScene] = useState(0);

  const advance = useCallback(() => {
    if (scene < SCENES.length - 1) {
      setScene((s) => s + 1);
    }
  }, [scene]);

  useEffect(() => {
    if (scene >= SCENES.length - 1) return;
    const t = setTimeout(advance, SCENE_DURATION_MS);
    return () => clearTimeout(t);
  }, [scene, advance]);

  const handleSkip = () => {
    onSkip?.();
  };

  const handleBegin = () => {
    onComplete();
  };

  const wavePoints = onboardingWavePoints();

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-white/5 backdrop-blur-md overflow-hidden">
      {/* Skippable */}
      {scene < SCENES.length - 1 && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          onClick={handleSkip}
          className="absolute top-6 right-6 z-30 px-4 py-2 rounded-full text-sm font-light text-gray-500 hover:text-gray-700 hover:bg-white/10 transition-colors"
        >
          Skip
        </motion.button>
      )}

      <AnimatePresence mode="wait">
        {/* Scene 0: Glassmorphic layers */}
        {scene === 0 && (
          <motion.div
            key="0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: TRANSITION_DURATION }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="absolute inset-0 flex items-center justify-center gap-8">
              <motion.div
                className="w-48 h-48 rounded-full bg-white/20 backdrop-blur-[40px] border border-white/30"
                animate={{ scale: [1, 1.08, 1], opacity: [0.6, 0.8, 0.6] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="w-32 h-32 rounded-full bg-white/15 backdrop-blur-[30px] border border-white/25 absolute"
                style={{ marginLeft: -40, marginTop: -20 }}
                animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.7, 0.5] }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              />
            </div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="absolute bottom-32 left-0 right-0 text-center text-sm font-light text-gray-600"
            >
              {SCENES[0].line}
            </motion.p>
          </motion.div>
        )}

        {/* Scene 1: Slow-moving gradient orb */}
        {scene === 1 && (
          <motion.div
            key="1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: TRANSITION_DURATION }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <FloatingOrb
              size={260}
              color={COLOR}
              blur={90}
              duration={18}
              className="opacity-50"
            />
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="absolute bottom-32 left-0 right-0 text-center text-sm font-light text-gray-600"
            >
              {SCENES[1].line}
            </motion.p>
          </motion.div>
        )}

        {/* Scene 2: Energy wave */}
        {scene === 2 && (
          <motion.div
            key="2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: TRANSITION_DURATION }}
            className="absolute inset-0 flex items-center justify-center px-8"
          >
            <div className="w-full h-40">
              <EnergyWave points={wavePoints} color={COLOR} height={160} />
            </div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="absolute bottom-32 left-0 right-0 text-center text-sm font-light text-gray-600"
            >
              {SCENES[2].line}
            </motion.p>
          </motion.div>
        )}

        {/* Scene 3: Abstract identity form */}
        {scene === 3 && (
          <motion.div
            key="3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: TRANSITION_DURATION }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <AbstractEnergyField
              params={DEFAULT_IDENTITY_PARAMS}
              color={COLOR}
              variant="current"
            />
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="absolute bottom-32 left-0 right-0 text-center text-sm font-light text-gray-600"
            >
              {SCENES[3].line}
            </motion.p>
          </motion.div>
        )}

        {/* Scene 4: Begin Pro Experience */}
        {scene === 4 && (
          <motion.div
            key="4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: TRANSITION_DURATION }}
            className="absolute inset-0 flex flex-col items-center justify-center px-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="w-full max-w-[280px]"
            >
              <GlassCard intensity="medium" className="p-8 text-center">
                <p className="text-sm font-light text-gray-600 mb-6">
                  A calmer, deeper view of your energy.
                </p>
                <motion.button
                  onClick={handleBegin}
                  className="w-full py-4 px-6 rounded-full text-base font-light text-white"
                  style={{
                    background: `linear-gradient(135deg, ${COLOR} 0%, #C4B5FD 100%)`,
                    boxShadow: `0 8px 24px ${COLOR}50`,
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Begin Pro Experience
                </motion.button>
              </GlassCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
