import { motion } from "motion/react";
import { X } from "lucide-react";

interface SmartSuggestionProps {
  onDismiss: () => void;
}

export function SmartSuggestion({ onDismiss }: SmartSuggestionProps) {
  return (
    <div className="fixed bottom-24 left-6 right-6 z-30">
      <div
        className="rounded-2xl p-6 relative"
        style={{
          background: "rgba(255, 255, 255, 0.5)",
          backdropFilter: "blur(120px) saturate(180%)",
          WebkitBackdropFilter: "blur(120px) saturate(180%)",
          border: "1.5px solid rgba(255, 255, 255, 0.7)",
          boxShadow: "0 30px 80px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.6), inset 0 1px 3px rgba(255, 255, 255, 0.8), inset 0 -1px 3px rgba(0, 0, 0, 0.08), 0 0 30px rgba(255, 255, 255, 0.2)",
        }}
      >
        {/* Dismiss button */}
        <motion.button
          onClick={onDismiss}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur-[20px] flex items-center justify-center"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <X className="w-4 h-4 text-gray-600" />
        </motion.button>

        {/* Content */}
        <h3 className="text-lg font-light text-gray-800 mb-2">Time for movement</h3>
        <p className="text-sm font-light text-gray-600 leading-relaxed">
          You've been focused for 2 hours. A short walk might help refresh your energy.
        </p>

        {/* Subtle action button */}
        <motion.button
          className="mt-4 px-5 py-2 rounded-full bg-white/30 backdrop-blur-[20px] text-sm font-light text-gray-700"
          whileHover={{ scale: 1.02, background: "rgba(255,255,255,0.4)" }}
          whileTap={{ scale: 0.98 }}
        >
          Start 5-min break
        </motion.button>
      </div>
    </div>
  );
}
