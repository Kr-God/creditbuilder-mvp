import React, { useState } from 'react';
import { FactorBreakdown } from '../types';
import { 
  CalendarDays, 
  Wallet, 
  TrendingUp, 
  Activity, 
  ShieldCheck, 
  Info,
  ChevronDown,
  ChevronUp,
  Calculator
} from 'lucide-react';

interface FactorCardProps {
  name: string;
  factorKey: 'activeIncomeDays' | 'averageDailyBalance' | 'totalNetInflow' | 'incomeVolatility' | 'accountHealth';
  data: FactorBreakdown;
}

export const FactorCard: React.FC<FactorCardProps> = ({
  name,
  factorKey,
  data,
}) => {
  const [showCalculation, setShowCalculation] = useState<boolean>(false);

  const iconMap = {
    activeIncomeDays: CalendarDays,
    averageDailyBalance: Wallet,
    totalNetInflow: TrendingUp,
    incomeVolatility: Activity,
    accountHealth: ShieldCheck,
  };

  const Icon = iconMap[factorKey] || Info;

  const statusStyles = {
    excellent: {
      bar: 'bg-emerald-500',
      badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      label: 'Optimal',
    },
    good: {
      bar: 'bg-blue-500',
      badge: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
      label: 'Good',
    },
    fair: {
      bar: 'bg-amber-500',
      badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      label: 'Moderate',
    },
    poor: {
      bar: 'bg-red-500',
      badge: 'bg-red-500/15 text-red-400 border-red-500/30',
      label: 'Attention',
    },
  };

  const currentStatus = statusStyles[data.status] || statusStyles.good;
  const weightPercent = Math.round(data.weight * 100);

  return (
    <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-5 shadow-md hover:border-slate-700 transition-all flex flex-col justify-between">
      <div>
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#162035] border border-[#1E293B] flex items-center justify-center text-emerald-400 shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-semibold text-sm text-slate-100">
                {name}
              </h4>
              <span className="text-[11px] text-slate-400 font-mono">
                Input: <strong className="text-slate-200">{data.rawMetricFormatted}</strong>
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end shrink-0">
            <span className="text-xs font-semibold px-2 py-0.5 rounded border font-mono bg-[#162035] text-slate-300 border-[#1E293B]">
              {weightPercent}% Weight
            </span>
            <span className="text-[10px] text-emerald-400 font-mono mt-1 font-bold">
              +{data.weightedContribution} pts
            </span>
          </div>
        </div>

        {/* Score Progress Bar */}
        <div className="space-y-1.5 my-3">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-slate-400 text-[11px]">Normalized Factor Score</span>
            <span className="text-slate-200 font-mono font-bold">{data.factorScore} / 100</span>
          </div>
          <div className="w-full h-2 bg-[#050B18] rounded-full overflow-hidden p-0.5 border border-[#1E293B]">
            <div
              className={`h-full rounded-full transition-all duration-700 ${currentStatus.bar}`}
              style={{ width: `${Math.max(4, Math.min(100, data.factorScore))}%` }}
            />
          </div>
        </div>

        {/* Clear Summary Explanation */}
        <p className="text-xs text-slate-400 leading-relaxed pt-1">
          {data.explanation}
        </p>
      </div>

      {/* Collapsible Calculation Toggle */}
      <div className="mt-4 pt-3 border-t border-[#1E293B]">
        <button
          type="button"
          onClick={() => setShowCalculation(!showCalculation)}
          className="w-full flex items-center justify-between text-[11px] font-medium text-slate-400 hover:text-emerald-400 transition-colors py-1 px-1.5 rounded bg-[#050B18]/60 border border-[#1E293B]"
        >
          <span className="flex items-center gap-1.5">
            <Calculator className="w-3 h-3 text-emerald-400" />
            <span>{showCalculation ? 'Hide calculation' : 'View calculation'}</span>
          </span>
          {showCalculation ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>

        {showCalculation && (
          <div className="mt-2.5 p-3 rounded-lg bg-[#050B18] border border-[#1E293B] text-[11px] space-y-2 font-mono">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-sans font-semibold">Mathematical Formula</span>
              <code className="text-emerald-400 text-[11px] break-all block mt-0.5">
                {data.formulaDescription}
              </code>
            </div>

            <div className="pt-1.5 border-t border-[#1E293B] flex justify-between text-slate-300">
              <span className="text-slate-400 font-sans">Calculation Step:</span>
              <span className="text-emerald-400 font-bold">
                {data.factorScore} × {data.weight} = +{data.weightedContribution} pts
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
