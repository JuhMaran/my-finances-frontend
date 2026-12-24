import { Service, computed, effect, signal } from '@angular/core';
import { Transaction } from '../models/transaction.model';
import { TRANSACTIONS_MOCK } from '../mocks/transactions.mock';

const STORAGE_KEY = 'my-finances:transactions';

@Service()
export class TransactionsService {
  private readonly _transactions = signal<Transaction[]>(this.loadFromStorage());
  private readonly _isModalOpen = signal(false);
  private readonly _editingTransaction = signal<Transaction | null>(null);

  readonly transactions = this._transactions.asReadonly();
  readonly isModalOpen = this._isModalOpen.asReadonly();
  readonly editingTransaction = this._editingTransaction.asReadonly();

  readonly incomeTotal = computed(() =>
    this._transactions()
      .filter((item) => item.type === 'income')
      .reduce((sum, item) => sum + item.amount, 0),
  );

  readonly expenseTotal = computed(() =>
    this._transactions()
      .filter((item) => item.type === 'expense')
      .reduce((sum, item) => sum + item.amount, 0),
  );

  readonly monthlyBalance = computed(() => this.incomeTotal() - this.expenseTotal());

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this._transactions()));
      } catch {
        // Ignora caso o navegador bloqueie o localStorage
      }
    });
  }

  openNewModal(): void {
    this._editingTransaction.set(null);
    this._isModalOpen.set(true);
  }

  openEditModal(transaction: Transaction): void {
    this._editingTransaction.set(transaction);
    this._isModalOpen.set(true);
  }

  closeNewModal(): void {
    this._isModalOpen.set(false);
    this._editingTransaction.set(null);
  }

  addTransaction(input: Omit<Transaction, 'id'>): void {
    const newItem: Transaction = {
      ...input,
      id: crypto.randomUUID(),
    };

    this._transactions.update((items) => [newItem, ...items]);
  }

  updateTransaction(id: string, input: Omit<Transaction, 'id'>): void {
    this._transactions.update((items) =>
      items.map((item) => (item.id === id ? { ...input, id } : item)),
    );
  }

  removeTransaction(id: string): void {
    this._transactions.update((items) => items.filter((item) => item.id !== id));
  }

  resetDemoData(): void {
    this._transactions.set(TRANSACTIONS_MOCK);
  }

  private loadFromStorage(): Transaction[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return TRANSACTIONS_MOCK;
      }

      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : TRANSACTIONS_MOCK;
    } catch {
      return TRANSACTIONS_MOCK;
    }
  }
}
