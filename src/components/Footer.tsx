import React from 'react';
import { Code2, Linkedin, Github, Mail } from 'lucide-react';
import { CreditBuilderLogo } from './CreditBuilderLogo';

interface FooterProps {
  onNavigate: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#050B18] border-t border-[#1E293B] text-slate-400 text-xs py-6 mt-8">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Col 1: Brand & Purpose */}
          <div className="md:col-span-2 space-y-2">
            <div 
              className="flex items-center gap-2 text-white font-bold text-base font-mono cursor-pointer group select-none w-fit"
              onClick={() => onNavigate('landing')}
              title="Return to Home"
            >
              <CreditBuilderLogo size={24} idPrefix="footer-logo" />
              <span className="tracking-wider group-hover:text-emerald-400 transition-colors">CREDITBUILDER</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-md">
              Alternative Cash-Flow Credit Scoring &amp; Credit Passport for Micro-Merchants.
              A concept prototype exploring non-traditional underwriting using deterministic 30-day transaction cadence.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0F172A] border border-[#1E293B] text-slate-300 font-mono text-[11px]">
                <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Built by Krish Goud</span>
              </span>
              <div className="flex items-center gap-2 text-slate-400">
                <a
                  href="https://www.linkedin.com/in/krishgoud/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn Profile"
                  className="p-1 rounded hover:bg-[#0F172A] hover:text-emerald-400 transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://github.com/Kr-God"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub Profile"
                  className="p-1 rounded hover:bg-[#0F172A] hover:text-emerald-400 transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                </a>
                <a
                  href="mailto:krishgoud07@gmail.com"
                  aria-label="Send Email"
                  className="p-1 rounded hover:bg-[#0F172A] hover:text-emerald-400 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider mb-2">Application Flow</h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-emerald-400 transition-colors">
                  Merchant Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('data-input')} className="hover:text-emerald-400 transition-colors">
                  Upload Transaction Data
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('analysis')} className="hover:text-emerald-400 transition-colors">
                  Five-Factor Credit Engine
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('passport')} className="hover:text-emerald-400 transition-colors">
                  Digital Credit Passport
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('verify')} className="hover:text-emerald-400 transition-colors">
                  Lender Verification View
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Model & Info */}
          <div>
            <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider mb-2">Five Factors</h4>
            <ul className="space-y-1 text-[11px] text-slate-400 font-mono">
              <li>• Active Income Days (30%)</li>
              <li>• Average Daily Balance (25%)</li>
              <li>• Total Net Inflow (20%)</li>
              <li>• Income Volatility (15%)</li>
              <li>• Account Health (10%)</li>
            </ul>
          </div>
        </div>

        {/* Bottom Disclaimer Banner */}
        <div className="pt-4 border-t border-[#1E293B] flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
          <div className="text-[11px] text-slate-500 max-w-3xl leading-normal">
            <strong className="text-slate-400">Demo Prototype Disclaimer:</strong> CreditBuilder is a student-built prototype developed for educational and hackathon demonstration purposes. It does not provide financial advice, loan approvals, credit bureau reporting, KYC verification, or connection to real banking accounts. All calculations use simulated 30-day transaction samples.
          </div>
          <div className="text-[11px] text-slate-400 font-medium whitespace-nowrap">
            CreditBuilder · Built by Krish Goud
          </div>
        </div>
      </div>
    </footer>
  );
};
