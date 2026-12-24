import { Reconciliation } from '../models/reconciliation.model';

export const RECONCILIATION_MOCK: Reconciliation[] = [
  {
    id: 'rec-1',
    date: '10/12',
    description: 'Pix — João Silva',
    amount: 350,
    categoryHint: 'Pix a categorizar',
  },
  {
    id: 'rec-2',
    date: '12/12',
    description: 'TED — Itaú CC → Poupança',
    amount: 1000,
    categoryHint: 'Transferência entre contas',
  },
];
