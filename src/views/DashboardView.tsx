import React from 'react';
import { 
  Building2, 
  User, 
  Calendar, 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  ShieldCheck, 
  ArrowRight, 
  FileSpreadsheet, 
  Award, 
  AlertCircle,
  Sparkles,
  Layers,
  ChevronRight
} from 'lucide-react';
import { MerchantProfile, CreditScoreResult } from '../types';
import { ScoreGauge } from '../components/ScoreGauge';
import { SAMPLE_MERCHANTS, SampleDataset } from '../data/sampleDatasets';

interface DashboardViewProps {
  merchant: MerchantProfile;
  scoreResult: CreditScoreResult;
  onNavigate: (view: string) => void;
  onSelectSampleMerchant: (sample: SampleDataset) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  merchant,
  scoreResult,
  onNavigate,
  onSelectSampleMerchant,
}) => {
  const { summaryMetrics, score, grade, riskCategory, factors } = scoreResult;

  return (
    <div className="space-y-8 py-4">
      {/* Top Banner & Demo Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0F172A] border border-[#1E293B] p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#162035] border border-[#1E293B] flex items-center justify-center font-bold text-lg text-emerald-400">
            {merchant.avatarInitials || 'MB'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white">{merchant.businessName}</h2>
              <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Grade {grade}
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
              <span>{merchant.businessType}</span>
              <span>•</span>
              <span>{merchant.city}, {merchant.state}</span>
              <span>•</span>
              <span className="font-mono text-slate-400">Period: {summaryMetrics.startDate} to {summaryMetrics.endDate}</span>
            </p>
          </div>
        </div>

        {/* Preset switcher dropdown / buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-400">Switch Preset:</span>
          {SAMPLE_MERCHANTS.map((sample) => (
            <button
              key={sample.id}
              onClick={() => onSelectSampleMerchant(sample)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                merchant.businessName === sample.merchant.businessName
                  ? 'bg-emerald-500 text-[#050B18] shadow-sm'
                  : 'bg-[#162035] text-slate-300 hover:bg-slate-700 border border-[#1E293B]'
              }`}
            >
              {sample.merchant.businessName.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Mandatory Disclaimer */}
      <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-3.5 flex items-center gap-3 text-xs text-amber-300">
        <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
        <span>
          <strong>Disclaimer:</strong> Demo application — scores are illustrative and are not financial, credit bureau, or lending decisions.
        </span>
      </div>

      {/* Main Grid: Score Gauge + Key Financial Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Score Gauge Widget */}
        <div className="lg:col-span-5 flex flex-col">
          <ScoreGauge
            score={score}
            grade={grade}
            riskCategory={riskCategory}
            riskDescription={scoreResult.riskDescription}
          />

          <div className="mt-4 flex gap-2.5">
            <button
              onClick={() => onNavigate('analysis')}
              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#162035] hover:bg-slate-700 text-slate-200 border border-[#1E293B] transition-all flex items-center justify-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>Explore 5 Factors</span>
            </button>

            <button
              onClick={() => onNavigate('passport')}
              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-[#050B18] shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <Award className="w-3.5 h-3.5" />
              <span>View Passport</span>
            </button>
          </div>
        </div>

        {/* Right: Key Financial Indicators Bento Grid */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: Total Incoming Cash */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4 shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-medium">Total Incoming Cash</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">
              ₹{summaryMetrics.totalCredits.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-400 mt-2">
              From {summaryMetrics.totalTransactions} customer transactions
            </span>
          </div>

          {/* Card 2: Total Outgoing Cash */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4 shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-medium">Total Outgoing Cash</span>
              <TrendingDown className="w-4 h-4 text-orange-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-orange-400">
              ₹{summaryMetrics.totalDebits.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-400 mt-2">
              Suppliers, inventory &amp; operations
            </span>
          </div>

          {/* Card 3: Net Cash Flow */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4 shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-medium">Net Cash Flow</span>
              <Wallet className="w-4 h-4 text-emerald-400" />
            </div>
            <div className={`text-2xl font-bold font-mono ${summaryMetrics.netInflow >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {summaryMetrics.netInflow >= 0 ? '+' : ''}₹{summaryMetrics.netInflow.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-400 mt-2">
              Factor score: <strong className="text-slate-200">{factors.totalNetInflow.factorScore}/100</strong>
            </span>
          </div>

          {/* Card 4: Average Daily Balance */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4 shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-medium">Average Daily Balance (ADB)</span>
              <Activity className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              ₹{summaryMetrics.averageDailyBalance.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-400 mt-2">
              Buffer vs ₹35,000 target safety baseline
            </span>
          </div>

          {/* Card 5: Active Income Days */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4 shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-medium">Active Income Days</span>
              <Calendar className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              {factors.activeIncomeDays.rawMetricFormatted}
            </div>
            <span className="text-[11px] text-slate-400 mt-2">
              Weight 30% · Score: <strong className="text-slate-200">{factors.activeIncomeDays.factorScore}/100</strong>
            </span>
          </div>

          {/* Card 6: Account Health */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4 shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-medium">Account Health</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">
              {factors.accountHealth.factorScore}%
            </div>
            <span className="text-[11px] text-slate-400 mt-2">
              {factors.accountHealth.rawMetricFormatted}
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer for Dashboard */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-[#0F172A] border border-[#1E293B]">
        <div>
          <h4 className="font-semibold text-sm text-white">Want to evaluate another dataset or custom file?</h4>
          <p className="text-xs text-slate-400">Upload a 30-day transaction CSV or modify the merchant profile.</p>
        </div>

        <button
          onClick={() => onNavigate('data-input')}
          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-[#050B18] shadow-md transition-all flex items-center gap-2 whitespace-nowrap"
        >
          <span>Start New Analysis</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
