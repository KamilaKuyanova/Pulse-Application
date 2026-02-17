import { motion } from "motion/react";
import { DayRibbonPoint } from "../hooks/useDayReplay";

interface DayRibbonProps {
  points: DayRibbonPoint[];
  color: string;
  height?: number;
}

export function DayRibbon({ points, color, height = 300 }: DayRibbonProps) {
  // We need to construct a closed path that varies in thickness
  const width = 1000;
  const centerY = height / 2;
  const maxThickness = 80;

  // 1. Construct Top Curve points
  const topPoints = points.map((p, i) => {
    const x = p.progress * width;
    const thickness = p.energy * maxThickness;
    const y = centerY - thickness / 2 - (p.energy * 20); // Rise slightly with energy
    return { x, y };
  });

  // 2. Construct Bottom Curve points (in reverse)
  const bottomPoints = points.map((p, i) => {
    const x = p.progress * width;
    const thickness = p.energy * maxThickness;
    const y = centerY + thickness / 2 - (p.energy * 20);
    return { x, y };
  }).reverse();

  // Helper to build smooth path string (Catmull-Rom or similar simple curve would be better, but basic Bezier for now)
  // Simple Line implementation for robustness first, or quadratic
  
  const buildCurve = (pts: {x: number, y: number}[]) => {
     let d = `M ${pts[0].x} ${pts[0].y}`;
     // Use simple Catmull-Rom to Bezier conversion or just simple cubic interpolation between points
     // For this prototype, simple lines with high point count look okay, but let's try smooth
     for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i+1];
        const mx = (p0.x + p1.x) / 2;
        d += ` Q ${p0.x} ${p0.y} ${mx} ${(p0.y + p1.y) / 2} T ${p1.x} ${p1.y}`;
     }
     return d;
  };

  // Build the closed shape: Move to start, draw top curve, line to bottom end, draw bottom curve, close
  // Actually we can just catenate the points
  
  let pathD = `M ${topPoints[0].x} ${topPoints[0].y}`;
  
  // Top curve
  for (let i = 0; i < topPoints.length - 1; i++) {
     const p0 = topPoints[i];
     const p1 = topPoints[i+1];
     const midX = (p0.x + p1.x) / 2;
     const midY = (p0.y + p1.y) / 2;
     pathD += ` Q ${p0.x} ${p0.y}, ${midX} ${midY} T ${p1.x} ${p1.y}`;
  }
  
  // Line to first bottom point (which is the last chronological point)
  pathD += ` L ${bottomPoints[0].x} ${bottomPoints[0].y}`;

  // Bottom curve (going backwards)
  for (let i = 0; i < bottomPoints.length - 1; i++) {
     const p0 = bottomPoints[i];
     const p1 = bottomPoints[i+1];
     const midX = (p0.x + p1.x) / 2;
     const midY = (p0.y + p1.y) / 2;
     pathD += ` Q ${p0.x} ${p0.y}, ${midX} ${midY} T ${p1.x} ${p1.y}`;
  }

  pathD += " Z";

  return (
    <div className="w-full h-full relative overflow-visible">
      <svg 
        viewBox={`0 0 ${width} ${height}`} 
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id="ribbonGradient" x1="0" y1="0" x2="1" y2="0">
             <stop offset="0%" stopColor={color} stopOpacity="0.3" />
             <stop offset="50%" stopColor={color} stopOpacity="0.8" />
             <stop offset="100%" stopColor={color} stopOpacity="0.3" />
          </linearGradient>
          
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
            <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <motion.path
          d={pathD}
          fill="url(#ribbonGradient)"
          stroke={color}
          strokeWidth="1"
          strokeOpacity="0.5"
          filter="url(#glow)"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 3, ease: "easeInOut" }}
        />
      </svg>
    </div>
  );
}
