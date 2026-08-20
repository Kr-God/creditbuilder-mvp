import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingView } from './views/LandingView';
import { DashboardView } from './views/DashboardView';
import { DataInputView } from './views/DataInputView';
import { AnalysisView } from './views/AnalysisView';
import { PassportView } from './views/PassportView';
import { VerifyView } from './views/VerifyView';
import { AboutView } from './views/AboutView';
import { SAMPLE_MERCHANTS, SampleDataset } from './data/sampleDatasets';
import { calculateCreditScore } from './utils/scoringEngine';
import { Transaction, MerchantProfile, CreditScoreResult, CreditPassport } from './types';

export default function App() {
  const defaultSample = SAMPLE_MERCHANTS[0]; // JD Enterprises

  const [currentView, setCurrentView] = useState<string>('landing');
  const [merchant, setMerchant] = useState<MerchantProfile>(defaultSample.merchant);
  const [transactions, setTransactions] = useState<Transaction[]>(defaultSample.transactions);
  const [scoreResult, setScoreResult] = useState<CreditScoreResult>(() => 
    calculateCreditScore(defaultSample.transactions)
  );
  const [passportId, setPassportId] = useState<string>('CB-2026-000001');
  const [verifyLookupId, setVerifyLookupId] = useState<string>('CB-2026-000001');

  // Handle URL hash changes (e.g. #verify?id=CB-2026-000001 or #passport)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#verify')) {
        const params = new URLSearchParams(hash.replace('#verify', ''));
        const id = params.get('id') || params.get('?id') || 'CB-2026-000001';
        setVerifyLookupId(id);
        setCurrentView('verify');
      } else if (hash === '#dashboard') {
        setCurrentView('dashboard');
      } else if (hash === '#analysis') {
        setCurrentView('analysis');
      } else if (hash === '#passport') {
        setCurrentView('passport');
      } else if (hash === '#about') {
        setCurrentView('about');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Recalculate score whenever transactions change
  useEffect(() => {
    const computed = calculateCreditScore(transactions);
    setScoreResult(computed);
  }, [transactions]);

  // Construct current CreditPassport object
  const currentPassport: CreditPassport = {
    passportId: passportId,
    issueDate: new Date().toISOString().split('T')[0],
    analysisPeriod: scoreResult?.summaryMetrics?.startDate && scoreResult?.summaryMetrics?.endDate
      ? `${scoreResult.summaryMetrics.startDate} to ${scoreResult.summaryMetrics.endDate}`
      : '30-Day Period',
    merchant: merchant,
    scoreResult: scoreResult,
    verificationUrl: `/#verify?id=${passportId}`,
    hashSignature: `SHA256:${merchant.id.replace(/-/g, '').toLowerCase()}7f8a91c4b2e3`,
  };

  // Sync with backend API
  useEffect(() => {
    fetch('/api/passports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(currentPassport),
    }).catch((err) => console.warn('Local passport sync:', err));
  }, [passportId, scoreResult.score, merchant.businessName]);

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (view === 'verify') {
      setVerifyLookupId(passportId);
    }
  };

  const handleLoadDemo = () => {
    const jd = SAMPLE_MERCHANTS[0];
    setMerchant(jd.merchant);
    setTransactions(jd.transactions);
    setPassportId('CB-2026-000001');
    setCurrentView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSampleMerchant = (sample: SampleDataset) => {
    setMerchant(sample.merchant);
    setTransactions(sample.transactions);
    const newId = sample.id === 'jd-enterprises' ? 'CB-2026-000001' : `CB-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    setPassportId(newId);
  };

  const handleUpdateTransactions = (newTxns: Transaction[], newMerchant?: MerchantProfile) => {
    setTransactions(newTxns);
    if (newMerchant) {
      setMerchant(newMerchant);
    }
    const newId = `CB-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    setPassportId(newId);
  };

  const handleRunAnalysis = () => {
    setCurrentView('analysis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVerifyPassport = (id: string) => {
    setVerifyLookupId(id);
    setCurrentView('verify');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050B18] text-[#E2E8F0] font-sans antialiased selection:bg-emerald-500 selection:text-[#050B18]">
      {/* Top Navigation */}
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        onLoadDemo={handleLoadDemo}
        hasAnalyzed={transactions.length > 0}
      />

      {/* Main Applet Content Views */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentView === 'landing' && (
          <LandingView
            onNavigate={handleNavigate}
            onLoadDemo={handleLoadDemo}
            currentMerchant={merchant}
            currentScore={scoreResult}
          />
        )}

        {currentView === 'dashboard' && (
          <DashboardView
            merchant={merchant}
            scoreResult={scoreResult}
            onNavigate={handleNavigate}
            onSelectSampleMerchant={handleSelectSampleMerchant}
          />
        )}

        {currentView === 'data-input' && (
          <DataInputView
            currentTransactions={transactions}
            currentMerchant={merchant}
            onUpdateTransactions={handleUpdateTransactions}
            onRunAnalysis={handleRunAnalysis}
          />
        )}

        {currentView === 'analysis' && (
          <AnalysisView
            scoreResult={scoreResult}
            merchant={merchant}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'passport' && (
          <PassportView
            passport={currentPassport}
            onNavigate={handleNavigate}
            onVerifyPassport={handleVerifyPassport}
          />
        )}

        {currentView === 'verify' && (
          <VerifyView
            initialPassportId={verifyLookupId}
            onNavigate={handleNavigate}
            activePassport={currentPassport}
          />
        )}

        {currentView === 'about' && (
          <AboutView onNavigate={handleNavigate} />
        )}
      </main>

      {/* Footer with Builder Credit */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
