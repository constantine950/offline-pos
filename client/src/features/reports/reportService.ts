import type { PaymentMethod, Sale } from "../../types";

export function startOfToday(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export interface CashierTotal {
  name: string;
  count: number;
  totalKobo: number;
}

export interface Summary {
  count: number;
  totalKobo: number;
  byMethod: Record<PaymentMethod, number>;
  byCashier: CashierTotal[];
}

export const NO_CASHIER = "Not recorded";

export function summarize(sales: Sale[]): Summary {
  const byMethod: Record<PaymentMethod, number> = {
    cash: 0,
    transfer: 0,
    pos: 0,
  };
  const cashiers = new Map<string, CashierTotal>();
  let totalKobo = 0;

  for (const s of sales) {
    totalKobo += s.totalKobo;
    byMethod[s.paymentMethod] += s.totalKobo;

    const name = s.cashierName ?? NO_CASHIER;
    const row = cashiers.get(name) ?? { name, count: 0, totalKobo: 0 };
    row.count++;
    row.totalKobo += s.totalKobo;
    cashiers.set(name, row);
  }

  return {
    count: sales.length,
    totalKobo,
    byMethod,
    byCashier: [...cashiers.values()].sort((a, b) => b.totalKobo - a.totalKobo),
  };
}

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: "Cash",
  transfer: "Transfer",
  pos: "POS",
};
