import React, { useState, useRef } from 'react';
import { 
  FileSpreadsheet, 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  ArrowRight, 
  Layers, 
  Database, 
  FileText, 
  Search,
  Filter,
  RefreshCw,
  Plus
} from 'lucide-react';
import { Transaction, MerchantProfile } from '../types';
import { parseTransactionCsv, generateCsvTemplate } from '../utils/csvParser';
import { SAMPLE_MERCHANTS, SampleDataset } from '../data/sampleDatasets';

interface DataInputViewProps {
  currentTransactions: Transaction[];
  currentMerchant: MerchantProfile;
  onUpdateTransactions: (transactions: Transaction[], merchant?: MerchantProfile) => void;
  onRunAnalysis: () => void;
}

export const DataInputView: React.FC<DataInputViewProps> = ({
  currentTransactions,
  currentMerchant,
  onUpdateTransactions,
  onRunAnalysis,
}) => {
  const [activeTab, setActiveTab] = useState<'sample' | 'upload' | 'paste'>('sample');
  const [dragOver, setDragOver] = useState<boolean>(false);
  const [pastedCsv, setPastedCsv] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'credit' | 'debit'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Summary computed metrics for loaded data
  const totalTxns = currentTransactions.length;
  const credits = currentTransactions.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
  const debits = currentTransactions.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0);
  const net = credits - debits;
  const dates = currentTransactions.map(t => t.date).sort();
  const dateRange = dates.length > 0 ? `${dates[0]} to ${dates[dates.length - 1]}` : 'N/A';
  const sumBalances = currentTransactions.reduce((acc, t) => acc + (t.balance || 0), 0);
  const avgBalance = totalTxns > 0 ? Math.round(sumBalances / totalTxns) : 0;

  // Filtered transactions for the preview table
  const filteredTransactions = currentTransactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.date.includes(searchTerm) ||
                          t.amount.toString().includes(searchTerm);
    const matchesType = filterType === 'all' || t.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleSelectSample = (sample: SampleDataset) => {
    onUpdateTransactions(sample.transactions, sample.merchant);
    setSuccessMessage(`Loaded ${sample.transactions.length} transactions for ${sample.merchant.businessName}`);
    setErrorMessage(null);
  };

  const handleFileUpload = (file: File) => {
    if (!file) return;
    if (!file.name.endsWith('.csv') && !file.type.includes('csv') && !file.type.includes('text')) {
      setErrorMessage('Please upload a valid .csv file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const res = parseTransactionCsv(text);
      if (res.success && res.transactions.length > 0) {
        onUpdateTransactions(res.transactions, {
          ...currentMerchant,
          businessName: file.name.replace(/\.csv$/i, ''),
        });
        setSuccessMessage(`Successfully parsed ${res.transactions.length} rows from ${file.name}`);
        setErrorMessage(null);
      } else {
        setErrorMessage(res.error || 'Failed to parse CSV records. Check column format.');
        setSuccessMessage(null);
      }
    };
    reader.onerror = () => {
      setErrorMessage('Error reading uploaded file.');
    };
    reader.readAsText(file);
  };

  const handlePasteSubmit = () => {
    if (!pastedCsv.trim()) {
      setErrorMessage('Please paste valid CSV content.');
      return;
    }
    const res = parseTransactionCsv(pastedCsv);
    if (res.success && res.transactions.length > 0) {
      onUpdateTransactions(res.transactions);
      setSuccessMessage(`Successfully parsed ${res.transactions.length} transactions.`);
      setErrorMessage(null);
      setPastedCsv('');
    } else {
      setErrorMessage(res.error || 'Failed to parse pasted CSV data.');
      setSuccessMessage(null);
    }
  };

  const handleDownloadTemplate = () => {
    const template = generateCsvTemplate();
    const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'CreditBuilder_30Day_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 py-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Transaction Data Input</h2>
          <p className="text-xs text-slate-400">
            Load 30-day merchant transaction data to calculate the five-factor CreditBuilder score.
          </p>
        </div>

        <button
          onClick={handleDownloadTemplate}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#162035] hover:bg-slate-700 text-slate-200 border border-[#1E293B] transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          <span>Download Sample CSV Template</span>
        </button>
      </div>

      {/* Alert Notifications */}
      {successMessage && (
        <div className="bg-[#050B18] border border-emerald-500/40 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs text-emerald-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {errorMessage && (
        <div className="bg-[#050B18] border border-red-500/40 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs text-red-300">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Input Selection Tabs */}
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex border-b border-[#1E293B] gap-4">
          <button
            onClick={() => setActiveTab('sample')}
            className={`pb-3 text-xs font-semibold flex items-center gap-2 relative transition-colors ${
              activeTab === 'sample' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Built-in Sample Datasets</span>
            {activeTab === 'sample' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400 rounded-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('upload')}
            className={`pb-3 text-xs font-semibold flex items-center gap-2 relative transition-colors ${
              activeTab === 'upload' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload CSV File</span>
            {activeTab === 'upload' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400 rounded-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('paste')}
            className={`pb-3 text-xs font-semibold flex items-center gap-2 relative transition-colors ${
              activeTab === 'paste' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Paste Raw CSV</span>
            {activeTab === 'paste' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400 rounded-full" />
            )}
          </button>
        </div>

        {/* Tab 1: Built-in Datasets */}
        {activeTab === 'sample' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              Select one of our curated 30-day merchant simulation datasets to evaluate different cash-flow behaviors:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SAMPLE_MERCHANTS.map((sample) => {
                const isSelected = currentMerchant.businessName === sample.merchant.businessName;
                return (
                  <div
                    key={sample.id}
                    onClick={() => handleSelectSample(sample)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all space-y-3 relative ${
                      isSelected
                        ? 'bg-[#162035] border-emerald-500 shadow-md ring-1 ring-emerald-500/50'
                        : 'bg-[#050B18] border-[#1E293B] hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-xs font-bold text-white">{sample.merchant.businessName}</span>
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#162035] text-emerald-400 border border-[#1E293B]">
                        {sample.badge}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {sample.description}
                    </p>

                    <div className="pt-2 border-t border-[#1E293B] flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">{sample.transactions.length} transactions</span>
                      <span className="font-semibold text-emerald-400 flex items-center gap-1">
                        <span>{isSelected ? 'Active Profile' : 'Load Dataset'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Upload CSV */}
        {activeTab === 'upload' && (
          <div className="space-y-4">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleFileUpload(e.dataTransfer.files[0]);
                }
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                dragOver
                  ? 'border-emerald-400 bg-[#162035]'
                  : 'border-[#1E293B] hover:border-slate-600 bg-[#050B18]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
              />

              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-[#162035] border border-[#1E293B] flex items-center justify-center text-emerald-400">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="font-semibold text-sm text-white">Click or drag &amp; drop your transaction CSV here</div>
                <p className="text-xs text-slate-400 max-w-sm">
                  Required columns: <code className="text-emerald-400 font-mono">Date, Description, Type, Amount, Balance</code>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Paste CSV Text */}
        {activeTab === 'paste' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Paste raw comma-separated transaction records including header:
            </p>
            <textarea
              value={pastedCsv}
              onChange={(e) => setPastedCsv(e.target.value)}
              placeholder={`Date,Description,Type,Amount,Balance\n2026-08-01,UPI Daily Sales,Credit,2500,32500\n2026-08-02,Inventory Purchase,Debit,4000,28500`}
              rows={6}
              className="w-full bg-[#050B18] border border-[#1E293B] rounded-xl p-3 text-xs text-slate-200 font-mono focus:border-emerald-500 focus:outline-none"
            />
            <button
              onClick={handlePasteSubmit}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-[#050B18] transition-colors"
            >
              Parse Pasted CSV
            </button>
          </div>
        )}
      </div>

      {/* Dataset Summary Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3.5">
          <span className="text-[10px] text-slate-400 uppercase block">Total Transactions</span>
          <span className="text-lg font-bold font-mono text-white">{totalTxns}</span>
        </div>

        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3.5">
          <span className="text-[10px] text-slate-400 uppercase block">Date Span</span>
          <span className="text-xs font-semibold font-mono text-slate-300 truncate block" title={dateRange}>
            {dateRange}
          </span>
        </div>

        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3.5">
          <span className="text-[10px] text-slate-400 uppercase block">Total Credits</span>
          <span className="text-lg font-bold font-mono text-emerald-400">₹{credits.toLocaleString('en-IN')}</span>
        </div>

        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3.5">
          <span className="text-[10px] text-slate-400 uppercase block">Total Debits</span>
          <span className="text-lg font-bold font-mono text-orange-400">₹{debits.toLocaleString('en-IN')}</span>
        </div>

        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3.5">
          <span className="text-[10px] text-slate-400 uppercase block">Net Inflow</span>
          <span className={`text-lg font-bold font-mono ${net >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {net >= 0 ? '+' : ''}₹{net.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3.5">
          <span className="text-[10px] text-slate-400 uppercase block">Avg Balance</span>
          <span className="text-lg font-bold font-mono text-white">₹{avgBalance.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Transaction Records Live Table */}
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <h3 className="font-semibold text-sm text-white">Parsed Transaction Records ({filteredTransactions.length})</h3>
          </div>

          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg bg-[#050B18] border border-[#1E293B] text-xs text-slate-200 focus:outline-none focus:border-emerald-500 w-40 sm:w-48"
              />
            </div>

            {/* Filter buttons */}
            <div className="flex bg-[#050B18] p-1 rounded-lg border border-[#1E293B] text-xs">
              <button
                onClick={() => setFilterType('all')}
                className={`px-2 py-0.5 rounded ${filterType === 'all' ? 'bg-[#162035] text-emerald-400 font-semibold' : 'text-slate-400'}`}
              >
                All
              </button>
              <button
                onClick={() => setFilterType('credit')}
                className={`px-2 py-0.5 rounded ${filterType === 'credit' ? 'bg-emerald-950/60 text-emerald-400 font-semibold' : 'text-slate-400'}`}
              >
                Credits
              </button>
              <button
                onClick={() => setFilterType('debit')}
                className={`px-2 py-0.5 rounded ${filterType === 'debit' ? 'bg-orange-950/60 text-orange-400 font-semibold' : 'text-slate-400'}`}
              >
                Debits
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Table */}
        <div className="overflow-x-auto rounded-xl border border-[#1E293B] max-h-96">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#050B18] text-slate-400 font-mono text-[11px] sticky top-0 border-b border-[#1E293B]">
              <tr>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Description</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-right">Closing Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B] bg-[#0F172A] font-mono text-[11px]">
              {filteredTransactions.slice(0, 50).map((txn) => (
                <tr key={txn.id} className="hover:bg-[#162035] transition-colors">
                  <td className="py-2 px-3 text-slate-400 whitespace-nowrap">{txn.date}</td>
                  <td className="py-2 px-3 text-slate-200 font-sans">{txn.description}</td>
                  <td className="py-2 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      txn.type === 'credit'
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                    }`}>
                      {txn.type}
                    </span>
                  </td>
                  <td className={`py-2 px-3 text-right font-bold ${
                    txn.type === 'credit' ? 'text-emerald-400' : 'text-orange-400'
                  }`}>
                    {txn.type === 'credit' ? '+' : '-'}₹{txn.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2 px-3 text-right text-slate-300">
                    ₹{txn.balance?.toLocaleString('en-IN') || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom CTA to Run Analysis */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#0F172A] to-[#050B18] border border-emerald-500/30 shadow-xl">
        <div>
          <h4 className="font-bold text-sm text-white">Ready to calculate credit score?</h4>
          <p className="text-xs text-slate-400">
            Execute the deterministic 5-factor mathematical scoring model on this transaction batch.
          </p>
        </div>

        <button
          id="btn-run-scoring"
          onClick={onRunAnalysis}
          className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-emerald-500 hover:bg-emerald-400 text-[#050B18] shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap"
        >
          <span>Run Scoring Engine</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
