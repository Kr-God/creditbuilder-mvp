import { MerchantProfile, Transaction } from '../types';

export interface SampleDataset {
  id: string;
  name: string;
  badge: string;
  description: string;
  merchant: MerchantProfile;
  transactions: Transaction[];
}

export const SAMPLE_MERCHANTS: SampleDataset[] = [
  {
    id: 'jd-enterprises',
    name: 'JD Enterprises (Strong Profile)',
    badge: 'Grade A — Low Risk',
    description: 'High-frequency retail general store with steady daily UPI receipts, healthy liquidity buffers, and 0 bounces.',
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
    transactions: generateJdTransactions(),
  },
  {
    id: 'sharma-sweets',
    name: 'Sharma Sweets & Bakery (Moderate Profile)',
    badge: 'Grade B — Moderate Risk',
    description: 'Confectionery store with weekend surges, healthy net inflow, and typical cyclical variation.',
    merchant: {
      id: 'MER-SS-3104',
      businessName: 'Sharma Sweets & Bakery',
      ownerName: 'Rajesh Sharma',
      businessType: 'Food & Confectionery',
      city: 'Varanasi',
      state: 'Uttar Pradesh',
      gstOrUdyam: 'UDYAM-UP-70-0012948',
      accountNumberMasked: '•••• •••• •••• 8114',
      bankName: 'State Bank of India',
      avatarInitials: 'SS',
    },
    transactions: generateSharmaTransactions(),
  },
  {
    id: 'apex-hardware',
    name: 'Apex Hardware & Electricals (Weak / Unstable)',
    badge: 'Grade D — Elevated Risk',
    description: 'Building materials merchant with sporadic lump-sum deposits, thin average liquidity, and 1 bounce penalty.',
    merchant: {
      id: 'MER-AH-9902',
      businessName: 'Apex Hardware & Electricals',
      ownerName: 'Manoj Verma',
      businessType: 'Building Materials & Hardware',
      city: 'Indore',
      state: 'Madhya Pradesh',
      gstOrUdyam: 'UDYAM-MP-12-0094103',
      accountNumberMasked: '•••• •••• •••• 1920',
      bankName: 'ICICI Bank - SME Banking',
      avatarInitials: 'AH',
    },
    transactions: generateApexTransactions(),
  },
];

// Helper to generate JD Enterprises transactions (28 active days, ~780-795 score)
function generateJdTransactions(): Transaction[] {
  const txns: Transaction[] = [];
  let balance = 28500;
  let idCounter = 1;
  const baseDate = new Date('2026-08-01');

  for (let day = 1; day <= 30; day++) {
    const dateStr = new Date(baseDate.getTime() + (day - 1) * 86400000).toISOString().split('T')[0];
    const dayOfWeek = new Date(dateStr).getDay(); // 0 is Sunday

    // Active on 28 of 30 days (store closed on day 9 and 23 for stocktaking)
    if (day !== 9 && day !== 23) {
      const upiSales = 1650 + (day % 4) * 220 + (dayOfWeek === 0 || dayOfWeek === 6 ? 950 : 200);
      balance += upiSales;
      txns.push({
        id: `TXN-JD-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'UPI/BharatPe Daily Settlement - QR Sales',
        type: 'credit',
        amount: upiSales,
        balance,
        category: 'Sales Receipt',
      });
    }

    // POS Card settlement every 3rd day
    if (day % 3 === 0 && day !== 9 && day !== 23) {
      const posSales = 1200 + (day % 5) * 180;
      balance += posSales;
      txns.push({
        id: `TXN-JD-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'PineLabs POS Merchant Settlement',
        type: 'credit',
        amount: posSales,
        balance,
        category: 'Card Sales',
      });
    }

    // Weekly Supplier wholesale payouts
    if (day === 5 || day === 12 || day === 19 || day === 26) {
      const vendorDebit = 5800 + (day * 40);
      balance -= vendorDebit;
      txns.push({
        id: `TXN-JD-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'NEFT/Metro Cash & Carry Wholesale Supply',
        type: 'debit',
        amount: vendorDebit,
        balance,
        category: 'Inventory',
      });
    }

    // Monthly Rent & Utility
    if (day === 7) {
      balance -= 7500;
      txns.push({
        id: `TXN-JD-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'IMPS/Commercial Shop Rent Payment',
        type: 'debit',
        amount: 7500,
        balance,
        category: 'Rent',
      });
    }

    if (day === 14) {
      balance -= 2100;
      txns.push({
        id: `TXN-JD-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'MSEDCL Commercial Electricity Bill',
        type: 'debit',
        amount: 2100,
        balance,
        category: 'Utilities',
      });
    }

    // Small daily operational expenses
    if (day % 4 === 0) {
      const miscDebit = 320 + (day % 3) * 40;
      balance -= miscDebit;
      txns.push({
        id: `TXN-JD-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'UPI/Local Packaging Supplies',
        type: 'debit',
        amount: miscDebit,
        balance,
        category: 'Operations',
      });
    }
  }

  return txns;
}

// Helper for Sharma Sweets (Moderate profile, 22 active days, ~670-690 score)
function generateSharmaTransactions(): Transaction[] {
  const txns: Transaction[] = [];
  let balance = 21000;
  let idCounter = 1;
  const baseDate = new Date('2026-08-01');

  for (let day = 1; day <= 30; day++) {
    const dateStr = new Date(baseDate.getTime() + (day - 1) * 86400000).toISOString().split('T')[0];
    const isWeekend = day % 7 === 0 || day % 7 === 6;

    // Confectionery sales active on ~22 of 30 days
    if (day % 4 !== 0) {
      const sales = isWeekend ? 4200 + (day % 3) * 500 : 1500 + (day % 5) * 180;
      balance += sales;
      txns.push({
        id: `TXN-SS-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'Paytm Soundbox QR Receipts',
        type: 'credit',
        amount: sales,
        balance,
        category: 'Sales Receipt',
      });
    }

    // Occasional bulk catering advance
    if (day === 10 || day === 24) {
      const bulkAdvance = 8000;
      balance += bulkAdvance;
      txns.push({
        id: `TXN-SS-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'IMPS/Wedding Catering Order Advance',
        type: 'credit',
        amount: bulkAdvance,
        balance,
        category: 'Bulk Order',
      });
    }

    // Dairy & Raw Material debits
    if (day % 4 === 1) {
      const dairyDebit = 2600 + (day % 3) * 250;
      balance -= dairyDebit;
      txns.push({
        id: `TXN-SS-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'UPI/Amul Dairy Fresh Milk & Ghee Supply',
        type: 'debit',
        amount: dairyDebit,
        balance,
        category: 'Raw Materials',
      });
    }

    // Sugar & Flour Supplier
    if (day === 8 || day === 22) {
      balance -= 6800;
      txns.push({
        id: `TXN-SS-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'NEFT/Varanasi Agro Grain & Sugar Mills',
        type: 'debit',
        amount: 6800,
        balance,
        category: 'Raw Materials',
      });
    }
  }

  return txns;
}

// Helper for Apex Hardware (Weak/Unstable profile, 14 active days, 1 bounce, ~490-515 score)
function generateApexTransactions(): Transaction[] {
  const txns: Transaction[] = [];
  let balance = 11000;
  let idCounter = 1;
  const baseDate = new Date('2026-08-01');

  for (let day = 1; day <= 30; day++) {
    const dateStr = new Date(baseDate.getTime() + (day - 1) * 86400000).toISOString().split('T')[0];

    // Only active on 14 of 30 days (sporadic contractor deposits)
    if (day % 2 === 1 && day !== 15) {
      const deposit = day % 6 === 1 ? 12000 : 1800;
      balance += deposit;
      txns.push({
        id: `TXN-AH-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: day % 6 === 1 ? 'RTGS/Contractor Site Material Invoice' : 'UPI/Retail Hardware Sale',
        type: 'credit',
        amount: deposit,
        balance,
        category: 'Sales Receipt',
      });
    }

    // Heavy cement & steel debits
    if (day === 6 || day === 18) {
      const supplierDebit = 15000;
      balance -= supplierDebit;
      txns.push({
        id: `TXN-AH-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'NEFT/UltraTech Cement Authorized Dealer',
        type: 'debit',
        amount: supplierDebit,
        balance,
        category: 'Supplier Payment',
      });
    }

    // Shop rent
    if (day === 8) {
      balance -= 6000;
      txns.push({
        id: `TXN-AH-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'IMPS/Commercial Godown Rent',
        type: 'debit',
        amount: 6000,
        balance,
        category: 'Rent',
      });
    }

    // Overdraft / Bounce incident on Day 19 when balance dipped into negative
    if (day === 19) {
      balance -= 590;
      txns.push({
        id: `TXN-AH-${String(idCounter++).padStart(4, '0')}`,
        date: dateStr,
        description: 'ECS Return Penalty - Insufficient Funds Flag',
        type: 'debit',
        amount: 590,
        balance,
        isBounceOrOverdraft: true,
        category: 'Bank Charges',
      });
    }
  }

  return txns;
}
