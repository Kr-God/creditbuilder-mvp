import { Transaction, TransactionType } from '../types';

export interface ParseCsvResult {
  success: boolean;
  transactions: Transaction[];
  error?: string;
  rowCount: number;
  skippedCount: number;
  dateRange?: { start: string; end: string };
}

export function parseTransactionCsv(csvText: string): ParseCsvResult {
  if (!csvText || !csvText.trim()) {
    return { success: false, transactions: [], error: 'The provided CSV file is empty.', rowCount: 0, skippedCount: 0 };
  }

  const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) {
    return { success: false, transactions: [], error: 'CSV must contain at least a header row and one transaction row.', rowCount: 0, skippedCount: 0 };
  }

  // Parse header
  const headerTokens = parseCsvRow(lines[0]).map(h => h.toLowerCase().trim().replace(/['"]/g, ''));
  
  // Find column indices
  const dateIdx = headerTokens.findIndex(h => /date|txn.*date|timestamp|time/i.test(h));
  const descIdx = headerTokens.findIndex(h => /desc|narration|details|particulars|remark|memo/i.test(h));
  const typeIdx = headerTokens.findIndex(h => /type|cr.*dr|direction|dr.*cr/i.test(h));
  const amountIdx = headerTokens.findIndex(h => /amount|txn.*amt|value/i.test(h));
  const creditIdx = headerTokens.findIndex(h => /^credit|^cr$|deposit/i.test(h));
  const debitIdx = headerTokens.findIndex(h => /^debit|^dr$|withdrawal/i.test(h));
  const balanceIdx = headerTokens.findIndex(h => /balance|closing|running/i.test(h));
  const categoryIdx = headerTokens.findIndex(h => /cat|category|tag/i.test(h));

  if (dateIdx === -1) {
    return { success: false, transactions: [], error: 'Could not detect a "Date" column in CSV header.', rowCount: 0, skippedCount: 0 };
  }

  const transactions: Transaction[] = [];
  let skippedCount = 0;
  let runningBalance = 25000; // Starting baseline if no balance column

  for (let i = 1; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;

    const cols = parseCsvRow(rawLine);
    if (cols.length < 2) {
      skippedCount++;
      continue;
    }

    const rawDate = cols[dateIdx]?.trim();
    const date = normalizeDate(rawDate);
    if (!date) {
      skippedCount++;
      continue;
    }

    const description = descIdx !== -1 ? cols[descIdx]?.trim() : 'Transaction';
    
    // Determine amount and type
    let type: TransactionType = 'credit';
    let amount = 0;

    if (creditIdx !== -1 && debitIdx !== -1) {
      const crVal = parseMoney(cols[creditIdx]);
      const drVal = parseMoney(cols[debitIdx]);
      if (crVal > 0) {
        type = 'credit';
        amount = crVal;
      } else if (drVal > 0) {
        type = 'debit';
        amount = drVal;
      }
    } else if (amountIdx !== -1) {
      amount = parseMoney(cols[amountIdx]);
      if (typeIdx !== -1) {
        const rawType = cols[typeIdx]?.trim().toLowerCase();
        if (/dr|debit|withdrawal|out|expense/i.test(rawType)) {
          type = 'debit';
        } else {
          type = 'credit';
        }
      } else {
        // If negative amount
        if (amount < 0) {
          type = 'debit';
          amount = Math.abs(amount);
        } else {
          type = 'credit';
        }
      }
    }

    if (amount <= 0) {
      skippedCount++;
      continue;
    }

    // Determine balance
    let balance = runningBalance;
    if (balanceIdx !== -1 && cols[balanceIdx]) {
      const parsedBal = parseMoney(cols[balanceIdx]);
      if (!isNaN(parsedBal)) {
        balance = parsedBal;
        runningBalance = balance;
      }
    } else {
      if (type === 'credit') {
        runningBalance += amount;
      } else {
        runningBalance -= amount;
      }
      balance = runningBalance;
    }

    const category = categoryIdx !== -1 ? cols[categoryIdx]?.trim() : undefined;
    const isBounce = /bounce|insufficient|ecs return|penalty|overdraft fee|dishonour/i.test(description);

    transactions.push({
      id: `TXN-IMP-${String(transactions.length + 1).padStart(4, '0')}`,
      date,
      description,
      type,
      amount,
      balance,
      category: category || (type === 'credit' ? 'Sales Revenue' : 'Operational Debit'),
      isBounceOrOverdraft: isBounce,
    });
  }

  if (transactions.length === 0) {
    return {
      success: false,
      transactions: [],
      error: 'No valid transaction records could be parsed. Check column formats.',
      rowCount: lines.length - 1,
      skippedCount,
    };
  }

  // Sort chronological
  transactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return {
    success: true,
    transactions,
    rowCount: transactions.length,
    skippedCount,
    dateRange: {
      start: transactions[0].date,
      end: transactions[transactions.length - 1].date,
    },
  };
}

function parseCsvRow(row: string): string[] {
  const result: string[] = [];
  let insideQuotes = false;
  let entry = '';

  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (char === '"' || char === "'") {
      insideQuotes = !insideQuotes;
    } else if (char === ',' && !insideQuotes) {
      result.push(entry.trim());
      entry = '';
    } else {
      entry += char;
    }
  }
  result.push(entry.trim());
  return result;
}

function parseMoney(val?: string): number {
  if (!val) return 0;
  const cleaned = val.replace(/[^0-9.-]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

function normalizeDate(raw?: string): string | null {
  if (!raw) return null;
  const clean = raw.trim().replace(/['"]/g, '');
  
  // Try direct ISO
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;

  // DD/MM/YYYY or DD-MM-YYYY
  const ddmmyyyy = clean.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (ddmmyyyy) {
    const d = ddmmyyyy[1].padStart(2, '0');
    const m = ddmmyyyy[2].padStart(2, '0');
    const y = ddmmyyyy[3];
    return `${y}-${m}-${d}`;
  }

  // MM/DD/YYYY
  const parsed = new Date(clean);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0];
  }

  return null;
}

export function generateCsvTemplate(): string {
  return `Date,Description,Type,Amount,Balance,Category
2026-08-01,UPI QR Daily Customer Receipts,Credit,2450.00,32450.00,Sales Receipt
2026-08-02,UPI QR Daily Customer Receipts,Credit,1890.00,34340.00,Sales Receipt
2026-08-03,Wholesale Inventory Supplies,Debit,6500.00,27840.00,Inventory
2026-08-04,POS Card Machine Settlement,Credit,3200.00,31040.00,Card Sales
2026-08-05,Commercial Electricity Utility,Debit,1850.00,29190.00,Utilities
2026-08-06,UPI QR Daily Customer Receipts,Credit,2100.00,31290.00,Sales Receipt
2026-08-07,Shop Monthly Rent Payment,Debit,8000.00,23290.00,Rent
2026-08-08,UPI QR Daily Customer Receipts,Credit,2750.00,26040.00,Sales Receipt
2026-08-09,Wholesale Inventory Reorder,Debit,4500.00,21540.00,Inventory
2026-08-10,UPI QR Daily Customer Receipts,Credit,3400.00,24940.00,Sales Receipt`;
}
