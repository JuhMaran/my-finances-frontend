import { effect, Service, signal } from '@angular/core';
import { RECONCILIATION_MOCK } from '../mocks/reconciliation.mock';
import { Reconciliation } from '../models/reconciliation.model';

const STORAGE_KEY = 'my-finances:reconciliation';

@Service()
export class ReconciliationService {
  private readonly _pendingItems = signal<Reconciliation[]>(this.loadFromStorage());

  readonly pendingItems = this._pendingItems.asReadonly();

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this._pendingItems()));
      } catch {
        // Ignora caso o navegador bloqueie o localStorage
      }
    });
  }

  addImportedItems(inputs: Omit<Reconciliation, 'id'>[]): number {
    if (inputs.length === 0) {
      return 0;
    }

    const newItems: Reconciliation[] = inputs.map((input) => ({
      ...input,
      id: crypto.randomUUID(),
    }));

    this._pendingItems.update((current) => [...newItems, ...current]);
    return newItems.length;
  }

  markResolved(id: string): void {
    this._pendingItems.update((items) => items.filter((item) => item.id !== id));
  }

  resetDemoData(): void {
    this._pendingItems.set(RECONCILIATION_MOCK);
  }

  private loadFromStorage(): Reconciliation[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return RECONCILIATION_MOCK;
      }

      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : RECONCILIATION_MOCK;
    } catch {
      return RECONCILIATION_MOCK;
    }
  }
}
