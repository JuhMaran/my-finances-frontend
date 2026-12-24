import { effect, Service, signal } from '@angular/core';
import { Reserve } from '../models/reserve.model';
import { RESERVES_MOCK } from '../mocks/reserves.mock';

const STORAGE_KEY = 'my-finances:reserves';

@Service()
export class ReservesService {
  private readonly _reserves = signal<Reserve[]>(this.loadFromStorage());

  readonly reserves = this._reserves.asReadonly();

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this._reserves()));
      } catch {
        // Ignora caso o navegador bloqueie o localStorage
      }
    });
  }

  addReserve(input: Omit<Reserve, 'id'>): void {
    const newReserve: Reserve = {
      ...input,
      id: crypto.randomUUID(),
    };

    this._reserves.update((reserves) => [...reserves, newReserve]);
  }

  updateReserve(id: string, input: Omit<Reserve, 'id'>): void {
    this._reserves.update((reserves) =>
      reserves.map((reserve) => (reserve.id === id ? { ...input, id } : reserve)),
    );
  }

  removeReserve(id: string): void {
    this._reserves.update((reserves) => reserves.filter((reserve) => reserve.id !== id));
  }

  resetDemoData(): void {
    this._reserves.set(RESERVES_MOCK);
  }

  private loadFromStorage(): Reserve[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return RESERVES_MOCK;
      }

      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : RESERVES_MOCK;
    } catch {
      return RESERVES_MOCK;
    }
  }
}
