import React from 'react';
import { 
  Layers, 
  Award, 
  ArrowRight, 
  Sparkles, 
  BarChart3, 
  HelpCircle,
  FileSpreadsheet,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { CreditScoreResult, MerchantProfile } from '../types';
import { ScoreGauge } from '../components/ScoreGauge';
import { FactorCard } from '../components/FactorCard';
import { ChartsSection } from '../components/ChartsSection';
import { ExplanationCard } from '../components/ExplanationCard';

interface AnalysisViewProps {
  scoreResult: CreditScoreResult;
  merchant: MerchantProfile;
  onNavigate: (view: string) => void;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({
  scoreResult,
  merchant,
  onNavigate,
}) => {
  const { score, grade, riskCategory, riskDescription, factors } = scoreResult;

  return (
    <div className="space-y-10 py-4">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">Credit Analysis Engine</h2>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Grade {grade}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Deterministic evaluation of 30-day cash-flow metrics for <strong className="text-slate-200">{merchant.businessName}</strong>.
          </p>
        </div>

        <button
          id="btn-nav-passport"
          onClick={() => onNavigate('passport')}
          className="px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-[#050B18] shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 self-start sm:self-auto active:scale-95"
        >
          <Award className="w-4 h-4" />
          <span>Generate Credit Passport</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Top Section: Score Gauge & Mathematical Formula Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 flex flex-col">
          <ScoreGauge
            score={score}
            grade={grade}
            riskCategory={riskCategory}
            riskDescription={riskDescription}
          />
        </div>

        {/* Formula Synthesis Explainer */}
        <div className="lg:col-span-7 bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs mb-2">
              <Sparkles className="w-4 h-4" />
              <span>DETERMINISTIC FIVE-FACTOR ENGINE</span>
            </div>
            <h3 className="text-base font-bold text-white mb-2">
              Formula: CreditBuilder Score = 300 + (550 × Weighted Score)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Each factor calculates a standardized 0–100 score based on actual cash-flow behavior, multiplied by its designated weight:
            </p>
          </div>

          {/* Quick Score Formula Summary */}
          <div className="bg-[#050B18] border border-[#1E293B] rounded-xl p-4 font-mono text-xs text-slate-300 space-y-2">
            <div className="flex justify-between border-b border-[#1E293B] pb-1.5 text-slate-400 text-[11px]">
              <span>Factor (Weight)</span>
              <span>Score × Weight = Points</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">1. Active Income Days (30%)</span>
              <span className="text-emerald-400 font-bold">{factors.activeIncomeDays.factorScore} × 0.30 = +{factors.activeIncomeDays.weightedContribution}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">2. Avg Daily Balance (25%)</span>
              <span className="text-emerald-400 font-bold">{factors.averageDailyBalance.factorScore} × 0.25 = +{factors.averageDailyBalance.weightedContribution}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">3. Total Net Inflow (20%)</span>
              <span className="text-emerald-400 font-bold">{factors.totalNetInflow.factorScore} × 0.20 = +{factors.totalNetInflow.weightedContribution}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">4. Income Volatility (15%)</span>
              <span className="text-emerald-400 font-bold">{factors.incomeVolatility.factorScore} × 0.15 = +{factors.incomeVolatility.weightedContribution}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">5. Account Health (10%)</span>
              <span className="text-emerald-400 font-bold">{factors.accountHealth.factorScore} × 0.10 = +{factors.accountHealth.weightedContribution}</span>
            </div>

            <div className="pt-2 border-t border-[#1E293B] flex justify-between font-bold text-white text-xs">
              <span>Final Weighted Score:</span>
              <span className="text-emerald-400 font-mono">
                300 + (550 × {scoreResult.weightedScore}) = {score} / 850
              </span>
            </div>
          </div>

          <div className="text-[11px] text-slate-500">
            *All factors normalized securely between 0 and 100 before applying weights.
          </div>
        </div>
      </div>

      {/* The Five Factor Detail Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-base text-white">Five Factor In-Depth Breakdown</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">Total Weight: 100%</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FactorCard
            name="1. Active Income Days"
            factorKey="activeIncomeDays"
            data={factors.activeIncomeDays}
          />
          <FactorCard
            name="2. Average Daily Balance"
            factorKey="averageDailyBalance"
            data={factors.averageDailyBalance}
          />
          <FactorCard
            name="3. Total Net Inflow"
            factorKey="totalNetInflow"
            data={factors.totalNetInflow}
          />
          <FactorCard
            name="4. Income Volatility"
            factorKey="incomeVolatility"
            data={factors.incomeVolatility}
          />
          <FactorCard
            name="5. Account Health"
            factorKey="accountHealth"
            data={factors.accountHealth}
          />
        </div>
      </div>

      {/* Interactive Charts Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-emerald-400" />
          <h3 className="font-bold text-base text-white">Cash-Flow Behavior Visualizations</h3>
        </div>
        <ChartsSection scoreResult={scoreResult} />
      </div>

      {/* "Why this score?" AI & Metrics Narrative Card */}
      <ExplanationCard scoreResult={scoreResult} merchant={merchant} />

      {/* Bottom Passport Action Banner */}
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div>
          <h4 className="font-bold text-sm text-white">Ready to inspect your Credit Passport?</h4>
          <p className="text-xs text-slate-400">
            Generate your official CreditBuilder Passport with an encrypted QR code ready for lender verification.
          </p>
        </div>

        <button
          onClick={() => onNavigate('passport')}
          className="px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider bg-emerald-500 hover:bg-emerald-400 text-[#050B18] shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 active:scale-95 whitespace-nowrap"
        >
          <span>View Credit Passport</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
