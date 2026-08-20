export type TransactionType = 'credit' | 'debit';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  type: TransactionType;
  amount: number;
  balance: number;
  category?: string;
  isBounceOrOverdraft?: boolean;
}

export interface MerchantProfile {
  id: string;
  businessName: string;
  ownerName: string;
  businessType: string;
  city: string;
  state: string;
  gstOrUdyam?: string;
  accountNumberMasked: string;
  bankName: string;
  avatarInitials: string;
}

export interface FactorBreakdown {
  rawMetricValue: number;
  rawMetricFormatted: string;
  factorScore: number; // 0 to 100
  weight: number; // e.g. 0.30
  weightedContribution: number; // factorScore * weight
  formulaDescription: string;
  status: 'excellent' | 'good' | 'fair' | 'poor';
  explanation: string;
}

export interface ScoringFactors {
  activeIncomeDays: FactorBreakdown;
  averageDailyBalance: FactorBreakdown;
  totalNetInflow: FactorBreakdown;
  incomeVolatility: FactorBreakdown;
  accountHealth: FactorBreakdown;
}

export type RiskGrade = 'A' | 'B' | 'C' | 'D' | 'E';

export interface CreditScoreResult {
  score: number; // 300 to 850
  weightedScore: number; // 0 to 1
  grade: RiskGrade;
  riskCategory: string;
  riskDescription: string;
  factors: ScoringFactors;
  summaryMetrics: {
    totalTransactions: number;
    startDate: string;
    endDate: string;
    totalCredits: number;
    totalDebits: number;
    netInflow: number;
    averageDailyBalance: number;
    activeCreditDays: number;
    totalDays: number;
    bounceIncidents: number;
    volatilityCV: number; // Coefficient of variation percentage
  };
  dailyMetrics: {
    date: string;
    credits: number;
    debits: number;
    net: number;
    closingBalance: number;
  }[];
  suggestedCreditLimit: number;
}

export interface CreditPassport {
  passportId: string;
  issueDate: string;
  analysisPeriod: string;
  merchant: MerchantProfile;
  scoreResult: CreditScoreResult;
  verificationUrl: string;
  hashSignature: string;
}
