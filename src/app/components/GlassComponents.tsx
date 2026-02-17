import { motion } from "motion/react";
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  intensity?: "light" | "medium" | "strong";
  hover?: boolean;
}

export function GlassCard({ children, className = "", intensity = "medium", hover = false }: GlassCardProps) {
  const intensityStyles = {
    light: "bg-white/20 backdrop-blur-[20px] border border-white/30 shadow-lg",
    medium: "bg-white/50 backdrop-blur-[40px] border border-white/40 shadow-xl",
    strong: "bg-white/60 backdrop-blur-[50px] border border-white/50 shadow-2xl",
  };

  return (
    <motion.div
      className={`glass-card rounded-2xl ${intensityStyles[intensity]} ${className}`}
      whileHover={hover ? { scale: 1.02, y: -2 } : undefined}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {children}
    </motion.div>
  );
}

interface GlassInputProps {
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  disabled?: boolean;
}

export function GlassInput({ type = "text", placeholder, value, onChange, className = "", disabled }: GlassInputProps) {
  return (
    <motion.input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`glass-input w-full px-6 py-4 rounded-full text-gray-700 placeholder:text-gray-400 ${className} ${disabled ? "opacity-70 cursor-not-allowed" : ""}`}
      whileFocus={disabled ? undefined : { scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    />
  );
}

interface GlassButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
}

export function GlassButton({ children, onClick, variant = "primary", className = "" }: GlassButtonProps) {
  const variants = {
    primary: "glass-button bg-gradient-to-br from-pink-400/80 to-coral-400/80",
    secondary: "glass-button bg-white/20",
    ghost: "bg-transparent hover:bg-white/10",
  };

  return (
    <motion.button
      onClick={onClick}
      className={`px-6 py-4 rounded-full ${variants[variant]} ${className}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    >
      {children}
    </motion.button>
  );
}

interface FloatingOrbProps {
  size?: number;
  color: string;
  blur?: number;
  delay?: number;
  duration?: number;
  className?: string;
}

export function FloatingOrb({ 
  size = 300, 
  color, 
  blur = 80, 
  delay = 0, 
  duration = 12,
  className = ""
}: FloatingOrbProps) {
  return (
    <motion.div
      className={`absolute rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: color,
        filter: `blur(${blur}px)`,
      }}
      animate={{
        x: [0, 30, -20, 0],
        y: [0, 40, -30, 0],
        scale: [1, 1.15, 0.95, 1],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    />
  );
}
