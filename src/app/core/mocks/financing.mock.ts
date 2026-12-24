import { Financing } from '../models/financing.model';

export const FINANCING_MOCK: Financing[] = [
  {
    id: 'housing',
    name: 'Habitacional',
    amount: 100000,
    details: '240 meses restantes · próxima R$ 650,00',
  },
  {
    id: 'fies',
    name: 'FIES',
    amount: 600,
    details: 'Parcela mensal · saldo a informar',
  },
];
