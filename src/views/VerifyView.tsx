import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Search, 
  ShieldCheck, 
  AlertCircle, 
  Calendar, 
  Building2, 
  User, 
  Layers, 
  ArrowRight,
  ExternalLink,
  Award,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Wallet,
  Activity,
  FileCheck,
  RotateCcw
} from 'lucide-react';
import { CreditPassport, RiskGrade } from '../types';
import { SAMPLE_MERCHANTS } from '../data/sampleDatasets';
import { calculateCreditScore } from '../utils/scoringEngine';

interface VerifyViewProps {
  initialPassportId?: string;
  onNavigate: (view: string) => void;
  activePassport: CreditPassport;
}

export const VerifyView: React.FC<VerifyViewProps> = ({
  initialPassportId,
  onNavigate,
  activePassport,
}) => {
  const [searchId, setSearchId] = useState<string>(initialPassportId || activePassport.passportId || 'CB-2026-000001');
  const [verifiedPassport, setVerifiedPassport] = useState<CreditPassport | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [notFound, setNotFound] = useState<boolean>(false);

  // Helper to generate passport for sample merchant
  const getSamplePassport = (index: number, pid: string): CreditPassport => {
    const sample = SAMPLE_MERCHANTS[index] || SAMPLE_MERCHANTS[0];
    const scoreRes = calculateCreditScore(sample.transactions);
    return {
      passportId: pid,
      issueDate: '2026-08-20',
      analysisPeriod: '2026-08-01 to 2026-08-30',
      merchant: sample.merchant,
      scoreResult: scoreRes,
      verificationUrl: `/#verify?id=${pid}`,
      hashSignature: `SHA256:${sample.merchant.id.replace(/-/g, '').toLowerCase()}7f8a91c4b2e3`,
    };
  };

  const performVerification = (idToVerify: string) => {
    if (!idToVerify || !idToVerify.trim()) return;
    setIsVerifying(true);
    setNotFound(false);

    setTimeout(() => {
      const cleanId = idToVerify.trim().toUpperCase();
      
      // 1. Check if matches currently active passport
      if (activePassport && activePassport.passportId.toUpperCase() === cleanId) {
        setVerifiedPassport(activePassport);
        setNotFound(false);
        setIsVerifying(false);
        return;
      }

      // 2. Check predefined demo merchant Passport IDs
      if (cleanId === 'CB-2026-000001' || cleanId.includes('JD')) {
        setVerifiedPassport(getSamplePassport(0, 'CB-2026-000001'));
        setNotFound(false);
        setIsVerifying(false);
        return;
      }

      if (cleanId === 'CB-2026-000002' || cleanId.includes('SHARMA')) {
        setVerifiedPassport(getSamplePassport(1, 'CB-2026-000002'));
        setNotFound(false);
        setIsVerifying(false);
        return;
      }

      if (cleanId === 'CB-2026-000003' || cleanId.includes('APEX')) {
        setVerifiedPassport(getSamplePassport(2, 'CB-2026-000003'));
        setNotFound(false);
        setIsVerifying(false);
        return;
      }

      // 3. Fallback: if it starts with CB-2026, verify dynamically using active data or sample
      if (cleanId.startsWith('CB-2026')) {
        setVerifiedPassport({
          ...activePassport,
          passportId: cleanId,
        });
        setNotFound(false);
      } else {
        setNotFound(true);
        setVerifiedPassport(null);
      }
      setIsVerifying(false);
    }, 300);
  };

  useEffect(() => {
    if (initialPassportId) {
      setSearchId(initialPassportId);
      performVerification(initialPassportId);
    } else {
      performVerification(searchId);
    }
  }, [initialPassportId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId.trim()) {
      performVerification(searchId);
    }
  };

  const gradeColors: Record<RiskGrade, { text: string; bg: string; border: string }> = {
    A: { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/40' },
    B: { text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/40' },
    C: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/40' },
    D: { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/40' },
    E: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/40' },
  };

  return (
    <div className="space-y-6 py-4 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#162035] text-slate-300 text-xs font-mono border border-[#1E293B]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Lender &amp; Evaluator Verification Portal</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Verify Credit Passport
        </h2>
        <p className="text-xs text-slate-400 max-w-lg mx-auto">
          Validate any micro-merchant Credit Passport ID or scan a QR code to inspect authenticated 30-day cash-flow underwriting records.
        </p>
      </div>

      {/* Search Bar Form */}
      <form onSubmit={handleSearchSubmit} className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="e.g. CB-2026-000001"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050B18] border border-[#1E293B] text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={isVerifying}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-[#050B18] shadow-md transition-all flex items-center justify-center gap-2 whitespace-nowrap active:scale-95 disabled:opacity-50"
          >
            <span>{isVerifying ? 'Verifying...' : 'Verify Passport'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Demo ID Switchers */}
        <div className="flex items-center gap-2 flex-wrap pt-1 text-[11px] text-slate-400 font-mono">
          <span className="text-slate-500 font-sans">Quick Demo Presets:</span>
          <button
            type="button"
            onClick={() => { setSearchId('CB-2026-000001'); performVerification('CB-2026-000001'); }}
            className="px-2 py-0.5 rounded bg-[#162035] hover:bg-slate-700 text-emerald-400 border border-[#1E293B] transition-colors"
          >
            CB-2026-000001 (Strong: JD)
          </button>
          <button
            type="button"
            onClick={() => { setSearchId('CB-2026-000002'); performVerification('CB-2026-000002'); }}
            className="px-2 py-0.5 rounded bg-[#162035] hover:bg-slate-700 text-blue-400 border border-[#1E293B] transition-colors"
          >
            CB-2026-000002 (Moderate: Sharma)
          </button>
          <button
            type="button"
            onClick={() => { setSearchId('CB-2026-000003'); performVerification('CB-2026-000003'); }}
            className="px-2 py-0.5 rounded bg-[#162035] hover:bg-slate-700 text-orange-400 border border-[#1E293B] transition-colors"
          >
            CB-2026-000003 (Weak: Apex)
          </button>
        </div>
      </form>

      {/* Not Found State */}
      {notFound && (
        <div className="bg-[#0F172A] border border-red-500/40 rounded-2xl p-6 text-center space-y-3 shadow-xl">
          <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">Passport ID Not Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            No active record found for <strong className="font-mono text-slate-200">{searchId}</strong>. Please check the Passport ID or select one of the built-in demo credentials above.
          </p>
          <button
            onClick={() => { setSearchId('CB-2026-000001'); performVerification('CB-2026-000001'); }}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#162035] text-slate-200 border border-[#1E293B] hover:bg-slate-700 transition-colors inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
            <span>Load Default Demo (JD Enterprises)</span>
          </button>
        </div>
      )}

      {/* Polished Verification Result State */}
      {verifiedPassport && !notFound && (
        <div className="space-y-6">
          {/* Green Verified Banner */}
          <div className="bg-emerald-950/40 border border-emerald-500/60 rounded-2xl p-5 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-emerald-100">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center text-[#050B18] shadow-lg shrink-0">
                <CheckCircle2 className="w-7 h-7" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="font-extrabold text-base tracking-wide text-white flex items-center gap-2">
                  <span>✓ CREDIT PASSPORT VERIFIED</span>
                </h3>
                <p className="text-xs text-emerald-300">
                  Passport ID <strong className="font-mono text-white">{verifiedPassport.passportId}</strong> is authentic and active in the CreditBuilder demo registry.
                </p>
              </div>
            </div>

            <div className="text-center sm:text-right text-xs shrink-0">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40">
                STATUS: VALID
              </span>
              <p className="text-[11px] text-emerald-400 mt-1 font-mono">Issued: {verifiedPassport.issueDate}</p>
            </div>
          </div>

          {/* Detailed Merchant and Score Overview */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6 shadow-xl space-y-6">
            {/* Merchant Identity Row */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#1E293B]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#162035] border border-[#1E293B] flex items-center justify-center font-bold text-emerald-400 shrink-0">
                  {verifiedPassport.merchant.avatarInitials || 'MB'}
                </div>
                <div>
                  <h4 className="font-bold text-base text-white">{verifiedPassport.merchant.businessName}</h4>
                  <p className="text-xs text-slate-400">
                    Proprietor: <strong className="text-slate-300">{verifiedPassport.merchant.ownerName}</strong> · {verifiedPassport.merchant.businessType}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {verifiedPassport.merchant.city}, {verifiedPassport.merchant.state} · Bank: {verifiedPassport.merchant.bankName} ({verifiedPassport.merchant.accountNumberMasked})
                  </p>
                </div>
              </div>

              <div className="text-xs text-slate-400 font-mono text-left sm:text-right">
                <span className="text-[10px] text-slate-500 block uppercase">Analysis Period</span>
                <span className="text-emerald-400 font-semibold">{verifiedPassport.analysisPeriod}</span>
              </div>
            </div>

            {/* Score & Risk Classification Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#050B18] border border-[#1E293B] rounded-xl p-4 text-center space-y-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">CreditBuilder Demo Score</span>
                <div className="text-3xl font-extrabold font-mono text-white">
                  {verifiedPassport.scoreResult.score} <span className="text-sm font-normal text-slate-500">/ 850</span>
                </div>
                <span className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded ${gradeColors[verifiedPassport.scoreResult.grade]?.bg || 'bg-emerald-500/20'} ${gradeColors[verifiedPassport.scoreResult.grade]?.text || 'text-emerald-400'}`}>
                  Grade {verifiedPassport.scoreResult.grade}
                </span>
              </div>

              <div className="bg-[#050B18] border border-[#1E293B] rounded-xl p-4 text-center space-y-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Risk Classification</span>
                <div className="text-base font-bold text-slate-200 mt-1">
                  {verifiedPassport.scoreResult.riskCategory.split('—')[0]}
                </div>
                <span className="text-[10px] text-slate-400 block">30-Day Deterministic Underwrite</span>
              </div>

              <div className="bg-[#050B18] border border-[#1E293B] rounded-xl p-4 text-center space-y-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Suggested Demo Limit</span>
                <div className="text-2xl font-extrabold font-mono text-emerald-400">
                  ₹{verifiedPassport.scoreResult.suggestedCreditLimit.toLocaleString('en-IN')}
                </div>
                <span className="text-[10px] text-amber-400 block font-medium">Illustrative Working Cap</span>
              </div>
            </div>

            {/* Cash-Flow Summary */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>30-Day Cash-Flow Underwriting Summary</span>
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#050B18] border border-[#1E293B] rounded-xl p-3">
                  <span className="text-[10px] text-slate-400 uppercase block">Total Credits</span>
                  <span className="text-sm font-bold font-mono text-emerald-400">
                    ₹{verifiedPassport.scoreResult.summaryMetrics.totalCredits.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="bg-[#050B18] border border-[#1E293B] rounded-xl p-3">
                  <span className="text-[10px] text-slate-400 uppercase block">Total Debits</span>
                  <span className="text-sm font-bold font-mono text-orange-400">
                    ₹{verifiedPassport.scoreResult.summaryMetrics.totalDebits.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="bg-[#050B18] border border-[#1E293B] rounded-xl p-3">
                  <span className="text-[10px] text-slate-400 uppercase block">Net Inflow</span>
                  <span className={`text-sm font-bold font-mono ${verifiedPassport.scoreResult.summaryMetrics.netInflow >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {verifiedPassport.scoreResult.summaryMetrics.netInflow >= 0 ? '+' : ''}₹{verifiedPassport.scoreResult.summaryMetrics.netInflow.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="bg-[#050B18] border border-[#1E293B] rounded-xl p-3">
                  <span className="text-[10px] text-slate-400 uppercase block">Average Daily Balance</span>
                  <span className="text-sm font-bold font-mono text-white">
                    ₹{verifiedPassport.scoreResult.summaryMetrics.averageDailyBalance.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Five Factors Breakdown Table */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Five Factor Verified Score Breakdown</span>
                </h4>
                <span className="text-[10px] text-slate-400 font-mono">100% Deterministic Engine</span>
              </div>

              <div className="divide-y divide-[#1E293B] border border-[#1E293B] rounded-xl bg-[#050B18] overflow-hidden text-xs">
                {/* F1 */}
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white">1. Active Income Days (30%)</span>
                    <p className="text-[11px] text-slate-400">{verifiedPassport.scoreResult.factors.activeIncomeDays.rawMetricFormatted}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-emerald-400">
                      {verifiedPassport.scoreResult.factors.activeIncomeDays.factorScore}/100
                    </span>
                    <span className="block text-[10px] text-slate-400 font-mono">
                      +{verifiedPassport.scoreResult.factors.activeIncomeDays.weightedContribution} pts
                    </span>
                  </div>
                </div>

                {/* F2 */}
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white">2. Average Daily Balance (25%)</span>
                    <p className="text-[11px] text-slate-400">{verifiedPassport.scoreResult.factors.averageDailyBalance.rawMetricFormatted}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-emerald-400">
                      {verifiedPassport.scoreResult.factors.averageDailyBalance.factorScore}/100
                    </span>
                    <span className="block text-[10px] text-slate-400 font-mono">
                      +{verifiedPassport.scoreResult.factors.averageDailyBalance.weightedContribution} pts
                    </span>
                  </div>
                </div>

                {/* F3 */}
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white">3. Total Net Inflow (20%)</span>
                    <p className="text-[11px] text-slate-400">{verifiedPassport.scoreResult.factors.totalNetInflow.rawMetricFormatted}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-emerald-400">
                      {verifiedPassport.scoreResult.factors.totalNetInflow.factorScore}/100
                    </span>
                    <span className="block text-[10px] text-slate-400 font-mono">
                      +{verifiedPassport.scoreResult.factors.totalNetInflow.weightedContribution} pts
                    </span>
                  </div>
                </div>

                {/* F4 */}
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white">4. Income Volatility (15%)</span>
                    <p className="text-[11px] text-slate-400">{verifiedPassport.scoreResult.factors.incomeVolatility.rawMetricFormatted}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-emerald-400">
                      {verifiedPassport.scoreResult.factors.incomeVolatility.factorScore}/100
                    </span>
                    <span className="block text-[10px] text-slate-400 font-mono">
                      +{verifiedPassport.scoreResult.factors.incomeVolatility.weightedContribution} pts
                    </span>
                  </div>
                </div>

                {/* F5 */}
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white">5. Account Health (10%)</span>
                    <p className="text-[11px] text-slate-400">{verifiedPassport.scoreResult.factors.accountHealth.rawMetricFormatted}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-emerald-400">
                      {verifiedPassport.scoreResult.factors.accountHealth.factorScore}/100
                    </span>
                    <span className="block text-[10px] text-slate-400 font-mono">
                      +{verifiedPassport.scoreResult.factors.accountHealth.weightedContribution} pts
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action to view full visual charts & analysis */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => onNavigate('analysis')}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#162035] hover:bg-slate-700 text-slate-200 border border-[#1E293B] transition-all flex items-center gap-2"
              >
                <span>Explore Interactive Analysis View</span>
                <ArrowRight className="w-4 h-4 text-emerald-400" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Demo Disclaimer */}
      <div className="bg-[#050B18] border border-[#1E293B] rounded-xl p-4 text-center text-xs text-slate-500 space-y-1">
        <p className="font-semibold text-slate-400">Demonstration Verification System</p>
        <p>
          This verification view is for educational and demo presentation only. It does not constitute financial verification, lending advice, or loan approval. All data shown is purely illustrative.
        </p>
      </div>
    </div>
  );
};
