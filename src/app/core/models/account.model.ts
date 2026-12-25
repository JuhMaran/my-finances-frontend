export type AccountType = 'checking' | 'savings' | 'investment' | 'other';

// checking = Conta Corrente
// savings = Poupança
// investment = Investimento / Caixinha
// other = Outra

export interface Account {
  id: number;
  name: string;
  type: AccountType;
  balance?: number | null;
  currentBalance: number;
  details?: string | null;
}

export interface AccountRequest {
  name: string;
  type: AccountType;
  balance?: number | null;
  details?: string | null;
}
