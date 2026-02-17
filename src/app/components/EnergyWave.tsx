import { motion } from "motion/react";
import { EnergyPoint } from "../hooks/useEnergyForecast";

interface EnergyWaveProps {
  points: EnergyPoint[];
  color: string;
  height?: number;
  interactive?: boolean;
  /** Pro: subtle glow/shimmer by segment confidence (no numeric probabilities) */
  confidenceWeighted?: boolean;
}

export function EnergyWave({ points, color, height = 120, interactive = false, confidenceWeighted = false }: EnergyWaveProps) {
  // Generate SVG path command
  const width = 1000;
  const pointSpacing = width / (points.length - 1);
  
  // Create smooth curve
  let d = `M 0 ${height}`; // Start at bottom left
  
  // First point (actual start)
  const startY = height - (points[0].level * height);
  d += ` L 0 ${startY}`;

  // Cubic Bezier interpolation
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    
    const x0 = i * pointSpacing;
    const y0 = height - (p0.level * height);
    const x1 = (i + 1) * pointSpacing;
    const y1 = height - (p1.level * height);
    
    // Control points
    const cp1x = x0 + (pointSpacing / 2);
    const cp1y = y0;
    const cp2x = x1 - (pointSpacing / 2);
    const cp2y = y1;
    
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x1} ${y1}`;
  }

  // Close path for fill
  const fillD = d + ` L ${width} ${height} Z`;

  return (
    <div className="w-full h-full relative overflow-visible">
      <svg 
        viewBox={`0 0 ${width} ${height}`} 
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`waveGradient-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Fill Area */}
        <motion.path
          d={fillD}
          fill={`url(#waveGradient-${color})`}
          initial={{ opacity: 0, scaleY: 0 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          style={{ originY: 1 }}
        />

        {/* Stroke Line — Pro: glow intensity follows overall confidence (subtle) */}
        <motion.path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={confidenceWeighted ? 2.5 : 2}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 2, ease: "easeInOut" }}
          style={
            confidenceWeighted
              ? {
                  filter: "drop-shadow(0 0 6px currentColor)",
                }
              : undefined
          }
        />
        
        {/* Interactive Dots — Pro: show glow intensity by point confidence (no numbers) */}
        {interactive && points.map((p, i) => (
           <motion.circle
             key={i}
             cx={i * pointSpacing}
             cy={height - (p.level * height)}
             r={confidenceWeighted ? 4 : 3}
             fill={color}
             initial={{ opacity: 0 }}
             animate={{
               opacity: p.hour % 3 === 0 ? (confidenceWeighted ? 0.4 + p.confidence * 0.5 : 0.8) : 0,
             }}
             style={
               confidenceWeighted && p.confidence > 0.6
                 ? { filter: "blur(1px)" }
                 : undefined
             }
           />
        ))}
      </svg>
    </div>
  );
}
