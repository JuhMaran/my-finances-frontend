import { Account } from '../models/account.model';

export const ACCOUNTS_MOCK: Account[] = [
  {
    id: 'itau-cc',
    name: 'Itaú — Conta Corrente',
    type: 'checking',
    details: 'Conciliado até 03/08/2026',
  },
  {
    id: 'itau-savings',
    name: 'Itaú — Poupança',
    type: 'savings',
    balance: 10000,
  },
  {
    id: 'caixa',
    name: 'Caixa',
    type: 'other',
    details: 'Financiamentos jan–nov/2026',
  },
  {
    id: 'others',
    name: 'Nubank, BB e outros',
    type: 'other',
    details: 'Nubank R$ 0,00 · BB conta-salário',
  },
];
