import { motion } from "motion/react";
import { useState } from "react";
import { GlassCard } from "./GlassComponents";

const weekData = [
  { day: "Mon", energy: 0.7, mood: 0.8, focus: 0.6 },
  { day: "Tue", energy: 0.8, mood: 0.7, focus: 0.9 },
  { day: "Wed", energy: 0.6, mood: 0.6, focus: 0.5 },
  { day: "Thu", energy: 0.9, mood: 0.8, focus: 0.8 },
  { day: "Fri", energy: 0.7, mood: 0.9, focus: 0.7 },
  { day: "Sat", energy: 0.5, mood: 0.7, focus: 0.4 },
  { day: "Sun", energy: 0.8, mood: 0.9, focus: 0.6 },
];

export function WeeklyPulseReplay() {
  const [scrubPosition, setScrubPosition] = useState(0.5);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentDayIndex = Math.floor(scrubPosition * weekData.length);
  const currentDay = weekData[currentDayIndex] || weekData[0];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 text-center"
      >
        <h1 className="text-[32px] font-light text-gray-800 mb-2">Week Replay</h1>
        <p className="text-sm font-light text-gray-500">Your past 7 days</p>
      </motion.div>

      {/* Circular Glass Canvas */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        className="w-full max-w-sm mb-8"
      >
        <GlassCard intensity="medium" className="p-8 aspect-square">
          <svg viewBox="0 0 300 300" className="w-full h-full">
            <defs>
              <linearGradient id="weekGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#F472B6" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#FB923C" stopOpacity="0.8" />
              </linearGradient>
            </defs>

            {/* Background circles */}
            <circle cx="150" cy="150" r="120" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
            <circle cx="150" cy="150" r="90" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
            <circle cx="150" cy="150" r="60" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

            {/* Week timeline as circular path */}
            {weekData.map((day, index) => {
              const angle = (index / weekData.length) * Math.PI * 2 - Math.PI / 2;
              const radius = 100;
              const x = 150 + radius * Math.cos(angle);
              const y = 150 + radius * Math.sin(angle);
              const avgIntensity = (day.energy + day.mood + day.focus) / 3;
              const size = 8 + avgIntensity * 12;

              return (
                <motion.g key={day.day}>
                  {/* Day point */}
                  <motion.circle
                    cx={x}
                    cy={y}
                    r={size}
                    fill="url(#weekGradient)"
                    opacity={index <= currentDayIndex ? 0.8 : 0.2}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  />
                  
                  {/* Glow effect */}
                  <motion.circle
                    cx={x}
                    cy={y}
                    r={size * 2}
                    fill="url(#weekGradient)"
                    opacity={index === currentDayIndex ? 0.3 : 0}
                    filter="blur(8px)"
                    animate={{
                      scale: [1, 1.2, 1],
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                </motion.g>
              );
            })}

            {/* Center current day indicator */}
            <motion.g>
              <motion.circle
                cx="150"
                cy="150"
                r="30"
                fill="url(#weekGradient)"
                opacity="0.2"
                filter="blur(10px)"
                animate={{
                  r: [28, 35, 28],
                }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              <text
                x="150"
                y="145"
                textAnchor="middle"
                className="text-xs font-light fill-gray-600"
              >
                {currentDay.day}
              </text>
              <text
                x="150"
                y="160"
                textAnchor="middle"
                className="text-[10px] font-light fill-gray-400"
              >
                {Math.round(((currentDay.energy + currentDay.mood + currentDay.focus) / 3) * 100)}%
              </text>
            </motion.g>
          </svg>
        </GlassCard>
      </motion.div>

      {/* Scrubber */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
        className="w-full max-w-sm"
      >
        <GlassCard intensity="light" className="p-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-[20px] flex items-center justify-center"
            >
              <motion.div
                className="w-0 h-0 border-l-[8px] border-l-gray-700 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent ml-1"
                animate={isPlaying ? { opacity: 0 } : { opacity: 1 }}
              />
              {isPlaying && (
                <div className="flex gap-1">
                  <div className="w-1 h-3 bg-gray-700" />
                  <div className="w-1 h-3 bg-gray-700" />
                </div>
              )}
            </button>

            <div className="flex-1 relative h-2 rounded-full bg-white/20 backdrop-blur-[20px]">
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background: "linear-gradient(90deg, #A78BFA 0%, #F472B6 50%, #FB923C 100%)",
                  width: `${scrubPosition * 100}%`,
                }}
              />
              <input
                type="range"
                min="0"
                max="100"
                value={scrubPosition * 100}
                onChange={(e) => setScrubPosition(Number(e.target.value) / 100)}
                className="absolute inset-0 w-full opacity-0 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex justify-between mt-4 text-xs font-light text-gray-500">
            <span>Monday</span>
            <span>Sunday</span>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
