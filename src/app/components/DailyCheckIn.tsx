import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { GlassCard } from "./GlassComponents";

interface SliderState {
  energy: number;
  focus: number;
  mood: number;
}

export interface DailyCheckInProps {
  saveCheckIn: (energy: number, focus: number, mood: number, note: string) => Promise<void>;
  initialMood?: number;
  initialNote?: string;
}

export function DailyCheckIn({ saveCheckIn, initialMood, initialNote }: DailyCheckInProps) {
  const [values, setValues] = useState<SliderState>({
    energy: 0.5,
    focus: 0.5,
    mood: initialMood ?? 0.5,
  });
  const [note, setNote] = useState(initialNote ?? "");
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (initialMood != null) setValues((prev) => ({ ...prev, mood: initialMood }));
  }, [initialMood]);
  useEffect(() => {
    if (initialNote != null) setNote(initialNote);
  }, [initialNote]);

  const handleSliderChange = (key: keyof SliderState, value: number) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    await saveCheckIn(values.energy, values.focus, values.mood, note);
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 2000);
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md"
      >
        <GlassCard intensity="medium" className="p-10">
          <h2 className="text-[32px] font-light text-gray-800 mb-3">Check in</h2>
          <p className="text-sm font-light text-gray-500 mb-10">How are you feeling right now?</p>

          {/* Liquid Sliders */}
          <div className="space-y-8 mb-8">
            <LiquidSlider
              label="Energy"
              value={values.energy}
              onChange={(v) => handleSliderChange("energy", v)}
              color="#FB923C"
            />
            <LiquidSlider
              label="Focus"
              value={values.focus}
              onChange={(v) => handleSliderChange("focus", v)}
              color="#A78BFA"
            />
            <LiquidSlider
              label="Mood"
              value={values.mood}
              onChange={(v) => handleSliderChange("mood", v)}
              color="#F472B6"
            />
          </div>

          {/* Optional note */}
          <motion.input
            type="text"
            placeholder="One line note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-6 py-4 rounded-full bg-white/20 backdrop-blur-[20px] border border-white/30 text-sm font-light text-gray-700 placeholder:text-gray-400 mb-6"
            whileFocus={{ scale: 1.02 }}
          />

          {/* Submit button */}
          <motion.button
            onClick={handleSubmit}
            className="w-full py-4 rounded-full text-white font-light relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #A78BFA 0%, #F472B6 100%)",
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isSubmitted ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center justify-center gap-2"
              >
                <motion.div
                  className="w-2 h-2 rounded-full bg-white"
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                Saved
              </motion.div>
            ) : (
              "Submit"
            )}
          </motion.button>
        </GlassCard>
      </motion.div>
    </div>
  );
}

interface LiquidSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  color: string;
}

function LiquidSlider({ label, value, onChange, color }: LiquidSliderProps) {
  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <span className="text-sm font-light text-gray-600">{label}</span>
        <motion.div
          className="w-2 h-2 rounded-full"
          style={{ 
            backgroundColor: color,
            boxShadow: `0 0 16px ${color}60`,
          }}
          animate={{
            scale: [1, 1.3, 1],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      
      <div className="relative h-3 rounded-full bg-white/20 backdrop-blur-[20px] overflow-hidden">
        {/* Liquid fill */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `linear-gradient(90deg, ${color}80 0%, ${color} 100%)`,
            width: `${value * 100}%`,
            filter: "blur(1px)",
          }}
          animate={{
            opacity: [0.7, 0.9, 0.7],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Interactive overlay */}
        <input
          type="range"
          min="0"
          max="100"
          value={value * 100}
          onChange={(e) => onChange(Number(e.target.value) / 100)}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
        />
        
        {/* Thumb indicator */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white shadow-lg pointer-events-none"
          style={{
            left: `calc(${value * 100}% - 10px)`,
            boxShadow: `0 0 20px ${color}60, 0 4px 8px rgba(0,0,0,0.1)`,
          }}
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
}
