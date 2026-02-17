import { motion } from "motion/react";
import { FloatingOrb } from "./GlassComponents";
import type { focusModes } from "./FocusModes";

interface BackgroundTheme {
  primary: string;
  secondary: string;
  accent: string;
  intensity: number;
}

type FocusModeData = typeof focusModes[number] | undefined;

export function AnimatedBackground({ 
  theme, 
  focusMode 
}: { 
  theme?: BackgroundTheme;
  focusMode?: FocusModeData;
}) {
  // Default to a calm state if no theme provided
  const { primary, secondary, accent, intensity } = theme || {
    primary: "#A78BFA",
    secondary: "#F472B6",
    accent: "#FB923C",
    intensity: 1,
  };
  
  // Adjust duration based on focus mode effects
  const baseDurationMultiplier = 1 / (intensity || 1);
  const animationSpeed = focusMode?.effects?.animationSpeed || 1;
  const durationMultiplier = baseDurationMultiplier / animationSpeed;
  
  // Adjust colors based on focus mode
  let adjustedPrimary = primary;
  let adjustedSecondary = secondary;
  let adjustedAccent = accent;
  
  if (focusMode) {
    if (focusMode.id === "recovery" && focusMode.effects.calmingColors) {
      // Softer, more calming colors
      adjustedPrimary = "#9CA3AF";
      adjustedSecondary = "#A78BFA";
      adjustedAccent = "#60A5FA";
    } else if (focusMode.id === "deep") {
      // More muted colors for deep focus
      adjustedPrimary = "#6B7280";
      adjustedSecondary = "#9CA3AF";
      adjustedAccent = "#A78BFA";
    } else if (focusMode.id === "light") {
      // Brighter, lighter colors
      adjustedPrimary = "#93C5FD";
      adjustedSecondary = "#C4B5FD";
      adjustedAccent = "#FBCFE8";
    }
  }

  // Wave effect for creative mode
  const waveEffect = focusMode?.effects?.waveEffect;
  
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none transition-colors duration-1000">
      {/* Primary gradient orb */}
      <FloatingOrb
        size={320}
        color={`radial-gradient(circle, ${adjustedPrimary} 0%, ${adjustedSecondary} 50%, ${adjustedAccent} 100%)`}
        blur={120}
        duration={14 * durationMultiplier}
        className="top-20 right-8 opacity-60"
      />
      
      {/* Secondary gradient orb */}
      <FloatingOrb
        size={280}
        color={`radial-gradient(circle, ${adjustedSecondary} 0%, ${adjustedAccent} 50%, ${adjustedPrimary} 100%)`}
        blur={110}
        duration={16 * durationMultiplier}
        delay={2}
        className="bottom-32 left-4 opacity-50"
      />
      
      {/* Tertiary gradient orb */}
      <FloatingOrb
        size={240}
        color={`radial-gradient(circle, ${adjustedAccent} 0%, ${adjustedPrimary} 50%, ${adjustedSecondary} 100%)`}
        blur={100}
        duration={11 * durationMultiplier}
        delay={4}
        className="top-1/2 right-12 opacity-40"
      />
      
      {/* Wave effect for creative mode */}
      {waveEffect && (
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-32"
          style={{
            background: `linear-gradient(180deg, transparent, ${adjustedSecondary}30)`,
            clipPath: "polygon(0 100%, 100% 100%, 100% 80%, 0 60%)",
          }}
          animate={{
            clipPath: [
              "polygon(0 100%, 100% 100%, 100% 80%, 0 60%)",
              "polygon(0 100%, 100% 100%, 100% 70%, 0 50%)",
              "polygon(0 100%, 100% 100%, 100% 80%, 0 60%)",
            ],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4 * durationMultiplier,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
      
      {/* Glow effect for light focus */}
      {focusMode?.effects?.glowIntensity && (
        <motion.div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full"
          style={{
            background: `radial-gradient(circle, ${adjustedPrimary}${Math.round(focusMode.effects.glowIntensity * 100)} 0%, transparent 70%)`,
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 3 * durationMultiplier,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
      
      {/* Subtle ambient glow */}
      <motion.div
        className="absolute top-0 left-0 w-full h-full"
        animate={{
          background: `radial-gradient(circle at 30% 40%, ${adjustedPrimary}20 0%, transparent 50%)`,
          opacity: focusMode?.effects?.reduceMotion 
            ? 0.3 
            : [0.3, 0.5, 0.3],
        }}
        transition={{
          background: { duration: 2 },
          opacity: focusMode?.effects?.reduceMotion
            ? { duration: 0 }
            : { duration: 8 * durationMultiplier, repeat: Infinity, ease: "easeInOut" }
        }}
      />
    </div>
  );
}
