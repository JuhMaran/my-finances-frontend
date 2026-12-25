export type TransactionType = 'income' | 'expense';
export type TransactionFilter = 'all' | TransactionType;

export interface Transaction {
  id: number;
  transactionDate: string; // YYYY-MM-DD vindo do Java LocalDate
  description: string;
  accountId: number;
  accountName: string;
  amount: number;
  type: TransactionType;
}

export interface TransactionRequest {
  transactionDate: string; // YYYY-MM-DD
  description: string;
  accountId: number;
  amount: number;
  type: TransactionType;
}
