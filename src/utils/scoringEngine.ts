import { Transaction, CreditScoreResult, ScoringFactors, RiskGrade, FactorBreakdown } from '../types';

export function calculateCreditScore(transactions: Transaction[]): CreditScoreResult {
  if (!transactions || transactions.length === 0) {
    return getFallbackZeroResult();
  }

  // Sort transactions chronologically
  const sortedTxns = [...transactions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const startDate = sortedTxns[0].date;
  const endDate = sortedTxns[sortedTxns.length - 1].date;

  // Group transactions by calendar day
  const dailyMap: Record<string, { credits: number; debits: number; closingBalance: number; bounceCount: number }> = {};

  let runningBalance = sortedTxns[0].balance || 0;

  for (const txn of sortedTxns) {
    if (!dailyMap[txn.date]) {
      dailyMap[txn.date] = {
        credits: 0,
        debits: 0,
        closingBalance: txn.balance ?? runningBalance,
        bounceCount: 0,
      };
    }

    if (txn.type === 'credit') {
      dailyMap[txn.date].credits += txn.amount;
    } else {
      dailyMap[txn.date].debits += txn.amount;
    }

    // Check for bounce or overdraft flag or description
    const isBounce = txn.isBounceOrOverdraft || 
      /bounce|insufficient|ecs return|penalty|overdraft fee|dishonour/i.test(txn.description);
    if (isBounce) {
      dailyMap[txn.date].bounceCount += 1;
    }

    if (typeof txn.balance === 'number') {
      dailyMap[txn.date].closingBalance = txn.balance;
      runningBalance = txn.balance;
    }
  }

  const distinctDates = Object.keys(dailyMap).sort();
  const totalDays = Math.max(30, distinctDates.length);

  // Calculate daily aggregations
  const dailyMetrics = distinctDates.map(date => {
    const data = dailyMap[date];
    return {
      date,
      credits: data.credits,
      debits: data.debits,
      net: data.credits - data.debits,
      closingBalance: data.closingBalance,
    };
  });

  // 1. ACTIVE INCOME DAYS (30% weight)
  // Formula: (days with incoming credits / 30) * 100
  const daysWithCredit = distinctDates.filter(d => dailyMap[d].credits > 0).length;
  const activeDaysRatio = Math.min(1, daysWithCredit / 30);
  const activeIncomeDaysScore = Math.min(100, Math.max(0, Math.round(activeDaysRatio * 100 * 10) / 10));

  const f1: FactorBreakdown = {
    rawMetricValue: daysWithCredit,
    rawMetricFormatted: `${daysWithCredit} of 30 days (${Math.round((daysWithCredit / 30) * 100)}%)`,
    factorScore: activeIncomeDaysScore,
    weight: 0.30,
    weightedContribution: Math.round(activeIncomeDaysScore * 0.30 * 10) / 10,
    formulaDescription: '(Days with incoming credits / 30) × 100',
    status: activeIncomeDaysScore >= 80 ? 'excellent' : activeIncomeDaysScore >= 60 ? 'good' : activeIncomeDaysScore >= 40 ? 'fair' : 'poor',
    explanation: daysWithCredit >= 24
      ? 'Outstanding revenue frequency with sales on nearly every operational day.'
      : daysWithCredit >= 18
      ? 'Consistent sales pattern demonstrating regular customer transaction cadence.'
      : 'Intermittent income days indicate seasonal or irregular operational revenue.',
  };

  // 2. AVERAGE DAILY BALANCE (25% weight)
  // Formula: average/mean end-of-day balance compared against a demo safety-buffer target
  const sumBalances = distinctDates.reduce((acc, d) => acc + dailyMap[d].closingBalance, 0);
  const avgDailyBalance = distinctDates.length > 0 ? sumBalances / distinctDates.length : 0;
  
  // Benchmark target: ₹35,000 for a micro-merchant demo safety buffer
  const ADB_BENCHMARK_TARGET = 35000;
  const adbRatio = avgDailyBalance / ADB_BENCHMARK_TARGET;
  const adbScore = Math.min(100, Math.max(0, Math.round(Math.min(1, adbRatio) * 100 * 10) / 10));

  const f2: FactorBreakdown = {
    rawMetricValue: Math.round(avgDailyBalance),
    rawMetricFormatted: `₹${Math.round(avgDailyBalance).toLocaleString('en-IN')}`,
    factorScore: adbScore,
    weight: 0.25,
    weightedContribution: Math.round(adbScore * 0.25 * 10) / 10,
    formulaDescription: 'Mean end-of-day balance vs. ₹35,000 safety buffer benchmark',
    status: adbScore >= 80 ? 'excellent' : adbScore >= 60 ? 'good' : adbScore >= 40 ? 'fair' : 'poor',
    explanation: avgDailyBalance >= ADB_BENCHMARK_TARGET * 0.8
      ? 'Strong liquidity reserve buffer to withstand operational fluctuations and supplier payments.'
      : avgDailyBalance >= ADB_BENCHMARK_TARGET * 0.4
      ? 'Moderate working capital buffer maintained throughout the billing cycle.'
      : 'Thin cash buffer reserves indicate vulnerable working capital during low-cycle periods.',
  };

  // 3. TOTAL NET INFLOW (20% weight)
  // Formula: (total deposits - total withdrawals) normalized against benchmark
  const totalCredits = sortedTxns.filter(t => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0);
  const totalDebits = sortedTxns.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0);
  const netInflow = totalCredits - totalDebits;

  // Benchmark net operating margin target: ₹30,000
  const NET_INFLOW_TARGET = 30000;
  let netInflowScore = 0;
  if (netInflow > 0) {
    // 40 base score + up to 60 based on reaching benchmark
    netInflowScore = Math.min(100, Math.round((40 + (Math.min(netInflow, NET_INFLOW_TARGET) / NET_INFLOW_TARGET) * 60) * 10) / 10);
  } else {
    // Negative net flow drops below 30
    const lossRatio = Math.min(1, Math.abs(netInflow) / NET_INFLOW_TARGET);
    netInflowScore = Math.max(0, Math.round((30 * (1 - lossRatio)) * 10) / 10);
  }

  const f3: FactorBreakdown = {
    rawMetricValue: netInflow,
    rawMetricFormatted: `${netInflow >= 0 ? '+' : ''}₹${Math.round(netInflow).toLocaleString('en-IN')}`,
    factorScore: netInflowScore,
    weight: 0.20,
    weightedContribution: Math.round(netInflowScore * 0.20 * 10) / 10,
    formulaDescription: 'Net Cash Inflow (Deposits − Withdrawals) normalized to target',
    status: netInflowScore >= 75 ? 'excellent' : netInflowScore >= 55 ? 'good' : netInflowScore >= 35 ? 'fair' : 'poor',
    explanation: netInflow > 0
      ? `Positive net monthly retention of ₹${Math.round(netInflow).toLocaleString('en-IN')} shows self-sustaining profitability.`
      : 'Negative net flow indicates operational cash burn during this observation window.',
  };

  // 4. INCOME VOLATILITY (15% weight)
  // Formula: 100 - (standard deviation of daily incoming income / mean daily incoming income * 100)
  const dailyCreditsArray = distinctDates.map(d => dailyMap[d].credits);
  const meanCredit = dailyCreditsArray.reduce((a, b) => a + b, 0) / (dailyCreditsArray.length || 1);
  
  let cvPercentage = 0;
  let volatilityScore = 50;

  if (meanCredit > 0) {
    const variance = dailyCreditsArray.reduce((acc, val) => acc + Math.pow(val - meanCredit, 2), 0) / dailyCreditsArray.length;
    const stdDev = Math.sqrt(variance);
    cvPercentage = (stdDev / meanCredit) * 100;

    // Formula: 100 - CV% (bounded between 0 and 100)
    // Note: CV of 40% gives score 60, CV of 20% gives score 80
    volatilityScore = Math.min(100, Math.max(0, Math.round((100 - cvPercentage) * 10) / 10));
  } else {
    volatilityScore = 0;
    cvPercentage = 100;
  }

  const f4: FactorBreakdown = {
    rawMetricValue: Math.round(cvPercentage * 10) / 10,
    rawMetricFormatted: `${Math.round(cvPercentage * 10) / 10}% Coefficient of Variation`,
    factorScore: volatilityScore,
    weight: 0.15,
    weightedContribution: Math.round(volatilityScore * 0.15 * 10) / 10,
    formulaDescription: '100 − (StdDev of daily credits / Mean daily credit × 100)',
    status: volatilityScore >= 75 ? 'excellent' : volatilityScore >= 55 ? 'good' : volatilityScore >= 35 ? 'fair' : 'poor',
    explanation: volatilityScore >= 70
      ? 'Predictable day-over-day cash flow patterns with low sales dispersion.'
      : volatilityScore >= 45
      ? 'Moderate fluctuations corresponding to typical weekly business cycles.'
      : 'High day-to-day income variance with sporadic sales peaks and troughs.',
  };

  // 5. ACCOUNT HEALTH (10% weight)
  // Formula: 100 - (25 * bounce/overdraft incidents)
  const totalBounces = sortedTxns.filter(t => 
    t.isBounceOrOverdraft || /bounce|insufficient|ecs return|penalty|overdraft fee|dishonour/i.test(t.description)
  ).length;

  const accountHealthScore = Math.min(100, Math.max(0, 100 - (25 * totalBounces)));

  const f5: FactorBreakdown = {
    rawMetricValue: totalBounces,
    rawMetricFormatted: totalBounces === 0 ? '0 incidents (Clean)' : `${totalBounces} return/overdraft event${totalBounces > 1 ? 's' : ''}`,
    factorScore: accountHealthScore,
    weight: 0.10,
    weightedContribution: Math.round(accountHealthScore * 0.10 * 10) / 10,
    formulaDescription: '100 − (25 × Bounce / Overdraft Incidents)',
    status: accountHealthScore === 100 ? 'excellent' : accountHealthScore >= 75 ? 'good' : accountHealthScore >= 50 ? 'fair' : 'poor',
    explanation: totalBounces === 0
      ? 'Zero bounce or negative overdraft incidents across the full 30-day period.'
      : `${totalBounces} non-sufficient fund or return flags identified, reducing health weighting.`,
  };

  const factors: ScoringFactors = {
    activeIncomeDays: f1,
    averageDailyBalance: f2,
    totalNetInflow: f3,
    incomeVolatility: f4,
    accountHealth: f5,
  };

  // Calculate composite weighted score (0.00 to 1.00)
  const weightedSum = (
    f1.factorScore * f1.weight +
    f2.factorScore * f2.weight +
    f3.factorScore * f3.weight +
    f4.factorScore * f4.weight +
    f5.factorScore * f5.weight
  );
  const weightedScore = Math.min(1, Math.max(0, weightedSum / 100));

  // Final CreditBuilder Score: 300 + (550 * Weighted Score)
  const rawFinalScore = 300 + (550 * weightedScore);
  const score = Math.min(850, Math.max(300, Math.round(rawFinalScore)));

  // Determine Grade and Risk category
  let grade: RiskGrade = 'E';
  let riskCategory = 'Very High Risk — Demo Classification';
  let riskDescription = 'High risk profile with irregular cash flows or thin liquidity buffers.';

  if (score >= 750) {
    grade = 'A';
    riskCategory = 'Low Risk — Demo Classification';
    riskDescription = 'Strong, recurring cash flow with dependable daily receipts and healthy liquidity.';
  } else if (score >= 650) {
    grade = 'B';
    riskCategory = 'Moderate Risk — Demo Classification';
    riskDescription = 'Stable revenue volume with moderate volatility and reliable underlying operations.';
  } else if (score >= 550) {
    grade = 'C';
    riskCategory = 'Elevated Risk — Demo Classification';
    riskDescription = 'Mixed cash flow patterns with notable variance or modest liquidity reserves.';
  } else if (score >= 450) {
    grade = 'D';
    riskCategory = 'High Risk — Demo Classification';
    riskDescription = 'Irregular transaction cadence with low retention or past overdraft instances.';
  }

  // Calculate Suggested Demo Credit Limit
  // Illustrative amount calculated from score, ADB and net inflow
  const baseWorkingCap = (avgDailyBalance * 1.2) + (Math.max(0, netInflow) * 0.8);
  const scoreMultiplier = Math.max(0.2, (score - 300) / 550);
  const rawLimit = baseWorkingCap * scoreMultiplier;
  const suggestedCreditLimit = Math.max(10000, Math.round(rawLimit / 1000) * 1000);

  return {
    score,
    weightedScore: Math.round(weightedScore * 1000) / 1000,
    grade,
    riskCategory,
    riskDescription,
    factors,
    summaryMetrics: {
      totalTransactions: sortedTxns.length,
      startDate,
      endDate,
      totalCredits,
      totalDebits,
      netInflow,
      averageDailyBalance: Math.round(avgDailyBalance),
      activeCreditDays: daysWithCredit,
      totalDays,
      bounceIncidents: totalBounces,
      volatilityCV: Math.round(cvPercentage * 10) / 10,
    },
    dailyMetrics,
    suggestedCreditLimit,
  };
}

function getFallbackZeroResult(): CreditScoreResult {
  const dummyFactor: FactorBreakdown = {
    rawMetricValue: 0,
    rawMetricFormatted: '0',
    factorScore: 0,
    weight: 0.2,
    weightedContribution: 0,
    formulaDescription: 'N/A',
    status: 'poor',
    explanation: 'No transaction data available.',
  };

  return {
    score: 300,
    weightedScore: 0,
    grade: 'E',
    riskCategory: 'Very High Risk — Demo Classification',
    riskDescription: 'Insufficient transaction data to establish a credit profile.',
    factors: {
      activeIncomeDays: { ...dummyFactor, weight: 0.30 },
      averageDailyBalance: { ...dummyFactor, weight: 0.25 },
      totalNetInflow: { ...dummyFactor, weight: 0.20 },
      incomeVolatility: { ...dummyFactor, weight: 0.15 },
      accountHealth: { ...dummyFactor, weight: 0.10 },
    },
    summaryMetrics: {
      totalTransactions: 0,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      totalCredits: 0,
      totalDebits: 0,
      netInflow: 0,
      averageDailyBalance: 0,
      activeCreditDays: 0,
      totalDays: 30,
      bounceIncidents: 0,
      volatilityCV: 100,
    },
    dailyMetrics: [],
    suggestedCreditLimit: 0,
  };
}
