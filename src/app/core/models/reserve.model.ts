export type ReserveBarTone = 'default' | 'rose' | 'ouro';

export interface Reserve {
  id: string;
  name: string;
  kpiAmount?: number;
  targetAmount?: number;
  sixMonthsTarget?: number;
  twelveMonthsTarget?: number;
  progressPercent?: number;
  barTone?: ReserveBarTone;
  subtitle?: string;
}
