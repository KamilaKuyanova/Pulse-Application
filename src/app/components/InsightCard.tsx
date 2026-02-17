import { motion, AnimatePresence } from "motion/react";
import { GlassCard } from "./GlassComponents";
import { Sparkles } from "lucide-react";

interface InsightCardProps {
  text: string;
  isVisible: boolean;
  onDismiss: () => void;
  color?: string;
}

export function InsightCard({ text, isVisible, onDismiss, color = "#A78BFA" }: InsightCardProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="absolute bottom-24 left-6 right-6 z-40 cursor-pointer"
          onClick={onDismiss}
          whileTap={{ scale: 0.98 }}
        >
          <GlassCard intensity="strong" className="p-4 flex items-center gap-3 relative overflow-hidden">
            {/* Accent line */}
            <div 
              className="absolute left-0 top-0 bottom-0 w-1" 
              style={{ background: color }} 
            />
            
            <div 
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
              style={{ background: `${color}20` }}
            >
              <Sparkles className="w-4 h-4" style={{ color }} />
            </div>
            
            <p className="text-sm font-light text-gray-700 leading-snug">
              {text}
            </p>
          </GlassCard>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
