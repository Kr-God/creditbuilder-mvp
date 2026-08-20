import React from 'react';
import { 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  Layers, 
  BarChart3, 
  Award, 
  QrCode, 
  FileSpreadsheet,
  CheckCircle2,
  Code2,
  TrendingUp,
  Cpu,
  Lock
} from 'lucide-react';
import { MerchantProfile, CreditScoreResult } from '../types';

interface LandingViewProps {
  onNavigate: (view: string) => void;
  onLoadDemo: () => void;
  currentMerchant: MerchantProfile;
  currentScore: CreditScoreResult | null;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onNavigate,
  onLoadDemo,
  currentMerchant,
  currentScore,
}) => {
  return (
    <div className="space-y-16 py-6">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#0F172A] to-[#050B18] border border-[#1E293B] p-8 sm:p-12 lg:p-16 shadow-2xl text-center">
        {/* Subtle background ambient glows */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl mx-auto space-y-6">
          {/* Tagline Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#050B18] border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Alternative Micro-Merchant Underwriting Model</span>
          </div>

          {/* Main Title & Subtitle */}
          <div className="space-y-3">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white font-mono">
              CREDITBUILDER
            </h1>
            <p className="text-xl sm:text-2xl font-bold text-emerald-400 tracking-tight">
              &ldquo;Turn Cash Flow Into a Credit Profile.&rdquo;
            </p>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              An alternative cash-flow-based credit scoring concept designed to help micro-merchants demonstrate financial behaviour beyond traditional credit history.
            </p>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
            <button
              id="hero-btn-build-passport"
              onClick={() => onNavigate('data-input')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm bg-emerald-500 hover:bg-emerald-400 text-[#050B18] shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <span>Build Credit Passport</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              id="hero-btn-how-it-works"
              onClick={() => onNavigate('about')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-semibold text-sm bg-[#162035] hover:bg-slate-800 text-slate-200 border border-[#1E293B] transition-all flex items-center justify-center gap-2"
            >
              <span>See How It Works</span>
            </button>
          </div>

          {/* Student Builders Credit Note */}
          <div className="pt-6 border-t border-[#1E293B] flex items-center justify-center gap-2 text-xs text-slate-400 font-mono">
            <Code2 className="w-4 h-4 text-emerald-400" />
            <span>Built by <strong>Krish Goud &amp; Daksh Gupta</strong></span>
          </div>
        </div>
      </div>

      {/* Visual Flow: 5 Core Steps */}
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            End-to-End Workflow
          </h2>
          <h3 className="text-2xl font-bold text-white tracking-tight">
            How CreditBuilder Operates
          </h3>
          <p className="text-xs text-slate-400 max-w-xl mx-auto">
            From raw 30-day transaction logs to a cryptographically verifiable Credit Passport for micro-lenders.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Step 1 */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-5 shadow-lg relative group hover:border-emerald-500/50 transition-all">
            <div className="w-8 h-8 rounded-lg bg-[#162035] border border-[#1E293B] flex items-center justify-center text-emerald-400 font-bold text-xs mb-3">
              1
            </div>
            <h4 className="text-sm font-semibold text-white mb-1">Transaction Data</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upload 30-day bank or UPI merchant transactions (or load sample dataset).
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-5 shadow-lg relative group hover:border-emerald-500/50 transition-all">
            <div className="w-8 h-8 rounded-lg bg-[#162035] border border-[#1E293B] flex items-center justify-center text-emerald-400 font-bold text-xs mb-3">
              2
            </div>
            <h4 className="text-sm font-semibold text-white mb-1">Cash-Flow Analysis</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Computes daily inflows, liquidity buffers, sales frequency, and volatility.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-5 shadow-lg relative group hover:border-emerald-500/50 transition-all">
            <div className="w-8 h-8 rounded-lg bg-[#162035] border border-[#1E293B] flex items-center justify-center text-emerald-400 font-bold text-xs mb-3">
              3
            </div>
            <h4 className="text-sm font-semibold text-white mb-1">Credit Score</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Calculates deterministic 300–850 CreditBuilder Demo Score across 5 weighted factors.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-5 shadow-lg relative group hover:border-emerald-500/50 transition-all">
            <div className="w-8 h-8 rounded-lg bg-[#162035] border border-[#1E293B] flex items-center justify-center text-emerald-400 font-bold text-xs mb-3">
              4
            </div>
            <h4 className="text-sm font-semibold text-white mb-1">Credit Passport</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Generates a digital credential with unique Passport ID &amp; illustrative demo limit.
            </p>
          </div>

          {/* Step 5 */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-5 shadow-lg relative group hover:border-emerald-500/50 transition-all">
            <div className="w-8 h-8 rounded-lg bg-[#162035] border border-[#1E293B] flex items-center justify-center text-emerald-400 font-bold text-xs mb-3">
              5
            </div>
            <h4 className="text-sm font-semibold text-white mb-1">QR Verification</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Lenders or verifiers scan the QR code to validate metrics instantly in real time.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Launch Demo Merchant Banner */}
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold font-mono">
            <CheckCircle2 className="w-4 h-4" />
            <span>INSTANT DEMO PRESET</span>
          </div>
          <h3 className="text-xl font-bold text-white">Experience the JD Enterprises Case Study</h3>
          <p className="text-xs text-slate-400 max-w-xl">
            Load 65 simulated 30-day transactions for a Pune retail merchant, calculate a 785 Grade A score, and inspect the verified Credit Passport.
          </p>
        </div>

        <button
          onClick={onLoadDemo}
          className="px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider bg-emerald-500 hover:bg-emerald-400 text-[#050B18] shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 whitespace-nowrap active:scale-95"
        >
          <span>Launch Complete Demo</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
