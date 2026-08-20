import React, { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CreditPassport, RiskGrade } from '../types';
import { 
  ShieldCheck, 
  Award, 
  Calendar, 
  Building2, 
  User, 
  MapPin, 
  QrCode, 
  Download, 
  Printer, 
  ExternalLink, 
  Check, 
  Copy, 
  Sparkles,
  Info,
  Layers,
  FileCheck,
  TrendingUp,
  TrendingDown,
  Wallet,
  Activity,
  AlertCircle
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface CreditPassportCardProps {
  passport: CreditPassport;
  onVerifyClick?: (passportId: string) => void;
}

export const CreditPassportCard: React.FC<CreditPassportCardProps> = ({
  passport,
  onVerifyClick,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const { merchant, scoreResult, passportId, issueDate, analysisPeriod } = passport;
  const { score, grade, riskCategory, suggestedCreditLimit, factors, summaryMetrics } = scoreResult;

  // Build full verification URL for QR code
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://creditbuilder.demo';
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const fullVerificationUrl = `${currentOrigin}${currentPath}#verify?id=${encodeURIComponent(passportId)}`;

  const gradeColors: Record<RiskGrade, { text: string; bg: string; border: string; badge: string }> = {
    A: { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/40', badge: 'bg-emerald-500 text-[#050B18]' },
    B: { text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/40', badge: 'bg-blue-500 text-[#050B18]' },
    C: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/40', badge: 'bg-amber-500 text-[#050B18]' },
    D: { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/40', badge: 'bg-orange-500 text-[#050B18]' },
    E: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/40', badge: 'bg-red-500 text-white' },
  };

  const currentGradeColor = gradeColors[grade] || gradeColors.A;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(fullVerificationUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPdf = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        backgroundColor: '#070E1E',
        logging: false,
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth() - 16; // 8mm margin
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 8, 8, pdfWidth, pdfHeight);
      pdf.save(`CreditPassport_${passportId}_${merchant.businessName.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
      window.print();
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleQrClick = () => {
    if (onVerifyClick) {
      onVerifyClick(passportId);
    } else {
      window.location.hash = `#verify?id=${encodeURIComponent(passportId)}`;
    }
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Top Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0F172A] border border-[#1E293B] p-3 rounded-xl">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-slate-200">Official Credit Passport Document</span>
          <span className="text-[10px] font-mono bg-[#162035] text-slate-300 px-2 py-0.5 rounded border border-[#1E293B]">
            ID: {passportId}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyLink}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#162035] hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1.5 border border-[#1E293B]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Share Link'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#162035] hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1.5 border border-[#1E293B]"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          <button
            onClick={handleDownloadPdf}
            disabled={isExporting}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-[#050B18] shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Generating...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* The Printable Digital Passport Document Container */}
      <div 
        ref={cardRef}
        id="credit-passport-document"
        className="bg-[#070E1E] border-2 border-[#1E293B] rounded-2xl p-6 sm:p-8 shadow-2xl text-[#E2E8F0] relative overflow-hidden font-sans space-y-6"
      >
        {/* Certificate Watermark / Subtle Corner Accents */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500" />

        {/* 1. DOCUMENT HEADER */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-[#1E293B]">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-950 text-[#050B18] shrink-0">
              <ShieldCheck className="w-7 h-7 text-[#050B18]" strokeWidth={2.5} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-white font-mono">CREDITBUILDER</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  CREDIT PASSPORT
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Alternative Cash-Flow Credit Scoring Certificate for Micro-Merchants
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end">
            <div className="text-xs font-mono text-emerald-400 font-bold bg-[#0F172A] px-3 py-1 rounded-md border border-emerald-500/30">
              PASSPORT ID: {passportId}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5 font-mono">
              <Calendar className="w-3 h-3 text-slate-500" />
              <span>Issue Date: {issueDate}</span>
            </div>
          </div>
        </div>

        {/* 2. MERCHANT & BUSINESS IDENTITY */}
        <div className="p-4 rounded-xl bg-[#0F172A] border border-[#1E293B] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E293B]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#162035] border border-[#1E293B] flex items-center justify-center font-bold text-sm text-emerald-400 shrink-0">
                {merchant.avatarInitials || 'MB'}
              </div>
              <div>
                <h3 className="font-bold text-base text-white">{merchant.businessName}</h3>
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <User className="w-3 h-3 text-slate-500" />
                  <span>Proprietor: <strong className="text-slate-200">{merchant.ownerName}</strong></span>
                  <span>•</span>
                  <span>{merchant.businessType}</span>
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-400 text-left sm:text-right font-mono">
              <span className="text-[10px] text-slate-500 block uppercase">Analysis Period</span>
              <span className="text-emerald-400 font-semibold">{analysisPeriod}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
            <div>
              <span className="text-slate-500 block">Registration / Tax ID</span>
              <span className="font-medium text-slate-200 font-mono">{merchant.gstOrUdyam || 'Demo Udyam'}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Operating City &amp; State</span>
              <span className="font-medium text-slate-200">{merchant.city}, {merchant.state}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Bank Institution</span>
              <span className="font-medium text-slate-200 truncate block">{merchant.bankName}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Masked Account Number</span>
              <span className="font-medium text-slate-200 font-mono">{merchant.accountNumberMasked}</span>
            </div>
          </div>
        </div>

        {/* 3. CORE SCORE & ILLUSTRATIVE LIMIT WITH QR CODE */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center p-5 rounded-xl bg-[#0F172A] border border-[#1E293B]">
          {/* CreditBuilder Demo Score */}
          <div className="md:col-span-5 flex flex-col items-center sm:items-start text-center sm:text-left space-y-1.5 border-b md:border-b-0 md:border-r border-[#1E293B] pb-4 md:pb-0 md:pr-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              CreditBuilder Demo Score
            </span>
            
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black font-mono tracking-tight text-white">{score}</span>
              <span className="text-sm text-slate-500 font-mono">/ 850</span>
            </div>

            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${currentGradeColor.bg} ${currentGradeColor.text} ${currentGradeColor.border}`}>
              <span>Grade {grade}</span>
              <span>·</span>
              <span>{riskCategory.split('—')[0].trim()}</span>
            </div>
            <p className="text-[11px] text-slate-400 pt-1 leading-relaxed">
              {scoreResult.riskDescription}
            </p>
          </div>

          {/* Suggested Demo Limit */}
          <div className="md:col-span-4 space-y-2 border-b md:border-b-0 md:border-r border-[#1E293B] pb-4 md:pb-0 md:pr-4">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-semibold text-slate-300">Suggested Demo Credit Limit</span>
            </div>

            <div className="text-3xl font-extrabold font-mono text-emerald-400">
              ₹{suggestedCreditLimit.toLocaleString('en-IN')}
            </div>

            <div className="bg-[#070E1E] border border-amber-500/30 rounded p-2 text-[10px] text-amber-300 font-medium leading-tight">
              Illustrative demo calculation based on 30-day average daily balance. Not a loan approval or binding credit offer.
            </div>
          </div>

          {/* Unique QR Code for Verification */}
          <div className="md:col-span-3 flex flex-col items-center justify-center text-center space-y-2">
            <div 
              id="passport-qr-wrapper"
              className="p-2.5 bg-white rounded-xl shadow-lg cursor-pointer hover:scale-105 transition-transform"
              onClick={handleQrClick}
              title="Click or scan to open Verify ID route"
            >
              <QRCodeSVG
                value={fullVerificationUrl}
                size={90}
                level="M"
                includeMargin={false}
              />
            </div>
            
            <span className="text-[10px] text-slate-400 block font-sans max-w-[140px] leading-tight">
              Unique QR code for passport verification.
            </span>

            <button
              onClick={handleQrClick}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 hover:underline"
            >
              <span>Scan or Click to Verify</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* 4. CASH-FLOW SUMMARY (SIGNATURE DOCUMENT SECTION) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>30-Day Cash-Flow Summary</span>
            </h4>
            <span className="text-[10px] text-slate-500 font-mono">{summaryMetrics.totalTransactions} Evaluated Transactions</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-semibold">
                <span>Total Incoming (Credits)</span>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-base font-bold font-mono text-emerald-400">
                ₹{summaryMetrics.totalCredits.toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 block">Customer receipts</span>
            </div>

            <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-semibold">
                <span>Total Outgoing (Debits)</span>
                <TrendingDown className="w-3.5 h-3.5 text-orange-400" />
              </div>
              <div className="text-base font-bold font-mono text-orange-400">
                ₹{summaryMetrics.totalDebits.toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 block">Suppliers &amp; operating costs</span>
            </div>

            <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-semibold">
                <span>Net Cash Inflow</span>
                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className={`text-base font-bold font-mono ${summaryMetrics.netInflow >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {summaryMetrics.netInflow >= 0 ? '+' : ''}₹{summaryMetrics.netInflow.toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 block">Period net retention</span>
            </div>

            <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-semibold">
                <span>Average Daily Balance</span>
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-base font-bold font-mono text-white">
                ₹{summaryMetrics.averageDailyBalance.toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 block">Liquidity reserve buffer</span>
            </div>
          </div>
        </div>

        {/* 5. FIVE-FACTOR SUMMARY MATRIX */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>Five-Factor Cash-Flow Evaluation Matrix</span>
            </h4>
            <span className="text-[10px] text-slate-500 font-mono">Formula: 300 + (550 × Weighted Score)</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {/* Factor 1 */}
            <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase block font-semibold">1. Active Days (30%)</span>
              <div className="text-xs font-bold text-white font-mono truncate">{factors.activeIncomeDays.rawMetricFormatted}</div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#1E293B]">
                <span className="text-slate-400">Score</span>
                <span className="text-emerald-400 font-mono font-bold">{factors.activeIncomeDays.factorScore}/100</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono text-right">
                +{factors.activeIncomeDays.weightedContribution} pts
              </div>
            </div>

            {/* Factor 2 */}
            <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase block font-semibold">2. Avg Daily Bal (25%)</span>
              <div className="text-xs font-bold text-white font-mono truncate">{factors.averageDailyBalance.rawMetricFormatted}</div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#1E293B]">
                <span className="text-slate-400">Score</span>
                <span className="text-emerald-400 font-mono font-bold">{factors.averageDailyBalance.factorScore}/100</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono text-right">
                +{factors.averageDailyBalance.weightedContribution} pts
              </div>
            </div>

            {/* Factor 3 */}
            <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase block font-semibold">3. Net Inflow (20%)</span>
              <div className="text-xs font-bold text-white font-mono truncate">{factors.totalNetInflow.rawMetricFormatted}</div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#1E293B]">
                <span className="text-slate-400">Score</span>
                <span className="text-emerald-400 font-mono font-bold">{factors.totalNetInflow.factorScore}/100</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono text-right">
                +{factors.totalNetInflow.weightedContribution} pts
              </div>
            </div>

            {/* Factor 4 */}
            <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase block font-semibold">4. Volatility (15%)</span>
              <div className="text-xs font-bold text-white font-mono truncate">{factors.incomeVolatility.rawMetricFormatted}</div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#1E293B]">
                <span className="text-slate-400">Score</span>
                <span className="text-emerald-400 font-mono font-bold">{factors.incomeVolatility.factorScore}/100</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono text-right">
                +{factors.incomeVolatility.weightedContribution} pts
              </div>
            </div>

            {/* Factor 5 */}
            <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3 space-y-1 col-span-2 sm:col-span-1">
              <span className="text-[10px] text-slate-400 uppercase block font-semibold">5. Account Health (10%)</span>
              <div className="text-xs font-bold text-white font-mono truncate">{factors.accountHealth.rawMetricFormatted}</div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#1E293B]">
                <span className="text-slate-400">Score</span>
                <span className="text-emerald-400 font-mono font-bold">{factors.accountHealth.factorScore}/100</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono text-right">
                +{factors.accountHealth.weightedContribution} pts
              </div>
            </div>
          </div>
        </div>

        {/* 6. CLEAR "DEMO / NOT A LENDING DECISION" DISCLAIMER BANNER */}
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3.5 flex items-start gap-3 text-slate-400 text-[11px] leading-relaxed">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
          <div>
            <strong className="text-slate-300 font-semibold">Demo / Not a Lending Decision Disclaimer:</strong>{' '}
            CreditBuilder is a student prototype demonstrating alternative cash-flow scoring. This Credit Passport does not constitute a formal loan approval, financial advice, or official credit bureau record. All calculations reflect simulated 30-day transaction data.
          </div>
        </div>

        {/* 7. PASSPORT FOOTER & ATTESTATION */}
        <div className="pt-3 border-t border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-slate-500">
          <div className="flex items-center gap-2">
            <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-mono text-slate-400">Verification Hash: {passport.hashSignature || 'SHA256:CREDITBUILDER-DEMO-AUTH'}</span>
          </div>

          <div className="text-center sm:text-right font-medium text-slate-400">
            CreditBuilder · Built by Krish Goud &amp; Daksh Gupta
          </div>
        </div>
      </div>
    </div>
  );
};
