import { Transaction } from '../models/transaction.model';

export const TRANSACTIONS_MOCK: Transaction[] = [
  {
    id: 'tx-1',
    date: '07/12',
    description: 'Pró-labore',
    account: 'Itaú — Conta Corrente',
    amount: 2500,
    type: 'income',
  },
  {
    id: 'tx-2',
    date: '14/12',
    description: 'Condomínio',
    account: 'Itaú — Conta Corrente',
    amount: 450,
    type: 'expense',
  },
  {
    id: 'tx-3',
    date: '15/12',
    description: 'Supermercado',
    account: 'Nubank',
    amount: 620.5,
    type: 'expense',
  },
  {
    id: 'tx-4',
    date: '18/12',
    description: 'Freela Frontend',
    account: 'Itaú — Conta Corrente',
    amount: 1200,
    type: 'income',
  },
];
