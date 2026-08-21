# CreditBuilder

## Alternative Cash-Flow Credit Scoring & Credit Passport for Micro-Merchants

CreditBuilder is a student-built Minimum Viable Product (MVP) exploring how 30-day transaction cadence and cash-flow behavior can be used to construct an alternative, transparent credit profile for micro-merchants.

---

### Problem

Micro-merchants and small informal vendors often process consistent daily business cash flows through digital payments (such as UPI QR settlements and POS transactions). However, because they frequently lack audited balance sheets, extensive collateral, or traditional formal bureau histories (like CIBIL or Experian scores), they face significant barriers when attempting to access formal working capital credit.

---

### Solution

CreditBuilder bridges this information gap through an automated, explainable cash-flow underwriting flow:

```
Transaction Data (CSV / UPI / Demo)
              ↓
  30-Day Cash-Flow Analysis
              ↓
Transparent Five-Factor Demo Score
              ↓
    Digital Credit Passport
              ↓
   QR-Based Online Verification
```

---

### Core Features

- **30-Day Transaction Analysis**: Ingests, parses, and audits daily transaction records, categorizing deposits, operational debits, and balance trends.
- **Five-Factor Deterministic Scoring Engine**: Evaluates cash-flow stability using clear, reproducible mathematical formulas without opaque scoring logic.
- **Cash-Flow Visualizations**: Interactive data charts detailing daily balance trajectories, cumulative net inflow vs. outflow, weekday revenue distribution, and transaction category splits.
- **AI-Generated Metric Explanations**: Server-side plain-language explanations providing structured insights into score drivers and financial health metrics.
- **Digital Credit Passport**: Formatted underwriting certificate containing the CreditBuilder Demo Score, risk grade, cash-flow summary, and factor matrix with PDF export capabilities.
- **QR-Based Passport Verification**: Embedded QR codes linking directly to a verification route to confirm document integrity.
- **Lender & Evaluator Verification Portal**: Interactive verification system allowing third-party evaluators to look up and validate passport credentials.

---

### Scoring Model

The scoring engine evaluates micro-merchant cash flow across five weighted behavioral dimensions:

| Factor | Weight | Evaluation Objective |
| :--- | :---: | :--- |
| **Active Income Days** | **30%** | Measures consistency and frequency of business activity across the 30-day window. |
| **Average Daily Balance** | **25%** | Evaluates baseline operating liquidity buffer available to service working capital. |
| **Total Net Inflow** | **20%** | Measures period capital retention (Total Credits − Total Debits). |
| **Income Volatility** | **15%** | Assesses cash-flow predictability using standard deviation and coefficient of variation. |
| **Account Health** | **10%** | Tracks negative balance days, overdraft incidents, and cheque/mandate return penalties. |

#### Score Calculation

The overall demo score maps the weighted composite score ($0 \text{ to } 100$) onto a standard $300 \text{–} 850$ credit scale:

$$\text{CreditBuilder Score} = 300 + (550 \times \text{Weighted Score})$$

> **Note**: This is an educational prototype scoring model designed to illustrate alternative cash-flow evaluation concepts. It is **NOT** an official credit score, credit bureau report, or binding lending standard.

---

### Technology

CreditBuilder is implemented using the following technologies and libraries:

- **Frontend & UI**:
  - [React 19](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
  - [Vite](https://vitejs.dev/) (Build tool and development environment)
  - [Tailwind CSS v4](https://tailwindcss.com/) (Utility-first styling)
  - [Recharts](https://recharts.org/) (Financial data charts and visual analytics)
  - [Motion](https://motion.dev/) (UI transitions and layout animations)
  - [Lucide React](https://lucide.dev/) (Interface iconography)
  - [qrcode.react](https://github.com/zpao/qrcode.react) (Deterministic QR code generation)
  - [jsPDF](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/) (Client-side Credit Passport PDF export)
- **Backend & Server**:
  - [Express](https://expressjs.com/) (Node.js backend server)
  - [@google/genai](https://www.npmjs.com/package/@google/genai) (Server-side Gemini API integration for financial narrative summaries)
  - [tsx](https://github.com/privatenumber/tsx) & [esbuild](https://esbuild.github.io/) (TypeScript execution and bundling)

---

### Project Structure

```
.
├── server.ts                  # Express backend proxying AI analysis requests via @google/genai
├── src/
│   ├── components/            # UI components
│   │   ├── ChartsSection.tsx       # Recharts data visualizers (Daily balance, net cash flow, etc.)
│   │   ├── CreditPassportCard.tsx  # Digital Credit Passport certificate with PDF export & QR code
│   │   ├── ExplanationCard.tsx     # Plain-language AI summary and rule-based insights
│   │   ├── FactorCard.tsx          # Five-factor score cards with collapsible formula calculations
│   │   ├── ScoreGauge.tsx          # Circular SVG score gauge visualization (300-850 scale)
│   │   ├── Navbar.tsx              # Top application navigation bar
│   │   └── Footer.tsx              # Application footer with prototype disclaimers
│   ├── data/
│   │   └── sampleDatasets.ts       # 30-day transaction presets for demo micro-merchants
│   ├── utils/
│   │   ├── scoringEngine.ts        # 100% deterministic 5-factor mathematical scoring engine
│   │   └── csvParser.ts            # CSV statement ingestion and transaction validation parser
│   ├── views/                 # Core application views
│   │   ├── LandingView.tsx         # Product overview, value proposition, and quick-start links
│   │   ├── DataInputView.tsx       # Data entry (CSV statement upload, presets, manual table entry)
│   │   ├── DashboardView.tsx       # Primary underwriting dashboard with KPIs and analytics
│   │   ├── AnalysisView.tsx        # In-depth factor breakdowns and formula inspector
│   │   ├── PassportView.tsx        # Standalone Credit Passport document and export interface
│   │   ├── VerifyView.tsx          # Lender passport lookup and QR verification portal
│   │   └── AboutView.tsx           # Scoring methodology, formulas, and builder information
│   ├── types.ts               # Shared TypeScript interfaces (Merchant, Transaction, Score, Passport)
│   ├── App.tsx                # Main view router and global application state manager
│   ├── main.tsx               # Client entry point
│   └── index.css              # Global Tailwind CSS entry
├── package.json               # Project dependencies and build scripts
└── vite.config.ts             # Vite build and plugin configuration
```

---

### Builder

CreditBuilder was developed by:

- **Krish Goud** ([LinkedIn](https://www.linkedin.com/in/krishgoud/) · [GitHub](https://github.com/Kr-God))

---

### Origin

CreditBuilder originated as a concept developed for the **Inceptia Hackathon** and was subsequently extended into a functional MVP by Krish Goud.

---

### Disclaimer

CreditBuilder is a student-built educational and demonstration prototype. It does not provide financial advice, loan approvals, credit bureau reporting, KYC verification, or access to real banking accounts. All calculations and metrics reflect simulated or user-provided 30-day transaction data.
