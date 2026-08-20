import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { CreditScoreResult } from '../types';
import { BarChart3, TrendingUp, PieChart as PieIcon } from 'lucide-react';

interface ChartsSectionProps {
  scoreResult: CreditScoreResult;
}

export const ChartsSection: React.FC<ChartsSectionProps> = ({ scoreResult }) => {
  const { dailyMetrics, summaryMetrics } = scoreResult;

  // Format daily data for Recharts
  const chartData = dailyMetrics.map((d, index) => ({
    day: `D${index + 1}`,
    date: d.date.substring(5), // MM-DD
    credits: d.credits,
    debits: d.debits,
    net: d.net,
    balance: d.closingBalance,
  }));

  const pieData = [
    { name: 'Incoming Sales (Credits)', value: summaryMetrics.totalCredits, color: '#10b981' },
    { name: 'Outgoing Expenses (Debits)', value: summaryMetrics.totalDebits, color: '#f97316' },
  ];

  const formatCurrency = (val: number) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Daily Cash Flow (Inflow vs Outflow) */}
        <div className="lg:col-span-2 bg-[#0F172A] border border-[#1E293B] rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <h4 className="font-semibold text-sm text-slate-100">Daily Cash Inflow vs. Outflow (30-Day View)</h4>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              Net: <strong className={summaryMetrics.netInflow >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                {summaryMetrics.netInflow >= 0 ? '+' : ''}₹{summaryMetrics.netInflow.toLocaleString('en-IN')}
              </strong>
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickFormatter={formatCurrency} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(value: any) => [`₹${Number(value || 0).toLocaleString('en-IN')}`, '']}
                  labelFormatter={(label) => `Day ${label}`}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="credits" name="Incoming Credits" fill="#10b981" radius={[3, 3, 0, 0]} />
                <Bar dataKey="debits" name="Outgoing Debits" fill="#f97316" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Credit / Debit Total Share */}
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2">
            <PieIcon className="w-4 h-4 text-emerald-400" />
            <h4 className="font-semibold text-sm text-slate-100">Revenue vs. Expense Split</h4>
          </div>

          <div className="h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={68}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#0F172A" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(value: any) => [`₹${Number(value || 0).toLocaleString('en-IN')}`, '']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#1E293B] text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                Total Credits
              </span>
              <span className="font-mono font-bold text-emerald-400">
                ₹{summaryMetrics.totalCredits.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                Total Debits
              </span>
              <span className="font-mono font-bold text-orange-400">
                ₹{summaryMetrics.totalDebits.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Chart 3: End-of-Day Balance Trajectory */}
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h4 className="font-semibold text-sm text-slate-100">End-of-Day Operating Balance Curve</h4>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            ADB: <strong className="text-slate-200">₹{summaryMetrics.averageDailyBalance.toLocaleString('en-IN')}</strong>
          </span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="balanceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="day" stroke="#64748b" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} tickFormatter={formatCurrency} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }}
                formatter={(value: any) => [`₹${Number(value || 0).toLocaleString('en-IN')}`, 'Operating Balance']}
                labelFormatter={(label) => `Day ${label}`}
              />
              <Area
                type="monotone"
                dataKey="balance"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#balanceGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
