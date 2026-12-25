export interface Financing {
  id: number;
  name: string;
  amount: number;
  details?: string | null;
}

export interface FinancingRequest {
  name: string;
  amount: number;
  details?: string | null;
}
