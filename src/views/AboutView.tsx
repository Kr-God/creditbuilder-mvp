import React from 'react';
import { 
  ShieldCheck, 
  Code2, 
  HelpCircle, 
  Layers, 
  FileSpreadsheet, 
  Award, 
  QrCode, 
  CheckCircle2, 
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  Linkedin,
  Github,
  Mail,
  ExternalLink
} from 'lucide-react';

interface AboutViewProps {
  onNavigate: (view: string) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-12 py-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#050B18] border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Student Hackathon Concept</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">
          How CreditBuilder Works
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Democratizing credit access for informal micro-merchants through cash-flow behavior analytics rather than traditional bureau collateral.
        </p>
      </div>

      {/* The Problem & The Solution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* The Problem */}
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6 shadow-xl space-y-3">
          <div className="flex items-center gap-2 text-orange-400 font-semibold text-xs uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4" />
            <span>The Micro-Merchant Challenge</span>
          </div>
          <h3 className="text-lg font-bold text-white">The Traditional Credit Blindspot</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Millions of kirana stores, small bakeries, and local vendors generate reliable daily cash receipts through digital UPI QR codes and POS machines. However, because they lack audited balance sheets, multi-year ITRs, or formal credit bureau history, traditional banks frequently classify them as high risk or reject their working capital loan applications.
          </p>
        </div>

        {/* The Solution */}
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6 shadow-xl space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>The CreditBuilder Approach</span>
          </div>
          <h3 className="text-lg font-bold text-white">Cash-Flow Underwriting Engine</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            CreditBuilder analyzes 30 days of continuous transaction velocity, revenue consistency, liquidity safety buffers, and return flags. It synthesizes these behaviors into a transparent 300–850 CreditBuilder Demo Score and generates a digital Credit Passport with QR verification.
          </p>
        </div>
      </div>

      {/* Three Core Steps Flow */}
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-emerald-400" />
          <span>The Three-Step Concept Flow</span>
        </h3>

        <div className="space-y-4">
          {/* Step 1 */}
          <div className="flex items-start gap-4 p-4 rounded-xl bg-[#050B18] border border-[#1E293B]">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-[#050B18] font-bold text-sm shrink-0">
              1
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-sm text-white">Provide 30-Day Transaction Data</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                The merchant provides 30 consecutive days of operational cash inflows and outflows via simple CSV upload or automated Account Aggregator integration.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex items-start gap-4 p-4 rounded-xl bg-[#050B18] border border-[#1E293B]">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-[#050B18] font-bold text-sm shrink-0">
              2
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-sm text-white">Analyse Cash-Flow Behaviour &amp; Calculate Score</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                The deterministic engine computes 5 mathematical factors (Active Days 30%, Average Daily Balance 25%, Total Net Inflow 20%, Volatility 15%, Account Health 10%) producing an objective 300–850 CreditBuilder Demo Score.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex items-start gap-4 p-4 rounded-xl bg-[#050B18] border border-[#1E293B]">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-[#050B18] font-bold text-sm shrink-0">
              3
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-sm text-white">Generate Verifiable Credit Passport</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                A portable digital credential with a QR code is issued, allowing micro-lenders and NBFCs to verify the merchant’s financial reliability on demand.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Project Attribution & About the Builder */}
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6 sm:p-8 shadow-xl space-y-6 text-left">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs font-mono">
            <Code2 className="w-4 h-4" />
            <span>PROJECT CREDITS &amp; ATTRIBUTION</span>
          </div>

          <h3 className="text-xl font-bold text-white">Project History</h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            CreditBuilder originated as a concept developed for the Inceptia Hackathon and was subsequently extended into a functional MVP by Krish Goud.
          </p>
        </div>

        <div className="pt-4 border-t border-[#1E293B] space-y-4">
          <h4 className="text-lg font-bold text-white">About the Builder</h4>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Krish Goud is a Computer Engineering student interested in AI, software development, and building practical technology projects.
          </p>

          <div className="pt-2 space-y-2">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
              Connect with Krish
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://www.linkedin.com/in/krishgoud/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-[#050B18] border border-[#1E293B] hover:border-emerald-500/50 text-xs text-slate-200 hover:text-emerald-400 font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Linkedin className="w-4 h-4 text-emerald-400" />
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>

              <a
                href="https://github.com/Kr-God"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-[#050B18] border border-[#1E293B] hover:border-emerald-500/50 text-xs text-slate-200 hover:text-emerald-400 font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Github className="w-4 h-4 text-emerald-400" />
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>

              <a
                href="mailto:krishgoud07@gmail.com"
                className="px-3.5 py-2 rounded-xl bg-[#050B18] border border-[#1E293B] hover:border-emerald-500/50 text-xs text-slate-200 hover:text-emerald-400 font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Mail className="w-4 h-4 text-emerald-400" />
                <span>krishgoud07@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Mandatory Regulatory & Data Safety Disclaimer */}
      <div className="bg-[#050B18] border border-[#1E293B] rounded-2xl p-6 text-xs text-slate-400 space-y-2">
        <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">
          Demo Disclaimer &amp; Financial Notice
        </h4>
        <p className="leading-relaxed">
          CreditBuilder is a student-built prototype for demonstration purposes. It does not provide financial advice, credit decisions, KYC verification, loan approval, or access to real financial accounts. All calculations utilize sample simulated transaction records.
        </p>
      </div>

      {/* Explore CTA */}
      <div className="text-center pt-2">
        <button
          onClick={() => onNavigate('dashboard')}
          className="px-6 py-3 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-[#050B18] shadow-lg shadow-emerald-500/20 transition-all inline-flex items-center gap-2 active:scale-95"
        >
          <span>Return to Merchant Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
