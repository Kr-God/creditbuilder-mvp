import React from 'react';
import { CreditPassport } from '../types';
import { CreditPassportCard } from '../components/CreditPassportCard';
import { Award, ArrowLeft, QrCode, ShieldCheck, Info } from 'lucide-react';

interface PassportViewProps {
  passport: CreditPassport;
  onNavigate: (view: string) => void;
  onVerifyPassport: (id: string) => void;
}

export const PassportView: React.FC<PassportViewProps> = ({
  passport,
  onNavigate,
  onVerifyPassport,
}) => {
  return (
    <div className="space-y-6 py-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('analysis')}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Back to analysis"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <span>Digital Credit Passport</span>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                ACTIVE
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Portable cash-flow credit credential for micro-merchants with embedded QR verification.
            </p>
          </div>
        </div>

        <button
          onClick={() => onVerifyPassport(passport.passportId)}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <QrCode className="w-3.5 h-3.5 text-emerald-400" />
          <span>Open Verification Inspector</span>
        </button>
      </div>

      {/* Render the core signature Credit Passport Card component */}
      <CreditPassportCard
        passport={passport}
        onVerifyClick={(id) => onVerifyPassport(id)}
      />

      {/* Additional Trust & Security Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Cryptographic Verification Integrity</span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            Every Credit Passport generates a tamper-evident digital signature hash and real-time QR code. Demo evaluators and lenders can instantly verify the authenticity of all five underlying cash-flow metrics.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-slate-300 font-semibold">
            <Info className="w-4 h-4 text-slate-400" />
            <span>Illustrative Credit Buffer Guidance</span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            The suggested credit limit demonstrates an algorithmic estimate of working capital capacity. In a production implementation, partnering financial institutions would configure their risk appetite parameters.
          </p>
        </div>
      </div>
    </div>
  );
};
