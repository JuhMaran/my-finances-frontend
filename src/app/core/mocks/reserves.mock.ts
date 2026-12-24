import { Reserve } from '../models/reserve.model';

export const RESERVES_MOCK: Reserve[] = [
  {
    id: 'emergency-scp',
    name: 'Emergência SCP',
    kpiAmount: 10000,
    sixMonthsTarget: 30000,
    twelveMonthsTarget: 60000,
    barTone: 'default',
  },
  {
    id: 'cats',
    name: 'Gatos',
    kpiAmount: 400,
    targetAmount: 2000,
    barTone: 'rose',
    subtitle: 'Exames, vacinas e emergência veterinária',
  },
  {
    id: 'annual-expenses',
    name: 'Gastos anuais',
    subtitle: 'IPTU, Udemy e impostos — provisão de 1/12 ao mês',
  },
  {
    id: 'housing-payoff',
    name: 'Quitação habitacional',
    kpiAmount: 24000,
    targetAmount: 100000,
    barTone: 'ouro',
  },
];
