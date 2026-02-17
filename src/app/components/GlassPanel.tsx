import { motion } from "motion/react";
import { ReactNode } from "react";

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
  intensity?: "light" | "medium" | "strong";
  hover?: boolean;
  onClick?: () => void;
}

export function GlassPanel({ 
  children, 
  className = "", 
  intensity = "medium",
  hover = false,
  onClick 
}: GlassPanelProps) {
  const intensityStyles = {
    light: {
      background: "rgba(255, 255, 255, 0.35)",
      backdropFilter: "blur(50px)",
      border: "1.5px solid rgba(255, 255, 255, 0.6)",
      shadow: "0 6px 20px rgba(0, 0, 0, 0.06), inset 0 1px 3px rgba(255, 255, 255, 0.8), inset 0 -1px 2px rgba(0, 0, 0, 0.05)",
    },
    medium: {
      background: "rgba(255, 255, 255, 0.5)",
      backdropFilter: "blur(60px)",
      border: "2px solid rgba(255, 255, 255, 0.7)",
      shadow: "0 8px 28px rgba(0, 0, 0, 0.08), inset 0 2px 4px rgba(255, 255, 255, 0.9), inset 0 -1px 2px rgba(0, 0, 0, 0.05)",
    },
    strong: {
      background: "rgba(255, 255, 255, 0.65)",
      backdropFilter: "blur(70px)",
      border: "2.5px solid rgba(255, 255, 255, 0.8)",
      shadow: "0 12px 40px rgba(0, 0, 0, 0.1), inset 0 2px 6px rgba(255, 255, 255, 0.95), inset 0 -1px 3px rgba(0, 0, 0, 0.08)",
    },
  };

  const styles = intensityStyles[intensity];

  return (
    <motion.div
      className={`relative rounded-2xl overflow-hidden ${className}`}
      style={{
        background: styles.background,
        backdropFilter: styles.backdropFilter,
        WebkitBackdropFilter: styles.backdropFilter,
        border: styles.border,
        boxShadow: styles.shadow,
      }}
      onClick={onClick}
      whileHover={hover ? { y: -2, transition: { duration: 0.2 } } : undefined}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      {/* Inner highlight at top edge */}
      <div 
        className="absolute top-0 left-0 right-0 h-px opacity-70"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.9), transparent)",
        }}
      />
      {/* Subtle bottom shadow edge */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-px opacity-20"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.1), transparent)",
        }}
      />
      {children}
    </motion.div>
  );
}
