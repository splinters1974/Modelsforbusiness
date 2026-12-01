/**
 * Twelve-month cash flow forecast.
 *
 * - Sales are entered net of VAT. If VAT registered, customers pay sales + VAT.
 * - Customers pay after `debtorDays` (rounded to whole months: 30 days = 1 month).
 * - Opening debtors are collected evenly over the debtor period.
 * - Cost of sales is a % of sales, paid after `creditorDays` (whole months).
 * - Overheads are paid in the month incurred. Overheads are treated as
 *   VAT-free (wages, rent etc. are mostly outside VAT); purchases and capex carry VAT.
 * - VAT is settled quarterly, the month after each quarter ends (HMRC's due
 *   date is one month and seven days after quarter end). A net reclaim is received.
 * - Corporation tax and loan movements are not modelled.
 */

export interface CashflowInput {
  openingCash: number;
  openingDebtors: number;
  sales: number[]; // 12 months, net of VAT
  costOfSalesRate: number;
  overheads: number[]; // 12 months
  capex: number[]; // 12 months, net of VAT
  debtorDays: number;
  creditorDays: number;
  vatRegistered: boolean;
  vatRate: number;
  minimumBalance: number;
}

export interface Scenario {
  label: string;
  salesChange: number; // ratio
  debtorDaysChange: number;
}

export function cashflowCalc(i: CashflowInput) {
  const v = i.vatRegistered ? i.vatRate : 0;
  const dLag = Math.max(0, Math.round(i.debtorDays / 30));
  const cLag = Math.max(0, Math.round(i.creditorDays / 30));
  const purchases = i.sales.map((s) => s * i.costOfSalesRate);

  let balance = i.openingCash;
  let vatAccrued = 0; // VAT position for the quarter in progress
  let vatDue = 0; // previous quarter's VAT, payable next month
  const months = i.sales.map((_, m) => {
    let receipts = m - dLag >= 0 ? i.sales[m - dLag] * (1 + v) : 0;
    if (dLag > 0 && m < dLag) receipts += i.openingDebtors / dLag;
    if (dLag === 0 && m === 0) receipts += i.openingDebtors;
    const supplierPayments = m - cLag >= 0 ? purchases[m - cLag] * (1 + v) : 0;
    const overheads = i.overheads[m] ?? 0;
    const capex = (i.capex[m] ?? 0) * (1 + v);

    // Settle last quarter's VAT in the first month of the new quarter.
    const vatPayment = m % 3 === 0 ? vatDue : 0;
    if (m % 3 === 0) vatDue = 0;
    // VAT accrues on the invoice date, not on payment.
    vatAccrued += (i.sales[m] - purchases[m] - (i.capex[m] ?? 0)) * v;
    if (m % 3 === 2) {
      vatDue = vatAccrued;
      vatAccrued = 0;
    }

    const opening = balance;
    const out = supplierPayments + overheads + capex + vatPayment;
    balance = opening + receipts - out;
    return { month: m, opening, receipts, supplierPayments, overheads, capex, vat: vatPayment, net: receipts - out, closing: balance };
  });

  const lowest = months.reduce((lo, x) => (x.closing < lo.closing ? x : lo), months[0]);
  return {
    months,
    closing: balance,
    /** VAT for the final quarter, payable after the forecast window. */
    vatOutstanding: vatDue,
    lowest: lowest.closing,
    lowestMonth: lowest.month,
    monthsBelowZero: months.filter((x) => x.closing < 0).length,
    monthsBelowMinimum: months.filter((x) => x.closing < i.minimumBalance).length,
    fundingNeed: Math.max(0, i.minimumBalance - lowest.closing),
  };
}

export function runScenario(i: CashflowInput, s: Scenario) {
  return cashflowCalc({ ...i, sales: i.sales.map((x) => x * (1 + s.salesChange)), debtorDays: Math.max(0, i.debtorDays + s.debtorDaysChange) });
}
