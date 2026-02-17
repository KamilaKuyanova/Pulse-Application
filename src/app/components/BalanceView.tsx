import { motion } from "motion/react";
import { useState } from "react";
import { GlassCard } from "./GlassComponents";
import { Brain, Activity, Zap, Heart } from "lucide-react";

const balanceSegments = [
  { name: "Mind", icon: Brain, color: "#A78BFA", value: 0.8 },
  { name: "Body", icon: Activity, color: "#FB923C", value: 0.7 },
  { name: "Energy", icon: Zap, color: "#60A5FA", value: 0.9 },
  { name: "Recovery", icon: Heart, color: "#34D399", value: 0.6 },
];

export function BalanceView() {
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const overallBalance = balanceSegments.reduce((acc, seg) => acc + seg.value, 0) / balanceSegments.length;

  return (
    <div className="relative w-full h-full flex flex-col items-center px-6 py-6 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="mb-6 text-center"
      >
        <h1 className="text-[32px] font-light text-gray-800 mb-2">Balance</h1>
        <p className="text-sm font-light text-gray-500">Your holistic state</p>
      </motion.div>

      {/* Central Floating Orb */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        className="w-full max-w-sm mb-6 relative flex-shrink-0"
        style={{ touchAction: "none" }}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onMouseMove={(e) => {
          if (isDragging) {
            setRotation((prev) => prev + e.movementX * 0.5);
          }
        }}
      >
        <GlassCard intensity="medium" className="p-8 aspect-square relative overflow-hidden cursor-grab active:cursor-grabbing">
          {/* Orbital rings */}
          <svg viewBox="0 0 300 300" className="w-full h-full">
            <defs>
              {balanceSegments.map((segment, index) => (
                <radialGradient key={segment.name} id={`balanceGradient-${index}`}>
                  <stop offset="0%" stopColor={segment.color} stopOpacity="0.8" />
                  <stop offset="100%" stopColor={segment.color} stopOpacity="0" />
                </radialGradient>
              ))}
            </defs>

            {/* Background rings */}
            <circle cx="150" cy="150" r="120" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <circle cx="150" cy="150" r="90" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <circle cx="150" cy="150" r="60" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

            {/* Balance segments as orbiting spheres */}
            <motion.g
              animate={{ rotate: rotation }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
            >
              {balanceSegments.map((segment, index) => {
                const angle = (index / balanceSegments.length) * Math.PI * 2;
                const radius = 85;
                const x = 150 + radius * Math.cos(angle);
                const y = 150 + radius * Math.sin(angle);
                const size = 15 + segment.value * 20;

                return (
                  <motion.g key={segment.name}>
                    {/* Segment orb */}
                    <motion.circle
                      cx={x}
                      cy={y}
                      r={size}
                      fill={`url(#balanceGradient-${index})`}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.8, delay: index * 0.1 }}
                    />
                    
                    {/* Glow pulse */}
                    <motion.circle
                      cx={x}
                      cy={y}
                      r={size * 1.5}
                      fill={segment.color}
                      opacity="0.2"
                      filter="blur(12px)"
                      animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.2, 0.4, 0.2],
                      }}
                      transition={{ 
                        duration: 3, 
                        repeat: Infinity, 
                        ease: "easeInOut",
                        delay: index * 0.5
                      }}
                    />
                  </motion.g>
                );
              })}
            </motion.g>

            {/* Center orb - overall balance */}
            <motion.g>
              <motion.circle
                cx="150"
                cy="150"
                r={30 + overallBalance * 15}
                fill="radial-gradient(circle, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.1) 100%)"
                filter="blur(8px)"
                animate={{
                  r: [30 + overallBalance * 15, 35 + overallBalance * 15, 30 + overallBalance * 15],
                  opacity: [0.6, 0.8, 0.6],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
              
              <circle
                cx="150"
                cy="150"
                r="35"
                fill="rgba(255,255,255,0.3)"
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="2"
              />
              
              <text
                x="150"
                y="158"
                textAnchor="middle"
                className="text-xl font-light fill-gray-800"
                style={{
                  fontSize: "20px",
                  fontWeight: 300,
                }}
              >
                {Math.round(overallBalance * 100)}%
              </text>
            </motion.g>
          </svg>

          {/* Hint text */}
          <p className="absolute bottom-4 left-0 right-0 text-center text-xs font-light text-gray-500">
            Drag to rotate
          </p>
        </GlassCard>
      </motion.div>

      {/* Segment legend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
        className="w-full max-w-sm mb-6 flex-shrink-0"
      >
        <GlassCard intensity="light" className="p-6">
          <div className="grid grid-cols-2 gap-4">
            {balanceSegments.map((segment, index) => {
              const Icon = segment.icon;
              return (
                <div key={segment.name} className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{
                      background: `${segment.color}20`,
                    }}
                  >
                    <Icon className="w-5 h-5" style={{ color: segment.color }} />
                  </div>
                  <div>
                    <h4 className="text-sm font-light text-gray-700">{segment.name}</h4>
                    <p className="text-xs font-light text-gray-500">{Math.round(segment.value * 100)}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
