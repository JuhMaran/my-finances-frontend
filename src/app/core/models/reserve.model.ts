export type ReserveBarTone = 'default' | 'rose' | 'ouro';

export interface Reserve {
  id: number;
  name: string;
  kpiAmount?: number | null;
  targetAmount?: number | null;
  sixMonthsTarget?: number | null;
  twelveMonthsTarget?: number | null;
  progressPercent?: number | null;
  barTone: ReserveBarTone;
  subtitle?: string | null;
}

export interface ReserveRequest {
  name: string;
  kpiAmount?: number | null;
  targetAmount?: number | null;
  sixMonthsTarget?: number | null;
  twelveMonthsTarget?: number | null;
  barTone: ReserveBarTone;
  subtitle?: string | null;
}
