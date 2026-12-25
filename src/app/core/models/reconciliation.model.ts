export type ReconciliationStatus = 'pending' | 'reconciled' | 'ignored';

export interface Reconciliation {
  id: number;
  itemDate: string; // YYYY-MM-DD vindo do Java LocalDate
  description: string;
  amount: number;
  categoryHint?: string | null;
  status: ReconciliationStatus;
  transactionId?: number | null;
}
