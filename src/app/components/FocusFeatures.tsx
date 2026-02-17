import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect } from "react";
import { GlassCard } from "./GlassComponents";
import { Timer, Bell, Lightbulb, Heart, X, Play, Pause, RotateCcw, Sparkles, Quote, Waves } from "lucide-react";

// Pomodoro Timer for Deep Focus
export function PomodoroTimer({ 
  onComplete,
  onTimerStateChange 
}: { 
  onComplete?: () => void;
  onTimerStateChange?: (isActive: boolean) => void;
}) {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  // Notify parent when timer state changes
  useEffect(() => {
    onTimerStateChange?.(isRunning && !isBreak);
  }, [isRunning, isBreak, onTimerStateChange]);

  useEffect(() => {
    if (!isRunning || timeLeft === 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (!isBreak) {
            setIsBreak(true);
            setTimeLeft(5 * 60); // 5 minute break
            onComplete?.();
          } else {
            setIsBreak(false);
            setTimeLeft(25 * 60);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, isBreak, onComplete]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = isBreak 
    ? 1 - (timeLeft / (5 * 60))
    : 1 - (timeLeft / (25 * 60));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <GlassCard intensity="medium" className="p-5">
        <div className="flex items-center justify-between mb-4">
          <motion.div 
            className="flex items-center gap-2"
            animate={{
              opacity: isRunning ? [1, 0.7, 1] : 1,
            }}
            transition={{ duration: 2, repeat: isRunning ? Infinity : 0 }}
          >
            <Timer className="w-5 h-5 text-purple-600" />
            <h3 className="text-sm font-semibold text-gray-800">
              {isBreak ? "Break Time" : "Deep Focus"}
            </h3>
          </motion.div>
          <motion.button
            onClick={() => setIsRunning(!isRunning)}
            className="w-8 h-8 rounded-full bg-white/60 backdrop-blur-sm flex items-center justify-center hover:bg-white/80 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <AnimatePresence mode="wait">
              {isRunning ? (
                <motion.div
                  key="pause"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 90 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Pause className="w-4 h-4 text-gray-700" />
                </motion.div>
              ) : (
                <motion.div
                  key="play"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 90 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Play className="w-4 h-4 text-gray-700" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Circular progress */}
        <div className="relative w-32 h-32 mx-auto mb-4">
          <svg className="w-32 h-32 transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="rgba(167, 139, 250, 0.2)"
              strokeWidth="8"
              fill="none"
            />
            <motion.circle
              cx="64"
              cy="64"
              r="56"
              stroke="#A78BFA"
              strokeWidth="8"
              fill="none"
              strokeDasharray={2 * Math.PI * 56}
              strokeDashoffset={2 * Math.PI * 56 * (1 - progress)}
              strokeLinecap="round"
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div 
              className="text-center"
              animate={isRunning ? {
                scale: [1, 1.05, 1],
              } : {}}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="text-2xl font-bold text-gray-900">
                {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
              </div>
            </motion.div>
          </div>
        </div>

      <div className="flex gap-2 justify-center">
        <motion.button
          onClick={() => {
            setIsRunning(false);
            setIsBreak(false);
            setTimeLeft(25 * 60);
          }}
          className="px-3 py-1.5 rounded-full bg-white/60 backdrop-blur-sm text-xs font-medium text-gray-700 hover:bg-white/80 transition-colors flex items-center gap-1"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            style={{ transformOrigin: "center" }}
          >
            <RotateCcw className="w-3 h-3" />
          </motion.div>
          Reset
        </motion.button>
      </div>
      </GlassCard>
    </motion.div>
  );
}

// Gentle Reminders for Light Focus
export function GentleReminders() {
  const [reminders, setReminders] = useState([
    { id: 1, text: "Take a gentle stretch", time: "2:00 PM", completed: false },
    { id: 2, text: "Hydrate yourself", time: "3:00 PM", completed: false },
    { id: 3, text: "Look outside for 30 seconds", time: "4:00 PM", completed: false },
  ]);

  const toggleReminder = (id: number) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  return (
    <GlassCard intensity="medium" className="p-5">
      <div className="flex items-center gap-2 mb-4">
        <Bell className="w-5 h-5 text-blue-500" />
        <h3 className="text-sm font-semibold text-gray-800">Gentle Reminders</h3>
      </div>
      <div className="space-y-2">
        {reminders.map((reminder, index) => (
          <motion.button
            key={reminder.id}
            onClick={() => toggleReminder(reminder.id)}
            className="w-full text-left p-3 rounded-lg bg-white/40 backdrop-blur-sm hover:bg-white/60 transition-colors"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ 
              delay: index * 0.1,
              duration: 0.3,
              ease: [0.22, 1, 0.36, 1]
            }}
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center gap-3">
              <motion.div
                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  reminder.completed
                    ? "bg-blue-500 border-blue-500"
                    : "border-gray-300"
                }`}
                animate={{
                  scale: reminder.completed ? [1, 1.2, 1] : 1,
                }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <AnimatePresence>
                  {reminder.completed && (
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0, rotate: 180 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="w-2 h-2 rounded-full bg-white"
                    />
                  )}
                </AnimatePresence>
              </motion.div>
              <div className="flex-1">
                <p
                  className={`text-xs font-medium ${
                    reminder.completed ? "text-gray-400 line-through" : "text-gray-700"
                  }`}
                >
                  {reminder.text}
                </p>
                <p className="text-[10px] text-gray-500 mt-0.5">{reminder.time}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </GlassCard>
  );
}

// Creative Canvas for Creative Drift - Interactive note-taking and brainstorming
export function CreativeCanvas() {
  const [notes, setNotes] = useState<string[]>([]);
  const [currentNote, setCurrentNote] = useState("");
  const [selectedColor, setSelectedColor] = useState("#F472B6");
  const [isExpanded, setIsExpanded] = useState(false);

  const colors = [
    "#F472B6", // Pink
    "#A78BFA", // Purple
    "#60A5FA", // Blue
    "#34D399", // Green
    "#FBBF24", // Yellow
    "#FB923C", // Orange
  ];

  const addNote = () => {
    if (currentNote.trim()) {
      setNotes([...notes, currentNote]);
      setCurrentNote("");
      setIsExpanded(false);
    }
  };

  const removeNote = (index: number) => {
    setNotes(notes.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setNotes([]);
  };

  return (
    <GlassCard intensity="medium" className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Waves className="w-5 h-5 text-pink-500" />
          <h3 className="text-sm font-semibold text-gray-800">Creative Canvas</h3>
        </div>
        {notes.length > 0 && (
          <button
            onClick={clearAll}
            className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Color palette */}
      <div className="flex gap-2 mb-4">
        {colors.map((color) => (
          <button
            key={color}
            onClick={() => setSelectedColor(color)}
            className={`w-8 h-8 rounded-full border-2 transition-all ${
              selectedColor === color
                ? "border-gray-700 scale-110"
                : "border-transparent hover:scale-105"
            }`}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>

      {/* Notes list */}
      <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
        {notes.map((note, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="p-3 rounded-lg backdrop-blur-sm border flex items-start gap-2 group"
            style={{
              backgroundColor: `${selectedColor}20`,
              borderColor: `${selectedColor}40`,
            }}
          >
            <div
              className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
              style={{ backgroundColor: selectedColor }}
            />
            <p className="text-xs font-medium text-gray-800 flex-1 leading-relaxed">
              {note}
            </p>
            <button
              onClick={() => removeNote(index)}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </div>

      {/* Input area */}
      <div className="relative">
        {!isExpanded && notes.length === 0 && (
          <button
            onClick={() => setIsExpanded(true)}
            className="w-full p-3 rounded-lg bg-white/50 backdrop-blur-sm border border-pink-200/50 text-left text-xs text-gray-500 hover:bg-white/70 transition-colors"
          >
            Tap to add an idea...
          </button>
        )}
        {(isExpanded || notes.length > 0) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="space-y-2"
          >
            <textarea
              value={currentNote}
              onChange={(e) => setCurrentNote(e.target.value)}
              placeholder="Write your creative idea..."
              className="w-full p-3 rounded-lg bg-white/60 backdrop-blur-sm border border-pink-200/50 text-xs text-gray-800 placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-pink-400/50"
              rows={3}
              style={{
                borderColor: `${selectedColor}40`,
              }}
            />
            <div className="flex gap-2">
              <button
                onClick={addNote}
                disabled={!currentNote.trim()}
                className="flex-1 px-4 py-2.5 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Add Note
              </button>
              {isExpanded && (
                <button
                  onClick={() => {
                    setIsExpanded(false);
                    setCurrentNote("");
                  }}
                  className="px-3 py-2.5 rounded-full bg-white/60 backdrop-blur-sm border border-gray-200 text-gray-600 text-xs font-medium hover:bg-white/80 transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* Stats */}
      {notes.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-200/50">
          <p className="text-[10px] text-gray-500 text-center">
            {notes.length} {notes.length === 1 ? "idea" : "ideas"} captured
          </p>
        </div>
      )}
    </GlassCard>
  );
}

// Breathing Exercise for Recovery
export function BreathingExercise({ onComplete }: { onComplete?: () => void }) {
  const [phase, setPhase] = useState<"in" | "hold" | "out">("in");
  const [cycle, setCycle] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!isActive) return;

    const cycleInterval = setInterval(() => {
      setPhase("in");
      setTimeout(() => setPhase("hold"), 4000);
      setTimeout(() => setPhase("out"), 7000);
      setTimeout(() => {
        setCycle((prev) => {
          if (prev >= 3) {
            setIsActive(false);
            onComplete?.();
            return 0;
          }
          return prev + 1;
        });
        setPhase("in");
      }, 11000);
    }, 12000);

    return () => clearInterval(cycleInterval);
  }, [isActive, onComplete]);

  const scale = phase === "in" ? 1.3 : phase === "hold" ? 1.3 : 1;
  const instruction =
    phase === "in"
      ? "Breathe in"
      : phase === "hold"
      ? "Hold"
      : "Breathe out";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <GlassCard intensity="medium" className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <motion.div
            animate={{
              scale: isActive ? [1, 1.1, 1] : 1,
            }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Heart className="w-5 h-5 text-emerald-500" />
          </motion.div>
          <h3 className="text-sm font-semibold text-gray-800">Breathing Exercise</h3>
        </div>
        <div className="flex flex-col items-center">
          <div className="relative w-48 h-48 mb-6">
            <motion.div
              className="w-full h-full rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(52, 211, 153, 0.3) 0%, rgba(52, 211, 153, 0.1) 100%)",
              }}
              animate={{
                scale,
                opacity: phase === "hold" ? 0.9 : 0.7,
              }}
              transition={{
                duration: phase === "in" ? 4 : phase === "hold" ? 3 : 4,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.p 
                  key={instruction}
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -10 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="text-xl font-light text-gray-700"
                >
                  {instruction}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
          <motion.div 
            className="text-center mb-4"
            animate={{
              opacity: isActive ? [1, 0.7, 1] : 1,
            }}
            transition={{ duration: 2, repeat: isActive ? Infinity : 0 }}
          >
            <p className="text-xs text-gray-600">Cycle {cycle + 1} of 4</p>
          </motion.div>
          <motion.button
            onClick={() => setIsActive(!isActive)}
            className="px-4 py-2.5 rounded-full bg-emerald-400 text-white text-xs font-semibold hover:bg-emerald-500 transition-colors flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <AnimatePresence mode="wait">
              {isActive ? (
                <motion.div
                  key="pause"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 90 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center gap-2"
                >
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </motion.div>
              ) : (
                <motion.div
                  key="play"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 90 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  <span>Start</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

// Main component to show features based on active mode
export function FocusFeatures({ 
  modeId,
  onTimerStateChange 
}: { 
  modeId: string | null;
  onTimerStateChange?: (isActive: boolean) => void;
}) {
  if (!modeId) return null;

  return (
    <motion.div
      key={modeId}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ 
        duration: 0.5, 
        ease: [0.22, 1, 0.36, 1],
        opacity: { duration: 0.3 },
        scale: { duration: 0.4 }
      }}
      className="mt-6 w-full max-w-md relative z-50"
      style={{
        filter: "blur(0px)", // Ensure features are always sharp and visible
      }}
    >
      {modeId === "deep" && <PomodoroTimer onTimerStateChange={onTimerStateChange} />}
      {modeId === "light" && <GentleReminders />}
      {modeId === "creative" && <CreativeCanvas />}
      {modeId === "recovery" && <BreathingExercise />}
    </motion.div>
  );
}
