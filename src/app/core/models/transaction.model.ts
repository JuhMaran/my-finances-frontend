export type TransactionType = 'income' | 'expense';
export type TransactionFilter = 'all' | TransactionType;

export interface Transaction {
  id: string;
  date: string;
  description: string;
  account: string;
  amount: number;
  type: TransactionType;
}
