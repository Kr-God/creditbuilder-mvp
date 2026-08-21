import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// In-memory registry for generated credit passports
const passportRegistry = new Map<string, any>();

// Seed default demo passports for instant lookup
const defaultPassport = {
  passportId: 'CB-2026-000001',
  issueDate: '2026-08-20',
  analysisPeriod: '2026-08-01 to 2026-08-30',
  merchant: {
    id: 'MER-JD-8821',
    businessName: 'JD Enterprises',
    ownerName: 'Jagdish Deshmukh',
    businessType: 'Retail & General Provisions',
    city: 'Pune',
    state: 'Maharashtra',
    gstOrUdyam: 'UDYAM-MH-26-0049182',
    accountNumberMasked: '•••• •••• •••• 4092',
    bankName: 'HDFC Bank - Commercial Branch',
    avatarInitials: 'JD',
  },
  scoreResult: {
    score: 785,
    weightedScore: 0.882,
    grade: 'A',
    riskCategory: 'Low Risk — Demo Classification',
    riskDescription: 'Strong, recurring cash flow with dependable daily receipts and healthy liquidity.',
    suggestedCreditLimit: 125000,
    summaryMetrics: {
      totalTransactions: 65,
      startDate: '2026-08-01',
      endDate: '2026-08-30',
      totalCredits: 78500,
      totalDebits: 44200,
      netInflow: 34300,
      averageDailyBalance: 36200,
      activeCreditDays: 30,
      totalDays: 30,
      bounceIncidents: 0,
      volatilityCV: 24.2,
    },
    factors: {
      activeIncomeDays: {
        rawMetricFormatted: '30 of 30 days (100%)',
        factorScore: 100,
        weight: 0.30,
        weightedContribution: 30,
        formulaDescription: '(Days with incoming credits / 30) × 100',
        status: 'excellent',
        explanation: 'Outstanding revenue frequency with sales on nearly every operational day.',
      },
      averageDailyBalance: {
        rawMetricFormatted: '₹36,200',
        factorScore: 100,
        weight: 0.25,
        weightedContribution: 25,
        formulaDescription: 'Mean end-of-day balance vs. ₹35,000 safety buffer benchmark',
        status: 'excellent',
        explanation: 'Strong liquidity reserve buffer to withstand operational fluctuations.',
      },
      totalNetInflow: {
        rawMetricFormatted: '+₹34,300',
        factorScore: 100,
        weight: 0.20,
        weightedContribution: 20,
        formulaDescription: 'Net Cash Inflow (Deposits − Withdrawals) normalized to target',
        status: 'excellent',
        explanation: 'Positive net monthly retention shows self-sustaining business health.',
      },
      incomeVolatility: {
        rawMetricFormatted: '24.2% Coefficient of Variation',
        factorScore: 75.8,
        weight: 0.15,
        weightedContribution: 11.4,
        formulaDescription: '100 − (StdDev of daily credits / Mean daily credit × 100)',
        status: 'excellent',
        explanation: 'Predictable day-over-day cash flow patterns with low sales dispersion.',
      },
      accountHealth: {
        rawMetricFormatted: '0 incidents (Clean)',
        factorScore: 100,
        weight: 0.10,
        weightedContribution: 10,
        formulaDescription: '100 − (25 × Bounce / Overdraft Incidents)',
        status: 'excellent',
        explanation: 'Zero bounce or negative overdraft incidents across the full period.',
      },
    },
  },
  verificationUrl: '/verify/CB-2026-000001',
  hashSignature: 'SHA256:7f8a91c4b2e3d5f6e7a8b9c0d1e2f3a4',
};

passportRegistry.set('CB-2026-000001', defaultPassport);

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'CreditBuilder Core API' });
});

// Save or register a Credit Passport
app.post('/api/passports', (req, res) => {
  try {
    const passport = req.body;
    if (!passport || !passport.passportId) {
      return res.status(400).json({ error: 'Invalid passport payload' });
    }
    passportRegistry.set(passport.passportId, passport);
    return res.json({ success: true, passportId: passport.passportId });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to save passport' });
  }
});

// Retrieve a Credit Passport for verification
app.get('/api/passports/:id', (req, res) => {
  const { id } = req.params;
  const passport = passportRegistry.get(id);
  if (!passport) {
    return res.status(404).json({ error: 'Credit Passport not found in demo registry', passportId: id });
  }
  return res.json(passport);
});

// AI Score Explanation API (Gemini API server-side integration)
app.post('/api/explain', async (req, res) => {
  try {
    const { merchantName, score, grade, riskCategory, factors, summaryMetrics } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Deterministic rule-based fallback if no Gemini API key configured
      return res.json({
        source: 'deterministic-rules',
        explanation: generateDeterministicExplanation({ merchantName, score, grade, factors, summaryMetrics }),
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = `You are a micro-merchant credit scoring analyst for "CreditBuilder".
Analyze the following deterministic 30-day cash-flow credit metrics calculated for "${merchantName || 'the merchant'}":
- CreditBuilder Demo Score: ${score} / 850 (Grade ${grade}, ${riskCategory})
- Active Income Days: ${factors?.activeIncomeDays?.rawMetricFormatted || 'N/A'} (Score: ${factors?.activeIncomeDays?.factorScore}/100, Weight: 30%)
- Average Daily Balance (ADB): ${factors?.averageDailyBalance?.rawMetricFormatted || 'N/A'} (Score: ${factors?.averageDailyBalance?.factorScore}/100, Weight: 25%)
- Total Net Inflow: ${factors?.totalNetInflow?.rawMetricFormatted || 'N/A'} (Score: ${factors?.totalNetInflow?.factorScore}/100, Weight: 20%)
- Income Volatility: ${factors?.incomeVolatility?.rawMetricFormatted || 'N/A'} (Score: ${factors?.incomeVolatility?.factorScore}/100, Weight: 15%)
- Account Health: ${factors?.accountHealth?.rawMetricFormatted || 'N/A'} (Score: ${factors?.accountHealth?.factorScore}/100, Weight: 10%)

Generate a concise, professional 2-to-3 sentence explanation ("Why this score?") explaining the primary positive drivers and any secondary drag factors based ONLY on these calculated numbers. Do NOT invent outside financial information. Keep the tone objective, clear, and encouraging.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You convert raw cash-flow scoring metrics into a concise, professional, human-readable credit explanation for micro-merchants.',
        temperature: 0.3,
      },
    });

    const explanation = response.text?.trim() || generateDeterministicExplanation({ merchantName, score, grade, factors, summaryMetrics });

    return res.json({
      source: 'gemini-3.7-flash',
      explanation,
    });
  } catch (err: any) {
    console.error('Gemini explanation error:', err);
    // Graceful fallback to deterministic explanation
    const { merchantName, score, grade, factors, summaryMetrics } = req.body || {};
    return res.json({
      source: 'deterministic-rules',
      explanation: generateDeterministicExplanation({ merchantName, score, grade, factors, summaryMetrics }),
    });
  }
});

function generateDeterministicExplanation(data: any): string {
  const { merchantName = 'Your business', score = 700, grade = 'B', factors } = data;
  const f1 = factors?.activeIncomeDays?.factorScore ?? 80;
  const f2 = factors?.averageDailyBalance?.factorScore ?? 80;
  const f3 = factors?.totalNetInflow?.factorScore ?? 80;
  const f4 = factors?.incomeVolatility?.factorScore ?? 70;
  const f5 = factors?.accountHealth?.factorScore ?? 100;

  const strengths: string[] = [];
  const weaknesses: string[] = [];

  if (f1 >= 75) strengths.push('consistent daily sales receipts across the billing cycle');
  else weaknesses.push('intermittent active trading days');

  if (f2 >= 75) strengths.push('a strong average daily liquidity buffer');
  else if (f2 < 50) weaknesses.push('a lean working capital buffer');

  if (f3 >= 75) strengths.push('healthy net cash retention');
  else if (f3 < 50) weaknesses.push('compressed net operating margins');

  if (f4 >= 75) strengths.push('low day-to-day income volatility');
  else if (f4 < 50) weaknesses.push('fluctuating transaction volumes');

  if (f5 === 100) strengths.push('a clean account record with zero return/overdraft flags');
  else weaknesses.push('past bounce or returned transaction events');

  let strengthPhrase = strengths.slice(0, 2).join(' and ');
  let weaknessPhrase = weaknesses.length > 0 ? ` However, ${weaknesses.join(' and ')} modestly impacts the upper score potential.` : ' Account maintenance across all evaluated vectors remains robust.';

  return `The Grade ${grade} CreditBuilder Demo Score of ${score}/850 is primarily driven by ${strengthPhrase}.${weaknessPhrase}`;
}

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CreditBuilder server running on http://localhost:${PORT}`);
  });
}

startServer();
