import { computed, effect, Service, signal } from '@angular/core';
import { Financing } from '../models/financing.model';
import { FINANCING_MOCK } from '../mocks/financing.mock';

const STORAGE_KEY = 'my-finances:financing';

@Service()
export class FinancingService {
  private readonly _financings = signal<Financing[]>(this.loadFromStorage());

  readonly financings = this._financings.asReadonly();

  readonly totalAmount = computed(() =>
    this._financings().reduce((sum, item) => sum + item.amount, 0),
  );

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this._financings()));
      } catch {
        // Ignora caso o navegador bloqueie o localStorage
      }
    });
  }

  addFinancing(input: Omit<Financing, 'id'>): void {
    const newFinancing: Financing = {
      ...input,
      id: crypto.randomUUID(),
    };

    this._financings.update((items) => [...items, newFinancing]);
  }

  updateFinancing(id: string, input: Omit<Financing, 'id'>): void {
    this._financings.update((items) =>
      items.map((item) => (item.id === id ? { ...input, id } : item)),
    );
  }

  removeFinancing(id: string): void {
    this._financings.update((items) => items.filter((item) => item.id !== id));
  }

  resetDemoData(): void {
    this._financings.set(FINANCING_MOCK);
  }

  private loadFromStorage(): Financing[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return FINANCING_MOCK;
      }

      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : FINANCING_MOCK;
    } catch {
      return FINANCING_MOCK;
    }
  }
}
