import React, { useState, useEffect } from 'react';
import { CreditScoreResult, MerchantProfile } from '../types';
import { Sparkles, RefreshCw, CheckCircle2, TrendingUp, AlertCircle, Bot, Zap } from 'lucide-react';

interface ExplanationCardProps {
  scoreResult: CreditScoreResult;
  merchant: MerchantProfile;
}

export const ExplanationCard: React.FC<ExplanationCardProps> = ({ scoreResult, merchant }) => {
  const [explanation, setExplanation] = useState<string>('');
  const [source, setSource] = useState<string>('loading');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchExplanation = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantName: merchant.businessName,
          score: scoreResult.score,
          grade: scoreResult.grade,
          riskCategory: scoreResult.riskCategory,
          factors: scoreResult.factors,
          summaryMetrics: scoreResult.summaryMetrics,
        }),
      });

      if (!res.ok) throw new Error('API request failed');
      const data = await res.json();
      setExplanation(data.explanation);
      setSource(data.source || 'gemini-3.7-flash');
    } catch (err) {
      console.warn('Using deterministic fallback explanation:', err);
      setSource('deterministic-rules');
      setExplanation(
        `The Grade ${scoreResult.grade} CreditBuilder Demo Score of ${scoreResult.score}/850 reflects ${scoreResult.factors.activeIncomeDays.rawMetricFormatted} active revenue frequency and an average daily liquidity buffer of ${scoreResult.factors.averageDailyBalance.rawMetricFormatted}. Account health remains strong with ${scoreResult.factors.accountHealth.rawMetricFormatted}.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExplanation();
  }, [scoreResult.score, merchant.businessName]);

  // Extract top positive drivers and drag factors
  const f = scoreResult.factors;
  const factorList = [
    { name: 'Active Income Days', factor: f.activeIncomeDays },
    { name: 'Average Daily Balance', factor: f.averageDailyBalance },
    { name: 'Total Net Inflow', factor: f.totalNetInflow },
    { name: 'Income Volatility', factor: f.incomeVolatility },
    { name: 'Account Health', factor: f.accountHealth },
  ];

  const positiveDrivers = factorList.filter(item => item.factor.factorScore >= 70);
  const dragFactors = factorList.filter(item => item.factor.factorScore < 70);

  return (
    <div id="why-this-score-card" className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-[#1E293B]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-100">Why this score?</h3>
            <p className="text-[11px] text-slate-400">Deterministic scoring synthesized with narrative explanation</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium bg-[#050B18] text-emerald-400 border border-emerald-500/30">
            <Bot className="w-3 h-3" />
            <span>AI-generated explanation based on calculated demo metrics</span>
          </span>

          <button
            onClick={fetchExplanation}
            disabled={isLoading}
            className="p-1.5 rounded-lg bg-[#162035] hover:bg-slate-700 text-slate-300 transition-colors disabled:opacity-50 border border-[#1E293B]"
            title="Refresh explanation"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Narrative Paragraph */}
      <div className="bg-[#162035] border-l-4 border-emerald-500 border-y border-r border-[#1E293B] rounded-xl p-4.5 relative shadow-inner">
        {isLoading ? (
          <div className="flex items-center gap-3 py-2 text-slate-400 text-xs">
            <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <span>Synthesizing credit evaluation narrative from 30-day cash-flow metrics...</span>
          </div>
        ) : (
          <p className="text-sm text-slate-200 leading-relaxed font-sans">
            {explanation}
          </p>
        )}
      </div>

      {/* Structured Key Drivers Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
        {/* Positive Drivers */}
        <div className="bg-[#050B18] border border-[#1E293B] rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Key Positive Drivers</span>
          </div>
          {positiveDrivers.length > 0 ? (
            <ul className="space-y-1.5 text-slate-300">
              {positiveDrivers.map((item, i) => (
                <li key={i} className="flex items-start gap-1.5 text-[11px]">
                  <span className="text-emerald-500 font-bold">•</span>
                  <span>
                    <strong className="text-slate-200">{item.name}</strong> ({item.factor.rawMetricFormatted}) — {item.factor.explanation}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[11px] text-slate-400">Baseline metrics met standard thresholds.</p>
          )}
        </div>

        {/* Growth & Stability Opportunities */}
        <div className="bg-[#050B18] border border-[#1E293B] rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-xs">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Improvement Vectors</span>
          </div>
          {dragFactors.length > 0 ? (
            <ul className="space-y-1.5 text-slate-300">
              {dragFactors.map((item, i) => (
                <li key={i} className="flex items-start gap-1.5 text-[11px]">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>
                    <strong className="text-slate-200">{item.name}</strong> ({item.factor.rawMetricFormatted}) — {item.factor.explanation}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[11px] text-slate-400">All five evaluation factors performed in top percentiles.</p>
          )}
        </div>
      </div>
    </div>
  );
};
