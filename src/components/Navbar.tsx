import React from 'react';
import { 
  BarChart3, 
  FileSpreadsheet, 
  Sparkles, 
  Award, 
  CheckCircle2, 
  Info, 
  Layers, 
  QrCode,
  ArrowRight
} from 'lucide-react';
import { CreditBuilderLogo } from './CreditBuilderLogo';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onLoadDemo: () => void;
  hasAnalyzed: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onLoadDemo,
  hasAnalyzed,
}) => {
  const navItems = [
    { id: 'landing', label: 'Overview', icon: Sparkles },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'data-input', label: 'Upload Data', icon: FileSpreadsheet },
    { id: 'analysis', label: 'Credit Analysis', icon: Layers, badge: hasAnalyzed ? 'Ready' : undefined },
    { id: 'passport', label: 'Credit Passport', icon: Award, badge: hasAnalyzed ? 'Active' : undefined },
    { id: 'verify', label: 'Verify ID', icon: QrCode },
    { id: 'about', label: 'How It Works', icon: Info },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0A1128]/95 backdrop-blur-md border-b border-[#1E293B] text-[#E2E8F0]">
      {/* Top Demo Notification Strip */}
      <div className="bg-[#050B18] border-b border-[#1E293B] px-4 py-1.5 text-center text-xs text-emerald-400 flex items-center justify-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span>
          <strong className="text-white">Demo Application</strong> — Alternative Cash-Flow Scoring Concept for Micro-Merchants · Built by Krish Goud
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand - Home button */}
          <div 
            id="brand-logo"
            className="flex items-center gap-2.5 cursor-pointer group select-none"
            onClick={() => onNavigate('landing')}
            title="CreditBuilder Home"
          >
            <div className="group-hover:scale-105 transition-transform duration-200 shadow-md shadow-emerald-950/40 rounded-lg">
              <CreditBuilderLogo size={32} idPrefix="nav-logo" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-wider text-white font-mono group-hover:text-emerald-400 transition-colors">CREDITBUILDER</span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  MVP
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">Cash-Flow Scoring &amp; Credit Passport</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => onNavigate(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 flex items-center gap-1.5 relative ${
                    isActive
                      ? 'bg-[#162035] text-emerald-400 border border-emerald-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-[#0F172A]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              id="btn-quick-load-demo"
              onClick={onLoadDemo}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-[#050B18] shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5 active:scale-95"
              title="Load instant 30-day fictional merchant dataset"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Load Demo Merchant</span>
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Scroll Nav */}
        <div className="md:hidden flex items-center gap-1 overflow-x-auto py-2 border-t border-[#1E293B] no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap flex items-center gap-1 shrink-0 ${
                  isActive
                    ? 'bg-[#162035] text-emerald-400 border border-[#1E293B]'
                    : 'text-slate-400 hover:bg-[#0F172A]'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
