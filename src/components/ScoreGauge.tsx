import React from 'react';
import { RiskGrade } from '../types';
import { ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';

interface ScoreGaugeProps {
  score: number; // 300 to 850
  grade: RiskGrade;
  riskCategory: string;
  riskDescription?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  grade,
  riskCategory,
  riskDescription,
  size = 'lg',
}) => {
  // Normalize score between 300 and 850 -> 0.0 to 1.0
  const normalized = Math.max(0, Math.min(1, (score - 300) / (850 - 300)));
  
  // Semicircle geometry (180 degrees from -180 to 0 or 180 to 360)
  // Let's use an SVG arc from 180 deg (left) to 0 deg (right)
  const radius = 110;
  const strokeWidth = 16;
  const cx = 140;
  const cy = 135;

  // Arc length for semicircle: PI * radius = 3.14159 * 110 ≈ 345.57
  const arcLength = Math.PI * radius;
  const dashOffset = arcLength * (1 - normalized);

  // Grade color map
  const gradeStyles: Record<RiskGrade, { color: string; bg: string; text: string; ring: string; label: string }> = {
    A: { color: '#10b981', bg: 'bg-emerald-500/10', text: 'text-emerald-400', ring: 'border-emerald-500/40', label: 'Grade A · Low Risk' },
    B: { color: '#3b82f6', bg: 'bg-blue-500/10', text: 'text-blue-400', ring: 'border-blue-500/40', label: 'Grade B · Moderate Risk' },
    C: { color: '#f59e0b', bg: 'bg-amber-500/10', text: 'text-amber-400', ring: 'border-amber-500/40', label: 'Grade C · Elevated Risk' },
    D: { color: '#f97316', bg: 'bg-orange-500/10', text: 'text-orange-400', ring: 'border-orange-500/40', label: 'Grade D · High Risk' },
    E: { color: '#ef4444', bg: 'bg-red-500/10', text: 'text-red-400', ring: 'border-red-500/40', label: 'Grade E · Very High Risk' },
  };

  const currentGradeStyle = gradeStyles[grade] || gradeStyles.A;

  // Angle for needle/indicator: from 180 deg (score 300) to 360 deg (score 850)
  const angle = 180 + normalized * 180;
  const radian = (angle * Math.PI) / 180;
  const needleLength = radius - 10;
  const needleX = cx + needleLength * Math.cos(radian);
  const needleY = cy + needleLength * Math.sin(radian);

  return (
    <div id="creditbuilder-score-gauge" className="flex flex-col items-center justify-center p-6 bg-[#0F172A] border border-[#1E293B] rounded-2xl shadow-xl text-center relative overflow-hidden">
      {/* Background glow */}
      <div 
        className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full blur-3xl opacity-15 pointer-events-none"
        style={{ backgroundColor: currentGradeStyle.color }}
      />

      <div className="flex items-center gap-2 mb-2 text-slate-400 text-xs font-semibold uppercase tracking-wider">
        <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
        <span>CreditBuilder Demo Score</span>
      </div>

      <div className="relative w-[280px] h-[175px] flex items-center justify-center">
        <svg viewBox="0 0 280 160" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="scoreGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="25%" stopColor="#f97316" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="75%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>

          {/* Background track */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Value active track */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="url(#scoreGaugeGrad)"
            strokeWidth={strokeWidth}
            strokeDasharray={arcLength}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />

          {/* Needle / Indicator circle */}
          <circle
            cx={needleX}
            cy={needleY}
            r="7"
            fill="#ffffff"
            stroke={currentGradeStyle.color}
            strokeWidth="3"
            className="shadow-lg transition-all duration-1000 ease-out"
          />

          {/* Scale labels */}
          <text x={cx - radius - 2} y={cy + 18} fill="#64748b" fontSize="11" fontWeight="600" textAnchor="middle">
            300
          </text>
          <text x={cx} y={cy - radius - 8} fill="#64748b" fontSize="10" fontWeight="500" textAnchor="middle">
            575
          </text>
          <text x={cx + radius + 2} y={cy + 18} fill="#64748b" fontSize="11" fontWeight="600" textAnchor="middle">
            850
          </text>
        </svg>

        {/* Center Score Numbers */}
        <div className="absolute top-[68px] left-1/2 -translate-x-1/2 flex flex-col items-center">
          <div className="text-4xl font-extrabold font-mono tracking-tight text-white flex items-baseline gap-1">
            <span>{score}</span>
            <span className="text-sm font-normal text-slate-500 font-sans">/ 850</span>
          </div>
          
          <div className={`mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${currentGradeStyle.bg} ${currentGradeStyle.text} ${currentGradeStyle.ring}`}>
            <span>Grade {grade}</span>
          </div>
        </div>
      </div>

      {/* Risk Category Banner */}
      <div className="mt-2 space-y-1.5 max-w-sm">
        <p className="text-sm font-semibold text-slate-200">
          {riskCategory}
        </p>
        {riskDescription && (
          <p className="text-xs text-slate-400 leading-relaxed">
            {riskDescription}
          </p>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[#1E293B] w-full flex items-center justify-between text-[11px] text-slate-400">
        <span>Deterministic Scoring</span>
        <span className="font-mono text-emerald-400 font-semibold">
          Weighted: {Math.round(normalized * 100)}%
        </span>
      </div>
    </div>
  );
};
