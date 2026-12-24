export type AccountType = 'checking' | 'savings' | 'investment' | 'other';

// checking = Conta Corrente
// savings = Poupança
// investment = Investimento / Caixinha
// other = Outra

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance?: number;
  details?: string;
  // includeInSavings?: boolean;
}
